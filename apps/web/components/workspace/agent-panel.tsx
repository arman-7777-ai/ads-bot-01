import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu,
  Layers,
  Shield,
  Activity,
  Terminal,
  BrainCircuit,
  Zap,
  CheckCircle2,
  X,
  Clock
} from 'lucide-react';

export interface IAgentPanelProps {
  isOpen: boolean;
  selectedModel: string;
  shopifyConnected: boolean;
  metaConnected: boolean;
  shopifyStoreUrl: string;
  metaAdAccountId: string;
  workspaceName?: string;
  projectName?: string;
  onClose: () => void;
  onOpenShopifyModal: () => void;
  onOpenMetaModal: () => void;
}

export function AgentPanel({
  isOpen,
  selectedModel,
  shopifyConnected,
  metaConnected,
  shopifyStoreUrl,
  metaAdAccountId,
  workspaceName,
  projectName,
  onClose,
  onOpenShopifyModal,
  onOpenMetaModal
}: IAgentPanelProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 300, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="w-80 bg-pitch-card backdrop-blur-glass border-l border-white/10 p-4 space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.6)] overflow-y-auto shrink-0 h-full z-20"
      >
        {/* Panel Header */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-brand-orange" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Execution Logs & Agents
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            title="Close Panel (⌘⇧E)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Multi-Agent System Status */}
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <BrainCircuit className="w-3.5 h-3.5 text-brand-orange" />
            <span>Specialist Agents</span>
          </h4>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-medium">Supervisor Kernel</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">READY</span>
            </div>

            <div className="flex justify-between items-center text-slate-300">
              <span className="font-medium">Media Buyer Agent</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">READY</span>
            </div>

            <div className="flex justify-between items-center text-slate-300">
              <span className="font-medium">Creative Auditor</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">READY</span>
            </div>

            <div className="flex justify-between items-center text-slate-300">
              <span className="font-medium">Compliance Agent</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">READY</span>
            </div>
          </div>
        </div>

        {/* Provider Mesh Health & Circuit Breaker */}
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <Cpu className="w-3.5 h-3.5 text-brand-orange" />
            <span>Provider Mesh</span>
          </h4>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between items-center text-slate-400">
              <span>Active Model</span>
              <span className="text-white font-semibold">{selectedModel.toUpperCase()}</span>
            </div>

            <div className="flex justify-between items-center text-slate-400">
              <span>Circuit Breaker</span>
              <span className="text-emerald-400 font-bold flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>CLOSED (Healthy)</span>
              </span>
            </div>

            <div className="flex justify-between items-center text-slate-400">
              <span>Failover Target</span>
              <span className="text-slate-300">Local Safety Fallback</span>
            </div>
          </div>
        </div>

        {/* Task DAG & Live Execution Logs */}
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <Terminal className="w-3.5 h-3.5 text-brand-orange" />
            <span>Task DAG Execution Logs</span>
          </h4>

          <div className="space-y-2 max-h-40 overflow-y-auto font-mono text-[10px] pr-1">
            <div className="p-2 rounded bg-black/40 border border-white/5 space-y-1">
              <div className="text-emerald-400 flex items-center justify-between">
                <span>[DAG_DISPATCH]</span>
                <span>0.57ms</span>
              </div>
              <p className="text-slate-400">TaskPlanner decomposed prompt into 3-node DAG graph.</p>
            </div>

            <div className="p-2 rounded bg-black/40 border border-white/5 space-y-1">
              <div className="text-brand-orange flex items-center justify-between">
                <span>[TOOL_DISPATCH]</span>
                <span>1.05ms</span>
              </div>
              <p className="text-slate-400">MediaBuyerAgent invoked Tool &apos;get_ad_account_insights&apos;.</p>
            </div>
          </div>
        </div>

        {/* Connector Status */}
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
            <Layers className="w-3.5 h-3.5 text-brand-orange" />
            <span>Active Connectors</span>
          </h4>

          <div className="space-y-2">
            {/* Shopify */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5">
              <div className="truncate">
                <div className="text-xs font-semibold text-slate-200">Shopify</div>
                <div className="text-[10px] text-slate-500 truncate">
                  {shopifyConnected ? (shopifyStoreUrl || 'Connected') : 'Disconnected'}
                </div>
              </div>
              <button
                onClick={onOpenShopifyModal}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold ${
                  shopifyConnected
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-white/10 text-slate-300 hover:bg-brand-orange'
                }`}
              >
                {shopifyConnected ? 'Active' : 'Connect'}
              </button>
            </div>

            {/* Meta */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5">
              <div className="truncate">
                <div className="text-xs font-semibold text-slate-200">Meta Ads</div>
                <div className="text-[10px] text-slate-500 truncate">
                  {metaConnected ? (metaAdAccountId || 'Connected') : 'Disconnected'}
                </div>
              </div>
              <button
                onClick={onOpenMetaModal}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold ${
                  metaConnected
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-white/10 text-slate-300 hover:bg-brand-orange'
                }`}
              >
                {metaConnected ? 'Active' : 'Connect'}
              </button>
            </div>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
