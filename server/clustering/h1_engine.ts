import { BitcoinTransaction, Cluster, ConfidenceLevel, RiskLevel } from '../types';
import { dbStore } from '../database/store';

// Disjoint Set Union (Union-Find) with Path Compression & Rank
export class DisjointSetUnion {
  private parent: Map<string, string> = new Map();
  private rank: Map<string, number> = new Map();
  private coSpendTxMap: Map<string, Set<string>> = new Map();

  public find(item: string): string {
    if (!this.parent.has(item)) {
      this.parent.set(item, item);
      this.rank.set(item, 0);
      return item;
    }
    if (this.parent.get(item) !== item) {
      this.parent.set(item, this.find(this.parent.get(item)!));
    }
    return this.parent.get(item)!;
  }

  public union(a: string, b: string, txid?: string): boolean {
    const rootA = this.find(a);
    const rootB = this.find(b);

    if (txid) {
      if (!this.coSpendTxMap.has(rootA)) this.coSpendTxMap.set(rootA, new Set());
      this.coSpendTxMap.get(rootA)!.add(txid);
    }

    if (rootA === rootB) return false;

    const rankA = this.rank.get(rootA) || 0;
    const rankB = this.rank.get(rootB) || 0;

    if (rankA < rankB) {
      this.parent.set(rootA, rootB);
      if (this.coSpendTxMap.has(rootA)) {
        if (!this.coSpendTxMap.has(rootB)) this.coSpendTxMap.set(rootB, new Set());
        this.coSpendTxMap.get(rootA)!.forEach(tx => this.coSpendTxMap.get(rootB)!.add(tx));
      }
    } else if (rankA > rankB) {
      this.parent.set(rootB, rootA);
      if (this.coSpendTxMap.has(rootB)) {
        if (!this.coSpendTxMap.has(rootA)) this.coSpendTxMap.set(rootA, new Set());
        this.coSpendTxMap.get(rootB)!.forEach(tx => this.coSpendTxMap.get(rootA)!.add(tx));
      }
    } else {
      this.parent.set(rootB, rootA);
      this.rank.set(rootA, rankA + 1);
      if (this.coSpendTxMap.has(rootB)) {
        if (!this.coSpendTxMap.has(rootA)) this.coSpendTxMap.set(rootA, new Set());
        this.coSpendTxMap.get(rootB)!.forEach(tx => this.coSpendTxMap.get(rootA)!.add(tx));
      }
    }
    return true;
  }

  public getCoSpendTxs(root: string): string[] {
    return Array.from(this.coSpendTxMap.get(root) || []);
  }

  public getClusters(): Map<string, string[]> {
    const clusters = new Map<string, string[]>();
    for (const item of this.parent.keys()) {
      const root = this.find(item);
      if (!clusters.has(root)) {
        clusters.set(root, []);
      }
      clusters.get(root)!.push(item);
    }
    return clusters;
  }
}

export class MultiInputClusteringEngine {
  private dsu: DisjointSetUnion = new DisjointSetUnion();

  // Determine if a transaction is a CoinJoin (equal output values with multiple inputs) to prevent false-positive clustering
  public isProbableCoinJoin(tx: BitcoinTransaction): boolean {
    if (tx.inputs.length < 2 || tx.outputs.length < 2) return false;
    const outputValues = tx.outputs.map(o => o.valueSats);
    const valueCounts: Record<number, number> = {};
    outputValues.forEach(v => {
      valueCounts[v] = (valueCounts[v] || 0) + 1;
    });
    // If multiple outputs share the identical satoshi value, flag as CoinJoin
    const hasEqualOutputs = Object.values(valueCounts).some(count => count >= 3);
    return hasEqualOutputs;
  }

