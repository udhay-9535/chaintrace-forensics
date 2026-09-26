import { DataLineageGraph } from '../types';

export class DataLineageEngine {
  public getLineageGraph(): DataLineageGraph {
    return {
      nodes: [
        {
          id: 'lin_raw_p2p',
          name: 'P2P Blockchain Ingest Spool',
          type: 'RAW_INGEST',
          processingTimeMs: 12,
          recordVolume: '15.4B Records',
          version: 'Bitcoin Core v28.0'
        },
        {
          id: 'lin_parquet_lake',
          name: 'Parquet Columnar Data Lake',
          type: 'PARQUET_LAKE',
          processingTimeMs: 45,
          recordVolume: '142.8 TB Storage',
          version: 'Apache Iceberg / Parquet v3.2'
        },
        {
          id: 'lin_normalizer',
          name: 'Schema Validator & Deduplicator',
          type: 'NORMALIZER',
          processingTimeMs: 18,
          recordVolume: '14.98B Normalized TXs',
          version: 'ChainTrace Normalizer v4.1'
        },
        {
          id: 'lin_h1_cluster',
          name: 'H1 Multi-Input Clustering Engine',
          type: 'HEURISTIC_H1',
          processingTimeMs: 34,
          recordVolume: '185M Clusters',
          version: 'Union-Find Parallel v4.0'
        },
        {
          id: 'lin_feat_store',
          name: 'Real-Time Feature Store',
          type: 'FEATURE_CALC',
          processingTimeMs: 8,
          recordVolume: '350M Feature Vectors',
          version: 'Feature Engine v2.4'
        },
        {
          id: 'lin_risk_engine',
          name: 'Streaming ML Risk & Anomaly Detector',
          type: 'RISK_SCORING',
          processingTimeMs: 6,
          recordVolume: 'Sub-millisecond Scoring',
          version: 'GNN Risk Ensemble v3.4'
        },
        {
          id: 'lin_dossier',
          name: 'Forensic Dossier & Evidence Vault',
          type: 'REPORT_DOSSIER',
          processingTimeMs: 120,
          recordVolume: 'Cryptographically Verified',
          version: 'ChainTrace Evidence v1.0'
        }
      ],
      edges: [
        { from: 'lin_raw_p2p', to: 'lin_parquet_lake', transformation: 'ZSTD Columnar Compression & S3 Sink', latencyMs: 25 },
        { from: 'lin_parquet_lake', to: 'lin_normalizer', transformation: 'BIP-141 / SegWit / Taproot Script Decoding', latencyMs: 14 },
        { from: 'lin_normalizer', to: 'lin_h1_cluster', transformation: 'Multi-Input Co-Spending Graph Resolution', latencyMs: 32 },
        { from: 'lin_normalizer', to: 'lin_feat_store', transformation: 'Windowed Aggregations & Velocity Computation', latencyMs: 8 },
        { from: 'lin_h1_cluster', to: 'lin_feat_store', transformation: 'Cluster Topology & Co-Spend Degree Metrics', latencyMs: 6 },
        { from: 'lin_feat_store', to: 'lin_risk_engine', transformation: 'Real-Time Online ML Inference', latencyMs: 4 },
        { from: 'lin_risk_engine', to: 'lin_dossier', transformation: 'Evidence Assembly & Analyst Attestation', latencyMs: 50 }
      ]
    };
  }
}

export const dataLineageEngine = new DataLineageEngine();
