import React from 'react';
import { DollarSign, TrendingUp, Target, Eye, MousePointer, Sparkles } from 'lucide-react';

export interface IOverviewTabProps {
  metrics: any;
  currency: string;
  aiSummary: string;
  aiRecommendations: any[];
}

export function OverviewTab({ metrics, currency, aiSummary, aiRecommendations }: IOverviewTabProps) {
  const spend = metrics?.spend || 0;
  const revenue = metrics?.revenue || 0;
  const roas = metrics?.roas || 0;
  const cpa = metrics?.cpa || 0;
  const ctr = metrics?.ctr || 0;
  const impressions = metrics?.impressions || 0;

  return (
    <div className="space-y-6">
      {/* Daily AI Media Buyer Summary Banner */}
      <div className="glass-card-orange p-5 rounded-3xl border border-brand-orange/30 shadow-xl space-y-2">
        <div className="flex items-center space-x-2 text-brand-orange text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>AI Media Buyer Command Summary</span>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed font-sans">{aiSummary}</p>
      </div>

      {/* Executive KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Spend */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase">
            <span>Total Ad Spend (30d)</span>
            <DollarSign className="w-4 h-4 text-brand-orange" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {currency} ${spend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Est. Revenue: <span className="text-emerald-400 font-mono font-bold">${revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* ROAS & CPA */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase">
            <span>ROAS & CPA</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {roas.toFixed(2)}x ROAS
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Avg CPA: <span className="text-white font-mono font-semibold">${cpa.toFixed(2)}</span>
          </div>
        </div>

        {/* CTR & Clicks */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase">
            <span>Click-Through Rate (CTR)</span>
            <MousePointer className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {ctr.toFixed(2)}%
          </div>
          <div className="text-[11px] text-blue-400 font-medium">
            {(metrics?.clicks || 0).toLocaleString()} link clicks
          </div>
        </div>

        {/* Impressions & Frequency */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase">
            <span>Impressions & Frequency</span>
            <Eye className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {impressions.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Avg Frequency: <span className="text-white font-mono font-semibold">{(metrics?.frequency || 2.4).toFixed(1)}x</span>
          </div>
        </div>
      </div>

      {/* AI Media Buyer Recommendations */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          AI Media Buyer Recommendations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {aiRecommendations.map((rec, idx) => (
            <div
              key={idx}
              className="glass-card p-5 rounded-2xl border border-white/10 space-y-2 flex flex-col justify-between"
            >
              <div>
                <span className="px-2 py-0.5 rounded-full bg-brand-orange/20 text-brand-orange text-[10px] font-bold uppercase tracking-wider">
                  {rec.type}
                </span>
                <h4 className="text-sm font-bold text-white mt-2">{rec.title}</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{rec.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
