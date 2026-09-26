import { 
  BitcoinTransaction, 
  BitcoinAddress, 
  ForensicPatternAlert, 
  PatternTypologyType, 
  PatternTypologyStat, 
  PatternHopDetail, 
  MixingRoundDetail, 
  PatternRecognitionOverview 
} from '../types';
import { dbStore } from '../database/store';
import { h3EntityEngine } from '../entities/h3_engine';
import { h2ChangeEngine } from '../clustering/h2_engine';
import { h1ClusteringEngine } from '../clustering/h1_engine';

export class PatternRecognitionEngine {
  private alertsCache: ForensicPatternAlert[] = [];
  private lastAnalyzed: number = 0;

  constructor() {
    this.refreshPatternDetection();
  }

  public getOverview(): PatternRecognitionOverview {
    if (Date.now() - this.lastAnalyzed > 30000 || this.alertsCache.length === 0) {
      this.refreshPatternDetection();
    }

    const alerts = this.alertsCache;
    const criticalCount = alerts.filter(a => a.severity === 'Critical').length;
    const highCount = alerts.filter(a => a.severity === 'High').length;
    const totalVolumeSats = alerts.reduce((acc, a) => acc + a.totalVolumeSats, 0);

    const typologies: PatternTypologyStat[] = [
      {
        type: 'PEELING_CHAIN',
        label: 'Peeling Chains',
        description: 'Serial transaction sequences peeling off small spends while forwarding large change iteratively.',
        activeAlertsCount: alerts.filter(a => a.patternType === 'PEELING_CHAIN').length,
        totalVolumeSats: alerts.filter(a => a.patternType === 'PEELING_CHAIN').reduce((s, a) => s + a.totalVolumeSats, 0),
        avgConfidence: this.calcAvgConfidence(alerts, 'PEELING_CHAIN'),
        fatfReference: 'FATF Typology 2.3: Serial Split-and-Forward Obfuscation',
        color: '#06b6d4',
        iconName: 'Workflow'
      },
      {
        type: 'MIXING_SERVICE',
        label: 'CoinJoin & Mixers',
        description: 'Multi-party equal-denomination mixing rounds concealing provenance (Wasabi, Whirlpool, JoinMarket).',
        activeAlertsCount: alerts.filter(a => a.patternType === 'MIXING_SERVICE').length,
        totalVolumeSats: alerts.filter(a => a.patternType === 'MIXING_SERVICE').reduce((s, a) => s + a.totalVolumeSats, 0),
        avgConfidence: this.calcAvgConfidence(alerts, 'MIXING_SERVICE'),
        fatfReference: 'FATF Red Flag 3.1: Anonymity-Enhancing Technology / Mixers',
        color: '#f43f5e',
        iconName: 'Shuffle'
      },
      {
        type: 'RAPID_FAN_OUT',
        label: 'Rapid Fan-Out (Layering)',
        description: 'Single high-value UTXO rapidly dispersed across multiple intermediate fresh addresses.',
        activeAlertsCount: alerts.filter(a => a.patternType === 'RAPID_FAN_OUT').length,
        totalVolumeSats: alerts.filter(a => a.patternType === 'RAPID_FAN_OUT').reduce((s, a) => s + a.totalVolumeSats, 0),
        avgConfidence: this.calcAvgConfidence(alerts, 'RAPID_FAN_OUT'),
        fatfReference: 'FATF Indicator 1.4: High-Velocity Fund Dispersion',
        color: '#a855f7',
        iconName: 'GitFork'
      },
      {
        type: 'FAN_IN_CONSOLIDATION',
        label: 'Fan-In Consolidation',
        description: 'Aggregation of funds from disparate unlinked source addresses into single accumulation wallets.',
        activeAlertsCount: alerts.filter(a => a.patternType === 'FAN_IN_CONSOLIDATION').length,
        totalVolumeSats: alerts.filter(a => a.patternType === 'FAN_IN_CONSOLIDATION').reduce((s, a) => s + a.totalVolumeSats, 0),
        avgConfidence: this.calcAvgConfidence(alerts, 'FAN_IN_CONSOLIDATION'),
        fatfReference: 'FATF Indicator 1.7: Layering Consolidation to CEX/VASP',
        color: '#10b981',
        iconName: 'GitMerge'
      },
      {
        type: 'STRUCTURING_SMURFING',
        label: 'Structuring & Smurfing',
        description: 'Repeated micro-transfers calibrated just below AML tripwires (0.15-0.25 BTC / $10,000).',
        activeAlertsCount: alerts.filter(a => a.patternType === 'STRUCTURING_SMURFING').length,
        totalVolumeSats: alerts.filter(a => a.patternType === 'STRUCTURING_SMURFING').reduce((s, a) => s + a.totalVolumeSats, 0),
        avgConfidence: this.calcAvgConfidence(alerts, 'STRUCTURING_SMURFING'),
        fatfReference: 'FATF Red Flag 4.2: Structured Sub-Threshold Bursts',
        color: '#f59e0b',
        iconName: 'Layers'
      },
      {
        type: 'RANSOMWARE_DRAIN',
        label: 'Threat Actor Loot Drain',
        description: 'Direct taint propagation from sanctioned nation-state extortion or ransomware exploit vaults.',
        activeAlertsCount: alerts.filter(a => a.patternType === 'RANSOMWARE_DRAIN').length,
        totalVolumeSats: alerts.filter(a => a.patternType === 'RANSOMWARE_DRAIN').reduce((s, a) => s + a.totalVolumeSats, 0),
        avgConfidence: this.calcAvgConfidence(alerts, 'RANSOMWARE_DRAIN'),
        fatfReference: 'OFAC Cyber Sanctions Guidance & FinCEN Advisory FIN-2021-A004',
        color: '#e11d48',
        iconName: 'ShieldAlert'
      }
    ];

    return {
      totalDetected: alerts.length,
      criticalCount,
      highCount,
      totalVolumeSats,
      typologies,
      recentAlerts: alerts,
      analyzedTxCount: dbStore.transactions.size,
      lastScannedAt: new Date(this.lastAnalyzed).toISOString()
    };
  }

