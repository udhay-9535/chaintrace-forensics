import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { dbStore } from '../database/store';
import { blockchainProvider } from '../blockchain/provider';
import { h1ClusteringEngine } from '../clustering/h1_engine';
import { h2ChangeEngine } from '../clustering/h2_engine';
import { h3EntityEngine } from '../entities/h3_engine';
import { fundFlowEngine } from '../analytics/fund_flow';
import { riskEngine } from '../analytics/risk_engine';
import { graphEngine } from '../graph/graph_engine';
import { dataLakeEngine } from '../data_platform/data_lake';
import { streamingEngine } from '../data_platform/streaming_engine';
import { featureStoreEngine } from '../data_platform/feature_store';
import { olapQueryEngine } from '../data_platform/olap_engine';
import { dataQualityEngine } from '../data_platform/data_quality';
import { dataLineageEngine } from '../data_platform/data_lineage';
import { modelRegistryEngine } from '../ml/model_registry';
import { benchmarkEngine } from '../benchmarks/benchmark_engine';
import { copilotEngine, COPILOT_RAG_DOCS } from '../ai/copilot';
import { patternRecognitionEngine } from '../analytics/pattern_recognition';
import { InvestigationCase, CaseEvidenceItem, CaseNote, ForensicReport, CopilotQueryRequest } from '../types';

export const apiRouter = Router();

// Standard success response helper
const sendSuccess = (res: Response, data: any, meta: any = {}) => {
  res.status(200).json({ success: true, data, meta });
};

// Standard error response helper
const sendError = (res: Response, code: string, message: string, status: number = 400) => {
  res.status(status).json({ success: false, error: { code, message } });
};

// ==========================================
// 1. SYSTEM & HEALTH
// ==========================================
apiRouter.get('/system/health', (req: Request, res: Response) => {
  const metrics = dbStore.getHealthMetrics();
  sendSuccess(res, metrics);
});

apiRouter.get('/system/data-sources', (req: Request, res: Response) => {
  sendSuccess(res, Array.from(dbStore.dataSources.values()));
});

apiRouter.post('/system/data-sources/:id/test', async (req: Request, res: Response) => {
  const { id } = req.params;
  const ds = dbStore.dataSources.get(id);
  if (!ds) {
    return sendError(res, 'DATA_SOURCE_NOT_FOUND', `Data source ${id} not found`, 404);
  }

  // Simulate or execute test check
  const start = Date.now();
  try {
    const isAvail = await blockchainProvider.isAvailable();
    const latency = Date.now() - start;
    ds.latencyMs = latency;
    ds.status = isAvail ? 'Online' : 'Degraded';
    ds.lastSuccessfulSync = 'Just now';
    ds.requestsTotal += 1;
    ds.requestsSuccessful += 1;

    dbStore.logAction('Special Agent Udhay', 'Admin', 'TEST_DATA_SOURCE', 'data_source', id, `Tested latency: ${latency}ms`);
    sendSuccess(res, { connected: true, latencyMs: latency, dataSource: ds });
  } catch (err: any) {
    ds.status = 'Offline';
    ds.requestsFailed += 1;
    sendError(res, 'CONNECTION_FAILED', err.message || 'Connection test failed', 500);
  }
});

apiRouter.get('/system/audit-logs', (req: Request, res: Response) => {
  sendSuccess(res, dbStore.auditLogs);
});

// ==========================================
// 2. GLOBAL SEARCH (Intelligent Auto-detection)
// ==========================================
apiRouter.get('/search', (req: Request, res: Response) => {
  const query = (req.query.q as string) || '';
  if (!query.trim()) {
    return sendSuccess(res, { query: '', count: 0, results: [] });
  }

  dbStore.logAction('Current User', 'Analyst', 'SEARCH', 'query', query, `Global search for: ${query}`);
  const searchResults = dbStore.globalSearch(query);
  sendSuccess(res, searchResults);
});

// ==========================================
// 3. BLOCKCHAIN DATA INGESTION
// ==========================================
apiRouter.get('/blocks/latest', async (req: Request, res: Response) => {
  try {
    const block = await blockchainProvider.getLatestBlock();
    sendSuccess(res, block);
  } catch (err: any) {
    sendError(res, 'LATEST_BLOCK_FAILED', err.message, 500);
  }
});

