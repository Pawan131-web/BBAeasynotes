"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  getAllAdminResources,
  updateAdminResource,
  deleteAdminResource,
  getAdminSubjects,
  getAdminUnit,
  getAdminMessages,
} from "@/lib/adminApi";
import { countVerifyMarkers } from "@/lib/adminValidation";
import Badge from "@/components/admin/ui/Badge";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import Skeleton from "@/components/admin/ui/Skeleton";
import ErrorState from "@/components/admin/ui/ErrorState";
import { useToast } from "@/components/admin/Toast";
import {
  CheckCircle2,
  AlertTriangle,
  FileText,
  BookOpen,
  Inbox,
  ExternalLink,
  Trash2,
  ArrowRight,
  ShieldAlert,
  Loader2,
} from "lucide-react";

export default function ReviewQueueClient() {
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [pendingResources, setPendingResources] = useState([]);
  const [draftSubjectsWithUnits, setDraftSubjectsWithUnits] = useState([]);
  const [verifyUnits, setVerifyUnits] = useState([]);
  const [newMessages, setNewMessages] = useState([]);

  // Action state
  const [approvingId, setApprovingId] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    resource: null,
    loading: false,
  });

  const loadQueue = useCallback(async (signal) => {
    setLoading(true);
    setError(null);

    try {
      const [resourcesRes, subjectsRes, messagesRes] = await Promise.all([
        getAllAdminResources({ isApproved: false, limit: 50 }, { signal }),
        getAdminSubjects({ isPublished: false, limit: 50 }, { signal }),
        getAdminMessages({ status: "new", limit: 20 }, { signal }),
      ]);

      if (signal?.aborted) return;

      if (resourcesRes.error && subjectsRes.error && messagesRes.error) {
        setError(resourcesRes.error || subjectsRes.error);
        setLoading(false);
        return;
      }

      setPendingResources(Array.isArray(resourcesRes.data) ? resourcesRes.data : []);
      setNewMessages(Array.isArray(messagesRes.data) ? messagesRes.data : []);

      const drafts = Array.isArray(subjectsRes.data) ? subjectsRes.data : [];
      const draftsWithUnits = drafts.filter((s) => (s.unitCount ?? 0) > 0);
      setDraftSubjectsWithUnits(draftsWithUnits);

      // Inspect top draft subjects for verify markers
      const foundVerify = [];
      for (const s of draftsWithUnits.slice(0, 5)) {
        if (Array.isArray(s.units)) {
          for (const u of s.units) {
            const uRes = await getAdminUnit(u.id, { signal });
            if (signal?.aborted) return;
            const content = uRes.data?.content || "";
            const markers = countVerifyMarkers(content);
            if (markers > 0) {
              foundVerify.push({
                subjectId: s.id,
                subjectName: s.name,
                unitId: u.id,
                unitNumber: u.unitNumber,
                unitTitle: u.title,
                count: markers,
              });
            }
          }
        }
      }
      setVerifyUnits(foundVerify);
    } catch {
      setError("Failed to load review items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadQueue(controller.signal);
    return () => controller.abort();
  }, [loadQueue, reloadTick]);

  const handleApprove = async (resource) => {
    setApprovingId(resource.id);
    const res = await updateAdminResource(resource.id, { isApproved: true });
    setApprovingId(null);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(`Approved "${resource.title}".`);
    setPendingResources((prev) => prev.filter((r) => r.id !== resource.id));
  };

  const handleConfirmDelete = async () => {
    const target = deleteDialog.resource;
    if (!target) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    const res = await deleteAdminResource(target.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    toast.success(`Deleted "${target.title}".`);
    setDeleteDialog({ open: false, resource: null, loading: false });
    setPendingResources((prev) => prev.filter((r) => r.id !== target.id));
  };

  const totalPendingItems =
    pendingResources.length +
    draftSubjectsWithUnits.length +
    verifyUnits.length +
    newMessages.length;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-8 w-56" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-[var(--admin-radius-card)]" />
          <Skeleton className="h-64 rounded-[var(--admin-radius-card)]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-8">
        <ErrorState
          title="Could not load review queue"
          message={error}
          onRetry={() => setReloadTick((t) => t + 1)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        title={`Reject and delete "${deleteDialog.resource?.title}"?`}
        message="This will remove the submitted document permanently from the queue."
        confirmText="Delete Resource"
        danger
        loading={deleteDialog.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ open: false, resource: null, loading: false })}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-[var(--admin-border-subtle)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
              Review Queue
            </h1>
            <Badge variant={totalPendingItems > 0 ? "warning" : "success"}>
              {totalPendingItems} {totalPendingItems === 1 ? "item" : "items"}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Centralized moderation for community uploads, unverified markers, and publishing readiness.
          </p>
        </div>
      </div>

      {totalPendingItems === 0 && (
        <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-[var(--admin-text-main)]">
            Review queue is clear!
          </h2>
          <p className="text-xs text-[var(--admin-text-subtle)] mt-1.5 leading-relaxed">
            There are no pending student resources, unverified unit markers, or draft subjects awaiting your moderation.
          </p>
          <Link
            href="/admin"
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs"
          >
            <span>Return to Dashboard</span>
          </Link>
        </div>
      )}

      {/* 1. Pending Resources Section */}
      {pendingResources.length > 0 && (
        <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--admin-border-subtle)]">
            <h2 className="text-sm font-bold text-[var(--admin-text-main)] flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-500" />
              <span>Pending Resources ({pendingResources.length})</span>
            </h2>
            <Link
              href="/admin/resources?isApproved=false"
              className="text-xs font-semibold text-[var(--admin-primary)] dark:text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--admin-border-subtle)]">
            {pendingResources.map((res) => (
              <div
                key={res.id}
                className="py-3 flex items-center justify-between gap-4 flex-wrap"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[var(--admin-text-main)] leading-snug">
                    {res.title}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--admin-text-subtle)] flex-wrap">
                    <span className="capitalize">{res.type?.replace("_", " ")}</span>
                    <span>•</span>
                    <span>{res.subject?.name || "Subject"}</span>
                    {res.sharedBy && (
                      <>
                        <span>•</span>
                        <span>By {res.sharedBy}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)]"
                    title="View uploaded link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    disabled={approvingId === res.id}
                    onClick={() => handleApprove(res)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteDialog({ open: true, resource: res, loading: false })}
                    className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    title="Reject and delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Draft Subjects With Units Section */}
      {draftSubjectsWithUnits.length > 0 && (
        <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--admin-border-subtle)]">
            <h2 className="text-sm font-bold text-[var(--admin-text-main)] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--admin-primary)] dark:text-amber-400" />
              <span>Draft Subjects with Units ({draftSubjectsWithUnits.length})</span>
            </h2>
            <Link
              href="/admin/subjects?isPublished=false"
              className="text-xs font-semibold text-[var(--admin-primary)] dark:text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>View drafts</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {draftSubjectsWithUnits.map((sub) => (
              <div
                key={sub.id}
                className="p-3.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-page)] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs font-bold text-[var(--admin-text-main)] truncate">
                    {sub.name}
                  </h3>
                  <Badge variant="default" size="sm">
                    {sub.unitCount} units
                  </Badge>
                </div>
                <p className="text-[11px] text-[var(--admin-text-subtle)]">
                  {sub.university?.shortName || "University"} • Semester {sub.semester}
                </p>
                <div className="pt-2 border-t border-[var(--admin-border-subtle)] flex justify-end">
                  <Link
                    href={`/admin/subjects/${sub.id}`}
                    className="text-xs font-bold text-[var(--admin-primary)] dark:text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <span>Review & Publish</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Unverified Unit Markers */}
      {verifyUnits.length > 0 && (
        <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-amber-300 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-amber-200 dark:border-amber-900">
            <h2 className="text-sm font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Unverified Unit Markers ({verifyUnits.length})</span>
            </h2>
          </div>

          <div className="space-y-2">
            {verifyUnits.map((u, idx) => (
              <div
                key={idx}
                className="p-3 rounded bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[var(--admin-text-main)]">
                    Unit {u.unitNumber}: {u.unitTitle} ({u.subjectName})
                  </p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5">
                    Contains {u.count} [VERIFY] tags needing verification
                  </p>
                </div>
                <Link
                  href={`/admin/subjects/${u.subjectId}/units/${u.unitId}`}
                  className="px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0"
                >
                  Edit Unit
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
