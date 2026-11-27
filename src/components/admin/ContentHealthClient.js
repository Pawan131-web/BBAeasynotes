"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getAdminHealthContent } from "@/lib/adminApi";
import BackupCard from "@/components/admin/BackupCard";
import Badge from "@/components/admin/ui/Badge";
import ErrorState from "@/components/admin/ui/ErrorState";
import { useToast } from "@/components/admin/Toast";
import {
  HeartPulse,
  Activity,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  BookOpen,
  MessageSquare,
  Copy,
  ExternalLink,
  ArrowRight,
  RefreshCw,
  Loader2,
  ShieldCheck,
} from "lucide-react";

export default function ContentHealthClient() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await getAdminHealthContent();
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

  const items = [
    {
      id: "verify",
      title: "Units with [VERIFY] tags",
      description: "Published study units containing placeholder marker tags that students can see.",
      count: data?.unitsWithVerify ?? 0,
      targetZero: true,
      icon: AlertTriangle,
      fixLabel: "Open Review Queue",
      fixHref: "/admin/review",
      severity: "high",
    },
    {
      id: "shortUnits",
      title: "Short Units (< 1,500 chars)",
      description: "Published units with very brief markdown length that may be incomplete or empty drafts.",
      count: data?.unitsUnder1500Chars ?? 0,
      targetZero: true,
      icon: FileText,
      fixLabel: "Browse Subjects",
      fixHref: "/admin/subjects",
      severity: "medium",
    },
    {
      id: "emptySubjects",
      title: "Published Subjects with 0 Units",
      description: "Subjects marked as published that have zero published study chapters for students to read.",
      count: data?.publishedSubjectsWithZeroUnits ?? 0,
      targetZero: true,
      icon: BookOpen,
      fixLabel: "View Published Subjects",
      fixHref: "/admin/subjects?isPublished=true",
      severity: "high",
    },
    {
      id: "missingOutline",
      title: "Subjects Missing Overview / Outline",
      description: "Subjects lacking curriculum descriptions, course overviews, or syllabus unit outlines.",
      count: data?.subjectsMissingDescriptionOrOutline ?? 0,
      targetZero: true,
      icon: FileText,
      fixLabel: "Edit Subjects",
      fixHref: "/admin/subjects",
      severity: "low",
    },
    {
      id: "pendingResources",
      title: "Pending Community Resources",
      description: "Student-submitted question papers, solutions, and reference links waiting for approval.",
      count: data?.pendingResources ?? 0,
      targetZero: true,
      icon: FileText,
      fixLabel: "Review Resources",
      fixHref: "/admin/resources",
      severity: "medium",
    },
    {
      id: "unreadMessages",
      title: "Unread Student Messages",
      description: "Contact inquiries, missing subject requests, and student feedback waiting in inbox.",
      count: data?.unreadMessages ?? 0,
      targetZero: true,
      icon: MessageSquare,
      fixLabel: "Open Inbox",
      fixHref: "/admin/messages",
      severity: "medium",
    },
    {
      id: "scheduledUnits",
      title: "Scheduled Units",
      description: "Study chapters configured with a future publication date in Nepal Time (NPT).",
      count: data?.unitsWithPublishAt ?? 0,
      targetZero: false, // Scheduled units are informative, not necessarily errors
      icon: Clock,
      fixLabel: "View Units",
      fixHref: "/admin/subjects",
      severity: "info",
    },
    {
      id: "duplicateSubjects",
      title: "Duplicate Subject Names",
      description: "Multiple subject records registered under identical names within the same university.",
      count: data?.duplicateSubjectNames ?? 0,
      targetZero: true,
      icon: Copy,
      fixLabel: "Resolve Duplicates",
      fixHref: "/admin/subjects",
      severity: "high",
    },
  ];

  const totalIssues = items.reduce((sum, item) => {
    if (item.targetZero && item.count > 0) return sum + item.count;
    return sum;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Top Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-[var(--admin-border-subtle)] pb-4 flex-wrap gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight flex items-center gap-2">
            <HeartPulse className="w-6 h-6 text-rose-500" />
            <span>Content Integrity Health</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Real-time audit of published materials, incomplete drafts, and student inbox queues.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Navigation link between Content and System health */}
          <div className="inline-flex rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-1 text-xs font-semibold">
            <Link
              href="/admin/health/content"
              className="px-3 py-1.5 rounded-md bg-[var(--admin-primary)] text-white shadow-xs"
            >
              Content Health
            </Link>
            <Link
              href="/admin/health/system"
              className="px-3 py-1.5 rounded-md text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] transition-colors"
            >
              System Health
            </Link>
          </div>

          <button
            type="button"
            onClick={fetchHealth}
            disabled={loading}
            className="p-2 rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
            title="Refresh Health Audit"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Summary Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
              totalIssues === 0
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
            }`}
          >
            {totalIssues}
          </div>
          <div>
            <p className="text-xs font-bold text-[var(--admin-text-main)]">
              {totalIssues === 0 ? "All Checks Passed" : "Actionable Items"}
            </p>
            <p className="text-[11px] text-[var(--admin-text-subtle)]">
              {totalIssues === 0 ? "No content integrity blockers" : "Requires admin attention"}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[var(--admin-text-main)]">
              {data?.unitsWithPublishAt ?? 0} Scheduled Units
            </p>
            <p className="text-[11px] text-[var(--admin-text-subtle)]">
              Automated Nepal Time releases
            </p>
          </div>
        </div>

        <div className="p-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-[var(--admin-accent)]" />
          </div>
          <div>
            <p className="text-xs font-bold text-[var(--admin-text-main)]">8 Automated Rules</p>
            <p className="text-[11px] text-[var(--admin-text-subtle)]">
              {lastChecked ? `Audited at ${lastChecked.toLocaleTimeString()}` : "Auditing..."}
            </p>
          </div>
        </div>
      </div>

      {/* Health Checklist Table */}
      {loading ? (
        <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-8 space-y-4 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 bg-[var(--admin-bg-muted)] rounded" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-8">
          <ErrorState
            title="Could not load content health metrics"
            message={error}
            retryHref="/admin/health/content"
            retryLabel="Retry Audit"
          />
        </div>
      ) : (
        <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] overflow-hidden divide-y divide-[var(--admin-border-subtle)]">
          {items.map((item) => {
            const Icon = item.icon;
            const isGood = item.targetZero ? item.count === 0 : true;

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-colors hover:bg-[var(--admin-bg-subtle)]/40"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                      isGood
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-[var(--admin-text-main)]">
                        {item.title}
                      </h3>
                      {item.targetZero ? (
                        item.count === 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Clean (0)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center gap-1">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            {item.count} Detected
                          </span>
                        )
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          {item.count} Active
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Direct link to fix */}
                <div className="shrink-0 flex items-center justify-end">
                  <Link
                    href={item.fixHref}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-xs font-bold text-[var(--admin-text-main)] transition-colors shadow-xs"
                  >
                    <span>{item.fixLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Content Backup Card */}
      <BackupCard />
    </div>
  );
}
