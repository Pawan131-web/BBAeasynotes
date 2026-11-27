"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Drawer from "@/components/admin/ui/Drawer";
import Badge from "@/components/admin/ui/Badge";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { getAdminUnitRevisions, getAdminUnitRevision, restoreAdminUnitRevision } from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";
import {
  Clock,
  RotateCcw,
  FileText,
  Calendar,
  Layers,
  ChevronRight,
  Split,
  Columns,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

/**
 * Standard Longest Common Subsequence line diff algorithm.
 * Returns array of { type: "unchanged"|"added"|"removed", text, oldLine, newLine }
 */
export function computeLineDiff(oldText = "", newText = "") {
  const oldLines = oldText ? oldText.split("\n") : [];
  const newLines = newText ? newText.split("\n") : [];

  const m = oldLines.length;
  const n = newLines.length;

  if (m === 0 && n === 0) return [];
  if (m === 0) {
    return newLines.map((line, idx) => ({ type: "added", text: line, newLine: idx + 1 }));
  }
  if (n === 0) {
    return oldLines.map((line, idx) => ({ type: "removed", text: line, oldLine: idx + 1 }));
  }

  // To prevent excessive memory if file is unusually large (> 2000 lines), clamp
  const maxLines = 1500;
  const safeOld = oldLines.slice(0, maxLines);
  const safeNew = newLines.slice(0, maxLines);
  const sm = safeOld.length;
  const sn = safeNew.length;

  const dp = Array.from({ length: sm + 1 }, () => new Uint16Array(sn + 1));
  for (let i = 0; i < sm; i++) {
    for (let j = 0; j < sn; j++) {
      if (safeOld[i] === safeNew[j]) {
        dp[i + 1][j + 1] = dp[i][j] + 1;
      } else {
        dp[i + 1][j + 1] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  let i = sm;
  let j = sn;
  const diff = [];
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && safeOld[i - 1] === safeNew[j - 1]) {
      diff.unshift({ type: "unchanged", text: safeOld[i - 1], oldLine: i, newLine: j });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diff.unshift({ type: "added", text: safeNew[j - 1], newLine: j });
      j--;
    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
      diff.unshift({ type: "removed", text: safeOld[i - 1], oldLine: i });
      i--;
    }
  }

  return diff;
}

function formatRelativeTime(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function UnitHistoryDrawer({
  isOpen,
  onClose,
  unitId,
  currentTitle = "",
  currentSummary = "",
  currentContent = "",
  onRestore,
}) {
  const toast = useToast();
  const [revisions, setRevisions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [selectedRevId, setSelectedRevId] = useState(null);
  const [loadingRevision, setLoadingRevision] = useState(false);
  const [revisionDetail, setRevisionDetail] = useState(null);

  const [diffMode, setDiffMode] = useState("inline"); // "inline" | "sideBySide"
  const [confirmRestoreOpen, setConfirmRestoreOpen] = useState(false);
  const [restoring, setRestoring] = useState(false);

  // Load revisions list whenever drawer opens
  useEffect(() => {
    if (!isOpen || !unitId || unitId === "new") return;

    let active = true;
    setLoading(true);
    setError(null);

    getAdminUnitRevisions(unitId).then((res) => {
      if (!active) return;
      setLoading(false);
      if (res.error) {
        setError(res.error);
        setRevisions([]);
      } else {
        const list = Array.isArray(res.data) ? res.data : [];
        setRevisions(list);
        if (list.length > 0) {
          // Select newest revision by default
          setSelectedRevId(list[0].id);
        } else {
          setSelectedRevId(null);
          setRevisionDetail(null);
        }
      }
    });

    return () => {
      active = false;
    };
  }, [isOpen, unitId]);

  // Load selected revision detail
  useEffect(() => {
    if (!selectedRevId || !unitId) {
      setRevisionDetail(null);
      return;
    }

    let active = true;
    setLoadingRevision(true);

    getAdminUnitRevision(unitId, selectedRevId).then((res) => {
      if (!active) return;
      setLoadingRevision(false);
      if (res.error) {
        toast.error("Could not load revision details.");
      } else {
        setRevisionDetail(res.data);
      }
    });

    return () => {
      active = false;
    };
  }, [selectedRevId, unitId, toast]);

  // Compute diffs
  const contentDiff = useMemo(() => {
    if (!revisionDetail) return [];
    return computeLineDiff(revisionDetail.content || "", currentContent || "");
  }, [revisionDetail, currentContent]);

  const diffStats = useMemo(() => {
    let added = 0;
    let removed = 0;
    for (const item of contentDiff) {
      if (item.type === "added") added++;
      else if (item.type === "removed") removed++;
    }
    return { added, removed };
  }, [contentDiff]);

  const handleConfirmRestore = async () => {
    if (!unitId || !selectedRevId) return;
    setRestoring(true);

    const res = await restoreAdminUnitRevision(unitId, selectedRevId);
    setRestoring(false);
    setConfirmRestoreOpen(false);

    if (res.error) {
      toast.error(res.error || "Failed to restore revision.");
      return;
    }

    toast.success(`Restored to revision #${selectedRevId} successfully.`);
    if (onRestore) {
      onRestore(res.data);
    }
    onClose && onClose();
  };

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        title="Unit Revision History"
        description="Browse past versions, inspect line diffs against current draft, and restore previous revisions."
        size="2xl"
      >
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-[var(--admin-text-subtle)]">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--admin-accent)]" />
            <span className="text-xs font-semibold">Loading revisions...</span>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-200">
            {error}
          </div>
        ) : revisions.length === 0 ? (
          <div className="py-16 text-center text-xs text-[var(--admin-text-subtle)] space-y-2">
            <Clock className="w-8 h-8 mx-auto opacity-30" />
            <p className="font-semibold">No revisions recorded yet.</p>
            <p className="text-[11px] max-w-sm mx-auto text-[var(--admin-text-muted)]">
              Revisions are created automatically whenever an admin updates the unit&apos;s title, summary, or content.
            </p>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[500px]">
            {/* Left Column: Revisions List */}
            <div className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--admin-border-subtle)] pr-0 lg:pr-5 space-y-2 overflow-y-auto max-h-[220px] lg:max-h-[750px]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--admin-text-subtle)] mb-3 flex items-center justify-between">
                <span>All Revisions ({revisions.length})</span>
                <span className="text-[10px] lowercase font-normal">Max 20 kept</span>
              </div>

              {revisions.map((rev, index) => {
                const isSelected = rev.id === selectedRevId;
                return (
                  <button
                    key={rev.id}
                    type="button"
                    onClick={() => setSelectedRevId(rev.id)}
                    className={`w-full text-left p-3 rounded-[var(--admin-radius-card)] border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[var(--admin-bg-subtle)] border-[var(--admin-accent)] shadow-xs"
                        : "bg-[var(--admin-bg-surface)] border-[var(--admin-border-subtle)] hover:bg-[var(--admin-bg-subtle)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-xs font-bold text-[var(--admin-text-main)] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
                        <span>Rev #{rev.id}</span>
                        {index === 0 && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-extrabold">
                            Latest
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] text-[var(--admin-text-subtle)]">
                        {formatRelativeTime(rev.createdAt)}
                      </span>
                    </div>

                    <p className="text-[11px] text-[var(--admin-text-main)] truncate font-medium">
                      {rev.title || "Untitled Unit"}
                    </p>

                    <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--admin-text-subtle)] pt-1.5 border-t border-[var(--admin-border-subtle)]/60">
                      <span>{rev.wordCount?.toLocaleString() || 0} words</span>
                      <span className="text-[10px] text-[var(--admin-accent)] font-semibold flex items-center gap-0.5">
                        Compare <ChevronRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Diff & Inspector */}
            <div className="flex-1 min-w-0 flex flex-col space-y-4">
              {loadingRevision ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3 text-[var(--admin-text-subtle)]">
                  <Loader2 className="w-6 h-6 animate-spin text-[var(--admin-accent)]" />
                  <span className="text-xs">Loading revision content...</span>
                </div>
              ) : !revisionDetail ? (
                <div className="py-20 text-center text-xs text-[var(--admin-text-subtle)]">
                  Select a revision from the left to inspect changes.
                </div>
              ) : (
                <>
                  {/* Revision Header & Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-[var(--admin-text-main)]">
                          Comparing Rev #{revisionDetail.id} with Current Editor
                        </h4>
                        <Badge variant="default" size="sm">
                          {revisionDetail.wordCount} words
                        </Badge>
                      </div>
                      <p className="text-[11px] text-[var(--admin-text-subtle)] mt-0.5">
                        Saved on {new Date(revisionDetail.createdAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Diff Mode Toggle */}
                      <div className="inline-flex rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setDiffMode("inline")}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                            diffMode === "inline"
                              ? "bg-[var(--admin-primary)] text-white"
                              : "text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
                          }`}
                        >
                          Inline
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiffMode("sideBySide")}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                            diffMode === "sideBySide"
                              ? "bg-[var(--admin-primary)] text-white"
                              : "text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
                          }`}
                        >
                          Side-by-side
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setConfirmRestoreOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore This Version</span>
                      </button>
                    </div>
                  </div>

                  {/* Summary / Meta differences */}
                  {(revisionDetail.title !== currentTitle || revisionDetail.summary !== currentSummary) && (
                    <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/20 text-xs space-y-1.5">
                      {revisionDetail.title !== currentTitle && (
                        <div>
                          <span className="font-bold text-[var(--admin-text-subtle)]">Title changed: </span>
                          <span className="line-through text-rose-600 dark:text-rose-400 mr-2">
                            {revisionDetail.title}
                          </span>
                          <ArrowRight className="inline w-3 h-3 text-[var(--admin-text-subtle)] mr-1" />
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            {currentTitle}
                          </span>
                        </div>
                      )}
                      {revisionDetail.summary !== currentSummary && (
                        <div>
                          <span className="font-bold text-[var(--admin-text-subtle)]">Summary changed: </span>
                          <span className="line-through text-rose-600 dark:text-rose-400 mr-2">
                            {revisionDetail.summary || "(empty)"}
                          </span>
                          <ArrowRight className="inline w-3 h-3 text-[var(--admin-text-subtle)] mr-1" />
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            {currentSummary || "(empty)"}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Diff Stats Legend */}
                  <div className="flex items-center justify-between text-[11px] text-[var(--admin-text-subtle)] px-1">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                        +{diffStats.added} added in current
                      </span>
                      <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                        -{diffStats.removed} removed from revision
                      </span>
                    </div>
                    <span className="text-[10px] font-mono">
                      Red: in Revision | Green: in Current Editor
                    </span>
                  </div>

                  {/* Content Diff Box */}
                  <div className="border border-[var(--admin-border-subtle)] rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] overflow-hidden">
                    {diffMode === "inline" ? (
                      /* Inline Diff */
                      <div className="font-mono text-xs overflow-x-auto max-h-[500px] overflow-y-auto divide-y divide-[var(--admin-border-subtle)]/40">
                        {contentDiff.map((line, idx) => {
                          let bg = "bg-transparent";
                          let textClass = "text-[var(--admin-text-main)]";
                          let prefix = " ";
                          let lineNum = line.newLine ?? line.oldLine ?? "";

                          if (line.type === "added") {
                            bg = "bg-emerald-500/10 dark:bg-emerald-950/30";
                            textClass = "text-emerald-800 dark:text-emerald-300";
                            prefix = "+";
                          } else if (line.type === "removed") {
                            bg = "bg-rose-500/10 dark:bg-rose-950/30";
                            textClass = "text-rose-800 dark:text-rose-300";
                            prefix = "-";
                          }

                          return (
                            <div key={idx} className={`flex items-start px-3 py-1 ${bg} ${textClass} leading-relaxed`}>
                              <span className="w-10 shrink-0 text-right pr-3 select-none text-[10px] text-[var(--admin-text-subtle)]/70">
                                {lineNum}
                              </span>
                              <span className="w-5 shrink-0 select-none font-bold text-center">
                                {prefix}
                              </span>
                              <pre className="flex-1 whitespace-pre-wrap font-mono text-[11px]">
                                {line.text || " "}
                              </pre>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* Side-by-Side Diff */
                      <div className="font-mono text-xs grid grid-cols-2 divide-x divide-[var(--admin-border-subtle)] max-h-[500px] overflow-y-auto">
                        {/* Revision Column */}
                        <div className="overflow-x-auto">
                          <div className="sticky top-0 bg-[var(--admin-bg-subtle)] p-2 border-b border-[var(--admin-border-subtle)] font-sans font-bold text-[11px] text-[var(--admin-text-subtle)]">
                            Revision #{revisionDetail.id}
                          </div>
                          <div className="divide-y divide-[var(--admin-border-subtle)]/30">
                            {contentDiff.map((line, idx) => {
                              if (line.type === "added") {
                                return (
                                  <div key={idx} className="h-6 bg-slate-100/50 dark:bg-slate-900/50 px-3 py-1 select-none" />
                                );
                              }
                              const isRemoved = line.type === "removed";
                              return (
                                <div
                                  key={idx}
                                  className={`flex items-start px-2 py-1 leading-relaxed ${
                                    isRemoved
                                      ? "bg-rose-500/10 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300"
                                      : "text-[var(--admin-text-main)]"
                                  }`}
                                >
                                  <span className="w-8 shrink-0 text-right pr-2 text-[10px] text-[var(--admin-text-subtle)]/70 select-none">
                                    {line.oldLine}
                                  </span>
                                  <pre className="flex-1 whitespace-pre-wrap font-mono text-[11px]">
                                    {line.text || " "}
                                  </pre>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Current Column */}
                        <div className="overflow-x-auto">
                          <div className="sticky top-0 bg-[var(--admin-bg-subtle)] p-2 border-b border-[var(--admin-border-subtle)] font-sans font-bold text-[11px] text-[var(--admin-text-subtle)]">
                            Current Editor Text
                          </div>
                          <div className="divide-y divide-[var(--admin-border-subtle)]/30">
                            {contentDiff.map((line, idx) => {
                              if (line.type === "removed") {
                                return (
                                  <div key={idx} className="h-6 bg-slate-100/50 dark:bg-slate-900/50 px-3 py-1 select-none" />
                                );
                              }
                              const isAdded = line.type === "added";
                              return (
                                <div
                                  key={idx}
                                  className={`flex items-start px-2 py-1 leading-relaxed ${
                                    isAdded
                                      ? "bg-emerald-500/10 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300"
                                      : "text-[var(--admin-text-main)]"
                                  }`}
                                >
                                  <span className="w-8 shrink-0 text-right pr-2 text-[10px] text-[var(--admin-text-subtle)]/70 select-none">
                                    {line.newLine}
                                  </span>
                                  <pre className="flex-1 whitespace-pre-wrap font-mono text-[11px]">
                                    {line.text || " "}
                                  </pre>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Confirmation Dialog before Restore */}
      <ConfirmDialog
        open={confirmRestoreOpen}
        title="Restore Revision?"
        message={`Are you sure you want to restore Unit to Revision #${selectedRevId}? The current title, summary, and content in the editor will be replaced. Your current version will automatically be archived as a new revision first.`}
        confirmText={restoring ? "Restoring..." : "Yes, Restore Version"}
        onConfirm={handleConfirmRestore}
        onCancel={() => setConfirmRestoreOpen(false)}
        variant="warning"
      />
    </>
  );
}
