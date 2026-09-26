import { BitcoinTransaction, TxOutput } from '../types';
import { dbStore } from '../database/store';

export interface ChangeCandidateResult {
  hasCandidate: boolean;
  candidateAddress?: string;
  candidateVout?: number;
  candidateAmountSats?: number;
  confidencePercent: number;
  signals: {
    addressFreshness: { detected: boolean; score: number; reason: string };
    scriptTypeMatch: { detected: boolean; score: number; reason: string };
    valueHeuristic: { detected: boolean; score: number; reason: string };
    outputPositioning: { detected: boolean; score: number; reason: string };
    addressReuseCheck: { detected: boolean; score: number; reason: string };
  };
  evidencePoints: string[];
  explanation: string;
  limitations: string;
}

export class ChangeAddressDetectionEngine {
  public analyzeTransaction(tx: BitcoinTransaction): ChangeCandidateResult {
    // 1-output transactions have NO change (direct sweep or exact payment)
    if (!tx.outputs || tx.outputs.length !== 2) {
      return {
        hasCandidate: false,
        confidencePercent: 0,
        signals: {
          addressFreshness: { detected: false, score: 0, reason: 'Transaction does not have standard 2-output payment+change structure.' },
          scriptTypeMatch: { detected: false, score: 0, reason: 'N/A' },
          valueHeuristic: { detected: false, score: 0, reason: 'N/A' },
          outputPositioning: { detected: false, score: 0, reason: 'N/A' },
          addressReuseCheck: { detected: false, score: 0, reason: 'N/A' }
        },
        evidencePoints: ['Transaction outputs count is not 2 (found ' + (tx.outputs?.length || 0) + ' outputs).'],
        explanation: 'Standard change detection applies to 2-output transactions (1 payment destination + 1 change return). Multi-output or single-output spends are evaluated with direct tracing.',
        limitations: 'Batch payments, sweeps, and multi-party transactions require custom graph path analysis.'
      };
    }

    const [out0, out1] = tx.outputs;
    const inputScriptTypes = tx.inputs.map(i => i.scriptType).filter(Boolean);
    const dominantInputScript = inputScriptTypes[0] || 'Unknown';

    // Evaluate both outputs to determine which one behaves as the change candidate
    const score0 = this.scoreOutput(out0, 0, tx, dominantInputScript);
    const score1 = this.scoreOutput(out1, 1, tx, dominantInputScript);

    const winner = score1.totalScore >= score0.totalScore ? { out: out1, idx: 1, ...score1 } : { out: out0, idx: 0, ...score0 };

    // Cap confidence at 95% to respect forensic humility
    const finalConfidence = Math.min(95, Math.max(15, winner.totalScore));

    return {
      hasCandidate: true,
      candidateAddress: winner.out.address,
      candidateVout: winner.idx,
      candidateAmountSats: winner.out.valueSats,
      confidencePercent: finalConfidence,
      signals: winner.signals,
      evidencePoints: winner.evidenceList,
      explanation: `Heuristic H2 detected output #${winner.idx} (${winner.out.address}) as the probable change address with ${finalConfidence}% confidence. ` +
        `Evidence includes ${winner.signals.addressFreshness.detected ? 'address freshness (0 historical reuse), ' : ''}` +
        `${winner.signals.valueHeuristic.detected ? 'irregular fractional remainder calculation, ' : ''}` +
        `${winner.signals.scriptTypeMatch.detected ? 'matching wallet script generation pattern.' : 'standard output positioning.'}`,
      limitations: 'Change address attribution is a probabilistic heuristic inference and should be corroborated with clustering and off-chain intelligence before making legal conclusions.'
    };
  }

