import React from 'react';
import {
  MessageSquare,
  Plus,
  Home,
  Folder,
  Layers,
  BarChart2,
  Bell,
  Settings,
  Search,
  Pin,
  X,
  LogOut,
  Sparkles,
  ShoppingBag,
  TrendingUp
} from 'lucide-react';
import { IChat } from '../../lib/hooks/use-conversations.js';

export interface ISidebarProps {
  user: any;
  chats: IChat[];
  activeChatId: string | null;
  activeTab: string;
  searchQuery: string;
  mobileOpen: boolean;
  onSelectTab: (tab: any) => void;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onTogglePin: (id: string) => void;
  onSearchChange: (query: string) => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export function WorkspaceSidebar({
  user,
  chats,
  activeChatId,
  activeTab,
  searchQuery,
  mobileOpen,
  onSelectTab,
  onSelectChat,
  onNewChat,
  onTogglePin,
  onSearchChange,
  onCloseMobile,
  onLogout
}: ISidebarProps) {
  const pinnedChats = chats.filter((c) => c.pinned);
  const recentChats = chats.filter((c) => !c.pinned);

  return (
    <aside
      className={`fixed md:static inset-y-0 left-0 z-50 w-72 bg-pitch-card backdrop-blur-glass border-r border-white/10 flex flex-col justify-between p-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.6)] shrink-0 h-full transition-transform duration-300 md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="space-y-4 overflow-y-auto pr-1">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 py-1">
          <div onClick={onNewChat} className="flex items-center cursor-pointer space-x-2">
            <span className="text-2xl font-black tracking-wider text-gradient-orange filter drop-shadow-[0_0_15px_rgba(255,90,54,0.4)]">
              METAOS
            </span>
            <span className="px-2 py-0.5 rounded-full bg-brand-orange/20 text-brand-orange text-[10px] font-mono font-bold border border-brand-orange/30">
              v1.0
            </span>
          </div>
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <button
          onClick={onNewChat}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm hover:from-brand-darkOrange hover:to-brand-orange text-white font-semibold text-sm shadow-orange-glow flex items-center justify-between transition-all duration-200"
        >
          <div className="flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </div>
          <kbd className="px-1.5 py-0.5 rounded bg-black/30 text-[10px] font-mono text-slate-200 border border-white/10">
            ⌘N
          </kbd>
        </button>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search chats... (⌘K)"
            className="w-full pl-8 pr-3 py-2 bg-[#121216] border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-orange/50"
          />
        </div>

        {/* Main Nav Links */}
        <nav className="space-y-1 text-sm font-medium text-slate-300">
          <button
            onClick={() => onSelectTab('home')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === 'home'
                ? 'glass-card-orange text-white font-semibold'
                : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4 text-brand-orange" />
            <span>Home Workspace</span>
          </button>

          <button
            onClick={() => onSelectTab('chats')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === 'chats'
                ? 'glass-card-orange text-white font-semibold'
                : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-slate-400" />
            <span>Conversations</span>
          </button>

          <button
            onClick={() => onSelectTab('shopify')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === 'shopify'
                ? 'glass-card-orange text-white font-semibold'
                : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
            <span>Shopify Intelligence</span>
          </button>

          <button
            onClick={() => onSelectTab('meta')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === 'meta'
                ? 'glass-card-orange text-white font-semibold'
                : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <span>Meta Ads Command</span>
          </button>

          <button
            onClick={() => onSelectTab('creative')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === 'creative'
                ? 'glass-card-orange text-white font-semibold'
                : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Creative OS Studio</span>
          </button>

          <button
            onClick={() => onSelectTab('integrations')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === 'integrations'
                ? 'glass-card-orange text-white font-semibold'
                : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4 text-slate-400" />
            <span>Integrations Vault</span>
          </button>

          <button
            onClick={() => onSelectTab('analytics')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === 'analytics'
                ? 'glass-card-orange text-white font-semibold'
                : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <BarChart2 className="w-4 h-4 text-slate-400" />
            <span>Live Analytics</span>
          </button>

          <button
            onClick={() => onSelectTab('settings')}
            className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === 'settings'
                ? 'glass-card-orange text-white font-semibold'
                : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4 text-slate-400" />
            <span>Settings</span>
          </button>
        </nav>

        {/* Pinned Chats */}
        {pinnedChats.length > 0 && (
          <div className="pt-2 border-t border-white/10">
            <div className="flex items-center space-x-1.5 px-2 mb-2 text-xs font-semibold uppercase tracking-wider text-brand-orange">
              <Pin className="w-3 h-3" />
              <span>Pinned Conversations</span>
            </div>
            <div className="space-y-1">
              {pinnedChats.map((c) => (
                <div
                  key={c.id}
                  onClick={() => onSelectChat(c.id)}
                  className={`w-full px-3 py-2 rounded-lg text-xs transition-all flex items-center justify-between cursor-pointer ${
                    activeChatId === c.id
                      ? 'bg-brand-orange/20 text-white font-medium border border-brand-orange/30'
                      : 'hover:bg-white/5 text-slate-300'
                  }`}
                >
                  <span className="truncate pr-2">{c.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePin(c.id);
                    }}
                    className="text-brand-orange hover:text-white"
                  >
                    ★
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Conversations */}
        <div className="pt-2 border-t border-white/10">
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recent History
            </span>
          </div>
          <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
            {recentChats.map((c) => (
              <div
                key={c.id}
                onClick={() => onSelectChat(c.id)}
                className={`w-full px-3 py-2 rounded-lg text-xs transition-all flex items-center justify-between cursor-pointer group ${
                  activeChatId === c.id
                    ? 'bg-brand-orange/20 text-white font-medium border border-brand-orange/30'
                    : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="truncate pr-2">{c.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePin(c.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-brand-orange transition-opacity"
                  title="Pin conversation"
                >
                  ☆
                </button>
              </div>
            ))}

            {recentChats.length === 0 && (
              <div className="text-center text-[11px] text-slate-600 py-3">
                No active conversations
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User Footer */}
      <div className="pt-3 border-t border-white/10 shrink-0">
        <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5">
          <div className="flex items-center space-x-2.5 truncate">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-orange to-brand-warm flex items-center justify-center font-bold text-white text-xs">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="truncate">
              <div className="text-xs font-semibold text-slate-200 truncate">
                {user?.name || 'User'}
              </div>
              <div className="text-[10px] text-brand-warm font-mono uppercase tracking-wider">
                Enterprise Plan
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
