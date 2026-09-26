import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Search, Hash, Wallet, Blocks, Shield, Briefcase, Network, ArrowRight, X, Loader2 } from 'lucide-react';
import { RiskBadge } from './RiskBadge';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const data = await api.search(query);
        setResults(data.results || []);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSelectResult = (item: any) => {
    onClose();
    if (item.type === 'address') {
      navigate(`/investigate/address?q=${encodeURIComponent(item.id)}`);
    } else if (item.type === 'transaction') {
      navigate(`/investigate/transaction?q=${encodeURIComponent(item.id)}`);
    } else if (item.type === 'block') {
      navigate(`/investigate/block?q=${encodeURIComponent(item.id)}`);
    } else if (item.type === 'entity') {
      navigate(`/data/entities?q=${encodeURIComponent(item.title)}`);
    } else if (item.type === 'cluster') {
      navigate(`/forensics/clusters?q=${encodeURIComponent(item.id)}`);
    } else if (item.type === 'case') {
      navigate(`/cases/${encodeURIComponent(item.id)}`);
    }
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'address':
        return <Wallet className="w-4 h-4 text-cyan-400" />;
      case 'transaction':
        return <Hash className="w-4 h-4 text-purple-400" />;
      case 'block':
        return <Blocks className="w-4 h-4 text-amber-400" />;
      case 'entity':
        return <Shield className="w-4 h-4 text-blue-400" />;
      case 'cluster':
        return <Network className="w-4 h-4 text-emerald-400" />;
      case 'case':
        return <Briefcase className="w-4 h-4 text-rose-400" />;
      default:
        return <Search className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div
      id="global-search-modal-backdrop"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 bg-black/80 backdrop-blur-sm p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        id="global-search-modal"
        className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800 bg-slate-950/80">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            id="global-search-input"
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search Bitcoin address, TxID, block height, entity name, case ID (Ctrl + K)..."
            className="w-full bg-transparent border-none text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          {isLoading && <Loader2 className="w-4 h-4 text-cyan-400 animate-spin shrink-0" />}
          {query && !isLoading && (
            <button
              id="clear-search-query-btn"
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800 border border-slate-700 rounded">
            ESC
          </kbd>
        </div>

        {/* Quick Suggestion Pills when empty */}
        {!query && (
          <div className="p-4 border-b border-slate-800 bg-slate-950/30">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Quick Forensic Targets</p>
            <div className="flex flex-wrap gap-2">
              <button
                id="search-suggestion-lazarus"
                onClick={() => setQuery('1LazarusHeistVictimDrain99x8a7b6c5d4e')}
                className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded text-xs font-mono text-cyan-300 transition"
              >
                1LazarusHeist... (Sanctioned)
              </button>
              <button
                id="search-suggestion-binance"
                onClick={() => setQuery('Binance')}
                className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded text-xs text-slate-300 transition"
              >
                Binance (Exchange)
              </button>
              <button
                id="search-suggestion-wasabi"
                onClick={() => setQuery('Wasabi')}
                className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded text-xs text-slate-300 transition"
              >
                Wasabi Mixer
              </button>
              <button
                id="search-suggestion-block"
                onClick={() => setQuery('858920')}
                className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded text-xs font-mono text-amber-300 transition"
              >
                Block #858,920
              </button>
            </div>
          </div>
        )}

        {/* Results List */}
        <div className="overflow-y-auto divide-y divide-slate-800/60 p-2">
          {results.length > 0 ? (
            results.map((item, index) => (
              <div
                key={`${item.type}-${item.id}-${index}`}
                id={`search-result-item-${index}`}
                onClick={() => handleSelectResult(item)}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800/70 cursor-pointer transition group"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 group-hover:border-slate-700">
                    {getIconForType(item.type)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {item.type}
                      </span>
                      <span className="text-sm font-medium text-slate-100 truncate group-hover:text-cyan-300 transition">
                        {item.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5 font-mono">{item.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.riskScore !== undefined && (
                    <RiskBadge score={item.riskScore} level={item.riskLevel} size="sm" />
                  )}
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition" />
                </div>
              </div>
            ))
          ) : query && !isLoading ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No matching on-chain addresses, transactions, blocks, or cases found for <span className="text-cyan-400 font-mono">"{query}"</span>.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
