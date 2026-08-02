import React, { useState } from 'react';
import { Sparkles, Video, FileText, CheckCircle, TrendingUp, Award } from 'lucide-react';

export interface IBriefsTabProps {
  onGenerateBrief: (input: any) => Promise<any>;
}

export function BriefsTab({ onGenerateBrief }: IBriefsTabProps) {
  const [productName, setProductName] = useState('METAOS Pro');
  const [targetAudience, setTargetAudience] = useState('E-commerce Founders & Performance Marketers');
  const [mainBenefit, setMainBenefit] = useState('Scales Meta & Shopify ROAS automatically with AI media buying');
  const [offer, setOffer] = useState('20% Off Annual Plan + 14-Day Risk Free Trial');
  const [generating, setGenerating] = useState(false);
  const [generatedBrief, setGeneratedBrief] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await onGenerateBrief({ productName, targetAudience, mainBenefit, offer });
      if (res?.brief) setGeneratedBrief(res.brief);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Brief Form */}
      <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
        <div className="flex items-center space-x-2 text-brand-orange text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>AI Creative Brief & 4-Part Script Generator</span>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase text-slate-400">Product Name</label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase text-slate-400">Target Audience</label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] font-bold uppercase text-slate-400">Core Value Proposition / Benefit</label>
            <input
              type="text"
              value={mainBenefit}
              onChange={(e) => setMainBenefit(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] font-bold uppercase text-slate-400">Offer / CTA Discount</label>
            <input
              type="text"
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={generating}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm transition-all disabled:opacity-50"
            >
              {generating ? 'Generating 4-Part Script & Storyboard...' : 'Generate 4-Part Script & Storyboard →'}
            </button>
          </div>
        </form>
      </div>

      {/* Generated Script & Performance Prediction Output */}
      {generatedBrief && (
        <div className="space-y-6">
          {/* AI Performance Predictions */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="glass-card p-4 rounded-2xl border border-white/10">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Predicted ROAS</div>
              <div className="text-xl font-mono font-bold text-emerald-400">{generatedBrief.predictions?.predictedRoas}</div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-white/10">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Predicted CTR</div>
              <div className="text-xl font-mono font-bold text-blue-400">{generatedBrief.predictions?.predictedCtr}</div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-white/10">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Hook Retention</div>
              <div className="text-xl font-mono font-bold text-amber-400">{generatedBrief.predictions?.hookRate}</div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-white/10">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Winning Probability</div>
              <div className="text-xl font-mono font-bold text-brand-orange">{generatedBrief.predictions?.winningProbability}</div>
            </div>
          </div>

          {/* 4-Part Script Breakdown (Hook -> Problem -> Solution -> CTA) */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-sm text-white">4-PART SCRIPT (Hook → Problem → Solution → CTA)</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-orange/20 text-brand-orange text-[10px] font-bold">
                FORMAT APPROVED
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <span className="text-[10px] font-bold text-amber-400 uppercase">1. Hook (0-3s)</span>
                <p className="text-white font-mono">{generatedBrief.script?.hook}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <span className="text-[10px] font-bold text-red-400 uppercase">2. Problem (3-8s)</span>
                <p className="text-slate-200 font-mono">{generatedBrief.script?.problem}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <span className="text-[10px] font-bold text-emerald-400 uppercase">3. Solution (8-15s)</span>
                <p className="text-slate-200 font-mono">{generatedBrief.script?.solution}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
                <span className="text-[10px] font-bold text-blue-400 uppercase">4. CTA (15-20s)</span>
                <p className="text-white font-mono font-bold">{generatedBrief.script?.cta}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
