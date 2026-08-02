import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  RefreshCw,
  Calendar,
  AlertTriangle,
  Layers,
  Sparkles,
  BarChart2,
  DollarSign,
  Package,
  Users
} from 'lucide-react';

import { OverviewTab } from './overview-tab.js';
import { OrdersTab } from './orders-tab.js';
import { ProductsTab } from './products-tab.js';
import { CustomersTab } from './customers-tab.js';
import { InventoryTab } from './inventory-tab.js';

export interface IShopifyDashboardProps {
  onOpenVaultModal: () => void;
}

export function ShopifyDashboard({ onOpenVaultModal }: IShopifyDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'orders' | 'products' | 'customers' | 'inventory'>('overview');
  const [dateRange, setDateRange] = useState('30d'); // Default Last 30 Days per spec decision
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(30);

  const [data, setData] = useState<any>(null);

  const fetchIntelligence = useCallback(async (isManual = false, cursor?: string, status?: string) => {
    if (isManual) setRefreshing(true);
    try {
      const queryParams = new URLSearchParams();
      if (cursor) queryParams.set('cursor', cursor);
      if (status) queryParams.set('status', status);

      const res = await fetch(`/api/shopify/intelligence?${queryParams.toString()}`);
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load Shopify Intelligence', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setSecondsUntilRefresh(30);
    }
  }, []);

  // Initial load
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

  const handleFetchOrdersPage = async (cursor?: string, status?: string) => {
    await fetchIntelligence(false, cursor, status);
  };

  if (loading) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center space-y-4 max-w-xl mx-auto my-12 border border-white/10">
        <div className="w-10 h-10 border-2 border-brand-orange/30 border-t-brand-orange rounded-full animate-spin mx-auto" />
        <div className="text-xs font-bold text-slate-300 uppercase tracking-widest animate-pulse">
          Fetching Live Telemetry & Querying Shopify Admin API...
        </div>
      </div>
    );
  }

  if (!data?.connected) {
    return (
      <div className="glass-card p-8 rounded-3xl text-center space-y-4 border border-white/10 max-w-xl mx-auto my-12">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-400 text-xl mx-auto">
          Shopify
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white">No Connected Shopify Credentials</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Connect your Shopify Custom App Admin API Access Token to stream live orders, sales revenue, customer cohort analytics, and AI restock predictions into METAOS.
          </p>
        </div>
        <button
          onClick={onOpenVaultModal}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm transition-all"
        >
          Connect Shopify Admin Token →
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
            <h2 className="text-2xl font-black tracking-tight text-white">Shopify Intelligence</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
              🟢 {data.shopDomain}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Real-time store telemetry and AI growth insights</p>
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
          onClick={() => setActiveSubTab('orders')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'orders'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Live Orders ({data.metrics?.totalOrders || 0})
        </button>

        <button
          onClick={() => setActiveSubTab('products')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'products'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Products Matrix ({data.products?.length || 0})
        </button>

        <button
          onClick={() => setActiveSubTab('customers')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'customers'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Customers & LTV
        </button>

        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSubTab === 'inventory'
              ? 'bg-brand-orange/20 text-white border border-brand-orange/40 font-bold'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Inventory Alerts ({data.metrics?.lowStockCount || 0})
        </button>
      </div>

      {/* Active Sub-Tab Canvas */}
      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {activeSubTab === 'overview' && (
          <OverviewTab
            metrics={data.metrics}
            currency={data.currency}
            aiSummary={data.aiSummary}
            aiInsights={data.aiInsights || []}
          />
        )}

        {activeSubTab === 'orders' && (
          <OrdersTab
            orders={data.orders || []}
            currency={data.currency}
            pagination={data.pagination}
            onFetchPage={handleFetchOrdersPage}
          />
        )}

        {activeSubTab === 'products' && (
          <ProductsTab products={data.products || []} currency={data.currency} />
        )}

        {activeSubTab === 'customers' && (
          <CustomersTab
            customers={data.customers || []}
            currency={data.currency}
            metrics={data.metrics}
          />
        )}

        {activeSubTab === 'inventory' && (
          <InventoryTab
            alerts={data.inventoryAlerts || []}
            inventoryValue={data.metrics?.inventoryValue || 0}
            lowStockCount={data.metrics?.lowStockCount || 0}
          />
        )}
      </motion.div>
    </div>
  );
}
