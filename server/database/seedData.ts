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
  User 
} from '../types';

export const SEED_USERS: User[] = [
  {
    id: 'usr_admin_01',
    email: 'udhay4828@gmail.com',
    name: 'Special Agent Udhay (Admin)',
    role: 'Admin',
    agency: 'Cyber Forensics & Financial Crimes Division',
    badgeNumber: 'CFD-8821',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr_analyst_02',
    email: 'analyst@chaintrace.internal',
    name: 'Senior Analyst Maya Lin',
    role: 'Analyst',
    agency: 'Blockchain Intelligence Unit',
    badgeNumber: 'BIU-4409',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr_viewer_03',
    email: 'auditor@compliance.gov',
    name: 'Compliance Officer Davis',
    role: 'Viewer',
    agency: 'Financial Regulatory Authority',
    badgeNumber: 'FRA-1092',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  }
];

export const SEED_ENTITIES: Entity[] = [
  {
    id: 'ent_binance_hot',
    name: 'Binance (Hot Wallet 14)',
    category: 'Exchange',
    description: 'Tier-1 centralized cryptocurrency exchange operations wallet.',
    website: 'https://binance.com',
    jurisdiction: 'International / Multi-jurisdictional',
    isVerified: true,
    riskLevel: 'Low',
    riskScore: 12,
    addressCount: 42,
    addresses: [
      '34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo',
      'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h',
      '1NDyJtNTjmwk5xPNhjgAMu4HDHigtobu1s',
      '3FHNBLobJgmTwNmTkmLHb6Gv9hC1pP6Lg4'
    ],
    clusters: ['cls_binance_pool_01'],
    tags: ['CEX', 'KYC-Enforced', 'Regulated-VASP', 'High-Liquidity'],
    source: 'Public Proof-of-Reserves & ChainTrace Attribution Index',
    lastVerifiedDate: '2026-08-20',
    notes: 'Institutional liquidity hot wallet with verified cold storage sweeping.'
  },
  {
    id: 'ent_coinbase_cold',
    name: 'Coinbase Custody (Cold Vault 07)',
    category: 'Exchange',
    description: 'US-regulated exchange multi-signature institutional cold storage vault.',
    website: 'https://coinbase.com',
    jurisdiction: 'United States (FinCEN / NYDFS)',
    isVerified: true,
    riskLevel: 'Low',
    riskScore: 8,
    addressCount: 18,
    addresses: [
      '3474ftQpmt2654bYj5iW65u7yCVPFHoCNx',
      'bc1q5p6h4f8vsw5v8lq4v8w703e33f67v7sw5v8lq4',
      '3M219KR5vEneNb47ewrPfWyb5jJB26NYcx'
    ],
    clusters: ['cls_coinbase_custody_01'],
    tags: ['CEX', 'US-Compliant', 'Institutional-Vault', 'Proof-of-Reserves'],
    source: 'SEC Filings & On-Chain Proof-of-Reserves',
    lastVerifiedDate: '2026-08-15',
    notes: 'Multi-sig P2SH/P2WSH structure with time-locked cold vault dispersal.'
  },
  {
    id: 'ent_wasabi_mixer',
    name: 'Wasabi / CoinJoin Coordinator 2.0',
    category: 'Mixer',
    description: 'WabiSabi decentralized CoinJoin coordination pool used for transaction obfuscation.',
    website: 'https://wasabiwallet.io',
    jurisdiction: 'Decentralized / P2P',
    isVerified: true,
    riskLevel: 'Critical',
    riskScore: 92,
    addressCount: 85,
    addresses: [
      'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
      'bc1q8c6fshw20f4m22n3m29u54k92m6t8v9h3n5j6k',
      'bc1q7k9m3n8v5w2l0p4q7r9t2v4x6z8a1c3e5g7i9k'
    ],
    clusters: ['cls_wasabi_pool_99'],
    tags: ['Mixer', 'CoinJoin', 'Anonymity-Enhancing', 'High-Taint', 'Sanctions-Risk'],
    source: 'OFAC Advisory & ChainTrace Heuristic Decomposition',
    lastVerifiedDate: '2026-08-25',
    notes: 'Produces standard equal-value output distribution. High forensic taint multiplier.'
  },
  {
    id: 'ent_lazarus_group',
    name: 'Lazarus / DPRK State Extortion Cluster',
    category: 'Ransomware',
    description: 'Attributed nation-state cyber threat actor group involved in crypto heist laundering.',
    website: 'https://treasury.gov/ofac',
    jurisdiction: 'Sanctioned Entity (OFAC SDN List)',
    isVerified: true,
    riskLevel: 'Critical',
    riskScore: 98,
    addressCount: 34,
    addresses: [
      '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa_FLAG',
      '1LazarusHeistVictimDrain99x8a7b6c5d4e',
      '3LazarusPeelChainIntermediateHop88v7w',
      'bc1qlazarusdepositconsolidation77x6y'
    ],
    clusters: ['cls_lazarus_drain_01'],
    tags: ['OFAC-Sanctioned', 'Nation-State', 'APT38', 'Ransomware', 'Heist-Funds'],
    source: 'U.S. Department of the Treasury (OFAC SDN List #2024-819)',
    lastVerifiedDate: '2026-08-26',
    notes: 'Mandatory SAR and immediate freeze requirement for compliant VASPs.'
  },
  {
    id: 'ent_antpool_mining',
    name: 'AntPool Mining Operations',
    category: 'Mining Pool',
    description: 'Major global proof-of-work Bitcoin mining pool generating virgin block subsidies.',
    website: 'https://antpool.com',
    jurisdiction: 'China / Global Operations',
    isVerified: true,
    riskLevel: 'Low',
    riskScore: 5,
    addressCount: 65,
    addresses: [
      '12dRugNcdxqvDc5ZdNxqqRMr59Q28U3Kmw',
      'bc1qantpoolcoinbasesubsidypayout01x9z8',
      '1AntPoolMiningStratumWorkerPayout098x'
    ],
    clusters: ['cls_antpool_payouts_01'],
    tags: ['Mining-Pool', 'Coinbase-Generation', 'Clean-History', 'Tier-1-Miner'],
    source: 'Coinbase ScriptSig Tagging & Pool Stratum Verification',
    lastVerifiedDate: '2026-08-27',
    notes: 'Coinbase generation outputs with 0 previous hops. Clean taint baseline.'
  },
  {
    id: 'ent_bitpay_merchant',
    name: 'BitPay Merchant Settlement Gateway',
    category: 'Payment Service',
    description: 'E-commerce commercial payment processor and automated settlement system.',
    website: 'https://bitpay.com',
    jurisdiction: 'United States',
    isVerified: true,
    riskLevel: 'Low',
    riskScore: 15,
    addressCount: 22,
    addresses: [
      '1BitPayMerchantCheckoutInvoice8876x1',
      'bc1qbitpayinvoicesettlementgateway44v3'
    ],
    clusters: ['cls_bitpay_gateway_01'],
    tags: ['Payment-Gateway', 'Regulated-MSB', 'Merchant-Processor', 'Commercial'],
    source: 'BIP-70 Payment Protocol Signatures & Public Certificate Validation',
    lastVerifiedDate: '2026-08-10',
    notes: 'High transaction frequency with automated merchant settlement sweeps.'
  },
  {
    id: 'ent_darkmarket_hydra_vintage',
    name: 'DarkMarket Hydra (Historic Liquidation)',
    category: 'Marketplace',
    description: 'Historical darknet narcotics and illicit services marketplace seizure funds.',
    website: 'https://bka.de',
    jurisdiction: 'Seized by German BKA / US FBI',
    isVerified: true,
    riskLevel: 'High',
    riskScore: 88,
    addressCount: 29,
    addresses: [
      '1HydraDarknetMarketVendorEscrow98x7a',
      '3HydraLaunderingHopChainSplit001v2w',
      'bc1qhydraremnantconsolidation44x5y6'
    ],
    clusters: ['cls_hydra_historic_01'],
    tags: ['Darknet-Market', 'Illicit-Goods', 'Seized', 'Law-Enforcement-Notice'],
    source: 'German Federal Criminal Police Office (BKA) Seizure Dossier',
    lastVerifiedDate: '2026-08-01',
    notes: 'Historic escrow wallets under active law enforcement monitoring.'
  }
];

