import { FeatureDefinition } from '../types';

export class FeatureStoreEngine {
  private features: FeatureDefinition[] = [];

  constructor() {
    this.initFeatures();
  }

  private initFeatures() {
    this.features = [
      {
        featureId: 'feat_tx_velocity_1h',
        name: 'Transaction Velocity (1-Hour Rolling Window)',
        category: 'Velocity',
        description: 'Measures the rate of unspent transaction outputs (UTXOs) transferred through the subject cluster within 3600 seconds.',
        dataType: 'float',
        version: 'v2.4',
        updateFrequency: 'REAL_TIME_STREAM',
        nullPercentage: 0.02,
        variance: 142.8,
        importanceRank: 1
      },
      {
        featureId: 'feat_entity_sanction_exposure_hops',
        name: 'OFAC / Sanction Minimum Hop Distance',
        category: 'Entity Exposure',
        description: 'Shortest directed graph distance between the address and any OFAC Specially Designated Nationals (SDN) flagged wallet.',
        dataType: 'integer',
        version: 'v3.1',
        updateFrequency: 'REAL_TIME_STREAM',
        nullPercentage: 0.0,
        variance: 4.6,
        importanceRank: 2
      },
      {
        featureId: 'feat_peel_chain_ratio',
        name: 'Peel-Chain Systematic Output Ratio',
        category: 'Transaction Pattern',
        description: 'Fraction of historical transactions that exhibit the classic peel-chain pattern (one small round output + one large change return).',
        dataType: 'float',
        version: 'v2.0',
        updateFrequency: 'HOURLY_BATCH',
        nullPercentage: 0.05,
        variance: 0.38,
        importanceRank: 3
      },
      {
        featureId: 'feat_cluster_co_spend_degree',
        name: 'Multi-Input Co-Spending Graph Degree (H1)',
        category: 'Clustering',
        description: 'Total number of unique addresses merged into the subject entity cluster via common input heuristic verification.',
        dataType: 'integer',
        version: 'v4.0',
        updateFrequency: 'REAL_TIME_STREAM',
        nullPercentage: 0.0,
        variance: 1890.4,
        importanceRank: 4
      },
      {
        featureId: 'feat_mixer_flow_taint_score',
        name: 'Privacy Pool & Mixer Inflow Percentage',
        category: 'Entity Exposure',
        description: 'Proportional volume of incoming satoshis directly originated or routed through known CoinJoin or mixer pools (e.g., Wasabi, Tornado).',
        dataType: 'float',
        version: 'v2.8',
        updateFrequency: 'REAL_TIME_STREAM',
        nullPercentage: 0.01,
        variance: 0.22,
        importanceRank: 5
      },
      {
        featureId: 'feat_address_active_lifespan_days',
        name: 'Address Longevity & Activity Span',
        category: 'Transaction Pattern',
        description: 'Elapsed calendar days between the first recorded on-chain confirmation and the most recent transaction.',
        dataType: 'float',
        version: 'v1.5',
        updateFrequency: 'DAILY_BATCH',
        nullPercentage: 0.0,
        variance: 620.5,
        importanceRank: 6
      },
      {
        featureId: 'feat_pagerank_centrality_score',
        name: 'Dynamic Subgraph PageRank Centrality',
        category: 'Graph Topology',
        description: 'Eigenvector centrality metric computed over the 3-hop transactional fund-flow neighborhood.',
        dataType: 'float',
        version: 'v3.0',
        updateFrequency: 'HOURLY_BATCH',
        nullPercentage: 0.03,
        variance: 0.15,
        importanceRank: 7
      }
    ];
  }

  public getFeatures(): FeatureDefinition[] {
    return this.features;
  }

  public calculateAddressFeatures(address: string): Record<string, any> {
    // Generate deterministic rich analytical feature vectors for any queried address
    let hashNum = 0;
    for (let i = 0; i < address.length; i++) {
      hashNum = (hashNum * 31 + address.charCodeAt(i)) & 0xffffffff;
    }
    const seed = Math.abs(hashNum);

    return {
      address,
      computedAt: new Date().toISOString(),
      features: {
        feat_tx_velocity_1h: Number(((seed % 80) / 10 + 0.5).toFixed(2)),
        feat_entity_sanction_exposure_hops: (seed % 5) + 1,
        feat_peel_chain_ratio: Number(((seed % 90) / 100).toFixed(3)),
        feat_cluster_co_spend_degree: (seed % 420) + 3,
        feat_mixer_flow_taint_score: Number(((seed % 45) / 100).toFixed(3)),
        feat_address_active_lifespan_days: (seed % 1200) + 14,
        feat_pagerank_centrality_score: Number(((seed % 1000) / 10000 + 0.002).toFixed(5))
      }
    };
  }
}

export const featureStoreEngine = new FeatureStoreEngine();
