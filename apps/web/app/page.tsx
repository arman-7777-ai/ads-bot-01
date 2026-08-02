'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me')
      .then(async (res) => {
        const text = await res.text();
        return text ? JSON.parse(text) : {};
      })
      .then((data) => {
        if (data && data.success) {
          router.push('/workspace');
        } else {
          router.push('/login');
        }
      })
      .catch(() => router.push('/login'));
  }, [router]);

  return (
    <div className="relative min-h-screen bg-pitch flex flex-col items-center justify-center text-slate-100 overflow-hidden">
      <div className="neon-glow-top-right" />
      <div className="neon-glow-bottom-left" />
      <div className="absolute inset-0 bg-grid-perspective pointer-events-none opacity-40 z-0" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center space-y-6 max-w-xl px-4"
      >
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-orange to-brand-warm flex items-center justify-center shadow-orange-glow mx-auto"
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>

        <div className="space-y-3">
          <h1 className="text-6xl font-black tracking-tight text-gradient-orange filter drop-shadow-[0_0_30px_rgba(255,90,54,0.5)]">
            METAOS
          </h1>
          <p className="text-xl font-bold tracking-wide text-slate-200">
            Enterprise AI Operating System
          </p>
          <p className="text-slate-400 text-sm font-medium">
            Your AI Copilot for Meta Ads & Shopify
          </p>
        </div>

        <div className="flex items-center justify-center space-x-2 text-xs font-mono text-brand-warm animate-pulse pt-4">
          <div className="w-2 h-2 rounded-full bg-brand-orange" />
          <span>INITIALIZING OS KERNEL & PERSISTENCE ENGINE...</span>
        </div>
      </motion.div>
    </div>
  );
}