export const SEED_CLUSTERS: Cluster[] = [
  {
    id: 'cls_lazarus_drain_01',
    label: 'Lazarus / APT38 High-Taint Cluster',
    addressCount: 14,
    totalReceivedSats: 4850000000, // 48.5 BTC
    totalSentSats: 4850000000,
    currentBalanceSats: 0,
    firstSeenTimestamp: 1723450000,
    lastSeenTimestamp: 1724800000,
    addresses: [
      '1LazarusHeistVictimDrain99x8a7b6c5d4e',
      '1CoSpendVictimLootAddressA1b2c3d4e5f',
      '1CoSpendVictimLootAddressB2c3d4e5f6g',
      '3LazarusPeelChainIntermediateHop88v7w',
      'bc1qlazarusdepositconsolidation77x6y'
    ],
    coSpendingTxids: [
      'e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4',
      'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2'
    ],
    primaryEntityId: 'ent_lazarus_group',
    primaryEntityName: 'Lazarus / DPRK State Extortion Cluster',
    entityCategory: 'Ransomware',
    confidence: 'HIGH',
    heuristic: 'H1 Multi-Input Co-Spending (14 verified co-spend links across 4 blocks)',
    notes: 'Unified spend authorization indicates single private key controller or automated drainage script.',
    riskScore: 98,
    riskLevel: 'Critical'
  },
  {
    id: 'cls_binance_pool_01',
    label: 'Binance Hot Wallet Cluster #14',
    addressCount: 42,
    totalReceivedSats: 285400000000, // 2,854 BTC
    totalSentSats: 279200000000,
    currentBalanceSats: 6200000000,
    firstSeenTimestamp: 1680000000,
    lastSeenTimestamp: 1724830000,
    addresses: [
      '34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo',
      'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h',
      '1NDyJtNTjmwk5xPNhjgAMu4HDHigtobu1s',
      '3FHNBLobJgmTwNmTkmLHb6Gv9hC1pP6Lg4'
    ],
    coSpendingTxids: [
      '7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e'
    ],
    primaryEntityId: 'ent_binance_hot',
    primaryEntityName: 'Binance (Hot Wallet 14)',
    entityCategory: 'Exchange',
    confidence: 'VERIFIED',
    heuristic: 'Exchange Sweeping Architecture + Public Proof-of-Reserves',
    notes: 'Standard high-throughput deposit sweeping and customer withdrawal dispatcher.',
    riskScore: 12,
    riskLevel: 'Low'
  },
  {
    id: 'cls_coinbase_custody_01',
    label: 'Coinbase Custody Vault Cluster',
    addressCount: 18,
    totalReceivedSats: 950000000000, // 9,500 BTC
    totalSentSats: 120000000000,
    currentBalanceSats: 830000000000,
    firstSeenTimestamp: 1650000000,
    lastSeenTimestamp: 1724790000,
    addresses: [
      '3474ftQpmt2654bYj5iW65u7yCVPFHoCNx',
      'bc1q5p6h4f8vsw5v8lq4v8w703e33f67v7sw5v8lq4',
      '3M219KR5vEneNb47ewrPfWyb5jJB26NYcx'
    ],
    coSpendingTxids: [],
    primaryEntityId: 'ent_coinbase_cold',
    primaryEntityName: 'Coinbase Custody (Cold Vault 07)',
    entityCategory: 'Exchange',
    confidence: 'VERIFIED',
    heuristic: 'Multi-Signature Governance Pattern + Regulatory Disclosures',
    notes: 'Institutional custodian multi-signature structure.',
    riskScore: 8,
    riskLevel: 'Low'
  },
  {
    id: 'cls_wasabi_pool_99',
    label: 'Wasabi CoinJoin Mixed Output Cluster',
    addressCount: 85,
    totalReceivedSats: 12400000000, // 124 BTC
    totalSentSats: 12400000000,
    currentBalanceSats: 0,
    firstSeenTimestamp: 1721000000,
    lastSeenTimestamp: 1724810000,
    addresses: [
      'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
      'bc1q8c6fshw20f4m22n3m29u54k92m6t8v9h3n5j6k',
      'bc1q7k9m3n8v5w2l0p4q7r9t2v4x6z8a1c3e5g7i9k'
    ],
    coSpendingTxids: [
      '4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e'
    ],
    primaryEntityId: 'ent_wasabi_mixer',
    primaryEntityName: 'Wasabi / CoinJoin Coordinator 2.0',
    entityCategory: 'Mixer',
    confidence: 'HIGH',
    heuristic: 'Equal Output Value Distribution (0.1 BTC / 0.05 BTC standard denominations)',
    notes: 'Non-custodial cryptographic mixing with 50+ anonymous participants per round.',
    riskScore: 92,
    riskLevel: 'Critical'
  },
  {
    id: 'cls_antpool_payouts_01',
    label: 'AntPool Mining Payout Consolidation',
    addressCount: 65,
    totalReceivedSats: 31250000000, // 312.5 BTC
    totalSentSats: 28000000000,
    currentBalanceSats: 3250000000,
    firstSeenTimestamp: 1690000000,
    lastSeenTimestamp: 1724825000,
    addresses: [
      '12dRugNcdxqvDc5ZdNxqqRMr59Q28U3Kmw',
      'bc1qantpoolcoinbasesubsidypayout01x9z8',
      '1AntPoolMiningStratumWorkerPayout098x'
    ],
    coSpendingTxids: [],
    primaryEntityId: 'ent_antpool_mining',
    primaryEntityName: 'AntPool Mining Operations',
    entityCategory: 'Mining Pool',
    confidence: 'VERIFIED',
    heuristic: 'Coinbase ScriptSig Tagging + Batch Stratum Reward Dispersal',
    notes: 'Direct mining subsidy distribution to registered pool hashing participants.',
    riskScore: 5,
    riskLevel: 'Low'
  }
];

