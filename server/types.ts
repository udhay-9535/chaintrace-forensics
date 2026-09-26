// Shared Forensic and Blockchain Type Definitions

export type AddressType = 'P2PKH' | 'P2SH' | 'P2WPKH' | 'P2WSH' | 'P2TR' | 'Unknown';

export type EntityCategory = 
  | 'Exchange' 
  | 'Mining Pool' 
  | 'Payment Service' 
  | 'Wallet Service' 
  | 'Mixer' 
  | 'Scam' 
  | 'Ransomware' 
  | 'Marketplace' 
  | 'Merchant' 
  | 'DeFi' 
  | 'Bridge' 
  | 'Government/Seized'
  | 'Unknown' 
  | 'Other';

export type RiskLevel = 'Low' | 'Moderate' | 'Elevated' | 'High' | 'Critical';
export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'VERIFIED';
export type CaseStatus = 'Open' | 'In Progress' | 'Under Review' | 'Closed' | 'Archived';
export type CasePriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type UserRole = 'Admin' | 'Analyst' | 'Viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  agency?: string;
  badgeNumber?: string;
  avatarUrl?: string;
}

export interface BitcoinAddress {
  address: string;
  addressType: AddressType;
  txCount: number;
  totalReceivedSats: number;
  totalSentSats: number;
  balanceSats: number;
  firstSeenTimestamp?: number;
  lastSeenTimestamp?: number;
  clusterId?: string;
  clusterLabel?: string;
  entityId?: string;
  entityName?: string;
  entityCategory?: EntityCategory;
  entityConfidence?: ConfidenceLevel;
  riskScore: number;
  riskLevel: RiskLevel;
  tags: string[];
  isCoinbaseOutput?: boolean;
}

export interface TxInput {
  txid: string;
  vout: number;
  address: string;
  valueSats: number;
  scriptType?: AddressType;
  coinbase?: boolean;
  clusterId?: string;
  entityName?: string;
}

export interface TxOutput {
  address: string;
  valueSats: number;
  scriptType: AddressType;
  vout: number;
  isSpent?: boolean;
  spentTxid?: string;
  isChangeCandidate?: boolean;
  changeConfidence?: number;
  changeEvidence?: string[];
  entityName?: string;
}

export interface BitcoinTransaction {
  txid: string;
  blockHeight: number;
  blockHash?: string;
  timestamp: number;
  confirmations: number;
  sizeBytes: number;
  vsizeBytes: number;
  weight: number;
  feeSats: number;
  feerateSatVb: number;
  version: number;
  locktime: number;
  inputs: TxInput[];
  outputs: TxOutput[];
  totalInputSats: number;
  totalOutputSats: number;
  h1Triggered: boolean;
  h1Confidence?: ConfidenceLevel;
  h1InputAddresses?: string[];
  h2ChangeCandidate?: {
    address: string;
    confidencePercent: number;
    signals: {
      freshness: boolean;
      scriptTypeMatch: boolean;
      valueHeuristic: boolean;
      positionAnalysis: boolean;
      addressReuseDetected: boolean;
    };
    explanation: string;
  };
  riskScore: number;
  riskLevel: RiskLevel;
}

export interface BitcoinBlock {
  height: number;
  hash: string;
  prevHash: string;
  merkleRoot: string;
  timestamp: number;
  txCount: number;
  sizeBytes: number;
  weight: number;
  difficulty: number;
  nonce: number;
  minerName?: string;
  minerPool?: string;
  rewardSats: number;
  totalFeesSats: number;
  transactionsPreview?: string[];
}

export interface Cluster {
  id: string;
  label: string;
  addressCount: number;
  totalReceivedSats: number;
  totalSentSats: number;
  currentBalanceSats: number;
  firstSeenTimestamp: number;
  lastSeenTimestamp: number;
  addresses: string[];
  coSpendingTxids: string[];
  primaryEntityId?: string;
  primaryEntityName?: string;
  entityCategory?: EntityCategory;
  confidence: ConfidenceLevel;
  heuristic: string;
  notes?: string;
  riskScore: number;
  riskLevel: RiskLevel;
}

