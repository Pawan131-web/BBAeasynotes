"use client";

import { HardDrive, AlertTriangle, RefreshCw } from "lucide-react";

export default function StorageMeter({ stats, loading = false, onRefresh }) {
  if (!stats) return null;

  const { usedMb = 0, limitMb = 2000, fileCount = 0, percent = 0 } = stats;
  const isWarning = percent >= 80 && percent < 90;
  const isCritical = percent >= 90;
  const hasAlert = isWarning || isCritical;

  const barColor = isCritical
    ? "bg-rose-500"
    : isWarning
    ? "bg-amber-500"
    : "bg-[var(--admin-primary)]";

  return (
    <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] p-4 shadow-[var(--admin-shadow-sm)] mb-6 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-lg ${hasAlert ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300" : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)]"}`}>
            {hasAlert ? <AlertTriangle className="w-4 h-4" /> : <HardDrive className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-subtle)]">
                Media Storage
              </h3>
              {hasAlert && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isCritical ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"}`}>
                  {isCritical ? "Storage Critical" : "Storage Warning (>80%)"}
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-[var(--admin-text-main)]">
              {usedMb} MB <span className="text-[var(--admin-text-subtle)] font-normal">of {limitMb} MB limit</span>
              <span className="mx-2 text-[var(--admin-text-subtle)]">•</span>
              <span className="text-xs text-[var(--admin-text-subtle)] font-normal">{fileCount} stored {fileCount === 1 ? "file" : "files"}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <span className="text-xs font-bold text-[var(--admin-text-main)]">{percent}% used</span>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              title="Refresh storage quota"
              className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer disabled:opacity-50"
              aria-label="Refresh storage meter"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-[var(--admin-bg-subtle)] overflow-hidden">
        <div
          className={`h-full transition-all duration-500 rounded-full ${barColor}`}
          style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
        />
      </div>

      {/* Warning Alert Note */}
      {hasAlert && (
        <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Storage quota is above 80% ({percent}%). Please prune unused or draft papers to avoid upload rejections.</span>
        </p>
      )}
    </div>
  );
}