  // Run clustering across indexed transactions
  public runClustering(transactions: BitcoinTransaction[]): Cluster[] {
    this.dsu = new DisjointSetUnion();

    for (const tx of transactions) {
      if (this.isProbableCoinJoin(tx)) {
        // Exclude CoinJoin transactions from naive H1 clustering
        continue;
      }

      const inputAddresses = tx.inputs
        .map(i => i.address)
        .filter(addr => addr && !addr.startsWith('Coinbase') && !addr.includes('Unknown'));

      if (inputAddresses.length > 1) {
        const firstAddr = inputAddresses[0];
        for (let i = 1; i < inputAddresses.length; i++) {
          this.dsu.union(firstAddr, inputAddresses[i], tx.txid);
        }
      }
    }

    const clustersMap = this.dsu.getClusters();
    const resultClusters: Cluster[] = [];

    clustersMap.forEach((addresses, root) => {
      if (addresses.length < 1) return;

      // Check if cluster matches existing seed cluster
      let existingCluster: Cluster | undefined;
      for (const cls of dbStore.clusters.values()) {
        if (cls.addresses.some(a => addresses.includes(a))) {
          existingCluster = cls;
          break;
        }
      }

      let totalReceived = 0;
      let totalSent = 0;
      let balance = 0;
      let maxRisk = 10;
      let primaryEntity: any = null;

      addresses.forEach(addr => {
        const addrObj = dbStore.addresses.get(addr);
        if (addrObj) {
          totalReceived += addrObj.totalReceivedSats;
          totalSent += addrObj.totalSentSats;
          balance += addrObj.balanceSats;
          if (addrObj.riskScore > maxRisk) maxRisk = addrObj.riskScore;
          if (addrObj.entityName && !primaryEntity) {
            primaryEntity = {
              id: addrObj.entityId,
              name: addrObj.entityName,
              category: addrObj.entityCategory
            };
          }
        }
      });

      const clusterId = existingCluster?.id || `cls_h1_${root.substring(0, 10)}`;
      const label = existingCluster?.label || (primaryEntity ? `${primaryEntity.name} (Cluster)` : `Heuristic Cluster #${root.substring(0, 8)}`);

      let riskLevel: RiskLevel = 'Low';
      if (maxRisk >= 80) riskLevel = 'Critical';
      else if (maxRisk >= 60) riskLevel = 'High';
      else if (maxRisk >= 40) riskLevel = 'Elevated';
      else if (maxRisk >= 20) riskLevel = 'Moderate';

      const clusterObj: Cluster = {
        id: clusterId,
        label,
        addressCount: addresses.length,
        totalReceivedSats: totalReceived || existingCluster?.totalReceivedSats || 10000000,
        totalSentSats: totalSent || existingCluster?.totalSentSats || 10000000,
        currentBalanceSats: balance || existingCluster?.currentBalanceSats || 0,
        firstSeenTimestamp: existingCluster?.firstSeenTimestamp || Math.floor(Date.now() / 1000) - 86400 * 7,
        lastSeenTimestamp: existingCluster?.lastSeenTimestamp || Math.floor(Date.now() / 1000),
        addresses,
        coSpendingTxids: this.dsu.getCoSpendTxs(root),
        primaryEntityId: primaryEntity?.id || existingCluster?.primaryEntityId,
        primaryEntityName: primaryEntity?.name || existingCluster?.primaryEntityName,
        entityCategory: primaryEntity?.category || existingCluster?.entityCategory,
        confidence: addresses.length > 5 ? 'HIGH' : 'MEDIUM',
        heuristic: 'H1 Multi-Input Co-Spending Heuristic (Disjoint Set Union)',
        notes: 'Likely common-control relationship based on co-signed multi-input transactions. Does not constitute absolute ownership proof.',
        riskScore: maxRisk,
        riskLevel
      };

      resultClusters.push(clusterObj);
    });

    return resultClusters;
  }

  // Analyze a single transaction for H1 multi-input common spending
  public analyzeTransaction(tx: BitcoinTransaction) {
    const inputAddresses = tx.inputs
      .map(i => i.address)
      .filter(a => a && !a.startsWith('Coinbase') && !a.includes('Unknown'));

    const isCoinJoin = this.isProbableCoinJoin(tx);

    if (isCoinJoin) {
      return {
        triggered: false,
        confidence: 'LOW' as ConfidenceLevel,
        isCoinJoin: true,
        addresses: inputAddresses,
        explanation: 'Transaction exhibits CoinJoin / Equal-Value distribution patterns. Naive H1 Multi-Input co-spending heuristic is intentionally suppressed to avoid false-positive clustering.'
      };
    }

    if (inputAddresses.length > 1) {
      return {
        triggered: true,
        confidence: (inputAddresses.length >= 3 ? 'HIGH' : 'MEDIUM') as ConfidenceLevel,
        isCoinJoin: false,
        addresses: inputAddresses,
        explanation: `H1 Multi-Input Heuristic triggered: ${inputAddresses.length} distinct input addresses co-spent in a single atomic transaction. In standard Bitcoin wallet architectures, these UTXOs are authorized under common private-key control.`
      };
    }

    return {
      triggered: false,
      confidence: 'LOW' as ConfidenceLevel,
      isCoinJoin: false,
      addresses: inputAddresses,
      explanation: 'Single input transaction. H1 Multi-Input heuristic does not apply.'
    };
  }
}

export const h1ClusteringEngine = new MultiInputClusteringEngine();