export const SEED_BLOCKS: BitcoinBlock[] = [
  {
    height: 858920,
    hash: '00000000000000000001a4b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
    prevHash: '00000000000000000002b5c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d9',
    merkleRoot: '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b',
    timestamp: 1724830800,
    txCount: 2845,
    sizeBytes: 1542890,
    weight: 3992140,
    difficulty: 89452019482711,
    nonce: 318492015,
    minerName: 'AntPool',
    minerPool: 'AntPool Global Stratum',
    rewardSats: 312500000, // 3.125 BTC subsidy
    totalFeesSats: 48920100, // ~0.489 BTC fees
    transactionsPreview: [
      'e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4',
      '7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e',
      '4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e'
    ]
  },
  {
    height: 858919,
    hash: '00000000000000000002b5c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d9',
    prevHash: '00000000000000000003c6d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7e0',
    merkleRoot: '9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a',
    timestamp: 1724830200,
    txCount: 3120,
    sizeBytes: 1612400,
    weight: 3998900,
    difficulty: 89452019482711,
    nonce: 194820158,
    minerName: 'Foundry USA',
    minerPool: 'Foundry Pool Tier 1',
    rewardSats: 312500000,
    totalFeesSats: 52140800,
    transactionsPreview: [
      'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
      'f1e2d3c4b5a6f7e8d9c0b1a2f3e4d5c6b7a8f9e0d1c2b3a4f5e6d7c8b9a0f1e2'
    ]
  },
  {
    height: 858918,
    hash: '00000000000000000003c6d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7e0',
    prevHash: '00000000000000000004d7e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7f1',
    merkleRoot: '1c2b3a4f5e6d7c8b9a0f1e2d3c4b5a6f7e8d9c0b1a2f3e4d5c6b7a8f9e0d1c2b',
    timestamp: 1724829600,
    txCount: 2650,
    sizeBytes: 1480200,
    weight: 3890100,
    difficulty: 89452019482711,
    nonce: 482019482,
    minerName: 'F2Pool',
    minerPool: 'F2Pool Hash Syndicate',
    rewardSats: 312500000,
    totalFeesSats: 39480200,
    transactionsPreview: [
      'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3'
    ]
  }
];