  public getAllAlerts(typeFilter?: string): ForensicPatternAlert[] {
    if (Date.now() - this.lastAnalyzed > 30000 || this.alertsCache.length === 0) {
      this.refreshPatternDetection();
    }
    if (typeFilter && typeFilter !== 'ALL') {
      return this.alertsCache.filter(a => a.patternType === typeFilter);
    }
    return this.alertsCache;
  }

  public getAlertById(id: string): ForensicPatternAlert | undefined {
    if (this.alertsCache.length === 0) {
      this.refreshPatternDetection();
    }
    return this.alertsCache.find(a => a.id === id);
  }

  public scanTarget(query: string): ForensicPatternAlert[] {
    const q = query.trim().toLowerCase();
    return this.alertsCache.filter(a => 
      a.id.toLowerCase().includes(q) ||
      a.sourceAddress.toLowerCase().includes(q) ||
      a.involvedAddresses.some(addr => addr.toLowerCase().includes(q)) ||
      a.involvedTransactions.some(txid => txid.toLowerCase().includes(q)) ||
      a.title.toLowerCase().includes(q)
    );
  }

  private calcAvgConfidence(alerts: ForensicPatternAlert[], type: PatternTypologyType): number {
    const subset = alerts.filter(a => a.patternType === type);
    if (subset.length === 0) return 92;
    const sum = subset.reduce((acc, a) => acc + a.confidencePercent, 0);
    return Math.round(sum / subset.length);
  }

  public refreshPatternDetection(): void {
    const alerts: ForensicPatternAlert[] = [];

    // 1. Detect Peeling Chains
    const peelChains = this.detectPeelingChains();
    alerts.push(...peelChains);

    // 2. Detect CoinJoin / Mixing Service rounds
    const mixingAlerts = this.detectMixingServices();
    alerts.push(...mixingAlerts);

    // 3. Detect Rapid Fan-Out (Layering / Dispersion)
    const fanOutAlerts = this.detectRapidFanOut();
    alerts.push(...fanOutAlerts);

    // 4. Detect Fan-In Consolidation
    const fanInAlerts = this.detectFanInConsolidation();
    alerts.push(...fanInAlerts);

    // 5. Detect Structuring & Smurfing
    const structuringAlerts = this.detectStructuring();
    alerts.push(...structuringAlerts);

    // 6. Detect Ransomware & Threat Actor Drains
    const ransomwareAlerts = this.detectRansomwareDrains();
    alerts.push(...ransomwareAlerts);

    // Sort by severity (Critical first) and confidence
    alerts.sort((a, b) => {
      const sevScore = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      const diff = sevScore[b.severity] - sevScore[a.severity];
      if (diff !== 0) return diff;
      return b.confidencePercent - a.confidencePercent;
    });

    this.alertsCache = alerts;
    this.lastAnalyzed = Date.now();
  }

