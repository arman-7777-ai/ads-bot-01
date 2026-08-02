import React, { useState } from 'react';
import { Search, Sparkles, TrendingUp, Compass, Target, Bookmark } from 'lucide-react';

export interface IResearchTabProps {
  trends: any[];
  viralHooks: any[];
  onSaveResearch: (query: string) => Promise<void>;
}

export function ResearchTab({ trends, viralHooks, onSaveResearch }: IResearchTabProps) {
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setSaving(true);
    try {
      await onSaveResearch(query);
      setQuery('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* AI Competitor Research Search Bar */}
      <div className="glass-card-orange p-6 rounded-3xl border border-brand-orange/30 shadow-xl space-y-4">
        <div className="flex items-center space-x-2 text-brand-orange text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>AI Research Engine & Viral Pattern Discovery</span>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search competitor brand, niche (e.g. Skincare), or viral ad hook..."
              className="w-full pl-9 pr-4 py-2.5 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-orange"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm hover:from-brand-darkOrange transition-all disabled:opacity-50"
          >
            {saving ? 'Saving to Memory...' : 'Analyze & Store →'}
          </button>
        </form>
      </div>

      {/* Competitor Ad Research Trends */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Competitor Creative Trends
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trends.map((t) => (
            <div key={t.id} className="glass-card p-5 rounded-2xl border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-bold">
                  {t.niche}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  Est. {t.roasEst}x ROAS
                </span>
              </div>

              <div>
                <h4 className="font-bold text-sm text-white">{t.brand}</h4>
                <p className="text-xs text-slate-400 font-mono mt-0.5">Format: {t.format}</p>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">Winning Hook</div>
                <p className="text-xs text-slate-200 font-sans italic">&quot;{t.hook}&quot;</p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-300 font-mono pt-1">
                <span>Offer: <strong className="text-white">{t.offer}</strong></span>
                <span className="text-brand-orange font-bold">CTR {t.ctrEst}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Viral Hook Patterns */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          High-Converting Viral Hook Patterns
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {viralHooks.map((h) => (
            <div key={h.id} className="glass-card p-4 rounded-2xl border border-white/10 space-y-2">
              <span className="px-2 py-0.5 rounded-full bg-brand-orange/20 text-brand-orange text-[10px] font-bold uppercase">
                {h.pattern}
              </span>
              <p className="text-xs text-slate-200 leading-relaxed pt-1 font-mono">{h.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