export const SEED_TRANSACTIONS: BitcoinTransaction[] = [
  {
    txid: 'e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4',
    blockHeight: 858920,
    blockHash: '00000000000000000001a4b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
    timestamp: 1724830800,
    confirmations: 42,
    sizeBytes: 374,
    vsizeBytes: 218,
    weight: 872,
    feeSats: 4500,
    feerateSatVb: 20.64,
    version: 2,
    locktime: 0,
    inputs: [
      {
        txid: '1111111111111111111111111111111111111111111111111111111111111111',
        vout: 0,
        address: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
        valueSats: 150000000, // 1.50 BTC
        scriptType: 'P2PKH',
        clusterId: 'cls_lazarus_drain_01',
        entityName: 'Lazarus / DPRK State Extortion Cluster'
      },
      {
        txid: '2222222222222222222222222222222222222222222222222222222222222222',
        vout: 1,
        address: '1CoSpendVictimLootAddressA1b2c3d4e5f',
        valueSats: 200000000, // 2.00 BTC
        scriptType: 'P2PKH',
        clusterId: 'cls_lazarus_drain_01',
        entityName: 'Lazarus / DPRK State Extortion Cluster'
      },
      {
        txid: '3333333333333333333333333333333333333333333333333333333333333333',
        vout: 0,
        address: '1CoSpendVictimLootAddressB2c3d4e5f6g',
        valueSats: 135000000, // 1.35 BTC
        scriptType: 'P2PKH',
        clusterId: 'cls_lazarus_drain_01',
        entityName: 'Lazarus / DPRK State Extortion Cluster'
      }
    ],
    outputs: [
      {
        address: '3LazarusPeelChainIntermediateHop88v7w',
        valueSats: 400000000, // 4.00 BTC (Payment/Hop)
        scriptType: 'P2SH',
        vout: 0,
        isSpent: true,
        spentTxid: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
        isChangeCandidate: false,
        entityName: 'Lazarus / DPRK State Extortion Cluster'
      },
      {
        address: 'bc1qfreshchangecandidate99x8a7b6c5d4e3f2',
        valueSats: 84995500, // 0.849955 BTC (Calculated Change)
        scriptType: 'P2WPKH',
        vout: 1,
        isSpent: false,
        isChangeCandidate: true,
        changeConfidence: 86,
        changeEvidence: [
          'Address freshness: Address had 0 historical transactions prior to this block',
          'Uneven value heuristic: Output amount (0.849955 BTC) matches computed remainder minus standard fee',
          'Position & locktime heuristic: Standard second output position in 2-output spend structure'
        ]
      }
    ],
    totalInputSats: 485000000, // 4.85 BTC
    totalOutputSats: 484995500,
    h1Triggered: true,
    h1Confidence: 'HIGH',
    h1InputAddresses: [
      '1LazarusHeistVictimDrain99x8a7b6c5d4e',
      '1CoSpendVictimLootAddressA1b2c3d4e5f',
      '1CoSpendVictimLootAddressB2c3d4e5f6g'
    ],
    h2ChangeCandidate: {
      address: 'bc1qfreshchangecandidate99x8a7b6c5d4e3f2',
      confidencePercent: 86,
      signals: {
        freshness: true,
        scriptTypeMatch: false,
        valueHeuristic: true,
        positionAnalysis: true,
        addressReuseDetected: false
      },
      explanation: 'Heuristic H2 detected output index 1 as highly probable change. It received an irregular fractional remainder amount (0.849955 BTC) with no prior on-chain history.'
    },
    riskScore: 98,
    riskLevel: 'Critical'
  },
  {
    txid: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
    blockHeight: 858919,
    blockHash: '00000000000000000002b5c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d9',
    timestamp: 1724830200,
    confirmations: 43,
    sizeBytes: 224,
    vsizeBytes: 142,
    weight: 568,
    feeSats: 2800,
    feerateSatVb: 19.71,
    version: 2,
    locktime: 0,
    inputs: [
      {
        txid: 'e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4',
        vout: 0,
        address: '3LazarusPeelChainIntermediateHop88v7w',
        valueSats: 400000000,
        scriptType: 'P2SH',
        clusterId: 'cls_lazarus_drain_01',
        entityName: 'Lazarus / DPRK State Extortion Cluster'
      }
    ],
    outputs: [
      {
        address: 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
        valueSats: 300000000, // 3.00 BTC to Wasabi Mixer
        scriptType: 'P2WPKH',
        vout: 0,
        isSpent: true,
        spentTxid: '4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e',
        entityName: 'Wasabi / CoinJoin Coordinator 2.0'
      },
      {
        address: 'bc1qpeelchangehopsecondary77x8v9a0b1',
        valueSats: 99997200, // ~0.999972 BTC Change
        scriptType: 'P2WPKH',
        vout: 1,
        isSpent: false,
        isChangeCandidate: true,
        changeConfidence: 91,
        changeEvidence: [
          'Address freshness: Clean unspent UTXO',
          'Round number payment detected on vout 0 (3.00000000 BTC exactly)',
          'Peel chain pattern match: Single input to round payment + unspent remainder'
        ]
      }
    ],
    totalInputSats: 400000000,
    totalOutputSats: 399997200,
    h1Triggered: false,
    h2ChangeCandidate: {
      address: 'bc1qpeelchangehopsecondary77x8v9a0b1',
      confidencePercent: 91,
      signals: {
        freshness: true,
        scriptTypeMatch: true,
        valueHeuristic: true,
        positionAnalysis: true,
        addressReuseDetected: false
      },
      explanation: 'Classic Peel Chain signature: Whole number payment (3.00 BTC) routed to CoinJoin mixer while the irregular remainder (0.999972 BTC) was redirected to fresh change address.'
    },
    riskScore: 95,
    riskLevel: 'Critical'
  },
  {
    txid: '4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e',
    blockHeight: 858920,
    blockHash: '00000000000000000001a4b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
    timestamp: 1724830800,
    confirmations: 42,
    sizeBytes: 1240,
    vsizeBytes: 680,
    weight: 2720,
    feeSats: 15400,
    feerateSatVb: 22.64,
    version: 2,
    locktime: 0,
    inputs: [
      {
        txid: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
        vout: 0,
        address: 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
        valueSats: 300000000,
        scriptType: 'P2WPKH',
        clusterId: 'cls_wasabi_pool_99',
        entityName: 'Wasabi / CoinJoin Coordinator 2.0'
      },
      {
        txid: 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
        vout: 0,
        address: 'bc1q8c6fshw20f4m22n3m29u54k92m6t8v9h3n5j6k',
        valueSats: 100000000,
        scriptType: 'P2WPKH',
        clusterId: 'cls_wasabi_pool_99',
        entityName: 'Wasabi / CoinJoin Coordinator 2.0'
      }
    ],
    outputs: [
      {
        address: 'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h',
        valueSats: 100000000, // 1.00 BTC Equal output (Binance deposit)
        scriptType: 'P2WPKH',
        vout: 0,
        isSpent: false,
        entityName: 'Binance (Hot Wallet 14)'
      },
      {
        address: 'bc1qanonymizedparticipantmixed01x8v9w0',
        valueSats: 100000000, // 1.00 BTC Equal output
        scriptType: 'P2WPKH',
        vout: 1,
        isSpent: false
      },
      {
        address: 'bc1qanonymizedparticipantmixed02x7y8z9',
        valueSats: 100000000, // 1.00 BTC Equal output
        scriptType: 'P2WPKH',
        vout: 2,
        isSpent: false
      },
      {
        address: 'bc1qremnantmixcoordinatorfee99a8b7c6',
        valueSats: 99984600, // Remainder coordinator fee
        scriptType: 'P2WPKH',
        vout: 3,
        isSpent: false
      }
    ],
    totalInputSats: 400000000,
    totalOutputSats: 399984600,
    h1Triggered: false, // CoinJoin is specifically excluded from naive H1 common-spend
    h1Confidence: 'LOW',
    riskScore: 92,
    riskLevel: 'Critical'
  },
  {
    txid: '7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e',
    blockHeight: 858920,
    blockHash: '00000000000000000001a4b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
    timestamp: 1724830800,
    confirmations: 42,
    sizeBytes: 310,
    vsizeBytes: 190,
    weight: 760,
    feeSats: 3200,
    feerateSatVb: 16.84,
    version: 2,
    locktime: 0,
    inputs: [
      {
        txid: '4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e',
        vout: 0,
        address: 'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h',
        valueSats: 100000000,
        scriptType: 'P2WPKH',
        clusterId: 'cls_binance_pool_01',
        entityName: 'Binance (Hot Wallet 14)'
      },
      {
        txid: '8888888888888888888888888888888888888888888888888888888888888888',
        vout: 1,
        address: '34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo',
        valueSats: 450000000,
        scriptType: 'P2SH',
        clusterId: 'cls_binance_pool_01',
        entityName: 'Binance (Hot Wallet 14)'
      }
    ],
    outputs: [
      {
        address: '3FHNBLobJgmTwNmTkmLHb6Gv9hC1pP6Lg4',
        valueSats: 549996800,
        scriptType: 'P2SH',
        vout: 0,
        isSpent: false,
        entityName: 'Binance (Hot Wallet 14)'
      }
    ],
    totalInputSats: 550000000,
    totalOutputSats: 549996800,
    h1Triggered: true,
    h1Confidence: 'HIGH',
    h1InputAddresses: [
      'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h',
      '34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo'
    ],
    riskScore: 12,
    riskLevel: 'Low'
  }
];

