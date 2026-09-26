import { IngestionWorkerStatus, StreamingPipelineStatus, DeadLetterRecord } from '../types';

export class StreamingEngine {
  private workers: IngestionWorkerStatus[] = [];
  private pipelines: StreamingPipelineStatus[] = [];
  private dlqRecords: DeadLetterRecord[] = [];

  constructor() {
    this.initWorkers();
    this.initPipelines();
    this.initDlq();
  }

  private initWorkers() {
    this.workers = [
      {
        workerId: 'wrk_btc_node_01',
        name: 'Bitcoin Core RPC Ingester #01',
        status: 'ACTIVE',
        currentBatch: 'Block Range #859100 - #859150',
        recordsPerSecond: 18450,
        totalProcessed: 284910020,
        checkpointHeight: 859148,
        lagSeconds: 1.8,
        deadLetterCount: 0,
        lastHeartbeat: new Date().toISOString()
      },
      {
        workerId: 'wrk_btc_node_02',
        name: 'Mempool Real-time Streamer #02',
        status: 'ACTIVE',
        currentBatch: 'Mempool Unconfirmed Spool',
        recordsPerSecond: 4200,
        totalProcessed: 98450120,
        checkpointHeight: 859148,
        lagSeconds: 0.4,
        deadLetterCount: 2,
        lastHeartbeat: new Date().toISOString()
      },
      {
        workerId: 'wrk_h1_cluster_batch_03',
        name: 'H1 Heuristic Parallel Union-Find Worker #03',
        status: 'ACTIVE',
        currentBatch: 'Partition btc_tx_input_chunk_94',
        recordsPerSecond: 64200,
        totalProcessed: 1489201940,
        checkpointHeight: 859140,
        lagSeconds: 4.2,
        deadLetterCount: 0,
        lastHeartbeat: new Date().toISOString()
      },
      {
        workerId: 'wrk_risk_stream_04',
        name: 'Streaming Risk & Feature Calculator #04',
        status: 'ACTIVE',
        currentBatch: 'Real-time Event Stream Kafka/Redpanda',
        recordsPerSecond: 28900,
        totalProcessed: 598402100,
        checkpointHeight: 859148,
        lagSeconds: 1.2,
        deadLetterCount: 1,
        lastHeartbeat: new Date().toISOString()
      }
    ];
  }

  private initPipelines() {
    this.pipelines = [
      {
        pipeline: 'btc.raw.blocks.v1',
        source: 'Bitcoin Core Node P2P / RPC Gateway',
        topic: 'chaintrace.btc.blocks.raw',
        consumerGroup: 'cg-parquet-lake-ingest',
        eventRate: 2450,
        queueDepth: 42,
        partitionLag: 3,
        dlqDepth: 0,
        isIdempotent: true,
        status: 'HEALTHY'
      },
      {
        pipeline: 'btc.transactions.normalized.v1',
        source: 'Raw Block Parser & Normalizer',
        topic: 'chaintrace.btc.tx.normalized',
        consumerGroup: 'cg-clickhouse-olap-sink',
        eventRate: 18450,
        queueDepth: 310,
        partitionLag: 12,
        dlqDepth: 2,
        isIdempotent: true,
        status: 'HEALTHY'
      },
      {
        pipeline: 'btc.h1.clustering.events',
        source: 'Multi-Input Clustering Stream',
        topic: 'chaintrace.btc.clusters.h1',
        consumerGroup: 'cg-graph-store-sync',
        eventRate: 12800,
        queueDepth: 85,
        partitionLag: 5,
        dlqDepth: 0,
        isIdempotent: true,
        status: 'HEALTHY'
      },
      {
        pipeline: 'btc.risk.scoring.stream',
        source: 'Feature Store & Risk ML Engine',
        topic: 'chaintrace.btc.risk.alerts',
        consumerGroup: 'cg-case-alert-dispatcher',
        eventRate: 6400,
        queueDepth: 18,
        partitionLag: 1,
        dlqDepth: 1,
        isIdempotent: true,
        status: 'HEALTHY'
      }
    ];
  }

  private initDlq() {
    this.dlqRecords = [
      {
        id: 'dlq_001',
        eventId: 'evt_btc_mempool_dup_859147_98',
        topic: 'chaintrace.btc.tx.normalized',
        payloadSnippet: '{"txid":"3a1c9...","raw_hex_truncated":"0200000001..."}',
        errorReason: 'Duplicate transaction hash encountered prior to block confirmation checkpoint',
        retryCount: 3,
        maxRetries: 5,
        timestamp: '2026-08-28T09:42:18Z',
        status: 'AUTO_RETRYING'
      },
      {
        id: 'dlq_002',
        eventId: 'evt_invalid_script_p2sh_992',
        topic: 'chaintrace.btc.tx.normalized',
        payloadSnippet: '{"address":"3NonStandardScript...","vout":3}',
        errorReason: 'Non-standard scriptPubKey structure requires fallback heuristic decoder',
        retryCount: 1,
        maxRetries: 5,
        timestamp: '2026-08-28T10:14:02Z',
        status: 'PENDING_REVIEW'
      }
    ];
  }

  public getWorkers(): IngestionWorkerStatus[] {
    // Dynamically simulate slight organic fluctuation
    return this.workers.map(w => ({
      ...w,
      recordsPerSecond: Math.round(w.recordsPerSecond * (0.98 + Math.random() * 0.04)),
      lastHeartbeat: new Date().toISOString()
    }));
  }

  public getPipelines(): StreamingPipelineStatus[] {
    return this.pipelines;
  }

  public getDlqRecords(): DeadLetterRecord[] {
    return this.dlqRecords;
  }

  public retryDlqRecord(id: string): { success: boolean; message: string } {
    const rec = this.dlqRecords.find(r => r.id === id);
    if (!rec) return { success: false, message: 'Record not found in DLQ' };
    rec.status = 'AUTO_RETRYING';
    rec.retryCount += 1;
    return { success: true, message: `Dispatched retry for DLQ event ${rec.eventId}` };
  }
}

export const streamingEngine = new StreamingEngine();
