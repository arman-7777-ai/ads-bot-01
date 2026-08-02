'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { MessageSquare, Layers, BarChart2, Bell, Settings, AlertTriangle } from 'lucide-react';

import { useConversations } from '../../lib/hooks/use-conversations.js';
import { useKeyboardShortcuts } from '../../lib/hooks/use-keyboard-shortcuts.js';

import { WorkspaceSidebar } from '../../components/workspace/sidebar.js';
import { WorkspaceHeader } from '../../components/workspace/header.js';
import { ChatCanvas } from '../../components/workspace/chat-canvas.js';
import { InputBar } from '../../components/workspace/input-bar.js';
import { AgentPanel } from '../../components/workspace/agent-panel.js';
import { ShopifyModal } from '../../components/workspace/modals/shopify-modal.js';
import { MetaModal } from '../../components/workspace/modals/meta-modal.js';
import { ShopifyDashboard } from '../../components/shopify-intel/shopify-dashboard.js';
import { MetaDashboard } from '../../components/meta-intel/meta-dashboard.js';
import { CreativeDashboard } from '../../components/creative-os/creative-dashboard.js';

export default function WorkspacePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [workspace, setWorkspace] = useState<any>(null);
  const [project, setProject] = useState<any>(null);
  const [initLoading, setInitLoading] = useState(true);

  // Tab & Mobile Layout State
  const [activeTab, setActiveTab] = useState<'home' | 'chats' | 'shopify' | 'meta' | 'creative' | 'projects' | 'integrations' | 'analytics' | 'notifications' | 'settings'>('home');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [agentPanelOpen, setAgentPanelOpen] = useState(true); // Default visible on desktop per design spec

  // Integrations Vault State
  const [shopifyConnected, setShopifyConnected] = useState(false);
  const [metaConnected, setMetaConnected] = useState(false);
  const [shopifyModalOpen, setShopifyModalOpen] = useState(false);
  const [metaModalOpen, setMetaModalOpen] = useState(false);

  const [shopifyStoreUrl, setShopifyStoreUrl] = useState('');
  const [shopifyAccessToken, setShopifyAccessToken] = useState('');
  const [metaAdAccountId, setMetaAdAccountId] = useState('');
  const [metaAccessToken, setMetaAccessToken] = useState('');

  // System Model & Configuration State
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [enableMemory, setEnableMemory] = useState(true);
  const [enableRAG, setEnableRAG] = useState(true);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Multi-conversation hook
  const {
    chats,
    activeChatId,
    messages,
    loading,
    searchQuery,
    setSearchQuery,
    selectChat,
    createNewChat,
    togglePinChat,
    sendMessage
  } = useConversations();

  // Keyboard Shortcuts Hook (Cmd+K, Cmd+N, Cmd+Shift+E)
  useKeyboardShortcuts({
    onSearch: () => {
      const searchEl = document.querySelector('input[placeholder*="Search chats"]') as HTMLInputElement;
      searchEl?.focus();
    },
    onNewChat: () => {
      createNewChat();
      setActiveTab('home');
    },
    onToggleAgentPanel: () => {
      setAgentPanelOpen((prev) => !prev);
    }
  });

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const text = await res.text();
        const data = text ? JSON.parse(text) : {};

        if (!res.ok || !data.success) {
          router.push('/login');
          return;
        }

        setUser(data.user);
        setWorkspace(data.workspace);
        setProject(data.project);

        const intRes = await fetch('/api/integrations');
        const intData = intRes.ok ? await intRes.json() : {};
        if (intData.success) {
          setShopifyConnected(Boolean(intData.shopifyConnected));
          setShopifyStoreUrl(intData.shopifyStoreUrl || '');
          setMetaConnected(Boolean(intData.metaConnected));
          setMetaAdAccountId(intData.metaAdAccountId || '');
        }
      } catch {
        router.push('/login');
      } finally {
        setInitLoading(false);
      }
    };

    fetchSession();
  }, [router]);

  const handleSendMessage = async (promptText: string) => {
    setActiveTab('home');
    await sendMessage(promptText, {
      projectId: project?.id,
      workspaceId: workspace?.id,
      selectedModel,
      telemetry: {
        storeUrl: shopifyStoreUrl,
        adAccountId: metaAdAccountId,
        shopifyConnected,
        metaConnected
      }
    });
  };

  const handleSaveShopifyVault = async () => {
    try {
      await fetch('/api/integrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'shopify',
          shopDomain: shopifyStoreUrl,
          shopifyAccessToken
        })
      });
      setShopifyConnected(Boolean(shopifyStoreUrl.trim()));
    } finally {
      setShopifyModalOpen(false);
    }
  };

  const handleSaveMetaVault = async () => {
    try {
      await fetch('/api/integrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'meta',
          adAccountId: metaAdAccountId,
          metaAccessToken
        })
      });
      setMetaConnected(Boolean(metaAdAccountId.trim()));
    } finally {
      setMetaModalOpen(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  if (initLoading) {
    return (
      <div className="h-screen w-screen bg-pitch flex items-center justify-center text-brand-orange">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 rounded-full border-2 border-brand-orange/20 border-t-brand-orange animate-spin" />
          <div className="text-xs font-bold tracking-widest animate-pulse uppercase">
            Initializing METAOS Production AI Workspace...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 h-screen w-screen bg-pitch text-slate-100 font-sans antialiased overflow-hidden flex">
      {/* Ambient Backdrops */}
      <div className="neon-glow-top-right pointer-events-none" />
      <div className="neon-glow-bottom-left pointer-events-none" />
      <div className="absolute inset-0 bg-grid-perspective pointer-events-none opacity-30 z-0" />

      {/* Mobile Drawer Overlay */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* LEFT NAVIGATION SIDEBAR */}
      <WorkspaceSidebar
        user={user}
        chats={chats}
        activeChatId={activeChatId}
        activeTab={activeTab}
        searchQuery={searchQuery}
        mobileOpen={mobileSidebarOpen}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobileSidebarOpen(false);
        }}
        onSelectChat={(id) => {
          selectChat(id);
          setActiveTab('home');
        }}
        onNewChat={() => {
          createNewChat();
          setActiveTab('home');
        }}
        onTogglePin={togglePinChat}
        onSearchChange={setSearchQuery}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={handleLogout}
      />

      {/* CENTER MAIN CANVAS */}
      <main className="relative z-10 flex-1 flex flex-col justify-between h-full overflow-hidden">
        {/* HEADER */}
        <WorkspaceHeader
          workspaceName={workspace?.name}
          selectedModel={selectedModel}
          agentPanelOpen={agentPanelOpen}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onSelectModel={setSelectedModel}
          onOpenSearch={() => {
            const searchEl = document.querySelector('input[placeholder*="Search chats"]') as HTMLInputElement;
            searchEl?.focus();
          }}
          onToggleAgentPanel={() => setAgentPanelOpen((prev) => !prev)}
          onSelectTab={setActiveTab}
        />

        {/* DYNAMIC CANVAS CONTAINER */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 w-full max-w-5xl mx-auto" ref={chatContainerRef}>
          {/* TAB 1: HOME CHAT CANVAS */}
          {activeTab === 'home' && (
            <ChatCanvas
              userName={user?.name}
              messages={messages}
              loading={loading}
              onSendPrompt={handleSendMessage}
            />
          )}

          {/* TAB 2: CONVERSATIONS HISTORY */}
          {activeTab === 'chats' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Conversation History</h2>
                  <p className="text-xs text-slate-400">All active and pinned AI sessions</p>
                </div>
                <button
                  onClick={() => {
                    createNewChat();
                    setActiveTab('home');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm"
                >
                  + Start New Chat
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {chats.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      selectChat(c.id);
                      setActiveTab('home');
                    }}
                    className="glass-card p-4 rounded-2xl border border-white/10 hover:border-brand-orange/40 cursor-pointer space-y-2 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-slate-200 truncate">{c.title}</span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(c.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Click to restore complete context window and multi-agent DAG state.
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 3: SHOPIFY INTELLIGENCE */}
          {activeTab === 'shopify' && (
            <ShopifyDashboard onOpenVaultModal={() => setShopifyModalOpen(true)} />
          )}

          {/* TAB 4: META ADS COMMAND CENTER */}
          {activeTab === 'meta' && (
            <MetaDashboard onOpenVaultModal={() => setMetaModalOpen(true)} />
          )}

          {/* TAB 5: CREATIVE OS STUDIO */}
          {activeTab === 'creative' && (
            <CreativeDashboard />
          )}

          {/* TAB 6: INTEGRATIONS VAULT */}
          {activeTab === 'integrations' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Production Integrations Vault</h2>
                <p className="text-xs text-slate-400">Connect credentials securely via KMS Vault encryption</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Shopify */}
                <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-400 text-sm">
                        Shopify
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white">Shopify Admin API</h3>
                        <p className="text-xs text-slate-400">{shopifyConnected ? shopifyStoreUrl : 'Disconnected'}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${shopifyConnected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}`}>
                      {shopifyConnected ? 'CONNECTED' : 'DISCONNECTED'}
                    </span>
                  </div>
                  <button
                    onClick={() => setShopifyModalOpen(true)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm"
                  >
                    Configure Shopify Vault
                  </button>
                </div>

                {/* Meta */}
                <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center font-bold text-blue-400 text-sm">
                        Meta
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white">Meta Marketing API</h3>
                        <p className="text-xs text-slate-400">{metaConnected ? metaAdAccountId : 'Disconnected'}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${metaConnected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}`}>
                      {metaConnected ? 'CONNECTED' : 'DISCONNECTED'}
                    </span>
                  </div>
                  <button
                    onClick={() => setMetaModalOpen(true)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm"
                  >
                    Configure Meta Vault
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: LIVE ANALYTICS */}
          {activeTab === 'analytics' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Production Live Telemetry</h2>
                <p className="text-xs text-slate-400">Direct query insights backed by Provider Mesh</p>
              </div>

              <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-3">
                <h3 className="font-bold text-sm text-white">Execute Live Telemetry Analysis</h3>
                <p className="text-xs text-slate-300">
                  Ask METAOS to stream real-time insights from your connected API endpoints.
                </p>
                <button
                  onClick={() => handleSendMessage('Run live telemetry analysis on connected store')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm"
                >
                  Execute Live Telemetry Query →
                </button>
              </div>
            </motion.div>
          )}

          {/* TAB 5: SETTINGS */}
          {activeTab === 'settings' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Workspace Configuration</h2>
                <p className="text-xs text-slate-400">LLM Provider Mesh & Memory system controls</p>
              </div>

              <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-4 max-w-2xl">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                    Preferred AI Provider Model
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#121216] border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-1 focus:ring-brand-orange"
                  >
                    <option value="gpt-4o">OpenAI GPT-4o (Production Default)</option>
                    <option value="gpt-4o-mini">OpenAI GPT-4o Mini</option>
                    <option value="local-fallback">Local Safety Fallback</option>
                  </select>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div>
                    <div className="text-xs font-bold text-white">Long-Term Memory Manager</div>
                    <div className="text-[10px] text-slate-400 font-sans">Recalls prior operational decisions</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableMemory}
                    onChange={(e) => setEnableMemory(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div>
                    <div className="text-xs font-bold text-white">Hybrid RAG Knowledge Engine</div>
                    <div className="text-[10px] text-slate-400 font-sans">Queries knowledge base and docs</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableRAG}
                    onChange={(e) => setEnableRAG(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* INPUT PROMPT BAR */}
        <InputBar loading={loading} onSendMessage={handleSendMessage} />
      </main>

      {/* RIGHT MULTI-AGENT EXECUTION LOGS PANEL */}
      <AgentPanel
        isOpen={agentPanelOpen}
        selectedModel={selectedModel}
        shopifyConnected={shopifyConnected}
        metaConnected={metaConnected}
        shopifyStoreUrl={shopifyStoreUrl}
        metaAdAccountId={metaAdAccountId}
        workspaceName={workspace?.name}
        projectName={project?.name}
        onClose={() => setAgentPanelOpen(false)}
        onOpenShopifyModal={() => setShopifyModalOpen(true)}
        onOpenMetaModal={() => setMetaModalOpen(true)}
      />

      {/* SHOPIFY CONNECTION MODAL */}
      <ShopifyModal
        isOpen={shopifyModalOpen}
        storeUrl={shopifyStoreUrl}
        accessToken={shopifyAccessToken}
        onChangeStoreUrl={setShopifyStoreUrl}
        onChangeAccessToken={setShopifyAccessToken}
        onSave={handleSaveShopifyVault}
        onClose={() => setShopifyModalOpen(false)}
      />

      {/* META ADS CONNECTION MODAL */}
      <MetaModal
        isOpen={metaModalOpen}
        adAccountId={metaAdAccountId}
        accessToken={metaAccessToken}
        onChangeAdAccountId={setMetaAdAccountId}
        onChangeAccessToken={setMetaAccessToken}
        onSave={handleSaveMetaVault}
        onClose={() => setMetaModalOpen(false)}
      />
    </div>
  );
}
