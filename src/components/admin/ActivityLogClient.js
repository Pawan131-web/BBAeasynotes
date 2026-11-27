"use client";

import { useState, useEffect, useCallback } from "react";
import {
  History,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Shield,
  Layers,
  FileText,
  Clock,
  Search,
} from "lucide-react";
import { getAdminAudit } from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";

const ENTITY_OPTIONS = [
  { value: "", label: "All Entities" },
  { value: "unit", label: "Units" },
  { value: "subject", label: "Subjects" },
  { value: "resource", label: "Resources" },
  { value: "notice", label: "Notices" },
  { value: "settings", label: "Settings" },
  { value: "auth", label: "Authentication" },
];

const ACTION_OPTIONS = [
  { value: "", label: "All Actions" },
  { value: "create", label: "Create" },
  { value: "update", label: "Update" },
  { value: "delete", label: "Delete" },
  { value: "publish", label: "Publish" },
  { value: "unpublish", label: "Unpublish" },
  { value: "restore", label: "Restore" },
  { value: "login", label: "Login" },
];

function getActionBadge(action) {
  const act = (action || "").toLowerCase();
  if (act.includes("create") || act.includes("publish")) {
    return "bg-[#ECFDF5] dark:bg-emerald-950/40 text-[#059669] border-[#A7F3D0] dark:border-emerald-800";
  }
  if (act.includes("delete") || act.includes("unpublish")) {
    return "bg-[#FFF1F2] dark:bg-rose-950/40 text-[#E11D48] border-[#FECDD3] dark:border-rose-800";
  }
  if (act.includes("update") || act.includes("restore")) {
    return "bg-[#EAF1FF] dark:bg-blue-950/40 text-[#1D5FD1] border-[#BFDBFE] dark:border-blue-800";
  }
  if (act.includes("login") || act.includes("auth")) {
    return "bg-[#F5F3FF] dark:bg-violet-950/40 text-[#7C3AED] border-[#DDD6FE] dark:border-violet-800";
  }
  return "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function ActivityLogClient() {
  const toast = useToast();

  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState("");
  const [action, setAction] = useState("");

  const loadData = useCallback(
    async (signal) => {
      setLoading(true);
      const res = await getAdminAudit(
        {
          page,
          limit: 20,
          entity: entity || undefined,
          action: action || undefined,
        },
        { signal }
      );

      if (signal?.aborted) return;
      setLoading(false);

      if (res.error) {
        toast.error(res.error);
        return;
      }

      setLogs(res.data || []);
      if (res.meta) {
        setMeta(res.meta);
      }
    },
    [page, entity, action, toast]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const handleRefresh = () => {
    loadData();
  };

  const handleEntityChange = (e) => {
    setEntity(e.target.value);
    setPage(1);
  };

  const handleActionChange = (e) => {
    setAction(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header and Filter Controls */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            <span>Administrative Audit Log</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Immutable log of all administrative operations, settings revisions, and system modifications.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Entity Filter */}
          <select
            value={entity}
            onChange={handleEntityChange}
            aria-label="Filter by entity"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 cursor-pointer"
          >
            {ENTITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Action Filter */}
          <select
            value={action}
            onChange={handleActionChange}
            aria-label="Filter by action"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 cursor-pointer"
          >
            {ACTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh logs"
            className="p-2 rounded-[10px] bg-[#F4F6FB] dark:bg-[#162035] border border-[#E6EAF3] dark:border-[#1F2A44] text-[#667085] dark:text-[#94A3B8] hover:text-[#101828] dark:hover:text-white transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white dark:bg-[#121A2B] border border-[#E6EAF3] dark:border-[#1F2A44] rounded-[16px] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFD] dark:bg-[#162035] text-[#667085] dark:text-[#94A3B8] font-bold uppercase tracking-wider text-[11px] border-b border-[#E6EAF3] dark:border-[#1F2A44]">
              <tr>
                <th className="py-3 px-4 w-44">Timestamp</th>
                <th className="py-3 px-4 w-28">Action</th>
                <th className="py-3 px-4 w-28">Entity</th>
                <th className="py-3 px-4">Summary</th>
                <th className="py-3 px-4 w-32 text-right">Entity ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EAF3] dark:divide-[#1F2A44] text-[#101828] dark:text-slate-200">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-4">
                      <div className="h-3.5 bg-slate-200 dark:bg-slate-700 rounded-md w-28" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-full w-16" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-full w-16" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-3.5 bg-slate-200 dark:bg-slate-700 rounded-md w-3/4" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-3.5 bg-slate-200 dark:bg-slate-700 rounded-md w-12 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#667085] dark:text-[#94A3B8]">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 mx-auto flex items-center justify-center mb-3">
                      <History className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-[#101828] dark:text-white">No activity records found</p>
                    <p className="text-xs text-[#667085] dark:text-[#94A3B8] mt-1">
                      {entity || action ? "Try clearing the active filters." : "Activities will appear as administrative actions occur."}
                    </p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-[#F8FAFD] dark:hover:bg-[#162035]/60 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-[11px] text-[#667085] dark:text-[#94A3B8] whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getActionBadge(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {log.entity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-[#101828] dark:text-slate-200 break-words max-w-md">
                      {log.summary}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[11px] text-[#667085] dark:text-[#94A3B8] whitespace-nowrap">
                      {log.entityId ? `#${log.entityId}` : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="bg-[#F8FAFD] dark:bg-[#162035] px-4 py-3 border-t border-[#E6EAF3] dark:border-[#1F2A44] flex items-center justify-between">
          <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
            Showing page <span className="font-bold text-[#101828] dark:text-white">{meta.page}</span> of{" "}
            <span className="font-bold text-[#101828] dark:text-white">{meta.totalPages}</span> ({meta.total} records)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={meta.page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-white dark:bg-[#121A2B] border border-[#E6EAF3] dark:border-[#1F2A44] text-xs font-semibold text-[#101828] dark:text-white hover:bg-[#F4F6FB] dark:hover:bg-[#1E2B47] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={meta.page >= meta.totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-white dark:bg-[#121A2B] border border-[#E6EAF3] dark:border-[#1F2A44] text-xs font-semibold text-[#101828] dark:text-white hover:bg-[#F4F6FB] dark:hover:bg-[#1E2B47] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
