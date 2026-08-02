import React, { useState } from 'react';
import { LayoutGrid, List, Columns, Plus, CheckCircle, Clock, ArrowRight } from 'lucide-react';

export function ProjectsTab() {
  const [viewMode, setViewMode] = useState<'kanban' | 'grid' | 'list'>('kanban'); // Default Kanban per spec decision

  const [projects, setProjects] = useState([
    {
      id: 'proj_1',
      title: 'Summer Sale UGC Video - Hook A',
      status: 'Brief',
      score: 88,
      assignee: 'Media Buyer AI',
      updatedAt: 'Just now'
    },
    {
      id: 'proj_2',
      title: 'Problem vs Solution Comparison Ad',
      status: 'Production',
      score: 92,
      assignee: 'Creative Director',
      updatedAt: '2h ago'
    },
    {
      id: 'proj_3',
      title: '40% Off Offer Carousel Banner',
      status: 'Review',
      score: 85,
      assignee: 'Compliance AI',
      updatedAt: 'Yesterday'
    },
    {
      id: 'proj_4',
      title: 'High-ROAS Scaled UGC Remix',
      status: 'Approved',
      score: 96,
      assignee: 'Growth Lead',
      updatedAt: '3 days ago'
    }
  ]);

  const columns = ['Brief', 'Production', 'Review', 'Approved'];

  const moveProject = (id: string, nextStatus: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Controls & View Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white">Creative Projects Pipeline</h3>
          <p className="text-xs text-slate-400">Manage creative lifecycle from brief to approved deployment</p>
        </div>

        <div className="flex items-center space-x-2 bg-[#121216] border border-slate-800 rounded-xl p-1 text-xs">
          <button
            onClick={() => setViewMode('kanban')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all ${
              viewMode === 'kanban' ? 'bg-brand-orange text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Kanban (Default)</span>
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all ${
              viewMode === 'grid' ? 'bg-brand-orange text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grid</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all ${
              viewMode === 'list' ? 'bg-brand-orange text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* KANBAN BOARD VIEW (Default) */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {columns.map((col) => {
            const colProjects = projects.filter((p) => p.status === col);

            return (
              <div key={col} className="glass-card p-4 rounded-2xl border border-white/10 space-y-3 min-h-[360px] flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      {col}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono font-bold text-white">
                      {colProjects.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {colProjects.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 hover:border-brand-orange/40 transition-all"
                      >
                        <h4 className="font-bold text-xs text-white">{p.title}</h4>
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>AI Score: <strong className="text-emerald-400">{p.score}/100</strong></span>
                          <span>{p.assignee}</span>
                        </div>

                        {col !== 'Approved' && (
                          <button
                            onClick={() => {
                              const nextIdx = columns.indexOf(col) + 1;
                              if (nextIdx < columns.length) moveProject(p.id, columns[nextIdx]);
                            }}
                            className="w-full mt-2 py-1 rounded bg-white/10 text-slate-200 text-[10px] font-semibold hover:bg-brand-orange hover:text-white transition-all flex items-center justify-center space-x-1"
                          >
                            <span>Move to {columns[columns.indexOf(col) + 1]}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}

                    {colProjects.length === 0 && (
                      <div className="py-12 text-center text-slate-500 text-xs font-sans">
                        No projects in {col} stage.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* GRID / LIST FALLBACK VIEW */}
      {viewMode !== 'kanban' && (
        <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
          <div className="p-4 space-y-3">
            {projects.map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-white">{p.title}</h4>
                  <p className="text-xs text-slate-400 font-mono">Stage: {p.status} | AI Score: {p.score}/100</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-brand-orange/20 text-brand-orange text-xs font-bold">
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
