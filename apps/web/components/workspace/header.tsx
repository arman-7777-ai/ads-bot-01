import React from 'react';
import {
  Menu,
  ChevronDown,
  Search,
  Sun,
  Bell,
  Cpu,
  Sidebar as SidebarIcon
} from 'lucide-react';

export interface IHeaderProps {
  workspaceName?: string;
  selectedModel: string;
  agentPanelOpen: boolean;
  onOpenMobileSidebar: () => void;
  onSelectModel: (model: string) => void;
  onOpenSearch: () => void;
  onToggleAgentPanel: () => void;
  onSelectTab: (tab: any) => void;
}

export function WorkspaceHeader({
  workspaceName,
  selectedModel,
  agentPanelOpen,
  onOpenMobileSidebar,
  onSelectModel,
  onOpenSearch,
  onToggleAgentPanel,
  onSelectTab
}: IHeaderProps) {
  return (
    <header className="h-14 px-3 sm:px-6 flex items-center justify-between border-b border-white/10 bg-pitch-card backdrop-blur-glass shrink-0 z-20">
      <div className="flex items-center space-x-2 sm:space-x-3">
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white"
          title="Open Navigation"
        >
          <Menu className="w-5 h-5 text-brand-orange" />
        </button>

        <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 flex items-center space-x-2">
          <span className="text-slate-500 hidden sm:inline">Workspace:</span>
          <span className="text-white truncate max-w-[120px] sm:max-w-none">
            {workspaceName || 'Default Workspace'}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Model Selector */}
        <div className="relative flex items-center bg-[#121216] border border-slate-800 rounded-xl px-2 py-1">
          <Cpu className="w-3.5 h-3.5 text-brand-orange mr-1.5" />
          <select
            value={selectedModel}
            onChange={(e) => onSelectModel(e.target.value)}
            className="bg-transparent text-slate-200 text-xs font-mono font-medium focus:outline-none cursor-pointer"
          >
            <option value="gpt-4o" className="bg-[#121216] text-white">OpenAI GPT-4o</option>
            <option value="gpt-4o-mini" className="bg-[#121216] text-white">OpenAI GPT-4o Mini</option>
            <option value="local-fallback" className="bg-[#121216] text-white">Local Safety Fallback</option>
          </select>
        </div>

        {/* Global Search Hotkey Trigger */}
        <button
          onClick={onOpenSearch}
          className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white text-xs transition-colors"
          title="Search conversations (⌘K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
          <kbd className="px-1 py-0.5 rounded bg-black/40 text-[9px] font-mono text-slate-400">
            ⌘K
          </kbd>
        </button>

        {/* Agent Execution Panel Toggle */}
        <button
          onClick={onToggleAgentPanel}
          className={`p-2 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition-all ${
            agentPanelOpen
              ? 'bg-brand-orange/20 border-brand-orange/50 text-white shadow-orange-sm'
              : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
          }`}
          title="Toggle Multi-Agent Execution Panel (⌘Shift+E)"
        >
          <SidebarIcon className="w-4 h-4 text-brand-orange" />
          <span className="hidden md:inline">Execution Logs</span>
          <kbd className="hidden lg:inline px-1 py-0.5 rounded bg-black/40 text-[9px] font-mono text-slate-400">
            ⌘⇧E
          </kbd>
        </button>
      </div>
    </header>
  );
}