export interface Entity {
  id: string;
  name: string;
  category: EntityCategory;
  description: string;
  website?: string;
  jurisdiction?: string;
  isVerified: boolean;
  riskLevel: RiskLevel;
  riskScore: number;
  addressCount: number;
  addresses: string[];
  clusters: string[];
  tags: string[];
  source: string;
  lastVerifiedDate: string;
  notes?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'address' | 'transaction' | 'cluster' | 'entity';
  category?: EntityCategory;
  balanceSats?: number;
  amountSats?: number;
  riskScore?: number;
  riskLevel?: RiskLevel;
  clusterId?: string;
  entityName?: string;
  timestamp?: number;
  isHighlighted?: boolean;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type: 'input' | 'output' | 'co_spend' | 'change' | 'fund_flow' | 'entity_member';
  amountSats?: number;
  txid?: string;
  timestamp?: number;
  confidence?: ConfidenceLevel;
  heuristic?: string;
}

export interface ForensicGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  metadata: {
    nodeCount: number;
    edgeCount: number;
    rootQuery: string;
    queryType: string;
    depth: number;
  };
}

export interface FundFlowHop {
  hopNumber: number;
  txid: string;
  fromAddress: string;
  toAddress: string;
  amountSats: number;
  timestamp: number;
  relationshipType: 'direct_payment' | 'change_return' | 'peel_hop' | 'mixer_input' | 'consolidation';
  exposureType: 'Direct Exposure' | 'Indirect Exposure (1-Hop)' | 'Indirect Exposure (Multi-Hop)';
  confidence: ConfidenceLevel;
  fromEntityName?: string;
  toEntityName?: string;
  fromClusterLabel?: string;
  toClusterLabel?: string;
  feeSats?: number;
  isChange?: boolean;
  taintScore?: number;
  hopTaintPercent?: number;
  blockHeight?: number;
}

export interface FundFlowNode {
  id: string;
  label: string;
  address: string;
  entity?: string;
  category?: string;
  riskScore: number;
  depth: number;
  volumeSats: number;
  isChange?: boolean;
  isOrigin?: boolean;
  isTarget?: boolean;
}

export interface FundFlowLink {
  source: string;
  target: string;
  valueSats: number;
  txid: string;
  taintPercent: number;
  isChange?: boolean;
  hopIndex: number;
  timestamp: number;
}

export interface FundFlowAnalysisResult {
  source: string;
  destination: string;
  methodology: 'FIFO Tracing' | 'Proportional Flow' | 'Direct Exposure' | 'Hop-Based Graph Search' | 'CoinJoin Isolation' | 'Taint-In-First';
  flowMode?: 'point_to_point' | 'forward_tree' | 'backward_provenance';
  totalSourceOutflowSats: number;
  totalDestinationInflowSats: number;
  tracedVolumeSats: number;
  shortestPathHops: number;
  pathsFound: FundFlowHop[][];
  hops?: FundFlowHop[];
  taintPercentage: number;
  sourceEntity?: string;
  destinationEntity?: string;
  intermediaryEntities?: string[];
  treeNodes?: FundFlowNode[];
  treeLinks?: FundFlowLink[];
  decayCurve?: Array<{ hop: number; taintPercentage: number; volumeSats: number; entityCount: number }>;
  riskAssessment: {
    sourceRisk: number;
    destinationRisk: number;
    compositeRiskScore: number;
    exposureLevel: string;
    explanation: string;
  };
  limitations: string[];
}

export interface RiskContributor {
  factor: string;
  points: number;
  description: string;
  category: 'Entity Exposure' | 'Transaction Pattern' | 'Clustering' | 'Velocity' | 'Anonymity Tools';
}

export interface AddressRiskProfile {
  address: string;
  score: number;
  level: RiskLevel;
  contributors: RiskContributor[];
  methodology: string;
  lastCalculated: number;
  explainability: string[];
}