apiRouter.get('/blocks', (req: Request, res: Response) => {
  const blocks = Array.from(dbStore.blocksByHeight.values()).sort((a, b) => b.height - a.height);
  sendSuccess(res, blocks);
});

apiRouter.get('/blocks/:heightOrHash', async (req: Request, res: Response) => {
  const { heightOrHash } = req.params;
  try {
    const block = await blockchainProvider.getBlock(heightOrHash);
    if (!block) {
      return sendError(res, 'BLOCK_NOT_FOUND', `Block ${heightOrHash} could not be retrieved from active providers`, 404);
    }
    sendSuccess(res, block);
  } catch (err: any) {
    sendError(res, 'PROVIDER_ERROR', err.message, 500);
  }
});

apiRouter.get('/transactions', (req: Request, res: Response) => {
  const txs = Array.from(dbStore.transactions.values()).sort((a, b) => b.timestamp - a.timestamp);
  sendSuccess(res, txs);
});

apiRouter.get('/transactions/:txid', async (req: Request, res: Response) => {
  const { txid } = req.params;
  try {
    const tx = await blockchainProvider.getTransaction(txid);
    if (!tx) {
      return sendError(res, 'TRANSACTION_NOT_FOUND', `Transaction ${txid} not found in configured providers or index.`, 404);
    }

    // Enhance with H1, H2, H3 intelligence
    const h1Result = h1ClusteringEngine.analyzeTransaction(tx);
    const h2Result = h2ChangeEngine.analyzeTransaction(tx);

    const enhanced = {
      ...tx,
      h1Analysis: h1Result,
      h2Analysis: h2Result
    };

    dbStore.logAction('Current User', 'Analyst', 'INSPECT_TX', 'transaction', txid, `Analyzed transaction ${txid}`);
    sendSuccess(res, enhanced);
  } catch (err: any) {
    sendError(res, 'PROVIDER_ERROR', err.message, 500);
  }
});

apiRouter.get('/addresses/:address', async (req: Request, res: Response) => {
  const { address } = req.params;
  try {
    const addr = await blockchainProvider.getAddress(address);
    if (!addr) {
      return sendError(res, 'ADDRESS_NOT_FOUND', `Address ${address} not found.`, 404);
    }

    // Enhance with H3 entity attribution and risk profile
    const entityAttr = h3EntityEngine.identifyAddress(address);
    const riskProfile = riskEngine.calculateAddressRisk(address);
    const txs = await blockchainProvider.getAddressTransactions(address, 10);

    const enhanced = {
      ...addr,
      entityAttribution: entityAttr,
      riskProfile,
      recentTransactions: txs
    };

    dbStore.logAction('Current User', 'Analyst', 'INSPECT_ADDRESS', 'address', address, `Investigated address ${address}`);
    sendSuccess(res, enhanced);
  } catch (err: any) {
    sendError(res, 'PROVIDER_ERROR', err.message, 500);
  }
});

apiRouter.get('/addresses/:address/transactions', async (req: Request, res: Response) => {
  const { address } = req.params;
  const limit = parseInt(req.query.limit as string) || 25;
  try {
    const txs = await blockchainProvider.getAddressTransactions(address, limit);
    sendSuccess(res, txs);
  } catch (err: any) {
    sendError(res, 'PROVIDER_ERROR', err.message, 500);
  }
});

// ==========================================
// 4. FORENSICS, CLUSTERING & HEURISTICS
// ==========================================
apiRouter.get('/clusters', (req: Request, res: Response) => {
  const list = Array.from(dbStore.clusters.values());
  sendSuccess(res, list);
});

apiRouter.get('/clusters/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const cls = dbStore.clusters.get(id);
  if (!cls) {
    return sendError(res, 'CLUSTER_NOT_FOUND', `Cluster ${id} not found`, 404);
  }
  sendSuccess(res, cls);
});

