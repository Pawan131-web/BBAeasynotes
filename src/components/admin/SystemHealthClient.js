"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getAdminHealthSystem } from "@/lib/adminApi";
import BackupCard from "@/components/admin/BackupCard";
import ErrorState from "@/components/admin/ui/ErrorState";
import {
  Activity,
  HeartPulse,
  Database,
  Cpu,
  Server,
  HardDrive,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Loader2,
  Clock,
  Layers,
  BarChart2,
  TrendingUp,
} from "lucide-react";

function formatUptime(seconds = 0) {
  if (typeof seconds !== "number" || seconds <= 0) return "0s";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (parts.length === 0 || secs > 0) parts.push(`${secs}s`);

  return parts.join(" ");
}

export default function SystemHealthClient() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await getAdminHealthSystem();
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      setData(res.data || {});
      setLastChecked(new Date());
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  const biggestTables = data?.biggestTables || [];
  const maxTableBytes = biggestTables.length > 0
    ? Math.max(...biggestTables.map((t) => Number(t.bytes || 0)), 1)
    : 1;

  const securityItems = [
    {
      id: "secureCookies",
      title: "Secure & HttpOnly Cookies",
      description: "JWT session tokens are strictly transmitted over encrypted HTTPS with httpOnly protection.",
      passed: Boolean(data?.security?.secureCookies),
    },
    {
      id: "trustProxy",
      title: "Reverse Proxy Configuration",
      description: "Express trust proxy enabled for accurate client IP identification behind Cloudflare/Vercel/Nginx.",
      passed: Boolean(data?.security?.trustProxy),
    },
    {
      id: "frontendUrl",
      title: "CORS & Origin Verification",
      description: "Mutating requests (/api/auth and /api/admin) validate against strict FRONTEND_URL origin.",
      passed: Boolean(data?.security?.frontendUrl),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Navigation */}
      <div className="flex items-center justify-between border-b border-[var(--admin-border-subtle)] pb-4 flex-wrap gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-indigo-500" />
            <span>System Diagnostics & Runtime</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Database storage metrics, Node.js process health, and production security compliance checklist.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Navigation link between Content and System health */}
          <div className="inline-flex rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-1 text-xs font-semibold">
            <Link
              href="/admin/health/content"
              className="px-3 py-1.5 rounded-md text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] transition-colors"
            >
              Content Health
            </Link>
            <Link
              href="/admin/health/system"
              className="px-3 py-1.5 rounded-md bg-[var(--admin-primary)] text-white shadow-xs"
            >
              System Health
            </Link>
          </div>

          <button
            type="button"
            onClick={fetchHealth}
            disabled={loading}
            className="p-2 rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
            title="Refresh System Health"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Database Total Size */}
        <div className="p-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] space-y-2">
          <div className="flex items-center justify-between text-[var(--admin-text-subtle)]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Database Size</span>
            <Database className="w-4 h-4 text-[var(--admin-accent)]" />
          </div>
          <div className="text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
            {data?.databaseSize || "0 bytes"}
          </div>
          <p className="text-[11px] text-[var(--admin-text-subtle)] font-mono">
            {data?.databaseBytes ? `${Number(data.databaseBytes).toLocaleString()} bytes` : "Active PostgreSQL instance"}
          </p>
        </div>

        {/* Process Uptime */}
        <div className="p-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] space-y-2">
          <div className="flex items-center justify-between text-[var(--admin-text-subtle)]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Server Uptime</span>
            <Clock className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
            {formatUptime(data?.processUptime)}
          </div>
          <p className="text-[11px] text-[var(--admin-text-subtle)]">
            Continuous backend service uptime
          </p>
        </div>

        {/* Memory Used */}
        <div className="p-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] space-y-2">
          <div className="flex items-center justify-between text-[var(--admin-text-subtle)]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Heap Memory</span>
            <Cpu className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
            {data?.memoryUsedMb !== undefined ? `${data.memoryUsedMb} MB` : "—"}
          </div>
          <p className="text-[11px] text-[var(--admin-text-subtle)] font-mono">
            Node.js {data?.nodeVersion || "runtime"} ({data?.nodeEnv || "dev"})
          </p>
        </div>

        {/* Analytics & Audit Volume */}
        <div className="p-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] space-y-2">
          <div className="flex items-center justify-between text-[var(--admin-text-subtle)]">
            <span className="text-[11px] font-bold uppercase tracking-wider">Activity Rows</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
            {(data?.analyticsRowCount ?? 0) + (data?.auditRowCount ?? 0)}
          </div>
          <p className="text-[11px] text-[var(--admin-text-subtle)]">
            {data?.auditRowCount ?? 0} audit logs • {data?.analyticsRowCount ?? 0} events
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="h-80 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
        </div>
      ) : error ? (
        <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-8">
          <ErrorState
            title="Failed to load system diagnostics"
            message={error}
            retryHref="/admin/health/system"
            retryLabel="Reload Diagnostics"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Biggest Tables Bar Chart Card */}
          <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 shadow-[var(--admin-shadow-sm)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-[var(--admin-accent)]" />
                <h3 className="text-sm font-bold text-[var(--admin-text-main)]">
                  10 Biggest Database Tables
                </h3>
              </div>
              <span className="text-[10px] text-[var(--admin-text-subtle)] font-mono">
                PostgreSQL relsize
              </span>
            </div>

            {biggestTables.length === 0 ? (
              <p className="text-xs text-[var(--admin-text-subtle)] py-10 text-center">
                No table relation sizes returned.
              </p>
            ) : (
              <div className="space-y-3 pt-1">
                {biggestTables.map((t, idx) => {
                  const bytes = Number(t.bytes || 0);
                  const pct = Math.max(3, Math.min(100, Math.round((bytes / maxTableBytes) * 100)));

                  return (
                    <div key={t.table || idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold text-[var(--admin-text-main)] truncate max-w-[200px]">
                          {t.table}
                        </span>
                        <span className="font-semibold text-[var(--admin-text-subtle)] shrink-0">
                          {t.size}
                        </span>
                      </div>
                      <div className="w-full bg-[var(--admin-bg-subtle)] h-2.5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-[var(--admin-accent)] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Security Checklist Card */}
          <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 shadow-[var(--admin-shadow-sm)] flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--admin-border-subtle)]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <h3 className="text-sm font-bold text-[var(--admin-text-main)]">
                    Production Security Checklist
                  </h3>
                </div>
                <span className="text-[10px] text-[var(--admin-text-subtle)] font-mono">
                  Origin & Session Guards
                </span>
              </div>

              <div className="divide-y divide-[var(--admin-border-subtle)]/70">
                {securityItems.map((item) => (
                  <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-[var(--admin-text-main)]">
                          {item.title}
                        </p>
                      </div>
                      <p className="text-[11px] text-[var(--admin-text-subtle)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="shrink-0 pt-0.5">
                      {item.passed ? (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-extrabold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Passed</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] font-extrabold">
                          <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                          <span>Check</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Security Guarantee Note */}
            <div className="p-3 rounded-lg bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)] text-[11px] text-[var(--admin-text-subtle)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--admin-accent)] shrink-0" />
              <span>
                All admin mutations enforce CSRF origin headers and strict Zod validation. Credentials and passwords are never exposed.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Backup Card */}
      <BackupCard />
    </div>
  );
}