  private scoreOutput(output: TxOutput, index: number, tx: BitcoinTransaction, dominantInputScript: string) {
    let totalScore = 0;
    const evidenceList: string[] = [];

    // Signal 1: Address Freshness (0 historical transactions prior)
    const addrRecord = dbStore.addresses.get(output.address);
    const isFresh = !addrRecord || addrRecord.txCount <= 1;
    let freshnessScore = 0;
    let freshnessReason = '';

    if (isFresh) {
      freshnessScore = 35;
      totalScore += freshnessScore;
      freshnessReason = 'Address was newly generated for this transaction with 0 prior spending history.';
      evidenceList.push('Freshness: Destination address has no prior historical transactions.');
    } else {
      freshnessReason = `Address was reused (found ${addrRecord.txCount} prior transactions). Typical wallets generate fresh change keys.`;
    }

    // Signal 2: Script Type Matching (e.g. P2WPKH input -> P2WPKH change)
    const scriptMatches = output.scriptType === dominantInputScript;
    let scriptScore = 0;
    let scriptReason = '';

    if (scriptMatches && dominantInputScript !== 'Unknown') {
      scriptScore = 25;
      totalScore += scriptScore;
      scriptReason = `Output script (${output.scriptType}) matches input script template (${dominantInputScript}), consistent with deterministic wallet change generation.`;
      evidenceList.push(`Script Alignment: Output script template (${output.scriptType}) matches input address type.`);
    } else {
      scriptReason = `Script type mismatch (${output.scriptType} vs input ${dominantInputScript}).`;
    }

    // Signal 3: Round Number vs Fractional Remainder Heuristic
    const isRound = (output.valueSats % 1000000 === 0) || (output.valueSats % 5000000 === 0);
    const otherOutput = tx.outputs[1 - index];
    const otherIsRound = (otherOutput.valueSats % 1000000 === 0) || (otherOutput.valueSats % 5000000 === 0);

    let valueScore = 0;
    let valueReason = '';

    if (!isRound && otherIsRound) {
      // The other output is clean round payment (e.g. 1.00000000 BTC), meaning THIS output is the fractional change remainder
      valueScore = 25;
      totalScore += valueScore;
      valueReason = `The opposing output (${(otherOutput.valueSats / 1e8).toFixed(4)} BTC) is a round decimal payment, making this output (${(output.valueSats / 1e8).toFixed(6)} BTC) the calculated remainder.`;
      evidenceList.push(`Value Pattern: Opposing output is a round amount; this output carries the irregular remainder.`);
    } else if (!isRound && !otherIsRound) {
      valueScore = 15;
      totalScore += valueScore;
      valueReason = 'Output contains fractional satoshis consistent with change calculation.';
    } else {
      valueReason = 'Output is a whole round number, which is more characteristic of intentional commercial payments than change remainders.';
    }

    // Signal 4: Output Position Heuristic (BIP-69 or index 1 default)
    let posScore = 0;
    let posReason = '';
    if (index === 1) {
      posScore = 10;
      totalScore += posScore;
      posReason = 'Output is placed at index 1 (second output), standard for many legacy and modern wallet implementations.';
    } else {
      posReason = 'Output is at index 0.';
    }

    // Signal 5: Address Reuse Penalty Check
    let reuseScore = 0;
    let reuseReason = '';
    if (!isFresh) {
      reuseScore = -20;
      totalScore = Math.max(0, totalScore - 20);
      reuseReason = 'Known address reuse detected on this output. Modern HD wallets (BIP-32/44) avoid change address reuse.';
    } else {
      reuseReason = 'No address reuse detected.';
    }

    return {
      totalScore,
      signals: {
        addressFreshness: { detected: isFresh, score: freshnessScore, reason: freshnessReason },
        scriptTypeMatch: { detected: scriptMatches, score: scriptScore, reason: scriptReason },
        valueHeuristic: { detected: !isRound && otherIsRound, score: valueScore, reason: valueReason },
        outputPositioning: { detected: index === 1, score: posScore, reason: posReason },
        addressReuseCheck: { detected: !isFresh, score: reuseScore, reason: reuseReason }
      },
      evidenceList
    };
  }
}

export const h2ChangeEngine = new ChangeAddressDetectionEngine();
