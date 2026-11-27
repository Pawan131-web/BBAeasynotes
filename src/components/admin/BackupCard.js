"use client";

import { useState } from "react";
import { downloadAdminContentExport } from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";
import {
  Download,
  Database,
  ShieldCheck,
  Loader2,
  FileJson,
  CheckCircle2,
} from "lucide-react";

export default function BackupCard({ className = "" }) {
  const toast = useToast();
  const [downloading, setDownloading] = useState(false);
  const [lastExport, setLastExport] = useState(null);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);

    const res = await downloadAdminContentExport();
    setDownloading(false);

    if (res?.error) {
      toast.error(res.error);
    } else {
      const filename = res?.data?.filename || "bbaeasynotes-content-backup.json";
      setLastExport(new Date());
      toast.success(`Backup snapshot "${filename}" downloaded successfully.`);
    }
  };

  return (
    <div
      className={`rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 shadow-[var(--admin-shadow-sm)] flex flex-col justify-between gap-4 ${className}`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--admin-accent)]/15 flex items-center justify-center text-[var(--admin-accent)]">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--admin-text-main)]">
                Content Database Backup
              </h3>
              <p className="text-[11px] text-[var(--admin-text-subtle)]">
                Offline JSON snapshot for disaster recovery
              </p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            Audit Logged
          </span>
        </div>

        <p className="text-xs text-[var(--admin-text-subtle)] leading-relaxed">
          Exports a comprehensive offline JSON archive including all universities, academic subjects, study units, student resources, notices, and site configuration settings. Excludes users, passwords, and private messages.
        </p>

        {lastExport && (
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Last downloaded at {lastExport.toLocaleTimeString()}</span>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[var(--admin-border-subtle)] flex items-center justify-between gap-3 flex-wrap">
        <span className="text-[10px] text-[var(--admin-text-subtle)] font-mono">
          Rate limit: max 5 requests / hour
        </span>

        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:opacity-90 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {downloading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Generating Backup JSON...</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
              <span>Download Backup JSON</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