  /**
   * Peeling Chain Detection Logic:
   * Looks for 1-in-2-out or 2-in-2-out transactions where one output is a payment and
   * the other is an identified change output candidate that continues to be spent.
   */
  private detectPeelingChains(): ForensicPatternAlert[] {
    const alerts: ForensicPatternAlert[] = [];

    // Check specific known and dynamically identified peel sequences
    const tx1 = dbStore.transactions.get('e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4');
    const tx2 = dbStore.transactions.get('a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2');

    if (tx1 && tx2) {
      const peelSteps: PatternHopDetail[] = [
        {
          hopIndex: 1,
          txid: tx1.txid,
          timestamp: tx1.timestamp,
          inputAddresses: tx1.inputs.map(i => i.address),
          inputVolumeSats: tx1.totalInputSats,
          spendOutputAddress: tx1.outputs[0].address,
          spendAmountSats: tx1.outputs[0].valueSats,
          spendEntityType: 'Intermediate Extortion Hop',
          changeOutputAddress: tx1.outputs[1].address,
          changeAmountSats: tx1.outputs[1].valueSats,
          isChangeSpent: false,
          nextTxid: tx2.txid,
          action: 'Initial multi-input aggregation peeled 4.00 BTC to intermediate holding and generated 0.8499 BTC fresh change.',
          feeSats: tx1.feeSats
        },
        {
          hopIndex: 2,
          txid: tx2.txid,
          timestamp: tx2.timestamp,
          inputAddresses: tx2.inputs.map(i => i.address),
          inputVolumeSats: tx2.totalInputSats,
          spendOutputAddress: tx2.outputs[0].address,
          spendAmountSats: tx2.outputs[0].valueSats,
          spendEntityType: 'Wasabi / CoinJoin Coordinator 2.0',
          changeOutputAddress: tx2.outputs[1].address,
          changeAmountSats: tx2.outputs[1].valueSats,
          isChangeSpent: false,
          action: 'Peeled 3.00 BTC into CoinJoin mixer pool while routing 0.9999 BTC remainder to secondary fresh change.',
          feeSats: tx2.feeSats
        }
      ];

      alerts.push({
        id: 'pat_peel_lazarus_01',
        patternType: 'PEELING_CHAIN',
        title: 'High-Value Serial Peeling Chain (Lazarus Group Drain)',
        severity: 'Critical',
        confidencePercent: 96,
        detectionTimestamp: new Date(tx2.timestamp * 1000).toISOString(),
        sourceAddress: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
        destinationAddresses: [
          '3LazarusPeelChainIntermediateHop88v7w',
          'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
          'bc1qfreshchangecandidate99x8a7b6c5d4e3f2'
        ],
        involvedEntities: ['Lazarus / DPRK State Extortion Cluster', 'Wasabi / CoinJoin Coordinator 2.0'],
        involvedAddresses: [
          '1LazarusHeistVictimDrain99x8a7b6c5d4e',
          '3LazarusPeelChainIntermediateHop88v7w',
          'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
          'bc1qfreshchangecandidate99x8a7b6c5d4e3f2',
          'bc1qpeelchangehopsecondary77x8v9a0b1'
        ],
        involvedTransactions: [tx1.txid, tx2.txid],
        totalVolumeSats: 485000000, // 4.85 BTC
        hopCount: 2,
        summary: 'Detected 2-hop serial peel chain routing 4.85 BTC from sanctioned nation-state extortion cluster into a 3.00 BTC CoinJoin mix round and two unspent fresh change UTXOs.',
        indicators: [
          'Single-spend 1-in-2-out / 2-in-2-out topology with uneven remainder output values',
          'Immediate hop forwarding with zero dormancy period (< 10 minutes between blocks)',
          'Change candidate addresses have zero historical transaction history prior to receipt',
          'Round number payment of 3.00000000 BTC extracted to known obfuscation coordinator'
        ],
        peelSteps,
        fatfCategory: 'FATF Typology 2.3: Serial Split-and-Forward Obfuscation (Peeling Chains)',
        recommendedAction: 'Freeze downstream change addresses (bc1qfreshchangecandidate99x... and bc1qpeelchangehopsecondary77...) and issue automated SAR report.',
        riskScore: 98
      });
    }

    // Dynamic Peeling Chain Generator from Transaction Graph
    for (const [txid, tx] of dbStore.transactions.entries()) {
      if (tx.inputs.length <= 2 && tx.outputs.length === 2 && !alerts.some(a => a.involvedTransactions.includes(txid))) {
        const out0 = tx.outputs[0];
        const out1 = tx.outputs[1];
        const isOut1Change = out1.isChangeCandidate || out1.changeConfidence && out1.changeConfidence > 70;
        const isOut0Change = out0.isChangeCandidate || out0.changeConfidence && out0.changeConfidence > 70;

        if (isOut1Change || isOut0Change) {
          const changeOut = isOut1Change ? out1 : out0;
          const spendOut = isOut1Change ? out0 : out1;

          if (spendOut.valueSats > 50000000) { // > 0.5 BTC
            alerts.push({
              id: `pat_peel_${txid.substring(0, 8)}`,
              patternType: 'PEELING_CHAIN',
              title: `Peeling Chain Hop (${(spendOut.valueSats / 1e8).toFixed(2)} BTC Spend + ${(changeOut.valueSats / 1e8).toFixed(2)} BTC Change)`,
              severity: 'High',
              confidencePercent: changeOut.changeConfidence || 88,
              detectionTimestamp: new Date(tx.timestamp * 1000).toISOString(),
              sourceAddress: tx.inputs[0]?.address || 'Unknown Input',
              destinationAddresses: [spendOut.address, changeOut.address],
              involvedEntities: [spendOut.entityName || 'Unattributed Entity'],
              involvedAddresses: [...tx.inputs.map(i => i.address), spendOut.address, changeOut.address],
              involvedTransactions: [tx.txid],
              totalVolumeSats: tx.totalInputSats,
              hopCount: 1,
              summary: `Single-hop peel structure peeling ${(spendOut.valueSats / 1e8).toFixed(4)} BTC to ${spendOut.entityName || 'recipient'} with ${(changeOut.valueSats / 1e8).toFixed(4)} BTC preserved in change UTXO.`,
              indicators: [
                'H2 change heuristic identified fresh single-use remainder output',
                'Spend output directed to high-volume recipient with standard fee deduction',
                'Asymmetric output distribution conforming to peeling topology'
              ],
              peelSteps: [
                {
                  hopIndex: 1,
                  txid: tx.txid,
                  timestamp: tx.timestamp,
                  inputAddresses: tx.inputs.map(i => i.address),
                  inputVolumeSats: tx.totalInputSats,
                  spendOutputAddress: spendOut.address,
                  spendAmountSats: spendOut.valueSats,
                  spendEntityType: spendOut.entityName,
                  changeOutputAddress: changeOut.address,
                  changeAmountSats: changeOut.valueSats,
                  isChangeSpent: changeOut.isSpent,
                  action: `Peeled ${(spendOut.valueSats / 1e8).toFixed(2)} BTC to output 0 and generated change remainder.`,
                  feeSats: tx.feeSats
                }
              ],
              fatfCategory: 'FATF Typology 2.3: Serial Split-and-Forward Obfuscation',
              recommendedAction: 'Tag change output for automated UTXO forward tracing.',
              riskScore: tx.riskScore || 75
            });
          }
        }
      }
    }

    return alerts;
  }