export interface InvestigationCase {
  id: string;
  caseNumber: string;
  title: string;
  description: string;
  status: CaseStatus;
  priority: CasePriority;
  investigatorId: string;
  investigatorName: string;
  tags: string[];
  targetEntities: string[];
  targetAddresses: string[];
  targetTxids: string[];
  targetClusters: string[];
  createdAt: string;
  updatedAt: string;
  notesCount: number;
  evidenceCount: number;
  reportsCount: number;
}

export interface CaseEvidenceItem {
  id: string;
  caseId: string;
  type: 'transaction' | 'address' | 'cluster' | 'entity' | 'graph_snapshot' | 'analyst_note' | 'external_record';
  title: string;
  description: string;
  dataReference: string;
  contentData?: any;
  sha256Checksum: string;
  addedBy: string;
  createdAt: string;
  verified: boolean;
}

export interface CaseNote {
  id: string;
  caseId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

export interface ForensicReport {
  id: string;
  caseId?: string;
  reportNumber: string;
  title: string;
  classification: 'CONFIDENTIAL' | 'LAW ENFORCEMENT SENSITIVE' | 'PUBLIC RESEARCH' | 'INTERNAL AUDIT';
  author: string;
  agency?: string;
  targetQuery: string;
  targetType: 'address' | 'transaction' | 'cluster' | 'case';
  createdAt: string;
  executiveSummary: string;
  investigationScope: string;
  dataSources: string[];
  methodology: {
    h1MultiInputUsed: boolean;
    h2ChangeDetectionUsed: boolean;
    h3EntityAttributionUsed: boolean;
    flowTracingMethod: string;
    limitationsDisclaimer: string;
  };
  observedFacts: string[];
  heuristicInferences: {
    hypothesis: string;
    heuristic: string;
    confidence: ConfidenceLevel;
    evidence: string[];
  }[];
  riskEvaluation: {
    compositeScore: number;
    level: RiskLevel;
    flaggedEntities: string[];
    riskNarrative: string;
  };
  conclusions: string;
  analystSignOff: {
    analystName: string;
    badge: string;
    timestamp: string;
    digitalSignatureHash: string;
  };
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  userRole: UserRole;
  action: string;
  objectType: string;
  objectId: string;
  ipAddress: string;
  details: string;
}

export interface DataSourceStatus {
  id: string;
  name: string;
  providerType: 'Blockstream API' | 'Mempool.space API' | 'Bitcoin Core RPC' | 'Deterministic Forensics Index';
  endpoint: string;
  status: 'Online' | 'Degraded' | 'Offline';
  latencyMs: number;
  requestsTotal: number;
  requestsSuccessful: number;
  requestsFailed: number;
  lastSuccessfulSync: string;
  isPrimary: boolean;
  rateLimitStatus: string;
}

export interface SystemHealthMetrics {
  status: 'Healthy' | 'Degraded' | 'Critical';
  uptimeSeconds: number;
  activeProvider: string;
  isDemoMode: boolean;
  indexedBlocks: number;
  indexedTransactions: number;
  indexedAddresses: number;
  indexedClusters: number;
  knownEntities: number;
  activeCases: number;
  evidenceItemsCount: number;
  memoryUsageMb: number;
  avgQueryLatencyMs: number;
  cacheHitRatio: number;
  // 15B Data Platform Metrics
  totalCorpusRecordsEstimate?: number;
  ingestionRatePerSec?: number;
  streamProcessingLagMs?: number;
  olapScanThroughputMbs?: number;
}

// -------------------------------------------------------------
// 15 BILLION+ DISTRIBUTED DATA PLATFORM & DATA LAKE
// -------------------------------------------------------------
export type DataLakeLayer = 'RAW' | 'NORMALIZED' | 'VALIDATED' | 'ENRICHED' | 'ANALYTICAL';

export interface DataLakePartition {
  id: string;
  chain: 'bitcoin' | 'ethereum' | 'solana' | 'tron';
  dataType: 'blocks' | 'transactions' | 'inputs' | 'outputs' | 'addresses' | 'relationships' | 'entities';
  layer: DataLakeLayer;
  partitionKey: string; // e.g., 'date=2026-08/block_range=850000-860000'
  recordCount: number;
  sizeBytes: number;
  compression: 'ZSTD' | 'SNAPPY' | 'GZIP' | 'PARQUET_NATIVE';
  format: 'Apache Parquet' | 'Apache Iceberg' | 'Delta' | 'JSON_L';
  storageLocation: string; // e.g. s3://chaintrace-lake/bitcoin/transactions/
  checksum: string;
  createdAt: string;
  schemaVersion: string;
}

export interface DataLakeStatus {
  totalRecords: number;
  totalSizeTb: number;
  partitionCount: number;
  canonicalFormat: string;
  activeChains: string[];
  layers: {
    layer: DataLakeLayer;
    recordCount: number;
    sizeGb: number;
    status: 'OPTIMAL' | 'SYNCING' | 'VALIDATED';
  }[];
}

// -------------------------------------------------------------
// INGESTION & REAL-TIME STREAMING
// -------------------------------------------------------------
export interface IngestionWorkerStatus {
  workerId: string;
  name: string;
  status: 'ACTIVE' | 'IDLE' | 'BACKPRESSURE' | 'RETRYING' | 'DRAINING';
  currentBatch: string;
  recordsPerSecond: number;
  totalProcessed: number;
  checkpointHeight: number;
  lagSeconds: number;
  deadLetterCount: number;
  lastHeartbeat: string;
}

export interface StreamingPipelineStatus {
  pipeline: string;
  source: string;
  topic: string;
  consumerGroup: string;
  eventRate: number; // events/sec
  queueDepth: number;
  partitionLag: number;
  dlqDepth: number;
  isIdempotent: boolean;
  status: 'HEALTHY' | 'DEGRADED' | 'PAUSED';
}

export interface DeadLetterRecord {
  id: string;
  eventId: string;
  topic: string;
  payloadSnippet: string;
  errorReason: string;
  retryCount: number;
  maxRetries: number;
  timestamp: string;
  status: 'PENDING_REVIEW' | 'AUTO_RETRYING' | 'DISCARDED';
}

// -------------------------------------------------------------
// HIGH-SPEED OLAP & QUERY GOVERNANCE
// -------------------------------------------------------------
export interface OlapQueryRequest {
  sqlQuery?: string;
  filters?: {
    chain?: string;
    dateRange?: [string, string];
    blockRange?: [number, number];
    minValueSats?: number;
    maxValueSats?: number;
    entityCategory?: string;
    clusterId?: string;
    riskLevel?: RiskLevel;
  };
  limit?: number;
  cursor?: string;
  partitionPruning?: boolean;
}

export interface OlapQueryResult {
  queryId: string;
  executionTimeMs: number;
  rowsReturned: number;
  scannedRowsEstimate: number;
  scannedBytesEstimate: number;
  cacheHit: boolean;
  partitionPrunedRatio: number;
  columns: string[];
  rows: any[];
  nextCursor?: string;
  costGovernance: {
    estimatedScanTier: 'LIGHT (<10M)' | 'MEDIUM (10M-1B)' | 'HEAVY (1B-15B+)';
    scannedPartitions: number;
    queryCostCredits: number;
    isBudgetCompliant: boolean;
  };
}

// -------------------------------------------------------------
// FEATURE STORE
// -------------------------------------------------------------
export interface FeatureDefinition {
  featureId: string;
  name: string;
  category: 'Entity Exposure' | 'Transaction Pattern' | 'Clustering' | 'Velocity' | 'Graph Topology';
  description: string;
  dataType: 'float' | 'integer' | 'boolean' | 'vector' | 'string';
  version: string;
  updateFrequency: 'REAL_TIME_STREAM' | 'HOURLY_BATCH' | 'DAILY_BATCH';
  nullPercentage: number;
  variance: number;
  importanceRank: number;
}

// -------------------------------------------------------------
// ML / AI PIPELINE & MODEL REGISTRY (15B STRATEGY)
// -------------------------------------------------------------
export type ModelStatus = 'Production' | 'Validation' | 'Development' | 'Retired';

export interface MLModelRegistryEntry {
  modelId: string;
  modelName: string;
  version: string;
  architecture: 'Graph Neural Network (GNN)' | 'Temporal Transformer' | 'Union-Find Heuristic Ensemble' | 'Gradient Boosted Trees (LightGBM)' | 'Contrastive Node Embedding';
  trainingCorpusTier: string; // e.g. "15B Sampled Corpus (250M Nodes / 1.4B Edges)"
  trainingDate: string;
  featuresUsed: string[];
  metrics: {
    precision: number;
    recall: number;
    f1Score: number;
    rocAuc?: number;
    clusterPurity?: number;
    falseMergeRate?: number;
    falseSplitRate?: number;
    inferenceLatencyP99Ms: number;
  };
  status: ModelStatus;
  driftStatus: 'STABLE (Drift < 0.8%)' | 'MONITORING' | 'DRIFT_DETECTED';
  driftScore: number;
  deployedAt?: string;
  approvedBy?: string;
  limitations: string[];
}

export interface HumanInTheLoopReviewItem {
  id: string;
  targetType: 'cluster_merge' | 'entity_attribution' | 'risk_classification' | 'change_detection';
  targetIdentifier: string;
  modelSuggestion: {
    modelId: string;
    modelVersion: string;
    suggestion: string;
    confidence: number;
    supportingSignals: string[];
  };
  status: 'PENDING_ANALYST' | 'ACCEPTED' | 'REJECTED' | 'UNCERTAIN';
  analystDecision?: {
    analystName: string;
    decision: 'ACCEPTED' | 'REJECTED' | 'UNCERTAIN';
    reason: string;
    timestamp: string;
  };
  addedToTrainingSet: boolean;
  createdAt: string;
}

// -------------------------------------------------------------
// AI INVESTIGATION COPILOT & HYBRID RAG
// -------------------------------------------------------------
export interface CopilotKnowledgeDoc {
  id: string;
  title: string;
  category: 'METHODOLOGY' | 'OFAC_SANCTIONS' | 'REGULATORY_FRAMEWORK' | 'HEURISTIC_SPEC' | 'CASE_PRECEDENT';
  source: string;
  version: string;
  snippet: string;
  lastUpdated: string;
}

export interface CopilotQueryRequest {
  caseId?: string;
  userPrompt: string;
  contextMode?: 'CASE_AWARE' | 'GLOBAL_CORPUS' | 'GRAPH_FOCUSED';
  selectedSubject?: {
    type: 'address' | 'transaction' | 'cluster' | 'entity' | 'case';
    id: string;
  };
}

export interface CopilotResponsePart {
  type: 'FACT' | 'COMPUTED_RESULT' | 'INFERENCE' | 'UNKNOWN';
  text: string;
  provenance?: {
    source: string;
    blockHeight?: number;
    provider?: string;
    algorithm?: string;
    modelVersion?: string;
    confidence?: number;
  };
}

export interface CopilotQueryResponse {
  answerMarkdown: string;
  structuredSections: CopilotResponsePart[];
  suggestedActionQueries: string[];
  missingEvidenceSuggestions: string[];
  referencedEntities: string[];
  ragDocumentsUsed: string[];
  executionTimeMs: number;
}

// -------------------------------------------------------------
// BENCHMARK LAB (15B SCALE STRESS TESTING)
// -------------------------------------------------------------
export type BenchmarkScaleTier = '1M' | '10M' | '100M' | '1B' | '5B' | '10B' | '15B+';

export interface BenchmarkRunResult {
  id: string;
  scaleTier: BenchmarkScaleTier;
  recordsCount: number;
  workersCount: number;
  durationSeconds: number;
  throughputRecsPerSec: number;
  latencyP50Ms: number;
  latencyP95Ms: number;
  latencyP99Ms: number;
  memoryPeakGb: number;
  compressionRatio: number;
  cacheHitRatio: number;
  graphTraversalDepth4Ms: number;
  h1ClusteringRatePerSec: number;
  executedAt: string;
  status: 'COMPLETED' | 'BENCHMARKING' | 'QUEUED';
}

// -------------------------------------------------------------
// DATA QUALITY ENGINE & LINEAGE
// -------------------------------------------------------------
export interface DataQualityIssue {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'DUPLICATE_TX' | 'ORPHAN_INPUT' | 'INVALID_CHECKSUM' | 'TIMESTAMP_SKEW' | 'PROVIDER_DISCREPANCY' | 'BROKEN_EDGE';
  description: string;
  affectedCount: number;
  detectedAt: string;
  remediationStatus: 'AUTO_RESOLVED' | 'UNDER_REVIEW' | 'PATCH_APPLIED';
}

export interface DataQualityReport {
  overallScorePercent: number;
  totalRecordsAudited: number;
  totalIssuesCount: number;
  criticalIssuesCount: number;
  lastAuditTimestamp: string;
  ruleChecks: {
    ruleName: string;
    passed: boolean;
    errorRatePercent: number;
  }[];
  activeIssues: DataQualityIssue[];
}

export interface DataLineageNode {
  id: string;
  name: string;
  type: 'RAW_INGEST' | 'PARQUET_LAKE' | 'NORMALIZER' | 'HEURISTIC_H1' | 'FEATURE_CALC' | 'RISK_SCORING' | 'REPORT_DOSSIER';
  processingTimeMs: number;
  recordVolume: string;
  version: string;
}

export interface DataLineageEdge {
  from: string;
  to: string;
  transformation: string;
  latencyMs: number;
}

export interface DataLineageGraph {
  nodes: DataLineageNode[];
  edges: DataLineageEdge[];
}

// -------------------------------------------------------------
// SLO & RELIABILITY
// -------------------------------------------------------------
export interface ServiceLevelObjective {
  id: string;
  metric: string;
  target: string;
  actual: string;
  status: 'ACHIEVED' | 'AT_RISK' | 'BREACHED';
  timeframe: string;
  description: string;
}

// -------------------------------------------------------------
// PATTERN RECOGNITION & AML TYPOLOGIES
// -------------------------------------------------------------
export type PatternTypologyType = 
  | 'PEELING_CHAIN' 
  | 'MIXING_SERVICE' 
  | 'RAPID_FAN_OUT' 
  | 'FAN_IN_CONSOLIDATION' 
  | 'STRUCTURING_SMURFING' 
  | 'HIGH_VELOCITY_HOP' 
  | 'RANSOMWARE_DRAIN';

export interface PatternHopDetail {
  hopIndex: number;
  txid: string;
  timestamp: number;
  inputAddresses: string[];
  inputVolumeSats: number;
  spendOutputAddress: string;
  spendAmountSats: number;
  spendEntityType?: string;
  changeOutputAddress: string;
  changeAmountSats: number;
  isChangeSpent: boolean;
  nextTxid?: string;
  action: string;
  feeSats: number;
}

export interface MixingRoundDetail {
  txid: string;
  serviceName: string;
  inputCount: number;
  outputCount: number;
  equalDenomOutputsCount: number;
  equalDenomSats: number;
  anonymitySetSize: number;
  coordinatorFeeSats: number;
  entropyScore: number;
  observedTaintPercent: number;
}

export interface ForensicPatternAlert {
  id: string;
  patternType: PatternTypologyType;
  title: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  confidencePercent: number;
  detectionTimestamp: string;
  sourceAddress: string;
  destinationAddresses: string[];
  involvedEntities: string[];
  involvedAddresses: string[];
  involvedTransactions: string[];
  totalVolumeSats: number;
  hopCount: number;
  summary: string;
  indicators: string[];
  peelSteps?: PatternHopDetail[];
  mixingDetails?: MixingRoundDetail;
  fatfCategory: string;
  recommendedAction: string;
  riskScore: number;
}

export interface PatternTypologyStat {
  type: PatternTypologyType;
  label: string;
  description: string;
  activeAlertsCount: number;
  totalVolumeSats: number;
  avgConfidence: number;
  fatfReference: string;
  color: string;
  iconName: string;
}

export interface PatternRecognitionOverview {
  totalDetected: number;
  criticalCount: number;
  highCount: number;
  totalVolumeSats: number;
  typologies: PatternTypologyStat[];
  recentAlerts: ForensicPatternAlert[];
  analyzedTxCount: number;
  lastScannedAt: string;
}
