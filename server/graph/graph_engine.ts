import { ForensicGraphData, GraphNode, GraphEdge, RiskLevel } from '../types';
import { dbStore } from '../database/store';
import { h3EntityEngine } from '../entities/h3_engine';

export class ForensicGraphEngine {
  public buildGraphForQuery(query: string, depth: number = 2, maxNodes: number = 100): ForensicGraphData {
    const nodesMap = new Map<string, GraphNode>();
    const edgesMap = new Map<string, GraphEdge>();
    const cleanQuery = query.trim();

    // Helper to add node safely
    const addNode = (node: GraphNode) => {
      if (!nodesMap.has(node.id) && nodesMap.size < maxNodes) {
        nodesMap.set(node.id, node);
      }
    };

    // Helper to add edge safely
    const addEdge = (edge: GraphEdge) => {
      if (!edgesMap.has(edge.id)) {
        edgesMap.set(edge.id, edge);
      }
    };

    // Detect query type: Address, TxID, Cluster, or Entity
    let queryType = 'address';
    if (dbStore.transactions.has(cleanQuery.toLowerCase())) {
      queryType = 'transaction';
    } else if (dbStore.clusters.has(cleanQuery)) {
      queryType = 'cluster';
    } else if (dbStore.entities.has(cleanQuery)) {
      queryType = 'entity';
    }

    if (queryType === 'address') {
      const rootAddr = dbStore.addresses.get(cleanQuery) || {
        address: cleanQuery,
        addressType: 'P2PKH',
        txCount: 1,
        totalReceivedSats: 100000000,
        totalSentSats: 100000000,
        balanceSats: 0,
        riskScore: 20,
        riskLevel: 'Low' as RiskLevel,
        tags: []
      };

      const entityAttr = h3EntityEngine.identifyAddress(cleanQuery);

      addNode({
        id: rootAddr.address,
        label: rootAddr.address.substring(0, 10) + '...',
        type: 'address',
        category: entityAttr.category,
        balanceSats: rootAddr.balanceSats,
        riskScore: entityAttr.riskScore,
        riskLevel: entityAttr.riskLevel,
        clusterId: rootAddr.clusterId,
        entityName: entityAttr.isAttributed ? entityAttr.entityName : undefined,
        isHighlighted: true
      });

      // Find all transactions connected to this address
      const txs = Array.from(dbStore.transactions.values()).filter(
        tx => tx.inputs.some(i => i.address === cleanQuery) || tx.outputs.some(o => o.address === cleanQuery)
      );

      for (const tx of txs) {
        const txNodeId = `tx_${tx.txid.substring(0, 12)}`;
        addNode({
          id: txNodeId,
          label: `Tx: ${tx.txid.substring(0, 8)}...`,
          type: 'transaction',
          amountSats: tx.totalInputSats,
          riskScore: tx.riskScore,
          riskLevel: tx.riskLevel,
          timestamp: tx.timestamp
        });

        // Add input connections
        tx.inputs.forEach(input => {
          if (!input.address.startsWith('Coinbase')) {
            const inEntity = h3EntityEngine.identifyAddress(input.address);
            addNode({
              id: input.address,
              label: input.address.substring(0, 10) + '...',
              type: 'address',
              category: inEntity.category,
              balanceSats: input.valueSats,
              riskScore: inEntity.riskScore,
              riskLevel: inEntity.riskLevel,
              entityName: inEntity.isAttributed ? inEntity.entityName : undefined
            });

            addEdge({
              id: `edge_${input.address}_to_${txNodeId}`,
              source: input.address,
              target: txNodeId,
              label: `${(input.valueSats / 1e8).toFixed(4)} BTC`,
              type: 'input',
              amountSats: input.valueSats,
              txid: tx.txid
            });
          }
        });

        // Add output connections
        tx.outputs.forEach(output => {
          const outEntity = h3EntityEngine.identifyAddress(output.address);
          addNode({
            id: output.address,
            label: output.address.substring(0, 10) + '...',
            type: 'address',
            category: outEntity.category,
            balanceSats: output.valueSats,
            riskScore: outEntity.riskScore,
            riskLevel: outEntity.riskLevel,
            entityName: outEntity.isAttributed ? outEntity.entityName : undefined
          });

          addEdge({
            id: `edge_${txNodeId}_to_${output.address}`,
            source: txNodeId,
            target: output.address,
            label: `${(output.valueSats / 1e8).toFixed(4)} BTC`,
            type: output.isChangeCandidate ? 'change' : 'output',
            amountSats: output.valueSats,
            txid: tx.txid
          });
        });
      }
    } else if (queryType === 'transaction') {
      const tx = dbStore.transactions.get(cleanQuery.toLowerCase());
      if (tx) {
        const txNodeId = `tx_${tx.txid.substring(0, 12)}`;
        addNode({
          id: txNodeId,
          label: `Tx: ${tx.txid.substring(0, 10)}...`,
          type: 'transaction',
          amountSats: tx.totalInputSats,
          riskScore: tx.riskScore,
          riskLevel: tx.riskLevel,
          timestamp: tx.timestamp,
          isHighlighted: true
        });

        tx.inputs.forEach(input => {
          const inEntity = h3EntityEngine.identifyAddress(input.address);
          addNode({
            id: input.address,
            label: input.address.substring(0, 10) + '...',
            type: 'address',
            category: inEntity.category,
            balanceSats: input.valueSats,
            riskScore: inEntity.riskScore,
            riskLevel: inEntity.riskLevel,
            entityName: inEntity.isAttributed ? inEntity.entityName : undefined
          });

          addEdge({
            id: `edge_${input.address}_to_${txNodeId}`,
            source: input.address,
            target: txNodeId,
            label: `${(input.valueSats / 1e8).toFixed(4)} BTC`,
            type: 'input',
            amountSats: input.valueSats,
            txid: tx.txid
          });
        });

        tx.outputs.forEach(output => {
          const outEntity = h3EntityEngine.identifyAddress(output.address);
          addNode({
            id: output.address,
            label: output.address.substring(0, 10) + '...',
            type: 'address',
            category: outEntity.category,
            balanceSats: output.valueSats,
            riskScore: outEntity.riskScore,
            riskLevel: outEntity.riskLevel,
            entityName: outEntity.isAttributed ? outEntity.entityName : undefined
          });

          addEdge({
            id: `edge_${txNodeId}_to_${output.address}`,
            source: txNodeId,
            target: output.address,
            label: `${(output.valueSats / 1e8).toFixed(4)} BTC`,
            type: output.isChangeCandidate ? 'change' : 'output',
            amountSats: output.valueSats,
            txid: tx.txid
          });
        });
      }
    } else if (queryType === 'cluster') {
      const cls = dbStore.clusters.get(cleanQuery);
      if (cls) {
        addNode({
          id: cls.id,
          label: cls.label,
          type: 'cluster',
          category: cls.entityCategory,
          balanceSats: cls.currentBalanceSats,
          riskScore: cls.riskScore,
          riskLevel: cls.riskLevel,
          isHighlighted: true
        });

        cls.addresses.forEach(addr => {
          addNode({
            id: addr,
            label: addr.substring(0, 10) + '...',
            type: 'address',
            category: cls.entityCategory,
            clusterId: cls.id,
            riskScore: cls.riskScore,
            riskLevel: cls.riskLevel
          });

          addEdge({
            id: `edge_${cls.id}_to_${addr}`,
            source: cls.id,
            target: addr,
            label: 'Member',
            type: 'co_spend',
            confidence: cls.confidence
          });
        });
      }
    }

    return {
      nodes: Array.from(nodesMap.values()),
      edges: Array.from(edgesMap.values()),
      metadata: {
        nodeCount: nodesMap.size,
        edgeCount: edgesMap.size,
        rootQuery: cleanQuery,
        queryType,
        depth
      }
    };
  }
}

export const graphEngine = new ForensicGraphEngine();
