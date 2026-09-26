import { BitcoinBlock, BitcoinTransaction, BitcoinAddress, AddressType } from '../types';
import { dbStore } from '../database/store';

export interface BlockchainProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  getLatestBlock(): Promise<BitcoinBlock>;
  getBlock(hashOrHeight: string | number): Promise<BitcoinBlock | null>;
  getTransaction(txid: string): Promise<BitcoinTransaction | null>;
  getAddress(address: string): Promise<BitcoinAddress | null>;
  getAddressTransactions(address: string, limit?: number): Promise<BitcoinTransaction[]>;
}

// Utility to detect address type from string
export function detectAddressType(addr: string): AddressType {
  if (addr.startsWith('1')) return 'P2PKH';
  if (addr.startsWith('3')) return 'P2SH';
  if (addr.startsWith('bc1q')) return 'P2WPKH';
  if (addr.startsWith('bc1p')) return 'P2TR';
  if (addr.startsWith('bc1')) return 'P2WSH';
  return 'Unknown';
}

// Blockstream / Esplora Provider
export class BlockstreamProvider implements BlockchainProvider {
  public name = 'Blockstream API';
  private baseUrl: string;
  private timeoutMs: number;

  constructor(baseUrl: string = process.env.BLOCKSTREAM_API_URL || 'https://blockstream.info/api', timeoutMs: number = 7000) {
    this.baseUrl = baseUrl;
    this.timeoutMs = timeoutMs;
  }

