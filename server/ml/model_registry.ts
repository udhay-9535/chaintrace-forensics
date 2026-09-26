import { MLModelRegistryEntry, HumanInTheLoopReviewItem } from '../types';

export class ModelRegistryEngine {
  private models: MLModelRegistryEntry[] = [];
  private reviewQueue: HumanInTheLoopReviewItem[] = [];

  constructor() {
    this.initModels();
    this.initReviewQueue();
  }

  private initModels() {
    this.models = [
      {
        modelId: 'mdl_gnn_graph_v34',
        modelName: 'ChainGraph-GNN-v3.4',
        version: 'v3.4.2',
        architecture: 'Graph Neural Network (GNN)',
        trainingCorpusTier: '15B Sampled Corpus (250M Sampled Subgraphs / 1.4B Directed Edges)',
        trainingDate: '2026-08-15T12:00:00Z',
        featuresUsed: [
          'feat_tx_velocity_1h',
          'feat_entity_sanction_exposure_hops',
          'feat_cluster_co_spend_degree',
          'feat_pagerank_centrality_score',
          'feat_mixer_flow_taint_score'
        ],
        metrics: {
          precision: 0.964,
          recall: 0.948,
          f1Score: 0.956,
          rocAuc: 0.982,
          clusterPurity: 0.978,
          falseMergeRate: 0.008,
          falseSplitRate: 0.014,
          inferenceLatencyP99Ms: 4.8
        },
        status: 'Production',
        driftStatus: 'STABLE (Drift < 0.8%)',
        driftScore: 0.004,
        deployedAt: '2026-08-18T00:00:00Z',
        approvedBy: 'Principal AI Architect / Lead Forensic Reviewer',
        limitations: [
          'Trained primarily on UTXO blockchain graphs (Bitcoin, Litecoin); requires transfer learning fine-tuning for account-based models (Ethereum, Solana).',
          'High CoinJoin mixing complexity with >50 equal-value outputs exhibits elevated inference uncertainty.'
        ]
      },
      {
        modelId: 'mdl_risk_transformer_v21',
        modelName: 'RiskTransformer-Temporal-v2.1',
        version: 'v2.1.0',
        architecture: 'Temporal Transformer',
        trainingCorpusTier: '15B Sampled Corpus (120M Temporal Sequences / 48-Month Historical Backtesting)',
        trainingDate: '2026-08-10T08:30:00Z',
        featuresUsed: [
          'feat_tx_velocity_1h',
          'feat_peel_chain_ratio',
          'feat_address_active_lifespan_days',
          'feat_mixer_flow_taint_score'
        ],
        metrics: {
          precision: 0.952,
          recall: 0.939,
          f1Score: 0.945,
          rocAuc: 0.976,
          inferenceLatencyP99Ms: 3.2
        },
        status: 'Production',
        driftStatus: 'STABLE (Drift < 0.8%)',
        driftScore: 0.006,
        deployedAt: '2026-08-12T14:00:00Z',
        approvedBy: 'Chief ML Officer',
        limitations: [
          'Sudden regime shifts in miner pool transaction construction templates can temporarily elevate novelty scores before retune.'
        ]
      },
      {
        modelId: 'mdl_h1_ensemble_v40',
        modelName: 'UnionFind-Heuristic-Heur-v4.0',
        version: 'v4.0.1',
        architecture: 'Union-Find Heuristic Ensemble',
        trainingCorpusTier: '15B Deterministic Graph (Complete 15.4B Record UTXO Validation Testbench)',
        trainingDate: '2026-08-20T00:00:00Z',
        featuresUsed: [
          'feat_cluster_co_spend_degree',
          'script_type_compatibility',
          'locktime_fingerprint_matching'
        ],
        metrics: {
          precision: 0.988,
          recall: 0.972,
          f1Score: 0.980,
          clusterPurity: 0.994,
          falseMergeRate: 0.003,
          falseSplitRate: 0.009,
          inferenceLatencyP99Ms: 1.4
        },
        status: 'Production',
        driftStatus: 'STABLE (Drift < 0.8%)',
        driftScore: 0.001,
        deployedAt: '2026-08-22T10:00:00Z',
        approvedBy: 'Lead Cryptographic Architect',
        limitations: [
          'Explicitly ignores CoinJoin transactions identified by standard equal-output heuristics to avoid massive sybil cluster pollution.'
        ]
      },
      {
        modelId: 'mdl_contrastive_node_v12',
        modelName: 'Contrastive-EntityResolver-v1.2',
        version: 'v1.2-candidate',
        architecture: 'Contrastive Node Embedding',
        trainingCorpusTier: '15B Sampled Corpus (15M Verified Entities & Clustering Anchor Labels)',
        trainingDate: '2026-08-26T16:00:00Z',
        featuresUsed: [
          'feat_pagerank_centrality_score',
          'feat_entity_sanction_exposure_hops',
          'feat_tx_velocity_1h'
        ],
        metrics: {
          precision: 0.924,
          recall: 0.908,
          f1Score: 0.916,
          rocAuc: 0.942,
          inferenceLatencyP99Ms: 7.2
        },
        status: 'Validation',
        driftStatus: 'MONITORING',
        driftScore: 0.018,
        limitations: [
          'Candidate entity matching only; strictly prohibited from automatic confirmation without Human-In-The-Loop analyst sign-off.'
        ]
      }
    ];
  }

