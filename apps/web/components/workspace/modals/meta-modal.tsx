import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';

export interface IMetaModalProps {
  isOpen: boolean;
  adAccountId: string;
  accessToken: string;
  onChangeAdAccountId: (val: string) => void;
  onChangeAccessToken: (val: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function MetaModal({
  isOpen,
  adAccountId,
  accessToken,
  onChangeAdAccountId,
  onChangeAccessToken,
  onSave,
  onClose
}: IMetaModalProps) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    if (!adAccountId || !accessToken) {
      setTestResult({ success: false, message: 'Please provide both Ad Account ID and Access Token.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/integrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'meta',
          adAccountId,
          metaAccessToken: accessToken,
          testOnly: true
        })
      });
      const json = await res.json();
      if (json.success) {
        setTestResult({ success: true, message: json.message || 'Live handshake with Meta Ad Account succeeded.' });
      } else {
        setTestResult({ success: false, message: json.error || 'Handshake failed. Token invalid or ad account inaccessible.' });
      }
    } catch (err) {
      setTestResult({ success: false, message: 'Network error during Meta Graph API live handshake ping.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="glass-card-orange max-w-md w-full p-6 rounded-3xl space-y-4 border border-white/10 shadow-2xl relative"
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center font-bold text-blue-400 text-base">
              M
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Meta Production Vault</h3>
              <p className="text-xs text-slate-400">Graph API v20.0 Authentication</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Ad Account ID (act_xxxxxxxx)</label>
              <input
                type="text"
                value={adAccountId}
                onChange={(e) => onChangeAdAccountId(e.target.value)}
                placeholder="act_1029384756"
                className="w-full px-4 py-2.5 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-orange font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                System User Access Token (EAAG...)
              </label>
              <input
                type="password"
                value={accessToken}
                onChange={(e) => onChangeAccessToken(e.target.value)}
                placeholder="EAAG••••••••••••••••••••"
                className="w-full px-4 py-2.5 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-orange font-mono"
              />
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-xl border text-xs font-semibold flex items-start space-x-2 ${
                  testResult.success
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`}
              >
                {testResult.success ? <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
                <span>{testResult.message}</span>
              </div>
            )}

            <div className="flex items-center space-x-2 pt-1">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="w-1/2 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200 font-semibold rounded-xl text-xs flex items-center justify-center space-x-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
                <span>{testing ? 'Pinging...' : 'Test Connection'}</span>
              </button>

              <button
                type="button"
                onClick={onSave}
                className="w-1/2 py-2.5 bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold rounded-xl text-xs shadow-orange-sm"
              >
                Encrypt & Save
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