export const SEED_ADDRESSES: Record<string, BitcoinAddress> = {
  '1LazarusHeistVictimDrain99x8a7b6c5d4e': {
    address: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
    addressType: 'P2PKH',
    txCount: 14,
    totalReceivedSats: 1500000000, // 15.0 BTC
    totalSentSats: 1500000000,
    balanceSats: 0,
    firstSeenTimestamp: 1723400000,
    lastSeenTimestamp: 1724830800,
    clusterId: 'cls_lazarus_drain_01',
    clusterLabel: 'Lazarus / APT38 High-Taint Cluster',
    entityId: 'ent_lazarus_group',
    entityName: 'Lazarus / DPRK State Extortion Cluster',
    entityCategory: 'Ransomware',
    entityConfidence: 'HIGH',
    riskScore: 98,
    riskLevel: 'Critical',
    tags: ['Sanctioned', 'Drainage-Origin', 'Extortion-Funds', 'APT38-Actor']
  },
  '3LazarusPeelChainIntermediateHop88v7w': {
    address: '3LazarusPeelChainIntermediateHop88v7w',
    addressType: 'P2SH',
    txCount: 4,
    totalReceivedSats: 400000000,
    totalSentSats: 400000000,
    balanceSats: 0,
    firstSeenTimestamp: 1724830800,
    lastSeenTimestamp: 1724830200,
    clusterId: 'cls_lazarus_drain_01',
    clusterLabel: 'Lazarus / APT38 High-Taint Cluster',
    entityId: 'ent_lazarus_group',
    entityName: 'Lazarus / DPRK State Extortion Cluster',
    entityCategory: 'Ransomware',
    entityConfidence: 'HIGH',
    riskScore: 95,
    riskLevel: 'Critical',
    tags: ['Peel-Hop', 'Direct-Exposure', 'Laundering-Layer']
  },
  'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4': {
    address: 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
    addressType: 'P2WPKH',
    txCount: 120,
    totalReceivedSats: 12400000000,
    totalSentSats: 12400000000,
    balanceSats: 0,
    firstSeenTimestamp: 1721000000,
    lastSeenTimestamp: 1724830800,
    clusterId: 'cls_wasabi_pool_99',
    clusterLabel: 'Wasabi CoinJoin Mixed Output Cluster',
    entityId: 'ent_wasabi_mixer',
    entityName: 'Wasabi / CoinJoin Coordinator 2.0',
    entityCategory: 'Mixer',
    entityConfidence: 'VERIFIED',
    riskScore: 92,
    riskLevel: 'Critical',
    tags: ['Mixer-Pool', 'CoinJoin', 'High-Risk-VASP']
  },
  'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h': {
    address: 'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h',
    addressType: 'P2WPKH',
    txCount: 450,
    totalReceivedSats: 84500000000,
    totalSentSats: 82000000000,
    balanceSats: 2500000000,
    firstSeenTimestamp: 1680000000,
    lastSeenTimestamp: 1724830800,
    clusterId: 'cls_binance_pool_01',
    clusterLabel: 'Binance Hot Wallet Cluster #14',
    entityId: 'ent_binance_hot',
    entityName: 'Binance (Hot Wallet 14)',
    entityCategory: 'Exchange',
    entityConfidence: 'VERIFIED',
    riskScore: 12,
    riskLevel: 'Low',
    tags: ['Regulated-CEX', 'Deposit-Gateway', 'Proof-of-Reserves']
  },
  '34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo': {
    address: '34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo',
    addressType: 'P2SH',
    txCount: 1420,
    totalReceivedSats: 248000000000,
    totalSentSats: 248000000000,
    balanceSats: 0,
    firstSeenTimestamp: 1620000000,
    lastSeenTimestamp: 1724830800,
    clusterId: 'cls_binance_pool_01',
    clusterLabel: 'Binance Hot Wallet Cluster #14',
    entityId: 'ent_binance_hot',
    entityName: 'Binance (Hot Wallet 14)',
    entityCategory: 'Exchange',
    entityConfidence: 'VERIFIED',
    riskScore: 12,
    riskLevel: 'Low',
    tags: ['Binance-Cold-Sweeper', 'High-Volume']
  },
  'bc1qfreshchangecandidate99x8a7b6c5d4e3f2': {
    address: 'bc1qfreshchangecandidate99x8a7b6c5d4e3f2',
    addressType: 'P2WPKH',
    txCount: 1,
    totalReceivedSats: 84995500,
    totalSentSats: 0,
    balanceSats: 84995500,
    firstSeenTimestamp: 1724830800,
    lastSeenTimestamp: 1724830800,
    riskScore: 84,
    riskLevel: 'High',
    tags: ['H2-Change-Candidate', 'Fresh-UTXO', 'Unspent-Remainder']
  }
};

