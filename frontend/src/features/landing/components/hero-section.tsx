'use client';

import { Suspense, lazy, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, ExternalLink, Terminal, CheckCircle2, ShieldCheck, Activity, Layers, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

const HeroScene = lazy(() =>
  import('./hero-scene').then((m) => ({ default: m.HeroScene })),
);

export function HeroSection() {
  const [copiedCode, setCopiedCode] = useState(false);

  const sampleSnippet = `// 1. Enqueue job into Redis with high priority
const job = await queuely.enqueue({
  type: 'send_email',
  priority: 'high',
  payload: {
    to: 'alex@company.com',
    subject: 'Monthly Analytics Report'
  },
  maxRetries: 3
});

console.log(\`Job enqueued: \${job.id}\`);`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(sampleSnippet);
    setCopiedCode(true);
    toast.success('SDK snippet copied');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-neutral-950 text-white selection:bg-indigo-500/30">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/4 h-[650px] w-[650px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/15 blur-[140px]" />
        <div className="absolute right-1/4 top-2/3 h-[450px] w-[450px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
      </div>

      {/* 3D Canvas Scene */}
      <Suspense fallback={null}>
        <HeroScene />
      </Suspense>

      {/* Top Navbar */}
      <header className="relative z-20 flex h-16 items-center justify-between border-b border-white/10 px-6 sm:px-12 backdrop-blur-md bg-neutral-950/60">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex size-7 items-center justify-center rounded-lg bg-indigo-600 shadow-sm shadow-indigo-500/50">
            <Zap className="size-3.5 fill-white text-white" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">
            Queuely
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-neutral-300">
          <a href="#features" className="hover:text-white transition-colors">
            Features
          </a>
          <a href="#architecture" className="hover:text-white transition-colors">
            Architecture
          </a>
          <a
            href="http://localhost:3001/api/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-white transition-colors"
          >
            <span>Swagger API</span>
            <ExternalLink className="size-3 text-neutral-400" />
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-neutral-950 shadow-sm transition-all hover:bg-neutral-200"
          >
            <span>Open Dashboard</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-5xl px-6 pt-16 pb-24 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-sm"
        >
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
          <span className="text-xs font-medium text-neutral-300">
            Enterprise-Grade Distributed Job Queue
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          Distributed job queues,{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
            engineered for speed.
          </span>
        </motion.h1>

        {/* Subhead */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-neutral-400 sm:text-lg"
        >
          Four-tier priority scheduling, automatic exponential backoff, circuit
          breaker fail-safes, and dead letter queues — all observable via real-time
          WebSockets.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
        >
          <Link
            href="/dashboard"
            className="group flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-neutral-950 shadow-lg shadow-white/10 transition-all hover:bg-neutral-100 hover:shadow-white/20 active:scale-95"
          >
            <span>Launch Dashboard</span>
            <ArrowRight className="size-4 text-neutral-600 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <a
            href="http://localhost:3001/api/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-7 py-3.5 text-sm font-medium text-neutral-300 transition-all hover:border-white/20 hover:bg-white/10"
          >
            <span>API Docs (Swagger)</span>
            <ExternalLink className="size-3.5 text-neutral-400" />
          </a>
        </motion.div>

        {/* Hero Interactive Code / Telemetry Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-14 mx-auto max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/80 text-left shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-neutral-950/70 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-red-500/80" />
              <span className="size-3 rounded-full bg-amber-500/80" />
              <span className="size-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 font-mono text-xs text-neutral-400">
                queuely-producer.ts
              </span>
            </div>

            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs text-neutral-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              {copiedCode ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
              <span>{copiedCode ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="overflow-x-auto p-5 font-mono text-xs sm:text-sm text-neutral-300 leading-relaxed">
            <code>{sampleSnippet}</code>
          </pre>
        </motion.div>

        {/* Live metrics strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.55 }}
          className="mt-12 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-4"
        >
          {[
            { value: '< 20ms', label: 'Average Enqueue' },
            { value: '5 Workers', label: 'Concurrency Engine' },
            { value: '4 Priority', label: 'Sorted Set Tiers' },
            { value: 'Zero Drop', label: 'Dead Letter Isolation' },
          ].map((stat) => (
            <div key={stat.label} className="p-2">
              <div className="font-mono text-2xl font-bold text-white sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-neutral-400 font-medium">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
