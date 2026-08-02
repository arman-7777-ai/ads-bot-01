import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Terminal, Cpu, Clock, Sparkles } from 'lucide-react';
import { IMessage } from '../../lib/hooks/use-conversations.js';

export interface IChatCanvasProps {
  userName?: string;
  messages: IMessage[];
  loading: boolean;
  onSendPrompt: (prompt: string) => void;
}

export function ChatCanvas({ userName, messages, loading, onSendPrompt }: IChatCanvasProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 min-h-full flex flex-col justify-between">
      {messages.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-8 text-center pt-4 my-auto"
        >
          <div className="space-y-3">
            <h1 className="text-6xl font-black tracking-tight text-gradient-orange filter drop-shadow-[0_0_30px_rgba(255,90,54,0.4)]">
              METAOS
            </h1>
            <p className="text-slate-300 font-semibold text-base tracking-wide">
              Enterprise AI Operating System for Meta Ads & Shopify
            </p>
            <p className="text-slate-400 text-sm font-medium">
              Your Multi-Agent Copilot for Operational Growth.
            </p>
            <div className="w-16 h-1 bg-gradient-to-r from-brand-orange to-brand-warm mx-auto rounded-full mt-2" />
          </div>

          <div className="glass-card-orange rounded-3xl p-6 text-left space-y-4 shadow-2xl max-w-2xl mx-auto">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>👋</span>
                <span>Welcome back, {userName || 'User'}</span>
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Select an operational workflow or enter a prompt to begin:
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Recommended Actions:
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => onSendPrompt('Analyze my Meta Ads performance')}
                  className="glass-pill px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 border border-white/10 hover:border-brand-orange/40 hover:text-white transition-all flex items-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Analyze Meta Ads Performance</span>
                </button>
                <button
                  onClick={() => onSendPrompt('Show Shopify sales overview')}
                  className="glass-pill px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 border border-white/10 hover:border-brand-orange/40 hover:text-white transition-all flex items-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Shopify Revenue Summary</span>
                </button>
                <button
                  onClick={() => onSendPrompt('Audit ad fatigue and ROAS scaling opportunities')}
                  className="glass-pill px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 border border-white/10 hover:border-brand-orange/40 hover:text-white transition-all flex items-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  <span>Audit Ad Fatigue & ROAS</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Message Stream */}
      <div className="space-y-6">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-3xl rounded-2xl p-5 shadow-xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-brand-orange to-brand-warm text-white font-medium rounded-tr-none shadow-orange-sm'
                  : 'glass-card text-slate-200 border border-white/10 rounded-tl-none'
              }`}
            >
              <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

              {/* Tool Execution Badges */}
              {msg.metadata?.toolCalls && msg.metadata.toolCalls.length > 0 && (
                <div className="mt-3 pt-2 border-t border-white/10 space-y-1">
                  <div className="text-[10px] font-bold text-brand-orange uppercase tracking-wider flex items-center space-x-1">
                    <Terminal className="w-3 h-3" />
                    <span>Tools Dispatched</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.metadata.toolCalls.map((tc, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-black/40 border border-brand-orange/30 text-[10px] font-mono text-slate-300"
                      >
                        {tc.toolName} ({tc.status})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Metadata Footer */}
              {msg.metadata && (
                <div className="mt-3 pt-2 border-t border-white/10 text-[10px] text-slate-400 flex items-center justify-between font-mono">
                  <div className="flex items-center space-x-3">
                    {msg.metadata.model && (
                      <span className="flex items-center space-x-1">
                        <Cpu className="w-3 h-3 text-slate-500" />
                        <span>{msg.metadata.model}</span>
                      </span>
                    )}
                    {msg.metadata.latencyMs && (
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{msg.metadata.latencyMs}ms</span>
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="hover:text-white transition-colors flex items-center space-x-1"
                  >
                    {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="glass-card text-slate-300 rounded-2xl rounded-tl-none p-4 text-xs font-mono flex items-center space-x-3 border border-brand-orange/40">
              <div className="w-2.5 h-2.5 rounded-full bg-brand-orange animate-ping" />
              <span>Orchestrating Specialist Agents & Executing Tools...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