  private async fetchWithTimeout(endpoint: string): Promise<any> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        signal: controller.signal,
        headers: { 'User-Agent': 'ChainTrace-Forensics/1.0' }
      });
      clearTimeout(id);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return text;
      }
    } catch (err: any) {
      clearTimeout(id);
      throw err;
    }
  }

  public async isAvailable(): Promise<boolean> {
    try {
      const height = await this.fetchWithTimeout('/blocks/tip/height');
      return !isNaN(Number(height));
    } catch {
      return false;
    }
  }

  public async getLatestBlock(): Promise<BitcoinBlock> {
    const tipHash = await this.fetchWithTimeout('/blocks/tip/hash');
    const blockData = await this.fetchWithTimeout(`/block/${tipHash}`);
    return this.normalizeBlock(blockData);
  }

  public async getBlock(hashOrHeight: string | number): Promise<BitcoinBlock | null> {
    try {
      let hash = hashOrHeight.toString();
      if (typeof hashOrHeight === 'number' || /^\d+$/.test(hash)) {
        hash = await this.fetchWithTimeout(`/block-height/${hashOrHeight}`);
      }
      const blockData = await this.fetchWithTimeout(`/block/${hash}`);
      return this.normalizeBlock(blockData);
    } catch {
      return null;
    }
  }

  public async getTransaction(txid: string): Promise<BitcoinTransaction | null> {
    try {
      const txData = await this.fetchWithTimeout(`/tx/${txid}`);
      return this.normalizeTransaction(txData);
    } catch {
      return null;
    }
  }

  public async getAddress(address: string): Promise<BitcoinAddress | null> {
    try {
      const addrData = await this.fetchWithTimeout(`/address/${address}`);
      const chainStats = addrData.chain_stats || {};
      const mempoolStats = addrData.mempool_stats || {};

      const funded = (chainStats.funded_txo_sum || 0) + (mempoolStats.funded_txo_sum || 0);
      const spent = (chainStats.spent_txo_sum || 0) + (mempoolStats.spent_txo_sum || 0);
      const balance = funded - spent;
      const txCount = (chainStats.tx_count || 0) + (mempoolStats.tx_count || 0);

      const addressType = detectAddressType(address);

      return {
        address,
        addressType,
        txCount,
        totalReceivedSats: funded,
        totalSentSats: spent,
        balanceSats: Math.max(0, balance),
        riskScore: 20,
        riskLevel: 'Low',
        tags: ['Live-Mainnet-Address']
      };
    } catch {
      return null;
    }
  }

  public async getAddressTransactions(address: string, limit: number = 25): Promise<BitcoinTransaction[]> {
    try {
      const txList = await this.fetchWithTimeout(`/address/${address}/txs`);
      if (!Array.isArray(txList)) return [];
      return txList.slice(0, limit).map((tx: any) => this.normalizeTransaction(tx));
    } catch {
      return [];
    }
  }

  private normalizeBlock(b: any): BitcoinBlock {
    return {
      height: b.height || 0,
      hash: b.id || b.hash || '',
      prevHash: b.previousblockhash || '',
      merkleRoot: b.merkle_root || '',
      timestamp: b.timestamp || Math.floor(Date.now() / 1000),
      txCount: b.tx_count || 0,
      sizeBytes: b.size || 0,
      weight: b.weight || 0,
      difficulty: b.difficulty || 0,
      nonce: b.nonce || 0,
      minerName: b.extras?.pool?.name || 'Unknown Miner',
      rewardSats: b.extras?.reward || 312500000,
      totalFeesSats: b.extras?.total_fees || 0
    };
  }

  private normalizeTransaction(tx: any): BitcoinTransaction {
    const inputs = (tx.vin || []).map((vin: any, idx: number) => ({
      txid: vin.txid || '',
      vout: vin.vout || 0,
      address: vin.prevout?.scriptpubkey_address || 'Coinbase/Unknown',
      valueSats: vin.prevout?.value || 0,
      scriptType: detectAddressType(vin.prevout?.scriptpubkey_address || ''),
      coinbase: !vin.txid
    }));

    const outputs = (tx.vout || []).map((vout: any, idx: number) => ({
      address: vout.scriptpubkey_address || `OP_RETURN / Script #${idx}`,
      valueSats: vout.value || 0,
      scriptType: detectAddressType(vout.scriptpubkey_address || ''),
      vout: idx,
      isSpent: false
    }));

    const totalInputSats = inputs.reduce((acc: number, cur: any) => acc + cur.valueSats, 0);
    const totalOutputSats = outputs.reduce((acc: number, cur: any) => acc + cur.valueSats, 0);
    const feeSats = tx.fee || (totalInputSats > totalOutputSats ? totalInputSats - totalOutputSats : 0);
    const vsize = tx.vsize || Math.round((tx.weight || 1000) / 4);

    return {
      txid: tx.txid || tx.id,
      blockHeight: tx.status?.block_height || 0,
      blockHash: tx.status?.block_hash,
      timestamp: tx.status?.block_time || Math.floor(Date.now() / 1000),
      confirmations: tx.status?.confirmed ? 10 : 0,
      sizeBytes: tx.size || 250,
      vsizeBytes: vsize,
      weight: tx.weight || vsize * 4,
      feeSats,
      feerateSatVb: vsize > 0 ? Number((feeSats / vsize).toFixed(2)) : 10,
      version: tx.version || 2,
      locktime: tx.locktime || 0,
      inputs,
      outputs,
      totalInputSats,
      totalOutputSats,
      h1Triggered: inputs.length > 1,
      h1Confidence: inputs.length > 1 ? 'HIGH' : undefined,
      h1InputAddresses: inputs.length > 1 ? inputs.map((i: any) => i.address).filter(Boolean) : undefined,
      riskScore: 25,
      riskLevel: 'Low'
    };
  }
}

// Mempool.space Provider
export class MempoolSpaceProvider extends BlockstreamProvider {
  constructor() {
    super(process.env.MEMPOOL_API_URL || 'https://mempool.space/api');
    this.name = 'Mempool.space API';
  }
}

// Deterministic Store Provider
export class LocalIndexProvider implements BlockchainProvider {
  public name = 'ChainTrace Deterministic Index';

  public async isAvailable(): Promise<boolean> {
    return true;
  }

  public async getLatestBlock(): Promise<BitcoinBlock> {
    const blocks = Array.from(dbStore.blocksByHeight.values());
    blocks.sort((a, b) => b.height - a.height);
    return blocks[0] || {
      height: 858920,
      hash: '00000000000000000001a4b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
      prevHash: '00000000000000000002b5c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d9',
      merkleRoot: '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b',
      timestamp: Math.floor(Date.now() / 1000),
      txCount: 2845,
      sizeBytes: 1542890,
      weight: 3992140,
      difficulty: 89452019482711,
      nonce: 318492015,
      rewardSats: 312500000,
      totalFeesSats: 48920100
    };
  }

  public async getBlock(hashOrHeight: string | number): Promise<BitcoinBlock | null> {
    if (typeof hashOrHeight === 'number' || /^\d+$/.test(hashOrHeight.toString())) {
      const height = Number(hashOrHeight);
      return dbStore.blocksByHeight.get(height) || null;
    }
    return dbStore.blocksByHash.get(hashOrHeight.toString().toLowerCase()) || null;
  }

