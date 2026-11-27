"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ExternalLink, Loader2 } from "lucide-react";

/**
 * Warning dialog shown before publishing a subject whose units contain "[VERIFY" markers.
 */
export default function PublishVerifyDialog({
  open,
  subjectId,
  subjectName,
  unitsWithVerify = [],
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) {
        onCancel?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const totalItems = unitsWithVerify.reduce((sum, u) => sum + (u.verifyCount || 0), 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-verify-dialog-title"
      onClick={() => {
        if (!loading) onCancel?.();
      }}
    >
      <div
        className="w-full max-w-lg rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-[var(--admin-shadow-lg)] p-6 space-y-4 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2
              id="publish-verify-dialog-title"
              className="text-base font-bold text-[var(--admin-text-main)]"
            >
              Unverified markers found before publishing
            </h2>
            <p className="mt-1 text-xs text-[var(--admin-text-subtle)] leading-relaxed">
              <strong className="text-[var(--admin-text-main)]">{subjectName}</strong> has{" "}
              <strong className="text-amber-600 dark:text-amber-400">
                {totalItems} {totalItems === 1 ? "item" : "items"} to verify
              </strong>{" "}
              (<code className="text-xs bg-amber-50 dark:bg-amber-950 px-1 py-0.5 rounded font-mono text-amber-800 dark:text-amber-300">[VERIFY</code>)
              across the following {unitsWithVerify.length === 1 ? "chapter" : "chapters"}:
            </p>
          </div>
        </div>

        <ul className="max-h-56 overflow-y-auto divide-y divide-[var(--admin-border-subtle)] rounded-[var(--admin-radius-input)] border border-amber-300 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20">
          {unitsWithVerify.map((unit) => (
            <li
              key={unit.id}
              className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0">
                <span className="font-bold text-[var(--admin-text-main)]">
                  Unit {unit.unitNumber}:
                </span>{" "}
                <span className="text-[var(--admin-text-main)] truncate">{unit.title}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
                  {unit.verifyCount} {unit.verifyCount === 1 ? "marker" : "markers"}
                </span>
                {subjectId && (
                  <Link
                    href={`/admin/subjects/${subjectId}/units/${unit.id}`}
                    target="_blank"
                    className="p-1 rounded text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
                    title="Open unit in new tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>

        <p className="text-xs text-[var(--admin-text-subtle)] leading-relaxed">
          You can publish now with placeholders visible, or cancel and resolve them in the unit editor first.
        </p>

        <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[var(--admin-border-subtle)]">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-3.5 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors"
          >
            Review Units First
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors shadow-xs"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Publish Anyway</span>
          </button>
        </div>
      </div>
    </div>
  );
}
