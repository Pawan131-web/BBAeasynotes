"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getAdminSubject,
  getAdminUnits,
  getAdminUnit,
  updateAdminSubject,
  deleteAdminSubject,
  updateAdminUnit,
  deleteAdminUnit,
  publishAdminUnits,
} from "@/lib/adminApi";
import {
  countWords,
  countVerifyMarkers,
  inspectSubjectUnitsForVerify,
} from "@/lib/adminValidation";
import Badge from "@/components/admin/ui/Badge";
import Switch from "@/components/admin/ui/Switch";
import Checkbox from "@/components/admin/ui/Checkbox";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import PublishVerifyDialog from "@/components/admin/PublishVerifyDialog";
import SubjectResourcesPanel from "@/components/admin/SubjectResourcesPanel";
import Skeleton from "@/components/admin/ui/Skeleton";
import ErrorState from "@/components/admin/ui/ErrorState";
import { useToast } from "@/components/admin/Toast";
import {
  ArrowLeft,
  Edit,
  ExternalLink,
  Plus,
  Trash2,
  AlertTriangle,
  FileText,
  Layers,
  CheckCircle2,
  XCircle,
  Sparkles,
  Loader2,
  Calendar,
  Clock,
} from "lucide-react";

// Format ISO date in Nepal Time (UTC+05:45)
function formatNepalDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const utcMs = d.getTime() + (d.getTimezoneOffset() * 60000);
  const nepalMs = utcMs + ((5 * 60 + 45) * 60000);
  const nd = new Date(nepalMs);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dd = nd.getDate();
  const m = months[nd.getMonth()];
  const yyyy = nd.getFullYear();
  const hh = String(nd.getHours()).padStart(2, "0");
  const min = String(nd.getMinutes()).padStart(2, "0");
  return `${dd} ${m} ${yyyy}, ${hh}:${min} NPT`;
}

