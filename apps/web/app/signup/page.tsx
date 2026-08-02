'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });

      const resText = await res.text();
      let data: any = {};
      try {
        data = resText ? JSON.parse(resText) : {};
      } catch {
        throw new Error('Server returned an invalid response. Please try again.');
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Signup failed');
      }

      window.location.href = '/workspace';
    } catch (err: any) {
      setError(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-pitch text-slate-100 flex items-center justify-center p-4 selection:bg-brand-orange selection:text-white overflow-hidden">
      {/* Ambient Neon Glow Backdrops */}
      <div className="neon-glow-top-right" />
      <div className="neon-glow-bottom-left" />
      <div className="absolute inset-0 bg-grid-perspective pointer-events-none opacity-40 z-0" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md glass-card-orange p-5 sm:p-8 rounded-3xl border border-white/10 shadow-2xl space-y-5 sm:space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-brand-orange mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Instant Workspace Setup</span>
          </div>

          <h1 className="text-4xl font-black tracking-wider text-gradient-orange filter drop-shadow-[0_0_20px_rgba(255,90,54,0.4)]">
            METAOS
          </h1>
          <p className="text-slate-400 text-xs font-medium">
            Enterprise AI Operating System for Meta Ads & Shopify
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Full Name (Optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-[#121216] border border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-transparent focus:outline-none text-slate-100 placeholder-slate-600 text-sm transition-all"
              placeholder="Alex Rivers"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-[#121216] border border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-transparent focus:outline-none text-slate-100 placeholder-slate-600 text-sm transition-all"
              placeholder="alex@enterprise.com"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#121216] border border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-transparent focus:outline-none text-slate-100 placeholder-slate-600 text-sm transition-all"
              placeholder="••••••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-brand-orange to-brand-warm hover:from-brand-darkOrange hover:to-brand-orange text-white font-semibold rounded-xl text-sm transition-all duration-200 shadow-orange-glow flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{loading ? 'Creating Workspace...' : 'Get Started'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-slate-500 text-xs">
          Already have an account?{' '}
          <a href="/login" className="text-brand-orange hover:underline font-semibold">
            Log in
          </a>
        </p>
      </motion.div>
    </main>
  );
}