  private initReviewQueue() {
    this.reviewQueue = [
      {
        id: 'hitl_001',
        targetType: 'cluster_merge',
        targetIdentifier: 'Cluster cls_darkmarket_hydra_core (#cls_hydra_09)',
        modelSuggestion: {
          modelId: 'mdl_gnn_graph_v34',
          modelVersion: 'v3.4.2',
          suggestion: 'Candidate merge with cluster cls_sub_relay_49 (14 addresses) based on identical peel-chain locktime fingerprints.',
          confidence: 0.88,
          supportingSignals: [
            'Simultaneous spending of 4 UTXOs at Block #859110',
            'Identical nLockTime sequence numbers (0xfffffffe)',
            'P2WPKH Bech32 witness script type match'
          ]
        },
        status: 'PENDING_ANALYST',
        addedToTrainingSet: false,
        createdAt: '2026-08-28T07:30:00Z'
      },
      {
        id: 'hitl_002',
        targetType: 'entity_attribution',
        targetIdentifier: 'Address bc1qa38d9f10928a883e02049c819f20',
        modelSuggestion: {
          modelId: 'mdl_contrastive_node_v12',
          modelVersion: 'v1.2-candidate',
          suggestion: 'Classify as candidate OTC Brokerage hot wallet affiliated with Eastern European OTC Desk.',
          confidence: 0.84,
          supportingSignals: [
            'High velocity round-number settlements (10.0, 25.0, 50.0 BTC)',
            'Direct 1-hop deposit to Binance cold storage cluster',
            'No interaction with known privacy mixers'
          ]
        },
        status: 'PENDING_ANALYST',
        addedToTrainingSet: false,
        createdAt: '2026-08-28T08:45:00Z'
      }
    ];
  }

  public getModels(): MLModelRegistryEntry[] {
    return this.models;
  }

  public getReviewQueue(): HumanInTheLoopReviewItem[] {
    return this.reviewQueue;
  }

  public recordAnalystDecision(id: string, decision: 'ACCEPTED' | 'REJECTED' | 'UNCERTAIN', analystName: string, reason: string): { success: boolean; item?: HumanInTheLoopReviewItem } {
    const item = this.reviewQueue.find(i => i.id === id);
    if (!item) return { success: false };

    item.status = decision;
    item.analystDecision = {
      analystName,
      decision,
      reason,
      timestamp: new Date().toISOString()
    };
    item.addedToTrainingSet = decision !== 'UNCERTAIN';

    return { success: true, item };
  }
}

export const modelRegistryEngine = new ModelRegistryEngine();
