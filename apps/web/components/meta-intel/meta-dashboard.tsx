import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  RefreshCw,
  Calendar,
  Layers,
  Sparkles,
  DollarSign,
  Eye,
  Target,
  Zap
} from 'lucide-react';

import { OverviewTab } from './overview-tab.js';
import { CampaignsTab } from './campaigns-tab.js';
import { AdSetsTab } from './adsets-tab.js';
import { CreativesTab } from './creatives-tab.js';
import { AudiencesTab } from './audiences-tab.js';

export interface IMetaDashboardProps {
  onOpenVaultModal: () => void;
}

export function MetaDashboard({ onOpenVaultModal }: IMetaDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'campaigns' | 'adsets' | 'creatives' | 'audiences'>('overview');
  const [dateRange, setDateRange] = useState('30d'); // Default Last 30 Days per spec decision
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(30);

  const [data, setData] = useState<any>(null);

  const fetchIntelligence = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch('/api/meta/intelligence');
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load Meta Intelligence', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setSecondsUntilRefresh(30);
    }
  }, []);

  // Initial Load
  useEffect(() => {
    fetchIntelligence();
  }, [fetchIntelligence]);

  // 30-Second Auto-Refresh Polling Loop per design decision
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsUntilRefresh((prev) => {
        if (prev <= 1) {
          fetchIntelligence();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchIntelligence]);

  // Campaign Mutations API Dispatch
  const handleMutateCampaign = async (action: string, campaignId: string, extra?: Record<string, unknown>) => {
    try {
      await fetch('/api/meta/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          campaignId,
          ...extra
        })
      });
      await fetchIntelligence(true);
    } catch (err) {
      console.error('Campaign mutation failed', err);
    }
  };

  const handleScaleAdSetBudget = async (adSetId: string, newDailyBudget: number) => {
    try {
      await fetch('/api/meta/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'scaleBudget',
          adSetId,
          newDailyBudget
        })
      });
      await fetchIntelligence(true);
    } catch (err) {
      console.error('Ad set budget scaling failed', err);
    }
  };

  if (loading) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center space-y-4 max-w-xl mx-auto my-12 border border-white/10">
        <div className="w-10 h-10 border-2 border-brand-orange/30 border-t-brand-orange rounded-full animate-spin mx-auto" />
        <div className="text-xs font-bold text-slate-300 uppercase tracking-widest animate-pulse">
          Fetching Live Telemetry & Querying Meta Graph API v20.0...
        </div>
      </div>
    );
  }

  if (!data?.connected) {
    return (
      <div className="glass-card p-8 rounded-3xl text-center space-y-4 border border-white/10 max-w-xl mx-auto my-12">
        <div className="w-14 h-14 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center font-bold text-blue-400 text-xl mx-auto">
          Meta
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white">No Connected Meta Ad Account</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Connect your Meta System User Token & Ad Account ID (`act_xxxxxxxx`) to unlock ROAS analytics, budget scaling, ad fatigue alerts, and AI Media Buying recommendations.
          </p>
        </div>
        <button
          onClick={onOpenVaultModal}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm transition-all"
        >
          Connect Meta Access Token →
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls & Auto-Refresh Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-2xl font-black tracking-tight text-white">Meta Ads Command Center</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-bold border border-blue-500/30">
              🔵 {data.adAccountId}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Live Graph API v20.0 telemetry & automated media buying</p>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {/* Date Picker */}
          <div className="relative flex items-center bg-[#121216] border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-brand-orange mr-2" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="30d">Last 30 Days (Default)</option>
              <option value="7d">Last 7 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>

          {/* Manual Refresh & 30s Countdown Indicator */}
          <button
            onClick={() => fetchIntelligence(true)}
            disabled={refreshing}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white hover:border-brand-orange/40 transition-all"
            title="Manual refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-brand-orange ${refreshing ? 'animate-spin' : ''}`} />
            <span>Sync</span>
            <span className="text-[10px] text-slate-500 font-mono">({secondsUntilRefresh}s)</span>
          </button>
        </div>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="flex items-center space-x-1 border-b border-white/10 pb-2 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'overview'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Executive Overview
        </button>

        <button
          onClick={() => setActiveSubTab('campaigns')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'campaigns'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Campaigns ({data.campaigns?.length || 0})
        </button>

        <button
          onClick={() => setActiveSubTab('adsets')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'adsets'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Ad Sets & Scaling ({data.adSets?.length || 0})
        </button>

        <button
          onClick={() => setActiveSubTab('creatives')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'creatives'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Creatives & Fatigue ({data.creatives?.length || 0})
        </button>

        <button
          onClick={() => setActiveSubTab('audiences')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'audiences'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Audiences ({data.audiences?.length || 0})
        </button>
      </div>

      {/* Active Sub-Tab Canvas */}
      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {activeSubTab === 'overview' && (
          <OverviewTab
            metrics={data.metrics}
            currency={data.currency}
            aiSummary={data.aiSummary}
            aiRecommendations={data.aiRecommendations || []}
          />
        )}

        {activeSubTab === 'campaigns' && (
          <CampaignsTab
            campaigns={data.campaigns || []}
            currency={data.currency}
            onMutateCampaign={handleMutateCampaign}
          />
        )}

        {activeSubTab === 'adsets' && (
          <AdSetsTab
            adSets={data.adSets || []}
            currency={data.currency}
            onScaleBudget={handleScaleAdSetBudget}
          />
        )}

        {activeSubTab === 'creatives' && (
          <CreativesTab creatives={data.creatives || []} />
        )}

        {activeSubTab === 'audiences' && (
          <AudiencesTab audiences={data.audiences || []} />
        )}
      </motion.div>
    </div>
  );
}
