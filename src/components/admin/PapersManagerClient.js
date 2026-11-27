"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  FileQuestion,
  Plus,
  RefreshCw,
  Search,
  Filter,
  Trash2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Edit,
  MoreVertical,
  AlertTriangle,
  Loader2,
  HardDrive,
  Eye,
  RotateCw,
} from "lucide-react";
import DataTable from "@/components/admin/ui/DataTable";
import FilterBar from "@/components/admin/ui/FilterBar";
import Badge from "@/components/admin/ui/Badge";
import Switch from "@/components/admin/ui/Switch";
import Dropdown from "@/components/admin/ui/Dropdown";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { useToast } from "@/components/admin/Toast";
import {
  getAdminPapers,
  updateAdminPaper,
  deleteAdminPaper,
  getAdminPapersStorage,
  getAdminUniversities,
  getAdminSubjects,
} from "@/lib/adminApi";
import StorageMeter from "./papers/StorageMeter";
import PaperWizardModal from "./papers/PaperWizardModal";
import PaperEditModal from "./papers/PaperEditModal";
import { formatBytes, formatPaperDate, getPaperPublicUrl } from "./papers/papersUtils";

export default function PapersManagerClient() {
  const toast = useToast();

  // Filter & Query States
  const [search, setSearch] = useState("");
  const [universityFilter, setUniversityFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Data States
  const [papers, setPapers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Storage Stats
  const [storageStats, setStorageStats] = useState(null);
  const [storageLoading, setStorageLoading] = useState(false);

  // Lookups
  const [universities, setUniversities] = useState([]);
  const [subjects, setSubjects] = useState([]);

  // Modals
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editPaper, setEditPaper] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingSingle, setDeletingSingle] = useState(false);

  // Bulk Dialog
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // 1. Fetch Lookups (Universities & Subjects)
  useEffect(() => {
    async function loadLookups() {
      try {
        const [uniRes, subRes] = await Promise.all([
          getAdminUniversities({ limit: 50 }),
          getAdminSubjects({ limit: 100 }),
        ]);
        if (uniRes.data) setUniversities(uniRes.data);
        if (subRes.data) setSubjects(subRes.data);
      } catch (err) {
        console.error("Failed to load universities/subjects lookup:", err);
      }
    }
    loadLookups();
  }, []);

  // 2. Fetch Storage Stats
  const loadStorage = useCallback(async () => {
    setStorageLoading(true);
    try {
      const res = await getAdminPapersStorage();
      if (res.data) setStorageStats(res.data);
    } catch (err) {
      console.error("Failed to load storage stats:", err);
    } finally {
      setStorageLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorage();
  }, [loadStorage]);

  // 3. Fetch Papers List
  const loadPapers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminPapers({
        university: universityFilter || undefined,
        semester: semesterFilter ? Number(semesterFilter) : undefined,
        category: categoryFilter || undefined,
        isPublished:
          statusFilter === "published"
            ? "true"
            : statusFilter === "draft"
            ? "false"
            : undefined,
        search: search.trim() || undefined,
        page,
        limit: pageSize,
      });

      if (res.error) {
        setError(res.error);
        setPapers([]);
      } else {
        setPapers(res.data || []);
        setMeta(res.meta || null);
      }
    } catch (err) {
      setError(err.message || "Failed to load question papers.");
      setPapers([]);
    } finally {
      setLoading(false);
    }
  }, [universityFilter, semesterFilter, categoryFilter, statusFilter, search, page, pageSize]);

  useEffect(() => {
    loadPapers();
  }, [loadPapers]);

  // Selection change
  const handleSelectionChange = (newSelected) => {
    setSelectedIds(newSelected instanceof Set ? newSelected : new Set(newSelected));
  };

  // Toggle Published Switch per row
  const handleTogglePublish = async (paper, nextValue) => {
    try {
      const res = await updateAdminPaper(paper.id, { isPublished: nextValue });
      if (res.error) {
        return { error: res.error };
      }
      toast.success(
        nextValue ? `"${paper.label}" is now published.` : `"${paper.label}" set to draft.`
      );
      setPapers((prev) =>
        prev.map((p) => (p.id === paper.id ? { ...p, isPublished: nextValue } : p))
      );
      return { success: true };
    } catch (err) {
      return { error: err.message };
    }
  };

  // Bulk Actions
  const handleBulkPublish = async (publishValue) => {
    if (selectedIds.size === 0 || bulkActionLoading) return;
    setBulkActionLoading(true);
    const ids = Array.from(selectedIds);
    let successCount = 0;

    for (const id of ids) {
      const res = await updateAdminPaper(id, { isPublished: publishValue });
      if (!res.error) successCount++;
    }

    toast.success(
      `${successCount} ${successCount === 1 ? "paper" : "papers"} ${publishValue ? "published" : "set to draft"}.`
    );
    setSelectedIds(new Set());
    setBulkActionLoading(false);
    loadPapers();
  };

  const handleBulkDeleteConfirm = async () => {
    if (selectedIds.size === 0 || bulkActionLoading) return;
    setBulkActionLoading(true);
    const ids = Array.from(selectedIds);
    let successCount = 0;

    for (const id of ids) {
      const res = await deleteAdminPaper(id);
      if (!res.error) successCount++;
    }

    toast.success(`${successCount} question ${successCount === 1 ? "paper" : "papers"} deleted.`);
    setSelectedIds(new Set());
    setBulkDeleteOpen(false);
    setBulkActionLoading(false);
    loadPapers();
    loadStorage();
  };

  // Single Row Delete
  const handleDeleteSingleConfirm = async () => {
    if (!deleteTarget || deletingSingle) return;
    setDeletingSingle(true);
    try {
      const res = await deleteAdminPaper(deleteTarget.id);
      if (res.error) {
        toast.error(res.error || "Failed to delete question paper.");
      } else {
        toast.success(`Question paper "${deleteTarget.label}" deleted.`);
        setDeleteTarget(null);
        loadPapers();
        loadStorage();
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete paper.");
    } finally {
      setDeletingSingle(false);
    }
  };

  // Table Columns Definition
  const columns = useMemo(
    () => [
      {
        key: "thumb",
        header: "Preview",
        className: "w-14",
        render: (row) => (
          <button
            type="button"
            onClick={() => setEditPaper(row)}
            title="Click to view and edit paper"
            className="w-10 h-14 rounded bg-slate-100 dark:bg-slate-900 border border-[var(--admin-border)] overflow-hidden flex items-center justify-center shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
          >
            {row.thumb ? (
              <img
                src={row.thumb}
                alt={row.label}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <FileQuestion className="w-4 h-4 text-[var(--admin-text-subtle)]" />
            )}
          </button>
        ),
      },
      {
        key: "subject",
        header: "Subject & Course",
        render: (row) => (
          <div>
            <button
              type="button"
              onClick={() => setEditPaper(row)}
              className="font-bold text-xs text-[var(--admin-text-main)] hover:text-[var(--admin-primary)] transition-colors text-left cursor-pointer"
            >
              {row.subject?.name || "—"}
            </button>
            <div className="text-[11px] text-[var(--admin-text-subtle)]">
              {row.subject?.courseCode ? `${row.subject.courseCode} • ` : ""}
              {row.subject?.slug}
            </div>
          </div>
        ),
      },
      {
        key: "university",
        header: "University",
        render: (row) => (
          <span className="text-xs font-medium text-[var(--admin-text-main)]">
            {row.subject?.university?.name || row.subject?.university?.shortName || "—"}
          </span>
        ),
      },
      {
        key: "semester",
        header: "Sem",
        render: (row) => (
          <Badge variant="neutral" size="sm">
            Sem {row.subject?.semester || "—"}
          </Badge>
        ),
      },
      {
        key: "category",
        header: "Category",
        render: (row) => (
          <Badge variant={row.category === "past" ? "brand" : "new"} size="sm">
            {row.category === "past" ? "Past Paper" : "Model Question"}
          </Badge>
        ),
      },
      {
        key: "label",
        header: "Label",
        render: (row) => (
          <div>
            <span className="font-semibold text-xs text-[var(--admin-text-main)]">
              {row.label}
            </span>
            {row.year && (
              <span className="block text-[11px] text-[var(--admin-text-subtle)]">
                Year: {row.year}
              </span>
            )}
          </div>
        ),
      },
      {
        key: "pages",
        header: "Pages",
        render: (row) => (
          <span className="text-xs font-medium text-[var(--admin-text-main)]">
            {row.pageCount} {row.pageCount === 1 ? "page" : "pages"}
          </span>
        ),
      },
      {
        key: "size",
        header: "Size",
        render: (row) => (
          <span className="text-xs text-[var(--admin-text-subtle)]">
            {formatBytes(row.totalBytes)}
          </span>
        ),
      },
      {
        key: "isPublished",
        header: "Published",
        render: (row) => (
          <Switch
            checked={Boolean(row.isPublished)}
            onChange={(nextVal) => handleTogglePublish(row, nextVal)}
            ariaLabel={`Toggle publication for ${row.label}`}
          />
        ),
      },
      {
        key: "updatedAt",
        header: "Updated",
        render: (row) => (
          <span className="text-xs text-[var(--admin-text-subtle)]">
            {formatPaperDate(row.updatedAt)}
          </span>
        ),
      },
      {
        key: "actions",
        header: "",
        className: "w-10 text-right",
        render: (row) => {
          const publicUrl = getPaperPublicUrl(row);
          return (
            <Dropdown
              trigger={
                <button
                  type="button"
                  className="p-1 rounded text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
                  aria-label="Paper actions"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              }
              items={[
                {
                  label: "Edit & Manage Pages",
                  icon: Edit,
                  onClick: () => setEditPaper(row),
                },
                ...(publicUrl
                  ? [
                      {
                        label: "View on Site",
                        icon: ExternalLink,
                        href: publicUrl,
                        target: "_blank",
                      },
                    ]
                  : []),
                {
                  label: "Delete Paper",
                  icon: Trash2,
                  danger: true,
                  onClick: () => setDeleteTarget(row),
                },
              ]}
            />
          );
        },
      },
    ],
    []
  );

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(universityFilter) ||
    Boolean(semesterFilter) ||
    Boolean(categoryFilter) ||
    Boolean(statusFilter);

  const handleClearFilters = () => {
    setSearch("");
    setUniversityFilter("");
    setSemesterFilter("");
    setCategoryFilter("");
    setStatusFilter("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)]">
              <FileQuestion className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--admin-text-main)]">
                Question Papers
              </h1>
              <p className="text-xs text-[var(--admin-text-subtle)]">
                Manage past exam papers and model questions with automated watermarking and compression.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              loadPapers();
              loadStorage();
            }}
            disabled={loading}
            className="px-3.5 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setWizardOpen(true)}
            className="px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:bg-[var(--admin-primary)]/90 transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Question Paper</span>
          </button>
        </div>
      </div>

      {/* Storage Quota Meter */}
      <StorageMeter
        stats={storageStats}
        loading={storageLoading}
        onRefresh={loadStorage}
      />

      {/* Filter Bar & Controls */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] p-4 shadow-[var(--admin-shadow-sm)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--admin-text-subtle)] pointer-events-none" />
            <input
              type="text"
              placeholder="Search by paper label..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-8 pr-3 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] placeholder-[var(--admin-text-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-accent)]"
            />
          </div>

          {/* University Filter */}
          <div>
            <select
              value={universityFilter}
              onChange={(e) => {
                setUniversityFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-accent)]"
            >
              <option value="">All Universities</option>
              {universities.map((u) => (
                <option key={u.id} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          {/* Semester Filter */}
          <div>
            <select
              value={semesterFilter}
              onChange={(e) => {
                setSemesterFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-accent)]"
            >
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-accent)]"
            >
              <option value="">All Categories</option>
              <option value="past">Past Papers</option>
              <option value="model">Model Questions</option>
            </select>
          </div>
        </div>

        {/* Secondary Filter Row: Status & Clear */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--admin-border)] text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[var(--admin-text-subtle)] font-medium">Status:</span>
            <div className="inline-flex rounded-lg border border-[var(--admin-border)] p-0.5 bg-[var(--admin-bg-subtle)]">
              {[
                { label: "All", value: "" },
                { label: "Published", value: "published" },
                { label: "Draft", value: "draft" },
              ].map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(s.value);
                    setPage(1);
                  }}
                  className={`px-2.5 py-0.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${statusFilter === s.value ? "bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] shadow-xs" : "text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs text-[var(--admin-primary)] hover:underline font-semibold cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="p-3 rounded-xl border border-[var(--admin-primary)] bg-[var(--admin-primary-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[var(--admin-primary)]">
              {selectedIds.size} {selectedIds.size === 1 ? "paper" : "papers"} selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkPublish(true)}
              disabled={bulkActionLoading}
              className="px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Publish</span>
            </button>

            <button
              type="button"
              onClick={() => handleBulkPublish(false)}
              disabled={bulkActionLoading}
              className="px-3 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] font-semibold cursor-pointer flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Unpublish</span>
            </button>

            <button
              type="button"
              onClick={() => setBulkDeleteOpen(true)}
              disabled={bulkActionLoading}
              className="px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="px-2.5 py-1.5 text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] font-medium cursor-pointer"
            >
              Deselect
            </button>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-900/50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadPapers}
            className="px-3 py-1 rounded bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Papers DataTable */}
      <DataTable
        columns={columns}
        data={papers}
        loading={loading}
        rowKey="id"
        selectedIds={selectedIds}
        onSelectionChange={handleSelectionChange}
        pagination={{
          page,
          pageSize,
          total: meta?.total || 0,
          totalPages: meta?.totalPages || 1,
          onPageChange: (newPage) => setPage(newPage),
          onPageSizeChange: (newPageSize) => {
            setPageSize(newPageSize);
            setPage(1);
          },
        }}
        emptyMessage={
          hasActiveFilters
            ? "No question papers match your filters. Try clearing filters or searching for another term."
            : "No question papers uploaded yet. Click 'Add Question Paper' to get started."
        }
      />

      {/* Add Paper Wizard Modal */}
      <PaperWizardModal
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
        subjects={subjects}
        existingPapers={papers}
        onSuccess={() => {
          loadPapers();
          loadStorage();
        }}
      />

      {/* Edit Paper Modal */}
      {editPaper && (
        <PaperEditModal
          paper={editPaper}
          isOpen={Boolean(editPaper)}
          onClose={() => setEditPaper(null)}
          onSuccess={() => {
            loadPapers();
            loadStorage();
          }}
        />
      )}

      {/* Confirmation Dialog: Single Paper Delete */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteSingleConfirm}
        title={`Delete "${deleteTarget?.label}"?`}
        message="This will permanently delete this question paper and remove all its processed images from the server. This action cannot be undone."
        confirmText="Delete Paper"
        danger={true}
        loading={deletingSingle}
      />

      {/* Confirmation Dialog: Bulk Delete */}
      <ConfirmDialog
        isOpen={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleBulkDeleteConfirm}
        title={`Delete ${selectedIds.size} Question Papers?`}
        message="This will permanently delete all selected question papers and remove all their watermarked images from the server. This action cannot be undone."
        confirmText={`Delete ${selectedIds.size} Papers`}
        danger={true}
        loading={bulkActionLoading}
      />
    </div>
  );
}