  public async getTransaction(txid: string): Promise<BitcoinTransaction | null> {
    return dbStore.transactions.get(txid.toLowerCase()) || null;
  }

  public async getAddress(address: string): Promise<BitcoinAddress | null> {
    return dbStore.addresses.get(address) || null;
  }

  public async getAddressTransactions(address: string, limit: number = 25): Promise<BitcoinTransaction[]> {
    const txs: BitcoinTransaction[] = [];
    dbStore.transactions.forEach(tx => {
      const hasInput = tx.inputs.some(i => i.address === address);
      const hasOutput = tx.outputs.some(o => o.address === address);
      if (hasInput || hasOutput) {
        txs.push(tx);
      }
    });
    return txs.slice(0, limit);
  }
}

// Composite Blockchain Provider with Automatic Fallback Chain
export class CompositeBlockchainProvider implements BlockchainProvider {
  public name = 'ChainTrace Multi-Tier Ingestion Gateway';
  private primaryProvider: BlockchainProvider;
  private secondaryProvider: BlockchainProvider;
  private localProvider: BlockchainProvider;

  constructor() {
    this.primaryProvider = new BlockstreamProvider();
    this.secondaryProvider = new MempoolSpaceProvider();
    this.localProvider = new LocalIndexProvider();
  }

  public async isAvailable(): Promise<boolean> {
    return true;
  }

  public async getLatestBlock(): Promise<BitcoinBlock> {
    try {
      return await this.primaryProvider.getLatestBlock();
    } catch {
      try {
        return await this.secondaryProvider.getLatestBlock();
      } catch {
        return await this.localProvider.getLatestBlock();
      }
    }
  }

  public async getBlock(hashOrHeight: string | number): Promise<BitcoinBlock | null> {
    // Check local store first for instant deterministic lookups
    const local = await this.localProvider.getBlock(hashOrHeight);
    if (local) return local;

    try {
      const remote = await this.primaryProvider.getBlock(hashOrHeight);
      if (remote) {
        dbStore.blocksByHeight.set(remote.height, remote);
        dbStore.blocksByHash.set(remote.hash.toLowerCase(), remote);
        return remote;
      }
    } catch {}

    try {
      const sec = await this.secondaryProvider.getBlock(hashOrHeight);
      if (sec) {
        dbStore.blocksByHeight.set(sec.height, sec);
        dbStore.blocksByHash.set(sec.hash.toLowerCase(), sec);
        return sec;
      }
    } catch {}

    return null;
  }

  public async getTransaction(txid: string): Promise<BitcoinTransaction | null> {
    const local = await this.localProvider.getTransaction(txid);
    if (local) return local;

    try {
      const remote = await this.primaryProvider.getTransaction(txid);
      if (remote) {
        dbStore.transactions.set(remote.txid.toLowerCase(), remote);
        return remote;
      }
    } catch {}

    try {
      const sec = await this.secondaryProvider.getTransaction(txid);
      if (sec) {
        dbStore.transactions.set(sec.txid.toLowerCase(), sec);
        return sec;
      }
    } catch {}

    return null;
  }

  public async getAddress(address: string): Promise<BitcoinAddress | null> {
    const local = await this.localProvider.getAddress(address);
    if (local) return local;

    try {
      const remote = await this.primaryProvider.getAddress(address);
      if (remote) {
        dbStore.addresses.set(remote.address, remote);
        return remote;
      }
    } catch {}

    try {
      const sec = await this.secondaryProvider.getAddress(address);
      if (sec) {
        dbStore.addresses.set(sec.address, sec);
        return sec;
      }
    } catch {}

    return null;
  }

  public async getAddressTransactions(address: string, limit: number = 25): Promise<BitcoinTransaction[]> {
    const local = await this.localProvider.getAddressTransactions(address, limit);
    if (local.length > 0) return local;

    try {
      const remote = await this.primaryProvider.getAddressTransactions(address, limit);
      if (remote.length > 0) {
        remote.forEach(tx => dbStore.transactions.set(tx.txid.toLowerCase(), tx));
        return remote;
      }
    } catch {}

    return [];
  }
}

export const blockchainProvider = new CompositeBlockchainProvider();
