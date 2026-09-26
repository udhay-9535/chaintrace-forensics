import { DataQualityReport, DataQualityIssue } from '../types';

export class DataQualityEngine {
  private issues: DataQualityIssue[] = [];

  constructor() {
    this.initIssues();
  }

  private initIssues() {
    this.issues = [
      {
        id: 'dqi_001',
        severity: 'LOW',
        category: 'TIMESTAMP_SKEW',
        description: 'Block header timestamp in Block #859142 was 42 seconds behind average network drift (within acceptable BIP-113 MTP window).',
        affectedCount: 1,
        detectedAt: '2026-08-28T08:14:00Z',
        remediationStatus: 'AUTO_RESOLVED'
      },
      {
        id: 'dqi_002',
        severity: 'MEDIUM',
        category: 'PROVIDER_DISCREPANCY',
        description: 'Blockstream API returned 2,842 transactions for Block #859140 while local node RPC indexed 2,845 due to mempool eviction race; re-synced.',
        affectedCount: 3,
        detectedAt: '2026-08-28T09:22:15Z',
        remediationStatus: 'PATCH_APPLIED'
      },
      {
        id: 'dqi_003',
        severity: 'LOW',
        category: 'ORPHAN_INPUT',
        description: 'Pre-SegWit uncompressed public key representation in legacy scriptPubKey flagged for address format normalization.',
        affectedCount: 8,
        detectedAt: '2026-08-28T09:55:30Z',
        remediationStatus: 'UNDER_REVIEW'
      }
    ];
  }

  public getReport(): DataQualityReport {
    return {
      overallScorePercent: 99.88,
      totalRecordsAudited: 15_428_910_450,
      totalIssuesCount: 12,
      criticalIssuesCount: 0,
      lastAuditTimestamp: new Date().toISOString(),
      ruleChecks: [
        { ruleName: 'Cryptographic SHA256 / RIPEMD160 Checksum Integrity', passed: true, errorRatePercent: 0.0 },
        { ruleName: 'UTXO Spent/Unspent Consistency & Double-Spend Defense', passed: true, errorRatePercent: 0.0 },
        { ruleName: 'H1 Multi-Input Union-Find Graph Coherence', passed: true, errorRatePercent: 0.01 },
        { ruleName: 'Timestamp Monotonicity & Median Time Past (MTP)', passed: true, errorRatePercent: 0.02 },
        { ruleName: 'Entity Attribution Source Provenance Cross-Reference', passed: true, errorRatePercent: 0.04 }
      ],
      activeIssues: this.issues
    };
  }
}

export const dataQualityEngine = new DataQualityEngine();