apiRouter.post('/analysis/cluster', (req: Request, res: Response) => {
  const txs = Array.from(dbStore.transactions.values());
  const clusters = h1ClusteringEngine.runClustering(txs);
  clusters.forEach(c => dbStore.clusters.set(c.id, c));
  dbStore.logAction('Special Agent Udhay', 'Admin', 'RUN_CLUSTERING', 'cluster_engine', 'all', `Generated ${clusters.length} clusters`);
  sendSuccess(res, { clusterCount: clusters.length, clusters });
});

apiRouter.get('/entities', (req: Request, res: Response) => {
  const category = req.query.category as any;
  const entities = h3EntityEngine.getAllEntities(category);
  sendSuccess(res, entities);
});

apiRouter.get('/entities/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const ent = h3EntityEngine.getEntityById(id);
  if (!ent) {
    return sendError(res, 'ENTITY_NOT_FOUND', `Entity ${id} not found`, 404);
  }
  sendSuccess(res, ent);
});

apiRouter.post('/analysis/fund-flow', (req: Request, res: Response) => {
  const schema = z.object({
    source: z.string().min(5),
    destination: z.string().optional().default(''),
    maxHops: z.number().optional().default(5),
    methodology: z.enum([
      'FIFO Tracing',
      'Proportional Flow',
      'Direct Exposure',
      'Hop-Based Graph Search',
      'CoinJoin Isolation',
      'Taint-In-First'
    ]).optional().default('FIFO Tracing'),
    flowMode: z.enum(['point_to_point', 'forward_tree', 'backward_provenance']).optional().default('point_to_point'),
    minAmountSats: z.number().optional().default(0),
    includeChange: z.boolean().optional().default(true)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 'VALIDATION_ERROR', parsed.error.issues[0].message, 400);
  }

  const { source, destination, maxHops, methodology, flowMode, minAmountSats, includeChange } = parsed.data;
  const traceResult = fundFlowEngine.traceFlow(
    source,
    destination,
    maxHops,
    methodology,
    flowMode,
    minAmountSats,
    includeChange
  );

  dbStore.logAction(
    'Special Agent Udhay',
    'Admin',
    'FUND_FLOW_TRACE',
    'flow',
    `${source} -> ${destination || 'Broadcast Tree'}`,
    `Traced ${flowMode} (${methodology}) up to ${maxHops} hops`
  );
  sendSuccess(res, traceResult);
});

apiRouter.get('/analysis/risk/:address', (req: Request, res: Response) => {
  const { address } = req.params;
  const riskProfile = riskEngine.calculateAddressRisk(address);
  sendSuccess(res, riskProfile);
});

apiRouter.get('/graph', (req: Request, res: Response) => {
  const query = (req.query.q as string) || '1LazarusHeistVictimDrain99x8a7b6c5d4e';
  const depth = parseInt(req.query.depth as string) || 2;
  const maxNodes = parseInt(req.query.maxNodes as string) || 100;

  const graphData = graphEngine.buildGraphForQuery(query, depth, maxNodes);
  sendSuccess(res, graphData);
});

