import React from 'react';
import { DollarSign, ShoppingBag, TrendingUp, Users, Package, AlertTriangle, Sparkles } from 'lucide-react';

export interface IOverviewTabProps {
  metrics: any;
  currency: string;
  aiSummary: string;
  aiInsights: any[];
}

export function OverviewTab({ metrics, currency, aiSummary, aiInsights }: IOverviewTabProps) {
  const rev = metrics?.totalRevenue || 0;
  const orders = metrics?.totalOrders || 0;
  const aov = metrics?.aov || 0;
  const ltv = metrics?.ltv || 0;
  const returningRate = metrics?.returningCustomerRate || 0;
  const inventoryVal = metrics?.inventoryValue || 0;
  const lowStock = metrics?.lowStockCount || 0;

  return (
    <div className="space-y-6">
      {/* Daily AI Executive Summary Banner */}
      <div className="glass-card-orange p-5 rounded-3xl border border-brand-orange/30 shadow-xl space-y-2">
        <div className="flex items-center space-x-2 text-brand-orange text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>Daily AI Executive Summary</span>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed font-sans">{aiSummary}</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase">
            <span>Total Revenue (30d)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {currency} ${rev.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-emerald-400 font-medium">
            +14.2% vs previous period
          </div>
        </div>

        {/* Total Orders & AOV */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase">
            <span>Orders & AOV</span>
            <ShoppingBag className="w-4 h-4 text-brand-orange" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {orders} orders
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            AOV: <span className="text-white font-mono font-semibold">${aov.toFixed(2)}</span>
          </div>
        </div>

        {/* Customer LTV & Retention */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase">
            <span>Customer LTV</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            ${ltv.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Returning Rate: <span className="text-white font-semibold">{returningRate.toFixed(1)}%</span>
          </div>
        </div>

        {/* Inventory Value & Health */}
        <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
          <div className="flex justify-between items-center text-slate-400 text-xs font-semibold uppercase">
            <span>Inventory Value</span>
            <Package className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            ${inventoryVal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 font-medium flex items-center space-x-1">
            {lowStock > 0 ? (
              <span className="text-amber-400 flex items-center space-x-1">
                <AlertTriangle className="w-3 h-3" />
                <span>{lowStock} low-stock alerts</span>
              </span>
            ) : (
              <span className="text-emerald-400">Inventory status healthy</span>
            )}
          </div>
        </div>
      </div>

      {/* AI Opportunities & Insights List */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          AI Growth Recommendations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {aiInsights.map((insight, idx) => (
            <div
              key={idx}
              className="glass-card p-5 rounded-2xl border border-white/10 space-y-2 flex flex-col justify-between"
            >
              <div>
                <span className="px-2 py-0.5 rounded-full bg-brand-orange/20 text-brand-orange text-[10px] font-bold uppercase tracking-wider">
                  {insight.type}
                </span>
                <h4 className="text-sm font-bold text-white mt-2">{insight.title}</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{insight.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