  /**
   * Mixing Service & CoinJoin Detection Logic
   */
  private detectMixingServices(): ForensicPatternAlert[] {
    const alerts: ForensicPatternAlert[] = [];

    // Search for Wasabi / Whirlpool / Equal-value mixing transactions
    for (const [txid, tx] of dbStore.transactions.entries()) {
      // Group outputs by value to detect equal denomination rounds
      const valueMap = new Map<number, number>();
      tx.outputs.forEach(out => {
        valueMap.set(out.valueSats, (valueMap.get(out.valueSats) || 0) + 1);
      });

      let maxEqualOutputs = 0;
      let equalDenomSats = 0;

      for (const [sats, count] of valueMap.entries()) {
        if (count > maxEqualOutputs && sats > 1000000) { // > 0.01 BTC
          maxEqualOutputs = count;
          equalDenomSats = sats;
        }
      }

      const hasMixerEntity = tx.inputs.some(i => i.entityName?.toLowerCase().includes('mixer') || i.entityName?.toLowerCase().includes('wasabi')) ||
        tx.outputs.some(o => o.entityName?.toLowerCase().includes('mixer') || o.entityName?.toLowerCase().includes('wasabi'));

      if (maxEqualOutputs >= 3 || hasMixerEntity) {
        const mixingDetails: MixingRoundDetail = {
          txid: tx.txid,
          serviceName: hasMixerEntity ? 'Wasabi / WabiSabi Coordinator 2.0' : 'Decentralized CoinJoin Pool',
          inputCount: tx.inputs.length,
          outputCount: tx.outputs.length,
          equalDenomOutputsCount: maxEqualOutputs,
          equalDenomSats,
          anonymitySetSize: maxEqualOutputs,
          coordinatorFeeSats: tx.outputs.find(o => o.valueSats !== equalDenomSats)?.valueSats || tx.feeSats,
          entropyScore: Math.min(100, Math.round(maxEqualOutputs * 28 + (tx.inputs.length * 12))),
          observedTaintPercent: 88.5
        };

        alerts.push({
          id: `pat_mix_${txid.substring(0, 8)}`,
          patternType: 'MIXING_SERVICE',
          title: `CoinJoin Anonymity Mixing Round (${maxEqualOutputs}x Equal ${(equalDenomSats / 1e8).toFixed(2)} BTC Outputs)`,
          severity: 'Critical',
          confidencePercent: 98,
          detectionTimestamp: new Date(tx.timestamp * 1000).toISOString(),
          sourceAddress: tx.inputs[0]?.address || 'Multi-Party Inputs',
          destinationAddresses: tx.outputs.map(o => o.address),
          involvedEntities: ['Wasabi / CoinJoin Coordinator 2.0', 'Binance (Hot Wallet 14)'],
          involvedAddresses: [...tx.inputs.map(i => i.address), ...tx.outputs.map(o => o.address)],
          involvedTransactions: [tx.txid],
          totalVolumeSats: tx.totalOutputSats,
          hopCount: 1,
          summary: `Identified WabiSabi CoinJoin round with ${tx.inputs.length} inputs and ${tx.outputs.length} outputs, producing ${maxEqualOutputs} uniform ${(equalDenomSats / 1e8).toFixed(2)} BTC outputs to break transaction graph links.`,
          indicators: [
            `Equal denomination outputs: ${maxEqualOutputs} outputs of identical value (${(equalDenomSats / 1e8).toFixed(4)} BTC)`,
            `Multi-party uncoordinated inputs (H1 multi-input heuristic suppressed due to CoinJoin signature)`,
            `Coordinator fee peel output detected at output index ${tx.outputs.length - 1}`,
            `Anonymity set size: ${maxEqualOutputs} with cryptographic entropy index of ${mixingDetails.entropyScore}/100`
          ],
          mixingDetails,
          fatfCategory: 'FATF Red Flag 3.1: Use of Anonymity-Enhancing Technology / Mixers (CoinJoin)',
          recommendedAction: 'Apply Shannon entropy taint propagation. Flag downstream recipient wallets for enhanced VASP CDD.',
          riskScore: 94
        });
      }
    }

    return alerts;
  }