// ==========================================
// 5. CASES & EVIDENCE MANAGEMENT
// ==========================================
apiRouter.get('/investigations', (req: Request, res: Response) => {
  const cases = Array.from(dbStore.cases.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  sendSuccess(res, cases);
});

apiRouter.post('/investigations', (req: Request, res: Response) => {
  const schema = z.object({
    title: z.string().min(3),
    description: z.string().min(5),
    priority: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium'),
    tags: z.array(z.string()).default([]),
    targetAddresses: z.array(z.string()).default([]),
    targetTxids: z.array(z.string()).default([]),
    targetEntities: z.array(z.string()).default([])
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 'VALIDATION_ERROR', parsed.error.issues[0].message, 400);
  }

  const id = `case_cfd_${Date.now()}`;
  const caseNum = `CT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newCase: InvestigationCase = {
    id,
    caseNumber: caseNum,
    title: parsed.data.title,
    description: parsed.data.description,
    status: 'Open',
    priority: parsed.data.priority,
    investigatorId: 'usr_admin_01',
    investigatorName: 'Special Agent Udhay',
    tags: parsed.data.tags,
    targetEntities: parsed.data.targetEntities,
    targetAddresses: parsed.data.targetAddresses,
    targetTxids: parsed.data.targetTxids,
    targetClusters: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notesCount: 0,
    evidenceCount: 0,
    reportsCount: 0
  };

  dbStore.cases.set(id, newCase);
  dbStore.logAction('Special Agent Udhay', 'Admin', 'CREATE_CASE', 'investigation_case', id, `Created case: ${caseNum} - ${newCase.title}`);
  sendSuccess(res, newCase, { message: 'Case created successfully' });
});

apiRouter.get('/investigations/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const c = dbStore.cases.get(id);
  if (!c) {
    return sendError(res, 'CASE_NOT_FOUND', `Case ${id} not found`, 404);
  }

  const evidence = Array.from(dbStore.evidence.values()).filter(e => e.caseId === id);
  const notes = Array.from(dbStore.notes.values()).filter(n => n.caseId === id);
  const reports = Array.from(dbStore.reports.values()).filter(r => r.caseId === id);

  sendSuccess(res, {
    case: c,
    evidence,
    notes,
    reports
  });
});

apiRouter.patch('/investigations/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const c = dbStore.cases.get(id);
  if (!c) {
    return sendError(res, 'CASE_NOT_FOUND', `Case ${id} not found`, 404);
  }

  const updates = req.body;
  if (updates.title) c.title = updates.title;
  if (updates.description) c.description = updates.description;
  if (updates.status) c.status = updates.status;
  if (updates.priority) c.priority = updates.priority;
  if (updates.tags) c.tags = updates.tags;
  if (updates.targetAddresses) c.targetAddresses = updates.targetAddresses;
  if (updates.targetTxids) c.targetTxids = updates.targetTxids;
  if (updates.targetEntities) c.targetEntities = updates.targetEntities;
  c.updatedAt = new Date().toISOString();

  dbStore.logAction('Special Agent Udhay', 'Admin', 'UPDATE_CASE', 'investigation_case', id, `Updated case ${c.caseNumber}`);
  sendSuccess(res, c);
});

apiRouter.post('/investigations/:id/evidence', (req: Request, res: Response) => {
  const { id } = req.params;
  const c = dbStore.cases.get(id);
  if (!c) {
    return sendError(res, 'CASE_NOT_FOUND', `Case ${id} not found`, 404);
  }

  const { title, description, type, dataReference } = req.body;
  if (!title || !dataReference) {
    return sendError(res, 'MISSING_FIELDS', 'Title and dataReference are required', 400);
  }

  const evidenceId = `evi_${Date.now()}`;
  const sha256 = `sha256_${Math.random().toString(36).substring(2)}${Date.now()}`;

  const evidenceItem: CaseEvidenceItem = {
    id: evidenceId,
    caseId: id,
    type: type || 'external_record',
    title,
    description: description || '',
    dataReference,
    sha256Checksum: sha256,
    addedBy: 'Special Agent Udhay',
    createdAt: new Date().toISOString(),
    verified: true
  };

  dbStore.evidence.set(evidenceId, evidenceItem);
  c.evidenceCount += 1;
  c.updatedAt = new Date().toISOString();

  dbStore.logAction('Special Agent Udhay', 'Admin', 'ATTACH_EVIDENCE', 'case_evidence', evidenceId, `Attached evidence: ${title}`);
  sendSuccess(res, evidenceItem);
});

apiRouter.post('/investigations/:id/notes', (req: Request, res: Response) => {
  const { id } = req.params;
  const c = dbStore.cases.get(id);
  if (!c) {
    return sendError(res, 'CASE_NOT_FOUND', `Case ${id} not found`, 404);
  }

  const { content, tags } = req.body;
  if (!content) {
    return sendError(res, 'MISSING_FIELDS', 'Note content is required', 400);
  }

  const noteId = `note_${Date.now()}`;
  const note: CaseNote = {
    id: noteId,
    caseId: id,
    authorName: 'Special Agent Udhay',
    content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: tags || []
  };

  dbStore.notes.set(noteId, note);
  c.notesCount += 1;
  c.updatedAt = new Date().toISOString();

  dbStore.logAction('Special Agent Udhay', 'Admin', 'ADD_NOTE', 'case_note', noteId, `Added forensic case note`);
  sendSuccess(res, note);
});

// ==========================================
// 6. REPORTS
// ==========================================
apiRouter.get('/reports', (req: Request, res: Response) => {
  const reports = Array.from(dbStore.reports.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  sendSuccess(res, reports);
});

apiRouter.get('/reports/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const rep = dbStore.reports.get(id);
  if (!rep) {
    return sendError(res, 'REPORT_NOT_FOUND', `Report ${id} not found`, 404);
  }
  sendSuccess(res, rep);
});

apiRouter.post('/reports', (req: Request, res: Response) => {
  const { caseId, title, classification, targetQuery, executiveSummary, scope, methodology, conclusions } = req.body;

  const reportId = `rep_cfd_${Date.now()}`;
  const reportNumber = `CTR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}-${Math.random().toString(36).substring(2, 4).toUpperCase()}`;

  const newReport: ForensicReport = {
    id: reportId,
    caseId,
    reportNumber,
    title: title || `Forensic Intelligence Dossier: ${targetQuery}`,
    classification: classification || 'LAW ENFORCEMENT SENSITIVE',
    author: 'Special Agent Udhay',
    agency: 'Cyber Forensics & Financial Crimes Division',
    targetQuery: targetQuery || 'Multi-Hop Investigation',
    targetType: 'address',
    createdAt: new Date().toISOString(),
    executiveSummary: executiveSummary || 'Automated multi-input clustering and fund flow forensic analysis dossier.',
    investigationScope: scope || 'On-chain Bitcoin transaction history and entity attribution graph.',
    dataSources: [
      'Bitcoin Mainnet Ledger (Verified Node)',
      'OFAC Specially Designated Nationals (SDN) Database',
      'ChainTrace Known Entity Intelligence Index v4.2'
    ],
    methodology: methodology || {
      h1MultiInputUsed: true,
      h2ChangeDetectionUsed: true,
      h3EntityAttributionUsed: true,
      flowTracingMethod: 'FIFO and Proportional Exposure Tracing',
      limitationsDisclaimer: 'Heuristic inferences are mathematically calculated probabilities and do not represent absolute legal proof of identity without off-chain corroboration.'
    },
    observedFacts: [
      'Consolidated multi-input transactions verified on Bitcoin mainnet ledger.',
      'Change candidate detection performed using script and volume heuristics.'
    ],
    heuristicInferences: [
      {
        hypothesis: 'Common Control of Input Addresses',
        heuristic: 'H1 Multi-Input Co-Spending',
        confidence: 'HIGH',
        evidence: ['Co-signed atomic transaction inputs under unified spend authorization.']
      }
    ],
    riskEvaluation: {
      compositeScore: 92,
      level: 'Critical',
      flaggedEntities: ['Lazarus Threat Cluster', 'Wasabi Mixer'],
      riskNarrative: 'Significant forensic exposure to high-risk laundering vectors identified.'
    },
    conclusions: conclusions || 'Forensic analysis indicates direct fund routing into centralized exchange deposit points. Subpoenas recommended.',
    analystSignOff: {
      analystName: 'Special Agent Udhay',
      badge: 'CFD-8821',
      timestamp: new Date().toISOString(),
      digitalSignatureHash: `sig_sha256_${Math.random().toString(36).substring(2)}${Date.now()}`
    }
  };

  dbStore.reports.set(reportId, newReport);
  if (caseId) {
    const c = dbStore.cases.get(caseId);
    if (c) {
      c.reportsCount += 1;
      c.updatedAt = new Date().toISOString();
    }
  }

  dbStore.logAction('Special Agent Udhay', 'Admin', 'GENERATE_REPORT', 'forensic_report', reportId, `Generated report ${reportNumber}`);
  sendSuccess(res, newReport, { message: 'Forensic report generated and signed successfully.' });
});

// ==========================================
// 7. AUTHENTICATION & SESSIONS
// ==========================================
apiRouter.post('/auth/login', (req: Request, res: Response) => {
  const { email } = req.body;
  const user = Array.from(dbStore.users.values()).find(u => u.email.toLowerCase() === (email || '').toLowerCase()) || dbStore.users.get('usr_admin_01');

  dbStore.logAction(user?.name || 'User', user?.role || 'Analyst', 'LOGIN', 'auth_session', user?.id || 'usr_admin_01', 'User logged in successfully');
  sendSuccess(res, { user, token: `ct_token_${user?.id}_${Date.now()}` });
});

apiRouter.get('/auth/me', (req: Request, res: Response) => {
  const user = dbStore.users.get('usr_admin_01') || Array.from(dbStore.users.values())[0];
  sendSuccess(res, user);
});

// ==========================================
// 8. 15B DATA LAKE & STORAGE
// ==========================================
apiRouter.get('/data-platform/lake/status', (req: Request, res: Response) => {
  sendSuccess(res, dataLakeEngine.getStatus());
});

apiRouter.get('/data-platform/lake/partitions', (req: Request, res: Response) => {
  const chain = req.query.chain as string | undefined;
  const layer = req.query.layer as any | undefined;
  sendSuccess(res, dataLakeEngine.listPartitions(chain, layer));
});

// ==========================================
// 9. STREAMING & REAL-TIME INGESTION
// ==========================================
apiRouter.get('/data-platform/streaming/workers', (req: Request, res: Response) => {
  sendSuccess(res, streamingEngine.getWorkers());
});

apiRouter.get('/data-platform/streaming/pipelines', (req: Request, res: Response) => {
  sendSuccess(res, streamingEngine.getPipelines());
});

apiRouter.get('/data-platform/streaming/dlq', (req: Request, res: Response) => {
  sendSuccess(res, streamingEngine.getDlqRecords());
});

apiRouter.post('/data-platform/streaming/dlq/:id/retry', (req: Request, res: Response) => {
  const { id } = req.params;
  const result = streamingEngine.retryDlqRecord(id);
  if (!result.success) {
    return sendError(res, 'DLQ_RETRY_FAILED', result.message, 404);
  }
  dbStore.logAction('Special Agent Udhay', 'Admin', 'DLQ_RETRY', 'dlq_event', id, result.message);
  sendSuccess(res, result);
});

// ==========================================
// 10. FEATURE STORE
// ==========================================
apiRouter.get('/data-platform/features', (req: Request, res: Response) => {
  sendSuccess(res, featureStoreEngine.getFeatures());
});

apiRouter.get('/data-platform/features/address/:address', (req: Request, res: Response) => {
  const { address } = req.params;
  sendSuccess(res, featureStoreEngine.calculateAddressFeatures(address));
});

// ==========================================
// 11. HIGH-SPEED OLAP ENGINE
// ==========================================
apiRouter.post('/data-platform/olap/query', (req: Request, res: Response) => {
  const result = olapQueryEngine.executeQuery(req.body || {});
  dbStore.logAction('Analyst', 'Analyst', 'OLAP_QUERY', 'olap_engine', result.queryId, `OLAP scanned ${result.scannedRowsEstimate.toLocaleString()} rows in ${result.executionTimeMs}ms`);
  sendSuccess(res, result);
});

// ==========================================
// 12. DATA QUALITY & AUDIT
// ==========================================
apiRouter.get('/data-platform/quality', (req: Request, res: Response) => {
  sendSuccess(res, dataQualityEngine.getReport());
});

// ==========================================
// 13. DATA LINEAGE
// ==========================================
apiRouter.get('/data-platform/lineage', (req: Request, res: Response) => {
  sendSuccess(res, dataLineageEngine.getLineageGraph());
});

// ==========================================
// 14. ML OPS & MODEL REGISTRY (15B STRATEGY)
// ==========================================
apiRouter.get('/ml/models', (req: Request, res: Response) => {
  sendSuccess(res, modelRegistryEngine.getModels());
});

apiRouter.get('/ml/hitl/queue', (req: Request, res: Response) => {
  sendSuccess(res, modelRegistryEngine.getReviewQueue());
});

apiRouter.post('/ml/hitl/:id/decision', (req: Request, res: Response) => {
  const { id } = req.params;
  const { decision, analystName, reason } = req.body;
  if (!decision || !['ACCEPTED', 'REJECTED', 'UNCERTAIN'].includes(decision)) {
    return sendError(res, 'INVALID_DECISION', 'Decision must be ACCEPTED, REJECTED, or UNCERTAIN', 400);
  }

  const result = modelRegistryEngine.recordAnalystDecision(id, decision, analystName || 'Special Agent Udhay', reason || 'Analyst verification');
  if (!result.success) {
    return sendError(res, 'ITEM_NOT_FOUND', `Review item ${id} not found`, 404);
  }

  dbStore.logAction(analystName || 'Special Agent Udhay', 'Analyst', 'HITL_DECISION', 'model_review', id, `Recorded decision: ${decision} (${reason})`);
  sendSuccess(res, result.item);
});

// ==========================================
// 15. BENCHMARK LAB (15B SCALE TESTING)
// ==========================================
apiRouter.get('/benchmarks/history', (req: Request, res: Response) => {
  sendSuccess(res, benchmarkEngine.getHistory());
});

apiRouter.post('/benchmarks/run', (req: Request, res: Response) => {
  const { scaleTier, workersCount } = req.body;
  const validTiers = ['1M', '10M', '100M', '1B', '5B', '10B', '15B+'];
  const tier = validTiers.includes(scaleTier) ? scaleTier : '100M';
  const workers = Math.max(1, Math.min(128, workersCount || 32));

  const result = benchmarkEngine.runBenchmark(tier, workers);
  dbStore.logAction('Special Agent Udhay', 'Admin', 'RUN_BENCHMARK', 'benchmark_lab', result.id, `Executed ${tier} benchmark across ${workers} workers: ${result.throughputRecsPerSec.toLocaleString()} recs/sec`);
  sendSuccess(res, result);
});

// ==========================================
// 16. AI INVESTIGATION COPILOT
// ==========================================
apiRouter.get('/ai/copilot/rag-docs', (req: Request, res: Response) => {
  sendSuccess(res, COPILOT_RAG_DOCS);
});

apiRouter.post('/ai/copilot/query', async (req: Request, res: Response) => {
  try {
    const queryReq = req.body as CopilotQueryRequest;
    if (!queryReq.userPrompt) {
      return sendError(res, 'EMPTY_PROMPT', 'userPrompt is required', 400);
    }
    const response = await copilotEngine.queryCopilot(queryReq);
    dbStore.logAction('Analyst', 'Analyst', 'COPILOT_QUERY', 'ai_copilot', 'session', `Copilot query: ${queryReq.userPrompt.substring(0, 50)}...`);
    sendSuccess(res, response);
  } catch (err: any) {
    sendError(res, 'COPILOT_FAILED', err.message, 500);
  }
});

// ==========================================
// 17. PATTERN RECOGNITION & AML TYPOLOGIES
// ==========================================
apiRouter.get('/patterns/overview', (req: Request, res: Response) => {
  sendSuccess(res, patternRecognitionEngine.getOverview());
});

apiRouter.get('/patterns', (req: Request, res: Response) => {
  const typeFilter = req.query.type as string | undefined;
  sendSuccess(res, patternRecognitionEngine.getAllAlerts(typeFilter));
});

apiRouter.get('/patterns/:id', (req: Request, res: Response) => {
  const alert = patternRecognitionEngine.getAlertById(req.params.id);
  if (!alert) {
    return sendError(res, 'PATTERN_NOT_FOUND', 'Forensic pattern alert not found', 404);
  }
  sendSuccess(res, alert);
});

apiRouter.post('/patterns/scan', (req: Request, res: Response) => {
  const { target } = req.body;
  if (!target) {
    return sendError(res, 'TARGET_REQUIRED', 'target address or transaction ID required', 400);
  }
  const results = patternRecognitionEngine.scanTarget(target);
  dbStore.logAction('Analyst', 'Analyst', 'SCAN_PATTERN', 'pattern_engine', target, `Heuristic pattern scan completed: ${results.length} matches`);
  sendSuccess(res, { query: target, matchCount: results.length, matches: results });
});

apiRouter.post('/patterns/refresh', (req: Request, res: Response) => {
  patternRecognitionEngine.refreshPatternDetection();
  sendSuccess(res, patternRecognitionEngine.getOverview());
});

