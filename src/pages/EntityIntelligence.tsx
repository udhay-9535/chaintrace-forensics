import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Entity, EntityCategory } from '../types';
import { 
  ShieldAlert, 
  Search, 
  Building2, 
  Split, 
  Pickaxe, 
  Skull, 
  CheckCircle2, 
  ExternalLink, 
  Briefcase, 
  Globe, 
  Layers,
  ArrowRight
} from 'lucide-react';
import { RiskBadge } from '../components/common/RiskBadge';
import { useNavigate } from 'react-router-dom';
import { AddToCaseModal } from '../components/common/AddToCaseModal';

export const EntityIntelligence: React.FC = () => {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [showAddToCase, setShowAddToCase] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadEntities = async () => {
      setIsLoading(true);
      try {
        const data = await api.getEntities();
        setEntities(data);
      } catch (err) {
        console.error('Failed to load entities:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadEntities();
  }, []);

  const categories: { label: string; value: string }[] = [
    { label: 'All Entities', value: 'ALL' },
    { label: 'Centralized Exchanges', value: 'Exchange' },
    { label: 'Mixers / CoinJoin', value: 'Mixer' },
    { label: 'Sanctioned Actors', value: 'Sanctioned' },
    { label: 'Mining Pools', value: 'Mining Pool' },
    { label: 'Ransomware', value: 'Ransomware' }
  ];

  const filteredEntities = entities.filter(e => {
    const matchesCategory = selectedCategory === 'ALL' || e.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.addresses.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="entity-intelligence-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 bg-blue-950/70 px-2 py-0.5 rounded border border-blue-800">
              H3 ENTITY REPOSITORY
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              OFAC & VASP CROSS-INDEXED
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Known Entity Intelligence & Attribution</h1>
          <p className="text-xs text-slate-400">
            Attributed wallet databases of Tier-1 centralized exchanges, mining pools, mixing protocols, and state-sponsored threat groups.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right font-mono hidden sm:block">
            <span className="text-xs text-slate-400 block">Attributed Entities</span>
            <span className="text-lg font-bold text-cyan-400">{entities.length} Indexed</span>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {categories.map(cat => (
            <button
              key={cat.value}
              id={`entity-filter-${cat.value.toLowerCase()}`}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedCategory === cat.value
                  ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            id="entity-search-filter"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search entity name, tag, or address..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Entities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEntities.map(ent => (
          <div
            key={ent.id}
            id={`entity-card-${ent.id}`}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4 hover:border-slate-700 transition flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800/60 inline-block mb-1">
                    {ent.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-100">{ent.name}</h3>
                </div>
                <RiskBadge score={ent.riskScore} level={ent.riskLevel} size="sm" />
              </div>

              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                {ent.description}
              </p>

              {ent.jurisdiction && (
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                  <Globe className="w-3.5 h-3.5 text-slate-500" />
                  <span>Jurisdiction: {ent.jurisdiction}</span>
                </div>
              )}

              {/* Monitored Addresses Count */}
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-400">MONITORED CLUSTER ADDRESSES</span>
                  <span className="text-cyan-400 font-bold">{ent.addresses.length}</span>
                </div>
                <div className="space-y-1">
                  {ent.addresses.slice(0, 2).map((addr, idx) => (
                    <button
                      key={idx}
                      onClick={() => navigate(`/investigate/address?q=${encodeURIComponent(addr)}`)}
                      className="text-[11px] font-mono text-slate-400 hover:text-cyan-300 hover:underline block truncate w-full text-left"
                    >
                      {addr}
                    </button>
                  ))}
                  {ent.addresses.length > 2 && (
                    <span className="text-[10px] font-mono text-slate-600 block">
                      + {ent.addresses.length - 2} additional public keys
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
              <button
                onClick={() => navigate(`/forensics/graph?q=${encodeURIComponent(ent.name)}`)}
                className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-lg transition text-center flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                <span>Graph</span>
              </button>

              <button
                onClick={() => {
                  setSelectedEntity(ent);
                  setShowAddToCase(true);
                }}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition border border-slate-700"
                title="Pin Entity to Case"
              >
                <Briefcase className="w-4 h-4 text-amber-400" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedEntity && (
        <AddToCaseModal
          isOpen={showAddToCase}
          onClose={() => setShowAddToCase(false)}
          targetType="entity"
          targetValue={selectedEntity.id}
          targetTitle={selectedEntity.name}
        />
      )}
    </div>
  );
};