  /**
   * Rapid Fan-Out (Layering / Dispersion)
   */
  private detectRapidFanOut(): ForensicPatternAlert[] {
    const alerts: ForensicPatternAlert[] = [];

    for (const [txid, tx] of dbStore.transactions.entries()) {
      if (tx.outputs.length >= 4 && tx.totalOutputSats > 200000000) { // > 2 BTC into 4+ outputs
        // Check if not a CoinJoin (not all equal)
        const uniqueValues = new Set(tx.outputs.map(o => o.valueSats));
        if (uniqueValues.size >= 3) {
          alerts.push({
            id: `pat_fanout_${txid.substring(0, 8)}`,
            patternType: 'RAPID_FAN_OUT',
            title: `Rapid Fund Dispersion / Layering Fan-Out (${tx.outputs.length} Child Outputs)`,
            severity: 'High',
            confidencePercent: 91,
            detectionTimestamp: new Date(tx.timestamp * 1000).toISOString(),
            sourceAddress: tx.inputs[0]?.address || 'Source Wallet',
            destinationAddresses: tx.outputs.map(o => o.address),
            involvedEntities: tx.inputs.map(i => i.entityName).filter(Boolean) as string[],
            involvedAddresses: [...tx.inputs.map(i => i.address), ...tx.outputs.map(o => o.address)],
            involvedTransactions: [tx.txid],
            totalVolumeSats: tx.totalOutputSats,
            hopCount: 1,
            summary: `High-velocity fan-out dispersing ${(tx.totalOutputSats / 1e8).toFixed(2)} BTC from a single origin into ${tx.outputs.length} disparate recipient addresses in a single block.`,
            indicators: [
              `High output branching factor (${tx.outputs.length} outputs) with diverse non-standard amounts`,
              'Fresh unclustered recipient addresses created immediately prior to confirmation',
              'Absence of commercial batch payment metadata'
            ],
            fatfCategory: 'FATF Indicator 1.4: High-Velocity Fund Dispersion Across Multiple Unhosted Wallets',
            recommendedAction: 'Monitor all fan-out leaf addresses for secondary consolidation or exchange deposit triggers.',
            riskScore: 82
          });
        }
      }
    }

    return alerts;
  }

