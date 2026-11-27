"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { BOOK_COVER_SELECTION } from "@/constants/bookCoverSelection";
import {
  getAdminUniversities,
  getAdminSubjects,
  updateAdminSubject,
  deleteAdminSubject,
  getAdminUnits,
} from "@/lib/adminApi";
import { inspectSubjectUnitsForVerify } from "@/lib/adminValidation";
import DataTable from "@/components/admin/ui/DataTable";
import FilterBar from "@/components/admin/ui/FilterBar";
import Badge from "@/components/admin/ui/Badge";
import Dropdown from "@/components/admin/ui/Dropdown";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import Switch from "@/components/admin/ui/Switch";
import Modal from "@/components/admin/ui/Modal";
import PublishVerifyDialog from "@/components/admin/PublishVerifyDialog";
import { useToast } from "@/components/admin/Toast";
import {
  Plus,
  MoreVertical,
  Edit,
  ExternalLink,
  BookOpen,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Palette,
} from "lucide-react";

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function SubjectsListClient() {
  const searchParams = useSearchParams();
  const toast = useToast();

  // URL / Initial parameters
  const initialUniParam = searchParams.get("universityId") || "";
  const initialPublishedParam = searchParams.get("isPublished") || "";

  const [universityId, setUniversityId] = useState(
    /^[1-9]\d*$/.test(initialUniParam) ? initialUniParam : ""
  );
  const [semester, setSemester] = useState("");
  const [publishedFilter, setPublishedFilter] = useState(
    initialPublishedParam === "true" || initialPublishedParam === "false"
      ? initialPublishedParam
      : ""
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Data state
  const [universities, setUniversities] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Row selection for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkActionState, setBulkActionState] = useState({
    running: false,
    current: 0,
    total: 0,
    action: "", // "publish" | "unpublish" | "coverStyle"
    styleName: "",
  });

  // Cover Style Modal & Reorder state
  const [coverStyleModalOpen, setCoverStyleModalOpen] = useState(false);
  const [chosenCoverStyle, setChosenCoverStyle] = useState("T1");
  const [draggedIndex, setDraggedIndex] = useState(null);

  // Verify before publish dialog
  const [verifyDialog, setVerifyDialog] = useState({
    open: false,
    subject: null,
    unitsWithVerify: [],
    loading: false,
  });

  // Delete dialog (type-to-confirm)
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    subject: null,
    loading: false,
  });

  // Track published unit counts per subject
  const [subjectUnitStats, setSubjectUnitStats] = useState({});

  useEffect(() => {
    if (!subjects || subjects.length === 0) return;
    const controller = new AbortController();
    const subjectsToFetch = subjects.filter((s) => (s.unitCount || 0) > 0);

    Promise.all(
      subjectsToFetch.map(async (s) => {
        const res = await getAdminUnits(s.id, { limit: 100 }, { signal: controller.signal });
        if (res.data && Array.isArray(res.data)) {
          const published = res.data.filter((u) => u.isPublished).length;
          return { id: s.id, published, total: res.data.length };
        }
        return { id: s.id, published: 0, total: s.unitCount || 0 };
      })
    ).then((results) => {
      if (controller.signal.aborted) return;
      const statsMap = {};
      for (const item of results) {
        if (item) statsMap[item.id] = item;
      }
      setSubjectUnitStats((prev) => ({ ...prev, ...statsMap }));
    });

    return () => controller.abort();
  }, [subjects]);

  // Load universities dropdown once
  useEffect(() => {
    const controller = new AbortController();
    getAdminUniversities({ page: 1, limit: 100 }, { signal: controller.signal }).then(
      (res) => {
        if (!controller.signal.aborted && Array.isArray(res.data)) {
          setUniversities(res.data);
        }
      }
    );
    return () => controller.abort();
  }, []);

  // Fetch subjects whenever filters/pagination change
  const fetchSubjects = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      const res = await getAdminSubjects(
        {
          universityId: universityId || undefined,
          semester: semester || undefined,
          isPublished: publishedFilter || undefined,
          search: searchQuery || undefined,
          page,
          limit: pageSize,
        },
        { signal }
      );
      if (signal?.aborted) return;

      if (res.error) {
        setSubjects([]);
        setMeta(null);
        setError(res.error);
      } else {
        setSubjects(Array.isArray(res.data) ? res.data : []);
        setMeta(res.meta || null);
      }
      setLoading(false);
    },
    [universityId, semester, publishedFilter, searchQuery, page, pageSize]
  );

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSubjects(controller.signal);
    return () => controller.abort();
  }, [fetchSubjects, reloadTick]);

  // Optimistic switch toggle handler
  const handlePublishSwitch = async (subject, targetState) => {
    // If turning on publish, check if subject has units with [VERIFY markers
    if (targetState && (subject.unitCount ?? 0) > 0) {
      const check = await inspectSubjectUnitsForVerify(subject.id);
      if (check.error) {
        toast.error(check.error);
        throw new Error(check.error);
      }
      if (check.unitsWithVerify.length > 0) {
        setVerifyDialog({
          open: true,
          subject,
          unitsWithVerify: check.unitsWithVerify,
          loading: false,
        });
        // Abort immediate toggle so dialog handles it
        throw new Error("Verification markers present");
      }
    }

    const res = await updateAdminSubject(subject.id, { isPublished: targetState });
    if (res.error) {
      toast.error(res.error);
      throw new Error(res.error);
    }

    setSubjects((prev) =>
      prev.map((s) => (s.id === subject.id ? { ...s, isPublished: targetState } : s))
    );
    toast.success(
      targetState
        ? `Published "${subject.name}".`
        : `Moved "${subject.name}" to draft.`
    );
  };

  const handleConfirmVerifyPublish = async () => {
    const target = verifyDialog.subject;
    if (!target) return;
    setVerifyDialog((prev) => ({ ...prev, loading: true }));
    const res = await updateAdminSubject(target.id, { isPublished: true });
    if (res.error) {
      toast.error(res.error);
      setVerifyDialog((prev) => ({ ...prev, loading: false }));
      return;
    }
    setSubjects((prev) =>
      prev.map((s) => (s.id === target.id ? { ...s, isPublished: true } : s))
    );
    toast.success(`Published "${target.name}".`);
    setVerifyDialog({ open: false, subject: null, unitsWithVerify: [], loading: false });
  };

  const handleConfirmDelete = async () => {
    const target = deleteDialog.subject;
    if (!target) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    const res = await deleteAdminSubject(target.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    toast.success(`Deleted "${target.name}".`);
    setDeleteDialog({ open: false, subject: null, loading: false });
    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
    setReloadTick((t) => t + 1);
  };

  // Bulk publish / unpublish sequentially
  const handleBulkPublishToggle = async (publishTarget) => {
    if (!selectedIds.length || bulkActionState.running) return;

    setBulkActionState({
      running: true,
      current: 0,
      total: selectedIds.length,
      action: publishTarget ? "publish" : "unpublish",
    });

    let successCount = 0;
    const failures = [];

    for (let i = 0; i < selectedIds.length; i++) {
      const id = selectedIds[i];
      const targetSub = subjects.find((s) => s.id === id);
      setBulkActionState((prev) => ({ ...prev, current: i + 1 }));

      const res = await updateAdminSubject(id, { isPublished: publishTarget });
      if (res.error) {
        failures.push(targetSub?.name || `ID ${id}`);
      } else {
        successCount++;
        setSubjects((prev) =>
          prev.map((s) => (s.id === id ? { ...s, isPublished: publishTarget } : s))
        );
      }
    }

    setBulkActionState({ running: false, current: 0, total: 0, action: "" });
    setSelectedIds([]);

    if (failures.length > 0) {
      toast.warning(
        `Updated ${successCount} subjects. Failed (${failures.length}): ${failures.slice(0, 3).join(", ")}${failures.length > 3 ? "..." : ""}`
      );
    } else {
      toast.success(
        `Successfully ${publishTarget ? "published" : "unpublished"} ${successCount} subjects.`
      );
    }
  };

  // Bulk set cover style
  const handleBulkCoverStyle = async (targetStyle) => {
    if (!selectedIds.length || bulkActionState.running) return;
    setCoverStyleModalOpen(false);

    setBulkActionState({
      running: true,
      current: 0,
      total: selectedIds.length,
      action: "coverStyle",
      styleName: targetStyle,
    });

    let successCount = 0;
    const failures = [];

    for (let i = 0; i < selectedIds.length; i++) {
      const id = selectedIds[i];
      const targetSub = subjects.find((s) => s.id === id);
      setBulkActionState((prev) => ({ ...prev, current: i + 1 }));

      const res = await updateAdminSubject(id, { coverStyle: targetStyle });
      if (res.error) {
        failures.push(targetSub?.name || `ID ${id}`);
      } else {
        successCount++;
        setSubjects((prev) =>
          prev.map((s) => (s.id === id ? { ...s, coverStyle: targetStyle } : s))
        );
      }
    }

    setBulkActionState({ running: false, current: 0, total: 0, action: "", styleName: "" });
    setSelectedIds([]);

    if (failures.length > 0) {
      toast.warning(
        `Updated cover style for ${successCount} subjects. Failed (${failures.length}): ${failures.slice(0, 3).join(", ")}`
      );
    } else {
      toast.success(
        `Successfully set cover style to "${targetStyle}" for ${successCount} subjects.`
      );
    }
  };

  // Drag-and-drop & keyboard reordering within current view/semester
  const handleReorder = async (fromIndex, toIndex) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= subjects.length) return;
    const reordered = [...subjects];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);

    const updated = reordered.map((sub, idx) => ({
      ...sub,
      sortOrder: (idx + 1) * 10,
    }));
    setSubjects(updated);

    try {
      const changed = updated.filter(
        (s, idx) => subjects[idx]?.id !== s.id || subjects[idx]?.sortOrder !== s.sortOrder
      );
      await Promise.all(
        changed.map((s) => updateAdminSubject(s.id, { sortOrder: s.sortOrder }))
      );
      toast.success("Subject order updated.");
    } catch {
      toast.error("Failed to save reordered subjects.");
    }
  };

  const handleDragStart = (idx, e) => {
    setDraggedIndex(idx);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (idx, e) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === idx) return;
    handleReorder(draggedIndex, idx);
    setDraggedIndex(null);
  };

  // Filter chips configuration
  const filterChips = useMemo(() => {
    const chips = [];

    // Universities filter
    chips.push({
      key: "universityId",
      label: "University",
      options: [
        { label: "All Universities", value: "" },
        ...universities.map((u) => ({ label: u.shortName || u.name, value: String(u.id) })),
      ],
      value: universityId,
      onChange: (val) => {
        setUniversityId(val);
        setPage(1);
      },
    });

    // Semester filter
    chips.push({
      key: "semester",
      label: "Semester",
      options: [
        { label: "All Semesters", value: "" },
        ...SEMESTERS.map((s) => ({ label: `Sem ${s}`, value: String(s) })),
      ],
      value: semester,
      onChange: (val) => {
        setSemester(val);
        setPage(1);
      },
    });

    // Publication status filter
    chips.push({
      key: "isPublished",
      label: "Status",
      options: [
        { label: "All Statuses", value: "" },
        { label: "Published", value: "true" },
        { label: "Draft", value: "false" },
      ],
      value: publishedFilter,
      onChange: (val) => {
        setPublishedFilter(val);
        setPage(1);
      },
    });

    return chips;
  }, [universities, universityId, semester, publishedFilter]);

  const columns = [
    {
      key: "sortOrder",
      label: "Order",
      width: "80px",
      render: (row, idx) => (
        <div
          draggable={true}
          onDragStart={(e) => handleDragStart(idx, e)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(idx, e)}
          className="flex items-center gap-1 cursor-grab active:cursor-grabbing select-none"
        >
          <GripVertical className="w-3.5 h-3.5 text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] shrink-0" />
          <div className="flex flex-col">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => handleReorder(idx, idx - 1)}
              className="p-0.5 text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] disabled:opacity-20 cursor-pointer"
              title="Move up (keyboard accessible)"
              aria-label={`Move ${row.name} up`}
            >
              <ChevronUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              disabled={idx === subjects.length - 1}
              onClick={() => handleReorder(idx, idx + 1)}
              className="p-0.5 text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] disabled:opacity-20 cursor-pointer"
              title="Move down (keyboard accessible)"
              aria-label={`Move ${row.name} down`}
            >
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>
          <span className="font-mono text-[10px] font-normal text-slate-400 ml-0.5">
            #{row.sortOrder ?? idx + 1}
          </span>
        </div>
      ),
    },
    {
      key: "name",
      label: "Subject",
      sortable: true,
      render: (row) => {
        const coverConfig = BOOK_COVER_SELECTION[row.slug];
        const coverImg = row.coverImageUrl || coverConfig?.image;

        return (
          <div className="flex items-center gap-3 min-w-[240px]">
            {/* Visual Book Cover Thumbnail */}
            <Link
              href={`/admin/subjects/${row.id}`}
              className="group/thumb relative w-9 h-12 rounded-sm overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs shrink-0 block transition-transform group-hover/thumb:scale-105"
              title={`View ${row.name}`}
            >
              {coverImg ? (
                <Image
                  src={coverImg}
                  alt={row.name}
                  fill
                  sizes="36px"
                  className="object-cover"
                  unoptimized={coverImg.startsWith("http")}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 to-indigo-950 flex flex-col items-center justify-center p-1 text-white">
                  <BookOpen className="w-3.5 h-3.5 text-amber-400/90 mb-0.5" />
                  <span className="text-[7px] font-mono font-normal text-slate-300">
                    {row.coverStyle || "T1"}
                  </span>
                </div>
              )}
            </Link>

            <div className="min-w-0">
              <Link
                href={`/admin/subjects/${row.id}`}
                className="font-bold text-[var(--admin-text-main)] hover:text-orange-600 dark:hover:text-amber-400 hover:underline block leading-snug truncate"
              >
                {row.name}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--admin-text-subtle)]">
                {row.courseCode && (
                  <span className="font-mono font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1 rounded text-[10px] border border-slate-200/80 dark:border-slate-700">
                    {row.courseCode}
                  </span>
                )}
                {row.courseCode && <span>•</span>}
                <span className="font-mono text-[10px] font-normal truncate max-w-[130px]">{row.slug}</span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "university",
      label: "University",
      render: (row) => {
        const uniName = row.university?.shortName || row.university?.name || "—";
        const isTU = uniName === "TU" || uniName.includes("Tribhuvan");
        const isPU = uniName === "PU" || uniName.includes("Pokhara");
        const isKU = uniName === "KU" || uniName.includes("Kathmandu");
        const badgeColor = isTU
          ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900"
          : isPU
          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900"
          : isKU
          ? "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-900"
          : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";

        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${badgeColor} whitespace-nowrap`}>
            {uniName}
          </span>
        );
      },
    },
    {
      key: "semester",
      label: "Sem",
      align: "center",
      render: (row) => (
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300">
          Sem {row.semester}
        </span>
      ),
    },
    {
      key: "coverStyle",
      label: "Cover",
      align: "center",
      render: (row) => (
        <Link
          href={`/admin/covers?search=${encodeURIComponent(row.name)}`}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-normal bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
          title="Inspect cover template"
        >
          <Palette className="w-3 h-3" />
          <span>{row.coverStyle || "Default"}</span>
        </Link>
      ),
    },
    {
      key: "unitCount",
      label: "Units",
      render: (row) => {
        const total = typeof row.unitCount === "number" ? row.unitCount : 0;
        const stats = subjectUnitStats[row.id];
        const published = stats ? stats.published : (total === 0 ? 0 : null);
        const isComplete = published !== null && total > 0 && published === total;

        return (
          <Link
            href={`/admin/subjects/${row.id}`}
            className="inline-flex items-center gap-1.5 text-xs hover:underline"
          >
            {published !== null ? (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                  isComplete
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    : published > 0
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                }`}
              >
                {isComplete && <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                {published} / {total} units
              </span>
            ) : (
              <span className="text-[var(--admin-text-subtle)] text-[11px] font-normal">({total} units)</span>
            )}
          </Link>
        );
      },
    },
    {
      key: "resourceCount",
      label: "Resources",
      align: "center",
      render: (row) => {
        const count = typeof row.resourceCount === "number" ? row.resourceCount : 0;
        return (
          <Link
            href={`/admin/resources?search=${encodeURIComponent(row.name)}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-normal text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <BookOpen className="w-3 h-3 text-slate-400" />
            <span>{count}</span>
          </Link>
        );
      },
    },
    {
      key: "isPublished",
      label: "Status",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={Boolean(row.isPublished)}
            onChange={(targetState) => handlePublishSwitch(row, targetState)}
            size="sm"
            aria-label={`Toggle publish for ${row.name}`}
          />
          <Badge variant={row.isPublished ? "success" : "default"} size="sm">
            {row.isPublished ? "Published" : "Draft"}
          </Badge>
        </div>
      ),
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (row) => {
        const rowMenuItems = [
          {
            label: "Open Units",
            href: `/admin/subjects/${row.id}`,
            icon: <BookOpen className="w-3.5 h-3.5" />,
          },
          {
            label: "Edit Subject",
            href: `/admin/subjects/${row.id}/edit`,
            icon: <Edit className="w-3.5 h-3.5" />,
          },
          {
            label: "View on Site",
            onClick: () => window.open(`/notes/${row.slug}`, "_blank", "noopener,noreferrer"),
            icon: <ExternalLink className="w-3.5 h-3.5" />,
          },
          { divider: true },
          {
            label: "Delete Subject",
            danger: true,
            onClick: () => setDeleteDialog({ open: true, subject: row, loading: false }),
            icon: <Trash2 className="w-3.5 h-3.5" />,
          },
        ];

        return (
          <Dropdown
            trigger={
              <button
                type="button"
                aria-label={`Actions for ${row.name}`}
                className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            }
            items={rowMenuItems}
            align="right"
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Verify before publish modal */}
      <PublishVerifyDialog
        open={verifyDialog.open}
        subjectId={verifyDialog.subject?.id}
        subjectName={verifyDialog.subject?.name}
        unitsWithVerify={verifyDialog.unitsWithVerify}
        loading={verifyDialog.loading}
        onConfirm={handleConfirmVerifyPublish}
        onCancel={() =>
          setVerifyDialog({ open: false, subject: null, unitsWithVerify: [], loading: false })
        }
      />

      {/* Delete Type-To-Confirm Dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        title={`Delete "${deleteDialog.subject?.name}"?`}
        message="This action will permanently delete this subject, all of its study chapters, and associated student resources. This cannot be undone."
        confirmText="Delete Subject"
        confirmKeyword={deleteDialog.subject?.name}
        danger
        loading={deleteDialog.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ open: false, subject: null, loading: false })}
      />

      {/* Bulk Cover Style Selection Modal */}
      <Modal
        isOpen={coverStyleModalOpen}
        onClose={() => setCoverStyleModalOpen(false)}
        title={`Set Cover Style for ${selectedIds.length} Subjects`}
        description="Choose a design template for the selected subjects. This updates their visual cover style on the student notes portal."
        footer={
          <>
            <button
              type="button"
              onClick={() => setCoverStyleModalOpen(false)}
              className="px-3.5 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleBulkCoverStyle(chosenCoverStyle)}
              className="px-4 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:opacity-90 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
            >
              Apply to {selectedIds.length} Subjects
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <label className="block text-xs font-bold text-[var(--admin-text-main)]">
            Select Cover Template
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { id: "T1", label: "Template T1", desc: "Classic Editorial" },
              { id: "T2", label: "Template T2", desc: "Corporate Navy" },
              { id: "T3", label: "Template T3", desc: "Modern Vibrant" },
              { id: "T4", label: "Template T4", desc: "Minimal Clean" },
              { id: "T5", label: "Template T5", desc: "Geometric Grid" },
              { id: "T6", label: "Template T6", desc: "BBA Brand Accent" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setChosenCoverStyle(t.id)}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  chosenCoverStyle === t.id
                    ? "border-[var(--admin-accent)] bg-[var(--admin-accent)]/10 font-bold ring-2 ring-[var(--admin-accent)]/30"
                    : "border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)]"
                }`}
              >
                <span className="block text-xs font-bold text-[var(--admin-text-main)]">
                  {t.label}
                </span>
                <span className="block text-[10px] text-[var(--admin-text-subtle)] mt-0.5">
                  {t.desc}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
            Subjects
          </h1>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Browse, manage, and publish academic subjects across universities.
          </p>
        </div>

        <Link
          href="/admin/subjects/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Subject</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchValue={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setPage(1);
        }}
        searchPlaceholder="Search name, slug, or course code..."
        filters={filterChips}
        onReset={() => {
          setUniversityId("");
          setSemester("");
          setPublishedFilter("");
          setSearchQuery("");
          setPage(1);
        }}
      />

      {/* Bulk Action Progress / Status Banner */}
      {bulkActionState.running && (
        <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-primary)] text-white p-4 shadow-[var(--admin-shadow-md)] flex items-center justify-between gap-4 animate-in fade-in duration-150">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--admin-accent)] shrink-0" />
            <div>
              <p className="text-xs font-bold">
                {bulkActionState.action === "publish"
                  ? "Publishing subjects..."
                  : bulkActionState.action === "unpublish"
                  ? "Unpublishing subjects..."
                  : `Setting cover style to "${bulkActionState.styleName}"...`}
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Processing {bulkActionState.current} of {bulkActionState.total}
              </p>
            </div>
          </div>
          <div className="w-32 bg-white/20 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[var(--admin-accent)] h-full transition-all duration-200"
              style={{
                width: `${Math.round((bulkActionState.current / (bulkActionState.total || 1)) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Bulk Selection Bar (when items are selected and not running) */}
      {!bulkActionState.running && selectedIds.length > 0 && (
        <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-3.5 shadow-[var(--admin-shadow-sm)] flex items-center justify-between gap-3 flex-wrap animate-in slide-in-from-top-1 duration-150">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[var(--admin-accent)] text-[#12264F] font-bold text-xs flex items-center justify-center">
              {selectedIds.length}
            </span>
            <span className="text-xs font-semibold text-[var(--admin-text-main)]">
              {selectedIds.length === 1 ? "subject selected" : "subjects selected"}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => handleBulkPublishToggle(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Bulk Publish</span>
            </button>
            <button
              type="button"
              onClick={() => handleBulkPublishToggle(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Bulk Unpublish</span>
            </button>
            <button
              type="button"
              onClick={() => setCoverStyleModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:opacity-90 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <Palette className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
              <span>Set Cover Style</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-medium text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] px-2 py-1 cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Subjects DataTable */}
      <DataTable
        columns={columns}
        data={subjects}
        loading={loading}
        error={error}
        onRetry={() => setReloadTick((t) => t + 1)}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        pagination={{
          page,
          pageSize,
          total: meta?.total ?? subjects.length,
          totalPages: meta?.totalPages ?? Math.max(1, Math.ceil((meta?.total ?? subjects.length) / pageSize)),
          onPageChange: setPage,
          onPageSizeChange: (newSize) => {
            setPageSize(newSize);
            setPage(1);
          },
        }}
        emptyState={
          <div className="py-12 px-4 text-center max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500/10 via-orange-500/15 to-rose-500/10 border border-orange-500/20 text-orange-600 dark:text-amber-400 mx-auto flex items-center justify-center shadow-xs">
              <BookOpen className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--admin-text-main)]">
                {searchQuery || universityId || semester || publishedFilter
                  ? "No matching subjects found"
                  : "No subjects added yet"}
              </h3>
              <p className="text-xs text-[var(--admin-text-subtle)] mt-1 leading-relaxed">
                {searchQuery || universityId || semester || publishedFilter
                  ? "Try resetting your search query or university and semester filter chips to find what you need."
                  : "Organize the curriculum into semesters, assign book cover artwork, and author unit notes."}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              {searchQuery || universityId || semester || publishedFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setUniversityId("");
                    setSemester("");
                    setPublishedFilter("");
                    setSearchQuery("");
                    setPage(1);
                  }}
                  className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-xs font-semibold text-[var(--admin-text-main)] cursor-pointer"
                >
                  Reset Filters
                </button>
              ) : (
                <Link
                  href="/admin/subjects/new"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create First Subject</span>
                </Link>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
}