export default function AdminSubjectDetailClient({ subjectId }) {
  const router = useRouter();
  const toast = useToast();

  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Per-unit computed stats from GET /api/admin/units/:id: { [unitId]: { wordCount, verifyCount } }
  const [unitStats, setUnitStats] = useState({});
  const [loadingUnitStats, setLoadingUnitStats] = useState(false);
  const [_savingUnitOrder, setSavingUnitOrder] = useState(null);

  // Filter & bulk selection state
  const [unitFilter, setUnitFilter] = useState("all"); // "all" | "draft" | "published" | "verify"
  const [selectedUnitIds, setSelectedUnitIds] = useState([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // Subject-level publish state & dialog
  const [togglingPublish, setTogglingPublish] = useState(false);
  const [verifyDialog, setVerifyDialog] = useState({
    open: false,
    unitsWithVerify: [],
    loading: false,
  });

  // Single-unit force publish confirmation dialog
  const [singleUnitVerifyDialog, setSingleUnitVerifyDialog] = useState({
    open: false,
    unit: null,
    loading: false,
  });

  // Bulk publish force confirmation dialog
  const [bulkVerifyDialog, setBulkVerifyDialog] = useState({
    open: false,
    unitsWithVerify: [],
    unitNumbers: [],
    loading: false,
  });

  // Delete dialogs
  const [deleteSubjectDialog, setDeleteSubjectDialog] = useState({
    open: false,
    loading: false,
  });
  const [deleteUnitDialog, setDeleteUnitDialog] = useState({
    open: false,
    unit: null,
    loading: false,
  });

  const loadSubject = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      const [subRes, unitsRes] = await Promise.all([
        getAdminSubject(subjectId, { signal }),
        getAdminUnits(subjectId, { limit: 100 }, { signal }),
      ]);
      if (signal?.aborted) return;

      if (subRes.error || !subRes.data) {
        setSubject(null);
        setError(subRes.error || "Subject not found.");
        setLoading(false);
        return;
      }

      const loadedSubject = subRes.data;
      const verifyMap = {};
      const unitsMap = {};
      if (Array.isArray(unitsRes.data)) {
        for (const u of unitsRes.data) {
          verifyMap[u.id] = u.containsVerify;
          unitsMap[u.id] = u;
        }
      }

      const units = (Array.isArray(loadedSubject.units) ? loadedSubject.units : []).map(
        (u) => ({
          ...u,
          publishAt: unitsMap[u.id]?.publishAt ?? u.publishAt ?? null,
          containsVerify: Boolean(verifyMap[u.id]),
        })
      );

      setSubject({ ...loadedSubject, units });
      setLoading(false);

      if (units.length === 0) {
        setUnitStats({});
        return;
      }

      // Load full unit content in parallel to compute wordCount and exact verifyCount
      setLoadingUnitStats(true);
      const results = await Promise.all(
        units.map(async (u) => {
          const uRes = await getAdminUnit(u.id, { signal });
          if (signal?.aborted) return null;
          const content = uRes.data?.content || "";
          return {
            id: u.id,
            wordCount: uRes.data ? countWords(content) : null,
            verifyCount: uRes.data ? countVerifyMarkers(content) : 0,
          };
        })
      );

      if (signal?.aborted) return;
      const statsMap = {};
      for (const item of results) {
        if (item) {
          statsMap[item.id] = {
            wordCount: item.wordCount,
            verifyCount: item.verifyCount,
          };
        }
      }
      setUnitStats(statsMap);
      setLoadingUnitStats(false);
    },
    [subjectId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadSubject(controller.signal);
    return () => controller.abort();
  }, [loadSubject]);

  // Subject-level publish toggle
  const commitPublishToggle = async (nextPublished) => {
    if (!subject) return false;
    setTogglingPublish(true);
    const res = await updateAdminSubject(subject.id, {
      isPublished: nextPublished,
    });
    setTogglingPublish(false);

    if (res.error) {
      toast.error(res.error);
      return false;
    }

    setSubject((prev) => (prev ? { ...prev, isPublished: nextPublished } : prev));
    toast.success(
      nextPublished
        ? `Published "${subject.name}".`
        : `Moved "${subject.name}" to draft.`
    );
    return true;
  };

  const handleTogglePublish = async () => {
    if (!subject || togglingPublish) return;
    const nextPublished = !subject.isPublished;

    if (nextPublished) {
      const units = Array.isArray(subject.units) ? subject.units : [];
      if (units.length > 0) {
        if (!loadingUnitStats && Object.keys(unitStats).length === units.length) {
          const flagged = units
            .map((u) => ({
              id: u.id,
              unitNumber: u.unitNumber,
              title: u.title,
              verifyCount: unitStats[u.id]?.verifyCount || 0,
            }))
            .filter((u) => u.verifyCount > 0)
            .sort((a, b) => a.unitNumber - b.unitNumber);

          if (flagged.length > 0) {
            setVerifyDialog({
              open: true,
              unitsWithVerify: flagged,
              loading: false,
            });
            return;
          }
        } else {
          setTogglingPublish(true);
          const check = await inspectSubjectUnitsForVerify(subject.id);
          setTogglingPublish(false);
          if (check.error) {
            toast.error(check.error);
            return;
          }
          if (check.unitsWithVerify.length > 0) {
            setVerifyDialog({
              open: true,
              unitsWithVerify: check.unitsWithVerify,
              loading: false,
            });
            return;
          }
        }
      }
    }

    await commitPublishToggle(nextPublished);
  };

  const handleConfirmPublishWithVerify = async () => {
    setVerifyDialog((prev) => ({ ...prev, loading: true }));
    const ok = await commitPublishToggle(true);
    if (ok) {
      setVerifyDialog({ open: false, unitsWithVerify: [], loading: false });
    } else {
      setVerifyDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  // Per-unit publish toggle with optimistic switch
  const handleToggleUnitPublish = async (unit, targetPublished) => {
    const hasVerify = Boolean(
      unit.containsVerify ||
      (unitStats[unit.id]?.verifyCount && unitStats[unit.id].verifyCount > 0)
    );

    // If attempting to publish and unit has [VERIFY, open confirmation dialog and reject toggle
    if (targetPublished && hasVerify) {
      setSingleUnitVerifyDialog({
        open: true,
        unit,
        loading: false,
      });
      return { error: "Unit contains [VERIFY markers" };
    }

    const res = await updateAdminUnit(unit.id, { isPublished: targetPublished });
    if (res.error) {
      if (res.status === 409 && res.error.includes("VERIFY")) {
        setSingleUnitVerifyDialog({
          open: true,
          unit: { ...unit, containsVerify: true },
          loading: false,
        });
      }
      toast.error(res.error);
      return { error: res.error };
    }

    setSubject((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        units: (prev.units || []).map((u) =>
          u.id === unit.id ? { ...u, isPublished: targetPublished } : u
        ),
      };
    });

    toast.success(
      targetPublished
        ? `Published Unit ${unit.unitNumber}: ${unit.title}.`
        : `Moved Unit ${unit.unitNumber} to draft.`
    );
    return true;
  };

  // Confirm single unit force-publish
  const handleConfirmSingleUnitForcePublish = async () => {
    const unit = singleUnitVerifyDialog.unit;
    if (!unit) return;

    setSingleUnitVerifyDialog((prev) => ({ ...prev, loading: true }));
    const res = await updateAdminUnit(unit.id, { isPublished: true, force: true });

    if (res.error) {
      toast.error(res.error);
      setSingleUnitVerifyDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    setSubject((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        units: (prev.units || []).map((u) =>
          u.id === unit.id ? { ...u, isPublished: true } : u
        ),
      };
    });

    toast.success(`Published Unit ${unit.unitNumber}: ${unit.title} (forced).`);
    setSingleUnitVerifyDialog({ open: false, unit: null, loading: false });
  };

  // Bulk publish / unpublish selected units
  const handleBulkPublishSelected = async (targetPublished) => {
    const units = Array.isArray(subject?.units) ? subject.units : [];
    const selectedUnits = units.filter((u) => selectedUnitIds.includes(u.id));
    if (!selectedUnits.length || bulkActionLoading) return;

    const unitNumbers = selectedUnits.map((u) => u.unitNumber);

    if (targetPublished) {
      const verifyUnits = selectedUnits.filter((u) =>
        Boolean(u.containsVerify || (unitStats[u.id]?.verifyCount && unitStats[u.id].verifyCount > 0))
      );

      if (verifyUnits.length > 0) {
        setBulkVerifyDialog({
          open: true,
          unitsWithVerify: verifyUnits.map((u) => ({
            id: u.id,
            unitNumber: u.unitNumber,
            title: u.title,
            verifyCount: unitStats[u.id]?.verifyCount || 1,
          })),
          unitNumbers,
          loading: false,
        });
        return;
      }
    }

    setBulkActionLoading(true);
    const res = await publishAdminUnits(subject.id, {
      unitNumbers,
      publish: targetPublished,
    });
    setBulkActionLoading(false);

    if (res.error) {
      if (res.status === 409 && res.error.includes("VERIFY")) {
        const verifyUnits = selectedUnits.filter((u) =>
          Boolean(u.containsVerify || (unitStats[u.id]?.verifyCount && unitStats[u.id].verifyCount > 0))
        );
        setBulkVerifyDialog({
          open: true,
          unitsWithVerify:
            verifyUnits.length > 0
              ? verifyUnits.map((u) => ({
                  id: u.id,
                  unitNumber: u.unitNumber,
                  title: u.title,
                  verifyCount: unitStats[u.id]?.verifyCount || 1,
                }))
              : selectedUnits.map((u) => ({
                  id: u.id,
                  unitNumber: u.unitNumber,
                  title: u.title,
                  verifyCount: 1,
                })),
          unitNumbers,
          loading: false,
        });
        return;
      }
      toast.error(res.error);
      return;
    }

    const numSet = new Set(unitNumbers);
    setSubject((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        units: (prev.units || []).map((u) =>
          numSet.has(u.unitNumber) ? { ...u, isPublished: targetPublished } : u
        ),
      };
    });

    setSelectedUnitIds([]);
    toast.success(
      targetPublished
        ? `Published ${unitNumbers.length} unit(s).`
        : `Moved ${unitNumbers.length} unit(s) to draft.`
    );
  };

  // Confirm bulk force-publish
  const handleConfirmBulkForcePublish = async () => {
    const { unitNumbers } = bulkVerifyDialog;
    if (!unitNumbers || !unitNumbers.length) return;

    setBulkVerifyDialog((prev) => ({ ...prev, loading: true }));
    const res = await publishAdminUnits(subject.id, {
      unitNumbers,
      publish: true,
      force: true,
    });

    if (res.error) {
      toast.error(res.error);
      setBulkVerifyDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    const numSet = new Set(unitNumbers);
    setSubject((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        units: (prev.units || []).map((u) =>
          numSet.has(u.unitNumber) ? { ...u, isPublished: true } : u
        ),
      };
    });

    setSelectedUnitIds([]);
    toast.success(`Published ${unitNumbers.length} unit(s) (forced).`);
    setBulkVerifyDialog({
      open: false,
      unitsWithVerify: [],
      unitNumbers: [],
      loading: false,
    });
  };

  // Publish all clean units (units without [VERIFY)
  const handlePublishAllCleanUnits = async () => {
    if (bulkActionLoading) return;
    const units = Array.isArray(subject?.units) ? subject.units : [];
    const cleanDraftUnits = units.filter(
      (u) => !u.isPublished && !u.containsVerify && !(unitStats[u.id]?.verifyCount > 0)
    );

    if (cleanDraftUnits.length === 0) {
      toast.info("No clean draft units found to publish.");
      return;
    }

    const unitNumbers = cleanDraftUnits.map((u) => u.unitNumber);
    setBulkActionLoading(true);
    const res = await publishAdminUnits(subject.id, {
      unitNumbers,
      publish: true,
    });
    setBulkActionLoading(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    const numSet = new Set(unitNumbers);
    setSubject((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        units: (prev.units || []).map((u) =>
          numSet.has(u.unitNumber) ? { ...u, isPublished: true } : u
        ),
      };
    });

    toast.success(
      `Published ${unitNumbers.length} clean unit${unitNumbers.length > 1 ? "s" : ""}.`
    );
  };

  // Selection helpers
  const toggleSelectUnit = (unitId) => {
    setSelectedUnitIds((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  // Delete subject
  const handleConfirmDeleteSubject = async () => {
    if (!subject) return;
    setDeleteSubjectDialog({ open: true, loading: true });
    const res = await deleteAdminSubject(subject.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteSubjectDialog({ open: true, loading: false });
      return;
    }

    toast.success(`Deleted "${subject.name}".`);
    router.push("/admin/subjects");
    router.refresh();
  };

  // Delete unit
  const handleConfirmDeleteUnit = async () => {
    const unit = deleteUnitDialog.unit;
    if (!unit) return;
    setDeleteUnitDialog((prev) => ({ ...prev, loading: true }));
    const res = await deleteAdminUnit(unit.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteUnitDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    toast.success(`Deleted Unit ${unit.unitNumber}: ${unit.title}.`);
    setDeleteUnitDialog({ open: false, unit: null, loading: false });
    setSubject((prev) =>
      prev
        ? {
            ...prev,
            units: (prev.units || []).filter((u) => u.id !== unit.id),
          }
        : prev
    );
    setSelectedUnitIds((prev) => prev.filter((id) => id !== unit.id));
    setUnitStats((prev) => {
      const next = { ...prev };
      delete next[unit.id];
      return next;
    });
  };

  // Drag-free reordering via unit number update
  const handleUnitNumberChange = async (unit, newNumberVal) => {
    const num = parseInt(newNumberVal, 10);
    if (isNaN(num) || num <= 0 || num === unit.unitNumber) return;

    setSavingUnitOrder(unit.id);
    const res = await updateAdminUnit(unit.id, { unitNumber: num });
    setSavingUnitOrder(null);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(`Updated "${unit.title}" to Unit ${num}.`);
    setSubject((prev) => {
      if (!prev) return prev;
      const updated = (prev.units || []).map((u) =>
        u.id === unit.id ? { ...u, unitNumber: num } : u
      );
      updated.sort((a, b) => a.unitNumber - b.unitNumber);
      return { ...prev, units: updated };
    });
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-40 rounded-[var(--admin-radius-card)]" />
        <Skeleton className="h-72 rounded-[var(--admin-radius-card)]" />
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-8">
        <ErrorState
          title="Could not load subject"
          message={error || "Subject not found or was removed."}
          retryHref="/admin/subjects"
          retryLabel="Back to Subjects"
        />
      </div>
    );
  }

  const units = (Array.isArray(subject.units) ? subject.units : []).slice().sort(
    (a, b) => a.unitNumber - b.unitNumber
  );

  const totalVerifyCount = units.reduce(
    (sum, u) => sum + (unitStats[u.id]?.verifyCount || 0),
    0
  );

  const publishedUnitsCount = units.filter((u) => u.isPublished).length;
  const draftUnitsCount = units.filter((u) => !u.isPublished).length;
  const verifyUnitsCount = units.filter(
    (u) => Boolean(u.containsVerify || (unitStats[u.id]?.verifyCount > 0))
  ).length;
  const scheduledUnitsCount = units.filter(
    (u) => Boolean(u.publishAt && (!u.isPublished || new Date(u.publishAt) > new Date()))
  ).length;
  const cleanDraftUnitsCount = units.filter(
    (u) => !u.isPublished && !u.containsVerify && !(unitStats[u.id]?.verifyCount > 0)
  ).length;

  const filteredUnits = units.filter((u) => {
    const hasVerify = Boolean(u.containsVerify || (unitStats[u.id]?.verifyCount > 0));
    if (unitFilter === "draft") return !u.isPublished;
    if (unitFilter === "published") return u.isPublished;
    if (unitFilter === "verify") return hasVerify;
    if (unitFilter === "scheduled") return Boolean(u.publishAt && (!u.isPublished || new Date(u.publishAt) > new Date()));
    return true;
  });

  const isAllFilteredSelected =
    filteredUnits.length > 0 &&
    filteredUnits.every((u) => selectedUnitIds.includes(u.id));

  const toggleSelectAllFiltered = () => {
    if (isAllFilteredSelected) {
      const filteredIdSet = new Set(filteredUnits.map((u) => u.id));
      setSelectedUnitIds((prev) => prev.filter((id) => !filteredIdSet.has(id)));
    } else {
      const newIds = new Set([...selectedUnitIds, ...filteredUnits.map((u) => u.id)]);
      setSelectedUnitIds(Array.from(newIds));
    }
  };

  return (
    <div className="space-y-8">
      {/* Verify before publish modal for entire subject */}
      <PublishVerifyDialog
        open={verifyDialog.open}
        subjectId={subject.id}
        subjectName={subject.name}
        unitsWithVerify={verifyDialog.unitsWithVerify}
        loading={verifyDialog.loading}
        onConfirm={handleConfirmPublishWithVerify}
        onCancel={() =>
          setVerifyDialog({ open: false, unitsWithVerify: [], loading: false })
        }
      />

      {/* Verify before publish modal for single unit */}
      <PublishVerifyDialog
        open={singleUnitVerifyDialog.open}
        subjectId={subject.id}
        subjectName={subject.name}
        unitsWithVerify={
          singleUnitVerifyDialog.unit
            ? [
                {
                  id: singleUnitVerifyDialog.unit.id,
                  unitNumber: singleUnitVerifyDialog.unit.unitNumber,
                  title: singleUnitVerifyDialog.unit.title,
                  verifyCount:
                    unitStats[singleUnitVerifyDialog.unit.id]?.verifyCount || 1,
                },
              ]
            : []
        }
        loading={singleUnitVerifyDialog.loading}
        onConfirm={handleConfirmSingleUnitForcePublish}
        onCancel={() =>
          setSingleUnitVerifyDialog({ open: false, unit: null, loading: false })
        }
      />

      {/* Verify before publish modal for bulk units */}
      <PublishVerifyDialog
        open={bulkVerifyDialog.open}
        subjectId={subject.id}
        subjectName={subject.name}
        unitsWithVerify={bulkVerifyDialog.unitsWithVerify}
        loading={bulkVerifyDialog.loading}
        onConfirm={handleConfirmBulkForcePublish}
        onCancel={() =>
          setBulkVerifyDialog({
            open: false,
            unitsWithVerify: [],
            unitNumbers: [],
            loading: false,
          })
        }
      />

      {/* Delete subject type-to-confirm dialog */}
      <ConfirmDialog
        open={deleteSubjectDialog.open}
        title={`Delete "${subject.name}"?`}
        message="This will permanently delete this subject, all of its study chapters, and all uploaded resources."
        confirmText="Delete Subject"
        confirmKeyword={subject.name}
        danger
        loading={deleteSubjectDialog.loading}
        onConfirm={handleConfirmDeleteSubject}
        onCancel={() => setDeleteSubjectDialog({ open: false, loading: false })}
      />

      {/* Delete unit confirm dialog */}
      <ConfirmDialog
        open={deleteUnitDialog.open}
        title={`Delete Unit ${deleteUnitDialog.unit?.unitNumber}: ${deleteUnitDialog.unit?.title}?`}
        message="Are you sure you want to delete this chapter? The markdown notes content will be permanently lost."
        confirmText="Delete Unit"
        danger
        loading={deleteUnitDialog.loading}
        onConfirm={handleConfirmDeleteUnit}
        onCancel={() => setDeleteUnitDialog({ open: false, unit: null, loading: false })}
      />

      {/* Top Breadcrumb & Action Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-2 border-b border-[var(--admin-border-subtle)]">
        <div>
          <Link
            href="/admin/subjects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Subjects</span>
          </Link>
          <div className="mt-2 flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
              {subject.name}
            </h1>
            <Badge variant={subject.isPublished ? "success" : "default"}>
              {subject.isPublished ? "Published" : "Draft"}
            </Badge>
            <span className="text-xs font-semibold text-[var(--admin-text-subtle)] bg-[var(--admin-bg-subtle)] px-2.5 py-0.5 rounded-full border border-[var(--admin-border-subtle)]">
              {publishedUnitsCount} of {units.length} units published
            </span>
            {totalVerifyCount > 0 && (
              <Badge variant="warning">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {totalVerifyCount} verify marker{totalVerifyCount > 1 ? "s" : ""}
              </Badge>
            )}
          </div>
          <p className="text-xs text-[var(--admin-text-subtle)] mt-1 flex items-center gap-2 flex-wrap">
            <span>{subject.university?.name || "University"}</span>
            <span>•</span>
            <span>Semester {subject.semester}</span>
            {subject.courseCode && (
              <>
                <span>•</span>
                <span className="font-mono font-semibold">{subject.courseCode}</span>
              </>
            )}
            {subject.domain && (
              <>
                <span>•</span>
                <span>{subject.domain}</span>
              </>
            )}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={handleTogglePublish}
            disabled={togglingPublish}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] text-xs font-bold transition-colors cursor-pointer border ${
              subject.isPublished
                ? "bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] border-[var(--admin-border-subtle)] hover:bg-[var(--admin-bg-subtle)]"
                : "bg-emerald-600 hover:bg-emerald-700 text-white border-transparent"
            }`}
          >
            {togglingPublish ? (
              "Updating..."
            ) : subject.isPublished ? (
              "Unpublish Subject"
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Publish Subject</span>
              </>
            )}
          </button>
          <a
            href={`/notes/${subject.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[var(--admin-text-subtle)]" />
            <span>View on Site</span>
          </a>
          <Link
            href={`/admin/subjects/${subject.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors"
          >
            <Edit className="w-3.5 h-3.5 text-[var(--admin-text-subtle)]" />
            <span>Edit</span>
          </Link>
          <button
            type="button"
            onClick={() => setDeleteSubjectDialog({ open: true, loading: false })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Units Management Section */}
      <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[var(--admin-border-subtle)]">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-base font-bold text-[var(--admin-text-main)] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--admin-primary)] dark:text-amber-400" />
                <span>Study Units & Chapters</span>
              </h2>
              <span className="text-xs font-bold text-[var(--admin-text-subtle)] bg-[var(--admin-bg-subtle)] px-2 py-0.5 rounded-full border border-[var(--admin-border-subtle)]">
                {publishedUnitsCount} of {units.length} published
              </span>
            </div>
            <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5">
              Drag-free reordering via unit number, word count, and verification tags.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <Link
              href={`/admin/subjects/${subject.id}/units/new`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Unit</span>
            </Link>
          </div>
        </div>

        {/* Filter bar and clean units quick action */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {[
              { key: "all", label: "All", count: units.length },
              { key: "draft", label: "Draft", count: draftUnitsCount },
              { key: "published", label: "Published", count: publishedUnitsCount },
              { key: "scheduled", label: "Scheduled", count: scheduledUnitsCount },
              { key: "verify", label: "Has [VERIFY]", count: verifyUnitsCount },
            ].map((tab) => {
              const active = unitFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setUnitFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[var(--admin-primary)] text-white dark:bg-amber-400 dark:text-[#12264F] shadow-xs"
                      : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-border-subtle)]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      active
                        ? "bg-white/20 text-white dark:bg-[#12264F]/20 dark:text-[#12264F]"
                        : "bg-[var(--admin-bg-surface)] text-[var(--admin-text-subtle)]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Action: Publish all clean units */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePublishAllCleanUnits}
              disabled={cleanDraftUnitsCount === 0 || bulkActionLoading}
              title={
                cleanDraftUnitsCount === 0
                  ? "No draft units without [VERIFY] markers"
                  : `Publish ${cleanDraftUnitsCount} clean draft unit(s)`
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] text-xs font-bold transition-colors border ${
                cleanDraftUnitsCount > 0 && !bulkActionLoading
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100 cursor-pointer shadow-xs"
                  : "opacity-50 cursor-not-allowed bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] border-transparent"
              }`}
            >
              {bulkActionLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
              <span>Publish all clean units ({cleanDraftUnitsCount})</span>
            </button>
          </div>
        </div>

        {/* Schedules list on the unit table */}
        {scheduledUnitsCount > 0 && (
          <div className="rounded-[var(--admin-radius-card)] border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h4 className="text-xs font-bold text-blue-950 dark:text-blue-100 uppercase tracking-wider">
                  Upcoming Publication Schedules ({scheduledUnitsCount})
                </h4>
              </div>
              <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                Auto-publishes in Nepal Time (NPT, UTC+5:45)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {units
                .filter((u) => Boolean(u.publishAt && (!u.isPublished || new Date(u.publishAt) > new Date())))
                .map((u) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-lg border border-blue-200/80 dark:border-blue-900/60 bg-[var(--admin-bg-surface)] flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--admin-text-main)] truncate">
                          Unit {u.unitNumber}: {u.title}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono font-medium text-blue-700 dark:text-blue-300 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{formatNepalDateTime(u.publishAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/admin/subjects/${subject.id}/units/${u.id}`}
                        className="px-2.5 py-1 rounded text-xs font-bold bg-[var(--admin-bg-subtle)] hover:bg-[var(--admin-border-subtle)] text-[var(--admin-text-main)] transition-colors"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await updateAdminUnit(u.id, { publishAt: null });
                          if (res.error) {
                            toast.error("Failed to clear schedule.");
                          } else {
                            toast.success(`Cleared schedule for Unit ${u.unitNumber}.`);
                            setSubject((prev) => ({
                              ...prev,
                              units: (prev.units || []).map((x) =>
                                x.id === u.id ? { ...x, publishAt: null } : x
                              ),
                            }));
                          }
                        }}
                        className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline px-1 py-1 cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Bulk Action Bar (visible when 1+ units are selected) */}
        {selectedUnitIds.length > 0 && (
          <div className="rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-subtle)] p-3 flex items-center justify-between gap-3 flex-wrap animate-in slide-in-from-top-1 duration-150">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[var(--admin-primary)] text-white dark:bg-amber-400 dark:text-[#12264F] font-bold text-[11px] flex items-center justify-center">
                {selectedUnitIds.length}
              </span>
              <span className="text-xs font-semibold text-[var(--admin-text-main)]">
                {selectedUnitIds.length === 1 ? "unit selected" : "units selected"}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={bulkActionLoading}
                onClick={() => handleBulkPublishSelected(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {bulkActionLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>Publish selected</span>
              </button>
              <button
                type="button"
                disabled={bulkActionLoading}
                onClick={() => handleBulkPublishSelected(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {bulkActionLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                <span>Unpublish selected</span>
              </button>
              <button
                type="button"
                disabled={bulkActionLoading}
                onClick={() => setSelectedUnitIds([])}
                className="text-xs text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] px-2 py-1 transition-colors cursor-pointer"
              >
                Deselect all
              </button>
            </div>
          </div>
        )}

        {/* Units List */}
        {units.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-[var(--admin-border-subtle)] rounded-[var(--admin-radius-card)]">
            <Layers className="w-8 h-8 text-[var(--admin-text-subtle)] mx-auto mb-2 opacity-50" />
            <p className="text-xs font-bold text-[var(--admin-text-main)]">
              No units added yet
            </p>
            <p className="text-[11px] text-[var(--admin-text-subtle)] mt-1 max-w-sm mx-auto">
              Add chapters or modules to structure notes for students before publishing.
            </p>
            <Link
              href={`/admin/subjects/${subject.id}/units/new`}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Unit</span>
            </Link>
          </div>
        ) : filteredUnits.length === 0 ? (
          <div className="text-center py-8 text-xs text-[var(--admin-text-subtle)] border border-dashed border-[var(--admin-border-subtle)] rounded-[var(--admin-radius-card)]">
            No units match the &ldquo;{unitFilter}&rdquo; filter.
          </div>
        ) : (
          <div className="divide-y divide-[var(--admin-border-subtle)]">
            {/* Header select all row */}
            <div className="py-2 px-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[var(--admin-text-subtle)] border-b border-[var(--admin-border-subtle)]">
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id="select-all-filtered-units"
                  checked={isAllFilteredSelected}
                  onChange={toggleSelectAllFiltered}
                  aria-label="Select all visible units"
                />
                <span>Select All ({filteredUnits.length})</span>
              </div>
              <div className="hidden sm:block">Status & Actions</div>
            </div>

            {filteredUnits.map((u) => {
              const stats = unitStats[u.id];
              const verifyCount = stats?.verifyCount || (u.containsVerify ? 1 : 0);
              const wordCount = stats?.wordCount;
              const isSelected = selectedUnitIds.includes(u.id);

              return (
                <div
                  key={u.id}
                  className={`py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 px-2 rounded-[var(--admin-radius-input)] transition-colors ${
                    isSelected ? "bg-[var(--admin-bg-subtle)]" : "hover:bg-[var(--admin-bg-page)]/50"
                  }`}
                >
                  {/* Left: Checkbox, Unit number input & title */}
                  <div className="flex items-center gap-3 min-w-0">
                    <Checkbox
                      id={`select-unit-${u.id}`}
                      checked={isSelected}
                      onChange={() => toggleSelectUnit(u.id)}
                      aria-label={`Select Unit ${u.unitNumber}`}
                    />

                    <div className="flex items-center gap-1.5 shrink-0" title="Change unit number to reorder">
                      <span className="text-[11px] font-bold text-[var(--admin-text-subtle)]">Unit</span>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        defaultValue={u.unitNumber}
                        onBlur={(e) => handleUnitNumberChange(u, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.currentTarget.blur();
                          }
                        }}
                        className="w-12 h-7 px-1.5 text-center text-xs font-bold rounded-[var(--admin-radius-sm)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-accent)]"
                      />
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={`/admin/subjects/${subject.id}/units/${u.id}`}
                        className="font-bold text-xs sm:text-sm text-[var(--admin-text-main)] hover:underline truncate block"
                      >
                        {u.title}
                      </Link>
                      {u.summary && (
                        <p className="text-[11px] text-[var(--admin-text-subtle)] line-clamp-1 mt-0.5">
                          {u.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Publish switch & status badge, Word count, [VERIFY warnings, actions */}
                  <div className="flex items-center justify-between md:justify-end gap-3 shrink-0 text-xs pl-7 md:pl-0">
                    {/* Publish Switch & Status Badge */}
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={Boolean(u.isPublished)}
                        onChange={(targetState) => handleToggleUnitPublish(u, targetState)}
                        size="sm"
                        ariaLabel={`Toggle publish for Unit ${u.unitNumber}: ${u.title}`}
                      />
                      <Badge variant={u.isPublished ? "published" : "draft"} size="sm">
                        {u.isPublished ? "Published" : "Draft"}
                      </Badge>
                      {u.publishAt && (!u.isPublished || new Date(u.publishAt) > new Date()) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          <Clock className="w-2.5 h-2.5" />
                          <span>Scheduled: {formatNepalDateTime(u.publishAt)}</span>
                        </span>
                      )}
                    </div>

                    {/* Word count & Reading time */}
                    <div className="hidden lg:flex items-center gap-1 text-[11px] text-[var(--admin-text-subtle)] font-medium">
                      <FileText className="w-3.5 h-3.5" />
                      <span>
                        {typeof wordCount === "number"
                          ? `${wordCount.toLocaleString()} words`
                          : "Measuring..."}
                      </span>
                    </div>

                    {/* [VERIFY Warning Badge */}
                    {verifyCount > 0 ? (
                      <Link
                        href={`/admin/subjects/${subject.id}/units/${u.id}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-[10px] font-bold"
                        title={`${verifyCount} unverified placeholder tags`}
                      >
                        <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        <span>{verifyCount} [VERIFY]</span>
                      </Link>
                    ) : (
                      <span className="hidden xl:inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verified</span>
                      </span>
                    )}

                    {/* Quick Edit & Delete actions */}
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/admin/subjects/${subject.id}/units/${u.id}`}
                        className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)]"
                        title="Edit unit content"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteUnitDialog({ open: true, unit: u, loading: false })}
                        className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        title="Delete unit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subject Resources Panel */}
      <SubjectResourcesPanel
        subjectId={subject.id}
        resources={subject.resources}
        onResourcesChange={(next) =>
          setSubject((prev) => (prev ? { ...prev, resources: next } : prev))
        }
      />
    </div>
  );
}