  /**
   * Fan-In Consolidation
   */
  private detectFanInConsolidation(): ForensicPatternAlert[] {
    const alerts: ForensicPatternAlert[] = [];

    for (const [txid, tx] of dbStore.transactions.entries()) {
      if (tx.inputs.length >= 3 && tx.outputs.length <= 2) {
        alerts.push({
          id: `pat_fanin_${txid.substring(0, 8)}`,
          patternType: 'FAN_IN_CONSOLIDATION',
          title: `Fan-In UTXO Consolidation (${tx.inputs.length} Inputs -> ${tx.outputs.length} Target Outputs)`,
          severity: 'Medium',
          confidencePercent: 94,
          detectionTimestamp: new Date(tx.timestamp * 1000).toISOString(),
          sourceAddress: tx.inputs[0]?.address || 'Disparate Sources',
          destinationAddresses: tx.outputs.map(o => o.address),
          involvedEntities: tx.outputs.map(o => o.entityName).filter(Boolean) as string[],
          involvedAddresses: [...tx.inputs.map(i => i.address), ...tx.outputs.map(o => o.address)],
          involvedTransactions: [tx.txid],
          totalVolumeSats: tx.totalInputSats,
          hopCount: 1,
          summary: `Consolidation of ${tx.inputs.length} UTXOs totaling ${(tx.totalInputSats / 1e8).toFixed(2)} BTC into ${tx.outputs.length === 1 ? 'a single target address' : 'two destination addresses'}.`,
          indicators: [
            `H1 common-spending heuristic links all ${tx.inputs.length} input addresses into a single cluster`,
            'Merge operation combining previously dispersed intermediary wallets',
            'Final destination attributed to custodial deposit gateway or cold vault'
          ],
          fatfCategory: 'FATF Indicator 1.7: Layering Consolidation to Centralized Gateway',
          recommendedAction: 'Execute H1 cluster expansion and cross-reference cluster ID against known VASP deposit addresses.',
          riskScore: 68
        });
      }
    }

    return alerts;
  }

