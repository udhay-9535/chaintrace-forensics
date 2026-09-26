import { Entity, ConfidenceLevel, EntityCategory, RiskLevel } from '../types';
import { dbStore } from '../database/store';

export interface EntityAttributionResult {
  isAttributed: boolean;
  entityId?: string;
  entityName: string;
  category: EntityCategory;
  confidence: ConfidenceLevel;
  riskLevel: RiskLevel;
  riskScore: number;
  source: string;
  lastVerifiedDate?: string;
  tags: string[];
  notes?: string;
  evidence: string;
}

export class KnownEntityTaggingEngine {
  public identifyAddress(address: string): EntityAttributionResult {
    // 1. Check exact address mapping in indexed database
    for (const ent of dbStore.entities.values()) {
      if (ent.addresses.includes(address)) {
        return {
          isAttributed: true,
          entityId: ent.id,
          entityName: ent.name,
          category: ent.category,
          confidence: ent.isVerified ? 'VERIFIED' : 'HIGH',
          riskLevel: ent.riskLevel,
          riskScore: ent.riskScore,
          source: ent.source,
          lastVerifiedDate: ent.lastVerifiedDate,
          tags: ent.tags,
          notes: ent.notes,
          evidence: `Direct on-chain address match in verified intelligence repository. Attributed to ${ent.name} (${ent.category}). Verified source: ${ent.source}.`
        };
      }
    }

    // 2. Check cluster affiliation to inherit known entity attribution
    const addrRecord = dbStore.addresses.get(address);
    if (addrRecord?.clusterId) {
      const cluster = dbStore.clusters.get(addrRecord.clusterId);
      if (cluster?.primaryEntityId) {
        const ent = dbStore.entities.get(cluster.primaryEntityId);
        if (ent) {
          return {
            isAttributed: true,
            entityId: ent.id,
            entityName: `${ent.name} (Cluster Affiliation)`,
            category: ent.category,
            confidence: 'MEDIUM',
            riskLevel: ent.riskLevel,
            riskScore: ent.riskScore,
            source: `Cluster Ingestion: ${cluster.label}`,
            lastVerifiedDate: ent.lastVerifiedDate,
            tags: [...ent.tags, 'Indirect-Cluster-Member'],
            notes: `Affiliated with entity cluster ${cluster.id} via H1 Multi-Input common spending.`,
            evidence: `Address is a member of cluster ${cluster.label}, which is attributed to ${ent.name} with ${cluster.confidence} confidence.`
          };
        }
      }
    }

    // 3. Unattributed Address
    return {
      isAttributed: false,
      entityName: 'Unidentified Entity / Self-Custody Wallet',
      category: 'Unknown',
      confidence: 'LOW',
      riskLevel: 'Low',
      riskScore: 10,
      source: 'ChainTrace Open Ledger Index',
      tags: ['Unattributed', 'Independent-UTXO'],
      notes: 'No public entity or regulatory attribution recorded in threat databases.',
      evidence: 'Address does not match any known exchange, mining pool, mixer, or sanctioned actor cluster in verified databases.'
    };
  }

  public getAllEntities(category?: EntityCategory): Entity[] {
    const list = Array.from(dbStore.entities.values());
    if (category && category !== 'Other') {
      return list.filter(e => e.category === category);
    }
    return list;
  }

  public getEntityById(id: string): Entity | null {
    return dbStore.entities.get(id) || null;
  }
}

export const h3EntityEngine = new KnownEntityTaggingEngine();
