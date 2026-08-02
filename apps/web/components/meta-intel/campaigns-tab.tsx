import React, { useState } from 'react';
import { Search, Play, Pause, Copy, DollarSign, Filter, RefreshCw, Check, Edit2 } from 'lucide-react';

export interface ICampaignsTabProps {
  campaigns: any[];
  currency: string;
  onMutateCampaign: (action: string, campaignId: string, extra?: Record<string, unknown>) => Promise<void>;
}

export function CampaignsTab({ campaigns, currency, onMutateCampaign }: ICampaignsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [editingBudgets, setEditingBudgets] = useState<Record<string, number>>({});

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesSearch = c.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' ? true : c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAction = async (action: string, id: string, extra?: Record<string, unknown>) => {
    setLoadingId(id);
    try {
      await onMutateCampaign(action, id, extra);
    } finally {
      setLoadingId(null);
    }
  };

  const handleSaveBudget = async (campaign: any) => {
    const newBudget = editingBudgets[campaign.id];
    if (newBudget === undefined || newBudget === campaign.daily_budget || newBudget <= 0) return;

    setLoadingId(campaign.id);
    try {
      await onMutateCampaign('updateBudget', campaign.id, { newDailyBudget: newBudget });
      setEditingBudgets((prev) => {
        const next = { ...prev };
        delete next[campaign.id];
        return next;
      });
    } catch (err) {
      alert('Failed to update campaign budget. Rolling back to original budget.');
      setEditingBudgets((prev) => {
        const next = { ...prev };
        delete next[campaign.id];
        return next;
      });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search campaign name..."
            className="w-full pl-9 pr-4 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-orange"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-brand-orange"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="PAUSED">Paused Only</option>
          </select>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Campaign Name</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Daily Budget</th>
                <th className="py-3 px-4">Spend</th>
                <th className="py-3 px-4">ROAS</th>
                <th className="py-3 px-4">CPA</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300 font-mono">
              {filteredCampaigns.map((c) => {
                const isAct = c.status === 'ACTIVE';
                const isLoading = loadingId === c.id;
                const currentEditBudget = editingBudgets[c.id];

                return (
                  <tr key={c.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white font-sans">{c.name}</td>
                    <td className="py-3.5 px-4 font-sans">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          isAct
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">
                      <div className="flex items-center space-x-1">
                        <span>$</span>
                        <input
                          type="number"
                          value={currentEditBudget !== undefined ? currentEditBudget : c.daily_budget}
                          onChange={(e) =>
                            setEditingBudgets({ ...editingBudgets, [c.id]: parseFloat(e.target.value) || 0 })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveBudget(c);
                          }}
                          className="w-20 px-2 py-1 bg-[#121216] border border-slate-700 rounded text-xs text-white focus:outline-none focus:border-brand-orange"
                        />
                        <span>/day</span>
                        {currentEditBudget !== undefined && currentEditBudget !== c.daily_budget && (
                          <button
                            onClick={() => handleSaveBudget(c)}
                            disabled={isLoading}
                            className="p-1 rounded bg-brand-orange text-white hover:bg-brand-darkOrange transition-all ml-1"
                            title="Save Budget Mutation"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">${parseFloat(c.spend || '0').toFixed(2)}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400">{parseFloat(c.roas || '0').toFixed(2)}x</td>
                    <td className="py-3.5 px-4">${parseFloat(c.cpa || '0').toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 font-sans">
                      <button
                        onClick={() => handleAction(isAct ? 'pause' : 'resume', c.id)}
                        disabled={isLoading}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          isAct
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-white'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white'
                        }`}
                      >
                        {isAct ? 'Pause' : 'Resume'}
                      </button>

                      <button
                        onClick={() => handleAction('duplicate', c.id)}
                        disabled={isLoading}
                        className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 hover:bg-white/20 text-[11px] font-semibold transition-colors"
                      >
                        Duplicate
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredCampaigns.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-sans">
                    No campaigns match the current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