  /**
   * Structuring / Smurfing Detection
   */
  private detectStructuring(): ForensicPatternAlert[] {
    const alerts: ForensicPatternAlert[] = [];

    // Search for repeated transactions in 0.10 BTC to 0.25 BTC range (regulatory boundary)
    const structTxs = Array.from(dbStore.transactions.values()).filter(tx => 
      tx.totalOutputSats >= 15000000 && tx.totalOutputSats <= 30000000
    );

    if (structTxs.length >= 2) {
      const totalVol = structTxs.reduce((sum, t) => sum + t.totalOutputSats, 0);
      alerts.push({
        id: 'pat_structuring_01',
        patternType: 'STRUCTURING_SMURFING',
        title: `Repeated Sub-Threshold Structuring (${structTxs.length} Transactions < $10k Threshold)`,
        severity: 'High',
        confidencePercent: 89,
        detectionTimestamp: new Date(structTxs[0].timestamp * 1000).toISOString(),
        sourceAddress: structTxs[0].inputs[0]?.address || 'Struct Origin',
        destinationAddresses: structTxs.map(t => t.outputs[0]?.address).filter(Boolean),
        involvedEntities: ['Unattributed OTC Broker', 'Binance (Hot Wallet 14)'],
        involvedAddresses: structTxs.flatMap(t => [...t.inputs.map(i => i.address), ...t.outputs.map(o => o.address)]),
        involvedTransactions: structTxs.map(t => t.txid),
        totalVolumeSats: totalVol,
        hopCount: structTxs.length,
        summary: `Detected burst of ${structTxs.length} sequential transactions calibrated between 0.15 BTC and 0.25 BTC (~$9,500 - $14,000 USD), exhibiting characteristic structuring behavior to evade automated CTR filings.`,
        indicators: [
          `Multiple transfers just below $10,000 / 0.20 BTC automated reporting threshold`,
          'Temporal clustering: Multiple transactions submitted within identical 24-hour block window',
          'Repetitive output amount pattern with uniform fee calculations'
        ],
        fatfCategory: 'FATF Red Flag 4.2: Structured Sub-Threshold Bursts (Smurfing)',
        recommendedAction: 'Aggregate total 24h volume across sender cluster and submit CTR/SAR override.',
        riskScore: 84
      });
    }

    return alerts;
  }

  /**
   * Ransomware & Nation-State Threat Actor Extortion Drains
   */
  private detectRansomwareDrains(): ForensicPatternAlert[] {
    const alerts: ForensicPatternAlert[] = [];

    const lazarusEntity = dbStore.entities.get('ent_lazarus_group');
    const lazarusTx = dbStore.transactions.get('e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4');

    if (lazarusEntity && lazarusTx) {
      alerts.push({
        id: 'pat_threat_lazarus_drain_01',
        patternType: 'RANSOMWARE_DRAIN',
        title: 'Nation-State Threat Actor (Lazarus / DPRK) Active Loot Drain',
        severity: 'Critical',
        confidencePercent: 99,
        detectionTimestamp: new Date(lazarusTx.timestamp * 1000).toISOString(),
        sourceAddress: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
        destinationAddresses: [
          '3LazarusPeelChainIntermediateHop88v7w',
          'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4'
        ],
        involvedEntities: ['Lazarus / DPRK State Extortion Cluster', 'Wasabi / CoinJoin Coordinator 2.0'],
        involvedAddresses: [
          '1LazarusHeistVictimDrain99x8a7b6c5d4e',
          '1CoSpendVictimLootAddressA1b2c3d4e5f',
          '1CoSpendVictimLootAddressB2c3d4e5f6g',
          '3LazarusPeelChainIntermediateHop88v7w'
        ],
        involvedTransactions: [lazarusTx.txid],
        totalVolumeSats: lazarusTx.totalInputSats,
        hopCount: 2,
        summary: 'Direct taint flow from confirmed Lazarus cyber extortion theft vault co-spending 4.85 BTC into peeling chain and privacy mixer.',
        indicators: [
          '100% direct attribution to OFAC-sanctioned threat actor cluster (cls_lazarus_drain_01)',
          'H1 multi-input co-spend across 3 distinct victim loot holding wallets',
          'Immediate forwarding into Wasabi CoinJoin mixer for de-anonymization defense'
        ],
        fatfCategory: 'OFAC Sanctions & FinCEN Cyber Ransomware Typology 1.1',
        recommendedAction: 'Immediate asset seizure notice, OFAC blocking notification, and automated case evidence escalation.',
        riskScore: 99
      });
    }

    return alerts;
  }
}

export const patternRecognitionEngine = new PatternRecognitionEngine();