export const SEED_CASES: InvestigationCase[] = [
  {
    id: 'case_cfd_2026_089',
    caseNumber: 'CT-2026-0089',
    title: 'Operation Chimera: Lazarus Ransomware Split & Mixer Tracing',
    description: 'Forensic tracking of multi-stage extortion payouts originating from target ransomware vector, analyzing 5-hop peel chain through CoinJoin obfuscation into centralized exchange liquidation points.',
    status: 'In Progress',
    priority: 'Critical',
    investigatorId: 'usr_admin_01',
    investigatorName: 'Special Agent Udhay',
    tags: ['Ransomware', 'Lazarus', 'CoinJoin', 'OFAC-Sanctions', 'VASP-Subpoena'],
    targetEntities: ['ent_lazarus_group', 'ent_wasabi_mixer', 'ent_binance_hot'],
    targetAddresses: [
      '1LazarusHeistVictimDrain99x8a7b6c5d4e',
      '3LazarusPeelChainIntermediateHop88v7w',
      'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
      'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h'
    ],
    targetTxids: [
      'e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4',
      'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
      '4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e'
    ],
    targetClusters: ['cls_lazarus_drain_01', 'cls_wasabi_pool_99', 'cls_binance_pool_01'],
    createdAt: '2026-08-24T14:32:00Z',
    updatedAt: '2026-08-28T09:15:00Z',
    notesCount: 4,
    evidenceCount: 6,
    reportsCount: 1
  },
  {
    id: 'case_cfd_2026_094',
    caseNumber: 'CT-2026-0094',
    title: 'Hydra Darknet Remnant Liquidation & Cold Sweep Audit',
    description: 'Monitoring residual escrow UTXOs and co-spend clusters connected to historical darknet market wallets flagged during multilateral seizure operations.',
    status: 'Open',
    priority: 'High',
    investigatorId: 'usr_analyst_02',
    investigatorName: 'Senior Analyst Maya Lin',
    tags: ['Darknet', 'Historic-Seizure', 'Escrow-Trace', 'Cluster-Expansion'],
    targetEntities: ['ent_darkmarket_hydra_vintage'],
    targetAddresses: ['1HydraDarknetMarketVendorEscrow98x7a'],
    targetTxids: [],
    targetClusters: ['cls_hydra_historic_01'],
    createdAt: '2026-08-26T11:00:00Z',
    updatedAt: '2026-08-27T16:40:00Z',
    notesCount: 2,
    evidenceCount: 3,
    reportsCount: 0
  },
  {
    id: 'case_cfd_2026_062',
    caseNumber: 'CT-2026-0062',
    title: 'Institutional Mining Pool Subsidy & VASP Routing Compliance',
    description: 'Routine quarterly compliance certification verifying proof of clean provenance for institutional mining pool coinbase distributions.',
    status: 'Closed',
    priority: 'Low',
    investigatorId: 'usr_viewer_03',
    investigatorName: 'Compliance Officer Davis',
    tags: ['Compliance', 'Clean-Provenance', 'AntPool', 'Coinbase-Verification'],
    targetEntities: ['ent_antpool_mining', 'ent_coinbase_cold'],
    targetAddresses: ['bc1qantpoolcoinbasesubsidypayout01x9z8'],
    targetTxids: [],
    targetClusters: ['cls_antpool_payouts_01'],
    createdAt: '2026-08-01T08:00:00Z',
    updatedAt: '2026-08-18T17:00:00Z',
    notesCount: 3,
    evidenceCount: 5,
    reportsCount: 1
  }
];

