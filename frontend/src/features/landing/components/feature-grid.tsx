'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Zap,
  RotateCw,
  ShieldCheck,
  Inbox,
  Activity,
  Cpu,
  ArrowRight,
  ExternalLink,
  Lock,
  Layers,
  Database,
  Radio,
} from 'lucide-react';

const features = [
  {
    title: 'Priority Scheduling',
    description:
      'Four-tier priority system (critical, high, normal, low) utilizing Redis Sorted Sets to ensure urgent workloads jump the queue.',
    icon: Zap,
    color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
  },
  {
    title: 'Smart Exponential Retries',
    description:
      'Configurable backoff algorithm (1s, 2s, 4s, 8s, ...) automatically recovers from transient network glitches and timeouts.',
    icon: RotateCw,
    color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  },
  {
    title: 'Circuit Breaker Fail-Safes',
    description:
      'Protects downstream third-party APIs from cascading failure loops with automatic state transitions: Closed -> Open -> Half-Open.',
    icon: ShieldCheck,
    color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    title: 'Dead Letter Queue (DLQ)',
    description:
      'Permanently failing jobs are isolated with full error stack traces and payloads. Replay back into active processing with one click.',
    icon: Inbox,
    color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
  },
  {
    title: 'Live WebSocket Telemetry',
    description:
      'Bi-directional streaming pushes job lifecycles (created, started, retrying, completed, failed, dead) to UI clients without polling.',
    icon: Activity,
    color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
  },
  {
    title: 'Concurrent Worker Pool',
    description:
      'High-throughput asynchronous workers with dedicated lifecycle management, graceful shutdown hooks, and idle standby detection.',
    icon: Cpu,
    color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
  },
];

const architectureSteps = [
  {
    step: '01',
    title: 'API Client & Guard',
    desc: 'API Key timing-safe auth & sliding window rate limiter protect the ingest gateway.',
    icon: Lock,
  },
  {
    step: '02',
    title: 'Redis Priority Queue',
    desc: 'Jobs are serialized into Hash keys and ordered in Sorted Sets by priority score.',
    icon: Database,
  },
  {
    step: '03',
    title: 'Worker Pool Service',
    desc: '5 concurrent asynchronous workers pop jobs via atomic ZPOPMAX and process handlers.',
    icon: Cpu,
  },
  {
    step: '04',
    title: 'Fault Isolation & DLQ',
    desc: 'Circuit breaker trips on repeated failures. Max retries exhausted route to DLQ hash.',
    icon: ShieldCheck,
  },
  {
    step: '05',
    title: 'Real-time Event Bus',
    desc: 'Redis Pub/Sub broadcasts state changes over WebSockets to dashboards instantaneously.',
    icon: Radio,
  },
];

export function FeatureGrid() {
  return (
    <>
      {/* Features Section */}
      <section id="features" className="border-t border-border bg-card py-24">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16 text-center"
          >
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Reliability First
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Engineered for Mission-Critical Workloads
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              No fragile background threads or lost messages. Queuely combines Redis
              in-memory speed with battle-tested enterprise resilience patterns.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: i * 0.06,
                    ease: [0.21, 0.47, 0.32, 0.98],
                  }}
                  className="group rounded-2xl border border-border bg-background p-6 transition-all duration-300 hover:border-foreground/20 hover:shadow-lg"
                >
                  <div
                    className={`flex size-10 items-center justify-center rounded-xl border ${feature.color}`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section id="architecture" className="border-t border-border bg-muted/30 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16 text-center"
          >
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              System Design
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              End-to-End Pipeline Architecture
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Built on clean modular NestJS engines, Redis atomic data structures,
              and TypeORM audit history logging.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            {architectureSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="relative rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs font-bold text-muted-foreground/60">
                        {step.step}
                      </span>
                      <Icon className="size-4 text-indigo-500" />
                    </div>
                    <h4 className="text-xs font-bold text-foreground mb-1.5">
                      {step.title}
                    </h4>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

export function CtaSection() {
  return (
    <>
      <section className="border-t border-border bg-background py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl px-6 text-center"
        >
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-md shadow-indigo-500/30">
            <Zap className="size-6 fill-white" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Start Managing Distributed Queues Today
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground leading-relaxed">
            Open the real-time dashboard, trigger instant demo workloads, and
            monitor concurrency, circuit breakers, and throughput in real time.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl bg-neutral-900 px-7 py-3.5 text-xs font-semibold text-white shadow-lg transition-all hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="size-3.5" />
            </Link>

            <a
              href="http://localhost:3001/api/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-border bg-background px-7 py-3.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <span>OpenAPI Swagger</span>
              <ExternalLink className="size-3 text-muted-foreground" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="mx-auto max-w-6xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-foreground">Queuely System Status</span>
            <span>• All systems operational</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <Link href="/dashboard/dlq" className="hover:text-foreground transition-colors">
              DLQ
            </Link>
            <Link href="/dashboard/metrics" className="hover:text-foreground transition-colors">
              Metrics
            </Link>
            <a
              href="http://localhost:3001/api/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              API Docs
            </a>
          </div>

          <p className="font-mono text-[11px]">
            Queuely &copy; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </>
  );
}
