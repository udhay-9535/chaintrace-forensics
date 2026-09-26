import {
  BitcoinBlock,
  BitcoinTransaction,
  BitcoinAddress,
  Cluster,
  Entity,
  InvestigationCase,
  CaseEvidenceItem,
  CaseNote,
  ForensicReport,
  AuditLog,
  DataSourceStatus,
  SystemHealthMetrics,
  ForensicGraphData,
  FundFlowAnalysisResult,
  AddressRiskProfile,
  User
} from '../types';

const API_BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    },
    ...options
  });

  const json = await response.json();
  if (!response.ok || json.success === false) {
    const errorMsg = json.error?.message || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }
  return json.data as T;
}

export const api = {
  // System & Health
  getHealthMetrics: () => fetchJson<SystemHealthMetrics>('/system/health'),
  getDataSources: () => fetchJson<DataSourceStatus[]>('/system/data-sources'),
  testDataSource: (id: string) => fetchJson<{ connected: boolean; latencyMs: number; dataSource: DataSourceStatus }>(`/system/data-sources/${id}/test`, { method: 'POST' }),
  getAuditLogs: () => fetchJson<AuditLog[]>('/system/audit-logs'),

  // Global Search
  search: (query: string) => fetchJson<{ query: string; count: number; results: any[] }>(`/search?q=${encodeURIComponent(query)}`),

  // Blockchain Data
  getLatestBlock: () => fetchJson<BitcoinBlock>('/blocks/latest'),
  getBlocks: () => fetchJson<BitcoinBlock[]>('/blocks'),
  getBlock: (heightOrHash: string | number) => fetchJson<BitcoinBlock>(`/blocks/${heightOrHash}`),
  getTransactions: () => fetchJson<BitcoinTransaction[]>('/transactions'),
  getTransaction: (txid: string) => fetchJson<BitcoinTransaction & { h1Analysis?: any; h2Analysis?: any }>(`/transactions/${txid}`),
  getAddress: (address: string) => fetchJson<BitcoinAddress & { entityAttribution?: any; riskProfile?: AddressRiskProfile; recentTransactions?: BitcoinTransaction[] }>(`/addresses/${address}`),
  getAddressTransactions: (address: string, limit: number = 25) => fetchJson<BitcoinTransaction[]>(`/addresses/${address}/transactions?limit=${limit}`),

  // Forensics & Heuristics
  getClusters: () => fetchJson<Cluster[]>('/clusters'),
  getCluster: (id: string) => fetchJson<Cluster>(`/clusters/${id}`),
  runClustering: () => fetchJson<{ clusterCount: number; clusters: Cluster[] }>('/analysis/cluster', { method: 'POST' }),
  getEntities: (category?: string) => fetchJson<Entity[]>(`/entities${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  getEntity: (id: string) => fetchJson<Entity>(`/entities/${id}`),
  traceFundFlow: (
    sourceOrParams: string | {
      source: string;
      destination?: string;
      maxHops?: number;
      methodology?: string;
      flowMode?: 'point_to_point' | 'forward_tree' | 'backward_provenance';
      minAmountSats?: number;
      includeChange?: boolean;
    },
    destination: string = '',
    maxHops: number = 5,
    methodology: string = 'FIFO Tracing'
  ) => {
    const payload = typeof sourceOrParams === 'object'
      ? sourceOrParams
      : { source: sourceOrParams, destination, maxHops, methodology };
    return fetchJson<FundFlowAnalysisResult>('/analysis/fund-flow', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  getAddressRisk: (address: string) => fetchJson<AddressRiskProfile>(`/analysis/risk/${encodeURIComponent(address)}`),
  getGraphData: (query: string, depth: number = 2, maxNodes: number = 100) => 
    fetchJson<ForensicGraphData>(`/graph?q=${encodeURIComponent(query)}&depth=${depth}&maxNodes=${maxNodes}`),

  // Cases & Evidence
  getCases: () => fetchJson<InvestigationCase[]>('/investigations'),
  getCase: (id: string) => fetchJson<{ case: InvestigationCase; evidence: CaseEvidenceItem[]; notes: CaseNote[]; reports: ForensicReport[] }>(`/investigations/${id}`),
  createCase: (data: Partial<InvestigationCase>) => fetchJson<InvestigationCase>('/investigations', { method: 'POST', body: JSON.stringify(data) }),
  updateCase: (id: string, updates: Partial<InvestigationCase>) => fetchJson<InvestigationCase>(`/investigations/${id}`, { method: 'PATCH', body: JSON.stringify(updates) }),
  addEvidence: (caseId: string, evidence: { title: string; description: string; type: string; dataReference: string }) =>
    fetchJson<CaseEvidenceItem>(`/investigations/${caseId}/evidence`, { method: 'POST', body: JSON.stringify(evidence) }),
  addNote: (caseId: string, note: { content: string; tags?: string[] }) =>
    fetchJson<CaseNote>(`/investigations/${caseId}/notes`, { method: 'POST', body: JSON.stringify(note) }),

  // Reports
  getReports: () => fetchJson<ForensicReport[]>('/reports'),
  getReport: (id: string) => fetchJson<ForensicReport>(`/reports/${id}`),
  createReport: (reportData: Partial<ForensicReport>) => fetchJson<ForensicReport>('/reports', { method: 'POST', body: JSON.stringify(reportData) }),

  // Auth
  login: (email: string) => fetchJson<{ user: User; token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email }) }),
  getCurrentUser: () => fetchJson<User>('/auth/me'),

  // 15B Distributed Data Lake & Platform
  getDataLakeStatus: () => fetchJson<import('../types').DataLakeStatus>('/data-platform/lake/status'),
  getDataLakePartitions: (chain?: string, layer?: string) => 
    fetchJson<import('../types').DataLakePartition[]>(`/data-platform/lake/partitions?${chain ? `chain=${chain}&` : ''}${layer ? `layer=${layer}` : ''}`),

  // Real-Time Streaming & Ingestion
  getStreamingWorkers: () => fetchJson<import('../types').IngestionWorkerStatus[]>('/data-platform/streaming/workers'),
  getStreamingPipelines: () => fetchJson<import('../types').StreamingPipelineStatus[]>('/data-platform/streaming/pipelines'),
  getStreamingDlq: () => fetchJson<import('../types').DeadLetterRecord[]>('/data-platform/streaming/dlq'),
  retryDlqRecord: (id: string) => fetchJson<{ success: boolean; message: string }>(`/data-platform/streaming/dlq/${id}/retry`, { method: 'POST' }),

  // Feature Store
  getFeatures: () => fetchJson<import('../types').FeatureDefinition[]>('/data-platform/features'),
  getAddressFeatures: (address: string) => fetchJson<{ address: string; computedAt: string; features: Record<string, any> }>(`/data-platform/features/address/${encodeURIComponent(address)}`),

  // High-Speed OLAP Engine
  runOlapQuery: (queryReq: import('../types').OlapQueryRequest) => 
    fetchJson<import('../types').OlapQueryResult>('/data-platform/olap/query', { method: 'POST', body: JSON.stringify(queryReq) }),

  // Data Quality & Lineage
  getDataQualityReport: () => fetchJson<import('../types').DataQualityReport>('/data-platform/quality'),
  getDataLineage: () => fetchJson<import('../types').DataLineageGraph>('/data-platform/lineage'),

  // ML Ops & Model Registry (15B Strategy)
  getModels: () => fetchJson<import('../types').MLModelRegistryEntry[]>('/ml/models'),
  getHitlReviewQueue: () => fetchJson<import('../types').HumanInTheLoopReviewItem[]>('/ml/hitl/queue'),
  submitHitlDecision: (id: string, decision: 'ACCEPTED' | 'REJECTED' | 'UNCERTAIN', analystName?: string, reason?: string) =>
    fetchJson<import('../types').HumanInTheLoopReviewItem>(`/ml/hitl/${id}/decision`, {
      method: 'POST',
      body: JSON.stringify({ decision, analystName, reason })
    }),

  // Benchmark Lab
  getBenchmarkHistory: () => fetchJson<import('../types').BenchmarkRunResult[]>('/benchmarks/history'),
  runBenchmark: (scaleTier: import('../types').BenchmarkScaleTier, workersCount?: number) =>
    fetchJson<import('../types').BenchmarkRunResult>('/benchmarks/run', {
      method: 'POST',
      body: JSON.stringify({ scaleTier, workersCount })
    }),

  // AI Investigation Copilot
  getCopilotRagDocs: () => fetchJson<import('../types').CopilotKnowledgeDoc[]>('/ai/copilot/rag-docs'),
  queryCopilot: (req: import('../types').CopilotQueryRequest) =>
    fetchJson<import('../types').CopilotQueryResponse>('/ai/copilot/query', {
      method: 'POST',
      body: JSON.stringify(req)
    }),

  // Pattern Recognition & AML Typologies
  getPatternOverview: () => fetchJson<import('../types').PatternRecognitionOverview>('/patterns/overview'),
  getPatterns: (type?: string) => fetchJson<import('../types').ForensicPatternAlert[]>(`/patterns${type ? `?type=${type}` : ''}`),
  getPattern: (id: string) => fetchJson<import('../types').ForensicPatternAlert>(`/patterns/${id}`),
  scanPattern: (target: string) => fetchJson<{ query: string; matchCount: number; matches: import('../types').ForensicPatternAlert[] }>('/patterns/scan', {
    method: 'POST',
    body: JSON.stringify({ target })
  }),
  refreshPatterns: () => fetchJson<import('../types').PatternRecognitionOverview>('/patterns/refresh', { method: 'POST' })
};