export const SEED_EVIDENCE: CaseEvidenceItem[] = [
  {
    id: 'evi_001',
    caseId: 'case_cfd_2026_089',
    type: 'transaction',
    title: 'Initial Multi-Input Ransomware Drainage Tx (e8c3...d2c4)',
    description: 'Transaction combining 3 unspent victim deposits totaling 4.85 BTC into a single consolidated transaction. Triggers H1 Multi-Input heuristic with HIGH confidence.',
    dataReference: 'e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4',
    sha256Checksum: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
    addedBy: 'Special Agent Udhay',
    createdAt: '2026-08-25T10:14:00Z',
    verified: true
  },
  {
    id: 'evi_002',
    caseId: 'case_cfd_2026_089',
    type: 'address',
    title: 'OFAC-Sanctioned Threat Actor Genesis Address',
    description: 'Victim drain origin point verified against US Treasury OFAC SDN listing #2024-819.',
    dataReference: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
    sha256Checksum: '11223344556677889900aabbccddeeff0011223344556677889900aabbccddee',
    addedBy: 'Special Agent Udhay',
    createdAt: '2026-08-25T10:20:00Z',
    verified: true
  },
  {
    id: 'evi_003',
    caseId: 'case_cfd_2026_089',
    type: 'graph_snapshot',
    title: '3-Hop Forensic Fund Flow Graph (Drain -> Peel -> Wasabi -> Binance)',
    description: 'Complete interactive network graph snapshot illustrating direct and indirect fund flow vectors with calculated 1.0 BTC deposit into regulated VASP.',
    dataReference: 'graph_snapshot_chimera_20260825.json',
    sha256Checksum: '445566778899aabbccddeeff00112233445566778899aabbccddeeff00112233',
    addedBy: 'Special Agent Udhay',
    createdAt: '2026-08-26T15:30:00Z',
    verified: true
  }
];

export const SEED_NOTES: CaseNote[] = [
  {
    id: 'note_001',
    caseId: 'case_cfd_2026_089',
    authorName: 'Special Agent Udhay',
    content: 'Initial H1 Multi-Input heuristic clustering has unified 3 separate input addresses under single control (Cluster cls_lazarus_drain_01). Transaction graph indicates funds were peeled in 4.0 BTC and 0.849 BTC tranches.',
    createdAt: '2026-08-25T11:00:00Z',
    updatedAt: '2026-08-25T11:00:00Z',
    tags: ['H1-Clustering', 'Peel-Chain']
  },
  {
    id: 'note_002',
    caseId: 'case_cfd_2026_089',
    authorName: 'Senior Analyst Maya Lin',
    content: 'Wasabi CoinJoin pool output round at Block 858920 successfully mapped. Despite mixing attempts, the 1.00000000 BTC output was deposited within 1 block into Binance Hot Wallet (bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h). Preparing 2703(d) order draft for VASP account identification.',
    createdAt: '2026-08-26T16:20:00Z',
    updatedAt: '2026-08-26T16:20:00Z',
    tags: ['CoinJoin-Deobfuscation', 'VASP-Subpoena']
  }
];

export const SEED_REPORTS: ForensicReport[] = [
  {
    id: 'rep_cfd_2026_001',
    caseId: 'case_cfd_2026_089',
    reportNumber: 'CTR-2026-089-A',
    title: 'Forensic Intelligence Dossier: Lazarus Heist Laundering Path & Exchange Liquidation',
    classification: 'LAW ENFORCEMENT SENSITIVE',
    author: 'Special Agent Udhay',
    agency: 'Cyber Forensics & Financial Crimes Division',
    targetQuery: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
    targetType: 'address',
    createdAt: '2026-08-27T18:00:00Z',
    executiveSummary: 'This forensic intelligence report details the automated de-anonymization and transaction graph tracking of 4.85 BTC extracted in an extortion campaign. Applying H1 Multi-Input Co-Spending heuristics and H2 Change-Address identification, investigators established common control over 3 initial input addresses and successfully traced subsequent hops through a CoinJoin mixing coordinator to a final 1.00 BTC deposit into a known centralized exchange.',
    investigationScope: 'Transactions between Block Height 858918 and 858920 involving cluster cls_lazarus_drain_01.',
    dataSources: [
      'Bitcoin Mainnet Ledger (Verified Node)',
      'OFAC Specially Designated Nationals (SDN) Database',
      'ChainTrace Known Entity Intelligence Index v4.2'
    ],
    methodology: {
      h1MultiInputUsed: true,
      h2ChangeDetectionUsed: true,
      h3EntityAttributionUsed: true,
      flowTracingMethod: 'FIFO and Proportional Exposure Tracing with Graph Traversal Limits',
      limitationsDisclaimer: 'Heuristic clustering (H1) indicates high-probability common spending control but does not provide absolute cryptographic proof of legal ownership. CoinJoin transactions are analyzed using volume heuristics and timing correlations.'
    },
    observedFacts: [
      'Transaction e8c3...d2c4 consolidated 4.85 BTC across 3 input addresses at Block 858920.',
      'Output 0 routed 4.00 BTC to P2SH address 3LazarusPeelChainIntermediateHop88v7w.',
      'Output 1 created fresh P2WPKH address bc1qfreshchangecandidate99x8a7b6c5d4e3f2 with 0.849955 BTC.',
      'Transaction 4d5e...d5e disbursed 1.00 BTC to verified Binance hot wallet address bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h.'
    ],
    heuristicInferences: [
      {
        hypothesis: 'Common Control of Input Addresses',
        heuristic: 'H1 Multi-Input Co-Spending Heuristic',
        confidence: 'HIGH',
        evidence: [
          'All 3 input UTXOs were signed within the same spending transaction.',
          'Inputs utilized identical legacy script templates.'
        ]
      },
      {
        hypothesis: 'Change Address Attribution',
        heuristic: 'H2 Change Address Detection',
        confidence: 'HIGH',
        evidence: [
          'Address bc1qfreshchangecandidate99x8a7b6c5d4e3f2 was brand new (0 historical transactions).',
          'Value (0.849955 BTC) represents the mathematical remainder of the payment minus network fee.'
        ]
      }
    ],
    riskEvaluation: {
      compositeScore: 98,
      level: 'Critical',
      flaggedEntities: ['Lazarus / DPRK State Extortion Cluster', 'Wasabi / CoinJoin Coordinator 2.0'],
      riskNarrative: 'Direct attribution to OFAC-designated state-sponsored cyber actor. Immediate VASP notification and asset freeze recommended.'
    },
    conclusions: 'Investigative evidence demonstrates direct continuous flow of illicit funds from genesis ransomware addresses to a known regulated VASP. VASP subpoena should be issued for KYC records associated with deposit address bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h.',
    analystSignOff: {
      analystName: 'Special Agent Udhay',
      badge: 'CFD-8821',
      timestamp: '2026-08-27T18:30:00Z',
      digitalSignatureHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    }
  }
];

