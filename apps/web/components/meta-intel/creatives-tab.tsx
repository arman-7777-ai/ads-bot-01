import React from 'react';
import { Eye, AlertTriangle, Sparkles, Award } from 'lucide-react';

export interface ICreativesTabProps {
  creatives: any[];
}

export function CreativesTab({ creatives }: ICreativesTabProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Creative Library & Fatigue Monitor</h3>
        <p className="text-xs text-slate-400">
          Automated ad fatigue detection (Frequency &gt; 3.5 threshold)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {creatives.map((c) => {
          const isFatigued = c.frequency > 3.5 || c.fatigueWarning;

          return (
            <div
              key={c.id}
              className={`glass-card p-5 rounded-2xl border space-y-3 ${
                isFatigued ? 'border-amber-500/40 bg-amber-500/5' : 'border-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono text-[10px]">
                    {c.type}
                  </span>
                  <h4 className="font-bold text-sm text-white">{c.name}</h4>
                </div>

                {isFatigued ? (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase flex items-center space-x-1">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    <span>Ad Fatigue Alert</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase flex items-center space-x-1">
                    <Award className="w-3 h-3 mr-1" />
                    <span>Winning Creative</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                <div className="p-2 rounded bg-black/40 border border-white/5">
                  <div className="text-slate-400 text-[10px] uppercase">CTR Performance</div>
                  <div className="text-white font-bold">{c.ctr}%</div>
                </div>

                <div className="p-2 rounded bg-black/40 border border-white/5">
                  <div className="text-slate-400 text-[10px] uppercase">Ad Frequency</div>
                  <div className={`font-bold ${isFatigued ? 'text-amber-400' : 'text-white'}`}>
                    {c.frequency}x
                  </div>
                </div>
              </div>

              {isFatigued && (
                <p className="text-xs text-amber-300 font-sans pt-1">
                  ⚠️ Frequency exceeds 3.5 threshold. Swap creative hook or thumbnail to prevent CPA degradation.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
