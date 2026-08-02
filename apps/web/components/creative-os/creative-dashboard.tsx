import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Palette, Video, Layers, Send, Columns } from 'lucide-react';

import { ResearchTab } from './research-tab.js';
import { ProjectsTab } from './projects-tab.js';
import { AssetsTab } from './assets-tab.js';
import { BriefsTab } from './briefs-tab.js';
import { PublishingTab } from './publishing-tab.js';

export function CreativeDashboard() {
  const [activeSubTab, setActiveSubTab] = useState<'research' | 'projects' | 'assets' | 'briefs' | 'publishing'>('projects'); // Default Projects Kanban view
  const [loading, setLoading] = useState(true);

  const [researchData, setResearchData] = useState<any>(null);
  const [assetData, setAssetData] = useState<any>(null);

  const fetchCreativeData = useCallback(async () => {
    try {
      const [resR, resA] = await Promise.all([
        fetch('/api/creative/research').then((r) => r.json()),
        fetch('/api/creative/assets').then((r) => r.json())
      ]);
      if (resR.success) setResearchData(resR);
      if (resA.success) setAssetData(resA);
    } catch (err) {
      console.error('Failed to load Creative OS data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCreativeData();
  }, [fetchCreativeData]);

  const handleSaveResearch = async (query: string) => {
    await fetch('/api/creative/research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    await fetchCreativeData();
  };

  const handleGenerateBrief = async (input: any) => {
    const res = await fetch('/api/creative/briefs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });
    return await res.json();
  };

  if (loading) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center space-y-4 max-w-xl mx-auto my-12 border border-white/10">
        <div className="w-10 h-10 border-2 border-brand-orange/30 border-t-brand-orange rounded-full animate-spin mx-auto" />
        <div className="text-xs font-bold text-slate-300 uppercase tracking-widest animate-pulse">
          Initializing Creative OS AI Studio & Memory System...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-white">Creative OS Studio</h2>
          <p className="text-xs text-slate-400 mt-1">Autonomous AI creative strategy, brief creation, and asset pipeline</p>
        </div>
      </div>

      {/* Sub-Tab Navigation */}
      <div className="flex items-center space-x-1 border-b border-white/10 pb-2 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('projects')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'projects'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Creative Projects (Kanban)
        </button>

        <button
          onClick={() => setActiveSubTab('research')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'research'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          AI Research Engine
        </button>

        <button
          onClick={() => setActiveSubTab('briefs')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'briefs'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          4-Part Script Generator
        </button>

        <button
          onClick={() => setActiveSubTab('assets')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'assets'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Asset Library & Brand Kit
        </button>

        <button
          onClick={() => setActiveSubTab('publishing')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'publishing'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Publishing Queue
        </button>
      </div>

      {/* Canvas */}
      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {activeSubTab === 'projects' && <ProjectsTab />}

        {activeSubTab === 'research' && (
          <ResearchTab
            trends={researchData?.trends || []}
            viralHooks={researchData?.viralHooks || []}
            onSaveResearch={handleSaveResearch}
          />
        )}

        {activeSubTab === 'briefs' && <BriefsTab onGenerateBrief={handleGenerateBrief} />}

        {activeSubTab === 'assets' && (
          <AssetsTab assets={assetData?.assets || []} brandKit={assetData?.brandKit || {}} onRefreshAssets={fetchCreativeData} />
        )}

        {activeSubTab === 'publishing' && <PublishingTab />}
      </motion.div>
    </div>
  );
}