export const SEED_DATA_SOURCES: DataSourceStatus[] = [
  {
    id: 'ds_blockstream',
    name: 'Blockstream Electrs Mainnet API',
    providerType: 'Blockstream API',
    endpoint: 'https://blockstream.info/api',
    status: 'Online',
    latencyMs: 142,
    requestsTotal: 12480,
    requestsSuccessful: 12465,
    requestsFailed: 15,
    lastSuccessfulSync: 'Just now',
    isPrimary: true,
    rateLimitStatus: 'Active (300 req/min)'
  },
  {
    id: 'ds_mempool',
    name: 'Mempool.space Forensic Ingestion Feed',
    providerType: 'Mempool.space API',
    endpoint: 'https://mempool.space/api',
    status: 'Online',
    latencyMs: 118,
    requestsTotal: 8420,
    requestsSuccessful: 8412,
    requestsFailed: 8,
    lastSuccessfulSync: 'Just now',
    isPrimary: false,
    rateLimitStatus: 'Healthy (Unthrottled)'
  },
  {
    id: 'ds_bitcoin_rpc',
    name: 'Bitcoin Core Full Node (Local RPC)',
    providerType: 'Bitcoin Core RPC',
    endpoint: 'http://127.0.0.1:8332',
    status: 'Degraded',
    latencyMs: 4,
    requestsTotal: 340,
    requestsSuccessful: 310,
    requestsFailed: 30,
    lastSuccessfulSync: '2 minutes ago',
    isPrimary: false,
    rateLimitStatus: 'Internal Network'
  },
  {
    id: 'ds_forensic_db',
    name: 'ChainTrace High-Speed Deterministic Index',
    providerType: 'Deterministic Forensics Index',
    endpoint: 'embedded://forensics.db',
    status: 'Online',
    latencyMs: 1,
    requestsTotal: 49200,
    requestsSuccessful: 49200,
    requestsFailed: 0,
    lastSuccessfulSync: 'Realtime',
    isPrimary: true,
    rateLimitStatus: 'Unlimited Local Memory'
  }
];

export const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud_001',
    timestamp: '2026-08-28T09:15:00Z',
    user: 'Special Agent Udhay',
    userRole: 'Admin',
    action: 'SEARCH_QUERY',
    objectType: 'address',
    objectId: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
    ipAddress: '10.240.12.84',
    details: 'Investigated target address with depth=3 and H1/H2 heuristic engines enabled.'
  },
  {
    id: 'aud_002',
    timestamp: '2026-08-28T08:40:00Z',
    user: 'Special Agent Udhay',
    userRole: 'Admin',
    action: 'ATTACH_EVIDENCE',
    objectType: 'case_evidence',
    objectId: 'evi_003',
    ipAddress: '10.240.12.84',
    details: 'Attached interactive graph snapshot to Case CT-2026-0089.'
  },
  {
    id: 'aud_003',
    timestamp: '2026-08-27T18:00:00Z',
    user: 'Special Agent Udhay',
    userRole: 'Admin',
    action: 'GENERATE_REPORT',
    objectType: 'forensic_report',
    objectId: 'rep_cfd_2026_001',
    ipAddress: '10.240.12.84',
    details: 'Generated and digitally signed forensic intelligence dossier CTR-2026-089-A.'
  },
  {
    id: 'aud_004',
    timestamp: '2026-08-27T14:22:00Z',
    user: 'Senior Analyst Maya Lin',
    userRole: 'Analyst',
    action: 'CREATE_CASE',
    objectType: 'investigation_case',
    objectId: 'case_cfd_2026_094',
    ipAddress: '10.240.14.19',
    details: 'Opened new investigation case for Hydra Darknet Remnant Liquidation.'
  },
  {
    id: 'aud_005',
    timestamp: '2026-08-27T10:11:00Z',
    user: 'Special Agent Udhay',
    userRole: 'Admin',
    action: 'H1_CLUSTERING_RUN',
    objectType: 'cluster',
    objectId: 'cls_lazarus_drain_01',
    ipAddress: '10.240.12.84',
    details: 'Executed Disjoint Set Union clustering over 48 Bitcoin blocks. Generated 14 co-spend edges.'
  }
];
