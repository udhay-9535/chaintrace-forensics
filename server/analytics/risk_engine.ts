import { AddressRiskProfile, RiskContributor, RiskLevel } from '../types';
import { dbStore } from '../database/store';
import { h3EntityEngine } from '../entities/h3_engine';

export class RiskAnalyticsEngine {
  public calculateAddressRisk(address: string): AddressRiskProfile {
    const contributors: RiskContributor[] = [];
    const explainability: string[] = [];
    let baseScore = 5; // Base network risk

    const addrRecord = dbStore.addresses.get(address);
    const entityAttr = h3EntityEngine.identifyAddress(address);

    // 1. Direct Entity Association / Flagged Category
    if (entityAttr.isAttributed) {
      if (entityAttr.category === 'Ransomware' || entityAttr.category === 'Scam' || entityAttr.tags.includes('OFAC-Sanctions')) {
        contributors.push({
          factor: 'Sanctioned / Criminal Threat Actor Association',
          points: 55,
          category: 'Entity Exposure',
          description: `Direct attribution to high-risk entity (${entityAttr.entityName}) flagged on international sanctions/threat lists.`
        });
        baseScore += 55;
        explainability.push(`+55 pts: Address belongs to flagged high-risk category (${entityAttr.category}).`);
      } else if (entityAttr.category === 'Mixer') {
        contributors.push({
          factor: 'Anonymity Tool / Mixer Interaction',
          points: 40,
          category: 'Anonymity Tools',
          description: 'Address coordinates or participates in CoinJoin/WabiSabi mixing rounds.'
        });
        baseScore += 40;
        explainability.push(`+40 pts: Address identified as anonymity-enhancing mixer coordinator.`);
      } else if (entityAttr.category === 'Marketplace') {
        contributors.push({
          factor: 'Darknet / Illicit Goods Marketplace Linkage',
          points: 35,
          category: 'Entity Exposure',
          description: 'Attributed to historic or active darknet escrow systems.'
        });
        baseScore += 35;
        explainability.push(`+35 pts: Associated with darknet marketplace escrow.`);
      } else if (entityAttr.category === 'Exchange' || entityAttr.category === 'Mining Pool' || entityAttr.category === 'Payment Service') {
        contributors.push({
          factor: 'Regulated VASP / Verified Mining Pool Status',
          points: 5,
          category: 'Entity Exposure',
          description: 'Regulated compliant entity with KYC/AML enforcement.'
        });
        baseScore += 5;
        explainability.push(`+5 pts: Identified as verified commercial/custodial provider.`);
      }
    }

    // 2. Cluster Affiliation & Co-Spending
    if (addrRecord?.clusterId) {
      const cluster = dbStore.clusters.get(addrRecord.clusterId);
      if (cluster && cluster.addressCount > 1) {
        contributors.push({
          factor: 'H1 Multi-Input Co-Spending Clustering',
          points: 15,
          category: 'Clustering',
          description: `Grouped into cluster ${cluster.label} with ${cluster.addressCount} co-spending addresses.`
        });
        baseScore += 15;
        explainability.push(`+15 pts: Multi-input co-spend clustering connects address to ${cluster.addressCount} addresses.`);
      }
    }

    // 3. Velocity & Rapid Peeling Patterns
    if (addrRecord && addrRecord.txCount > 10 && addrRecord.balanceSats === 0) {
      contributors.push({
        factor: 'High Velocity Intermediate Transit (Peel Chain)',
        points: 15,
        category: 'Velocity',
        description: 'Zero balance with fast transit flow characteristic of automated peeling chains.'
      });
      baseScore += 15;
      explainability.push(`+15 pts: Rapid balance drainage indicative of transit laundering hops.`);
    }

    // 4. Address Freshness / Reuse Anomaly
    if (addrRecord && addrRecord.tags.includes('H2-Change-Candidate')) {
      contributors.push({
        factor: 'Heuristic Change Candidate',
        points: 10,
        category: 'Transaction Pattern',
        description: 'Single-use fresh address receiving calculated transaction change.'
      });
      baseScore += 10;
      explainability.push(`+10 pts: Detected as freshly generated change candidate.`);
    }

    const finalScore = Math.min(100, Math.max(0, baseScore));
    let level: RiskLevel = 'Low';
    if (finalScore >= 81) level = 'Critical';
    else if (finalScore >= 61) level = 'High';
    else if (finalScore >= 41) level = 'Elevated';
    else if (finalScore >= 21) level = 'Moderate';
    else level = 'Low';

    return {
      address,
      score: finalScore,
      level,
      contributors,
      methodology: 'Multi-Factor Forensic Attribution & Behavioral Exposure Matrix',
      lastCalculated: Math.floor(Date.now() / 1000),
      explainability
    };
  }
}

export const riskEngine = new RiskAnalyticsEngine();
