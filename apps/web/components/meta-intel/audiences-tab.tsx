import React from 'react';
import { Users, Target, ArrowUpRight } from 'lucide-react';

export interface IAudiencesTabProps {
  audiences: any[];
}

export function AudiencesTab({ audiences }: IAudiencesTabProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Custom & Lookalike Audiences</h3>
        <p className="text-xs text-slate-400">Targeting pools and AI audience expansion suggestions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {audiences.map((aud) => (
          <div key={aud.id} className="glass-card p-5 rounded-2xl border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold font-mono">
                {aud.type}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Size: <span className="text-white font-bold">{aud.size?.toLocaleString()}</span>
              </span>
            </div>

            <h4 className="font-bold text-sm text-white">{aud.name}</h4>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-brand-orange">
              <span className="font-medium">Expansion Opportunity:</span>
              <span className="text-slate-300 font-sans">{aud.expansionOpportunity}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
