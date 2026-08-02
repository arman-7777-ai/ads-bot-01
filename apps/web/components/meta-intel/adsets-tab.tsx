import React, { useState } from 'react';
import { TrendingUp, DollarSign, Zap } from 'lucide-react';

export interface IAdSetsTabProps {
  adSets: any[];
  currency: string;
  onScaleBudget: (adSetId: string, newBudget: number) => Promise<void>;
}

export function AdSetsTab({ adSets, currency, onScaleBudget }: IAdSetsTabProps) {
  const [scalingId, setScalingId] = useState<string | null>(null);

  const handleScale = async (adSet: any) => {
    const current = adSet.daily_budget || 100;
    const newBudget = Math.round(current * 1.25); // +25% Budget Scale per spec decision
    setScalingId(adSet.id);
    try {
      await onScaleBudget(adSet.id, newBudget);
    } finally {
      setScalingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Ad Sets & Budget Scaling Matrix</h3>
          <p className="text-xs text-slate-400">Scale winning ad sets by +25% with 1-click execution</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Ad Set Name</th>
                <th className="py-3 px-4">Target Audience</th>
                <th className="py-3 px-4">Daily Budget</th>
                <th className="py-3 px-4">ROAS Target</th>
                <th className="py-3 px-4 text-right">Quick Budget Scale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300">
              {adSets.map((a) => (
                <tr key={a.id} className="hover:bg-white/5 transition-colors font-mono">
                  <td className="py-3.5 px-4 font-bold text-white font-sans">{a.name}</td>
                  <td className="py-3.5 px-4 text-slate-300 font-sans">{a.targeting}</td>
                  <td className="py-3.5 px-4 font-bold text-white">${a.daily_budget}/day</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-400">{a.roas?.toFixed(2)}x</td>
                  <td className="py-3.5 px-4 text-right font-sans">
                    <button
                      onClick={() => handleScale(a)}
                      disabled={scalingId === a.id}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm hover:from-brand-darkOrange hover:to-brand-orange transition-all flex items-center space-x-1 ml-auto disabled:opacity-40"
                    >
                      <Zap className="w-3 h-3" />
                      <span>Scale +25% (${Math.round((a.daily_budget || 100) * 1.25)}/day)</span>
                    </button>
                  </td>
                </tr>
              ))}

              {adSets.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 font-sans">
                    No active ad sets returned from Meta Marketing API.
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
