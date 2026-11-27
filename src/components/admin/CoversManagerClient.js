"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { getAdminSubjects, updateAdminSubject } from "@/lib/adminApi";
import {
  TemplateT1,
  TemplateT2,
  TemplateT3,
  TemplateT4,
  TemplateT5,
  TemplateT6,
} from "@/components/books/templates";
import {
  OriginalPOMCover,
  OriginalFACover,
  OriginalMMCover,
  OriginalBLCover,
  OriginalEComCover,
} from "@/components/books/OriginalCovers";
import {
  BOOK_COVER_SELECTION,
  getSubjectCoverConfig,
} from "@/constants/bookCoverSelection";
import Badge from "@/components/admin/ui/Badge";
import Skeleton from "@/components/admin/ui/Skeleton";
import ErrorState from "@/components/admin/ui/ErrorState";
import { useToast } from "@/components/admin/Toast";
import {
  ImageIcon,
  Search,
  Filter,
  Layers,
  Sparkles,
  ExternalLink,
  Edit,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Maximize2,
  Smartphone,
  Tablet,
  Monitor,
} from "lucide-react";

const TEMPLATE_COMPONENTS = {
  T1: TemplateT1,
  T2: TemplateT2,
  T3: TemplateT3,
  T4: TemplateT4,
  T5: TemplateT5,
  T6: TemplateT6,
};

const ORIGINAL_COMPONENTS = {
  "tu-principles-of-management": OriginalPOMCover,
  "tu-financial-accounting": OriginalFACover,
  "tu-marketing-management": OriginalMMCover,
  "tu-business-law": OriginalBLCover,
  "tu-e-commerce-and-digital-business": OriginalEComCover,
};

const WIDTH_OPTIONS = {
  large: { id: "large", widthStyle: "280px", heightClass: "h-[420px]", label: "Large (280px)", icon: Monitor },
  medium: { id: "medium", widthStyle: "210px", heightClass: "h-[315px]", label: "Medium (210px)", icon: Tablet },
  small: { id: "small", widthStyle: "150px", heightClass: "h-[225px]", label: "Small (150px)", icon: Smartphone },
};

const TEMPLATE_LIST = [
  { id: "T1", label: "Template T1", desc: "Classic Editorial" },
  { id: "T2", label: "Template T2", desc: "Corporate Navy" },
  { id: "T3", label: "Template T3", desc: "Modern Vibrant" },
  { id: "T4", label: "Template T4", desc: "Minimal Clean" },
  { id: "T5", label: "Template T5", desc: "Geometric Grid" },
  { id: "T6", label: "Template T6", desc: "BBA Brand Accent" },
];

export default function CoversManagerClient() {
  const toast = useToast();

  const [subjects, setSubjects] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [templateFilter, setTemplateFilter] = useState("all");
  const [imageFilter, setImageFilter] = useState("all"); // "all" | "custom" | "fallback" | "original"

  // Active preview size: "large" | "medium" | "small"
  const [previewSize, setPreviewSize] = useState("medium");

  // Track updating state per subject ID
  const [updatingSubjectId, setUpdatingSubjectId] = useState(null);

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await getAdminSubjects({ page, limit: pageSize });
    setLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      setSubjects(Array.isArray(res.data) ? res.data : []);
      setMeta(res.meta || null);
    }
  }, [page, pageSize]);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  // Handle changing a book's template
  const handleTemplateChange = async (subject, newTemplate) => {
    if (updatingSubjectId === subject.id) return;
    setUpdatingSubjectId(subject.id);

    // Optimistically update
    setSubjects((prev) =>
      prev.map((s) => (s.id === subject.id ? { ...s, coverStyle: newTemplate } : s))
    );

    const res = await updateAdminSubject(subject.id, { coverStyle: newTemplate });
    setUpdatingSubjectId(null);

    if (res.error) {
      toast.error(res.error || "Failed to update cover template.");
      loadSubjects();
    } else {
      toast.success(`Updated "${subject.name}" template to ${newTemplate}.`);
    }
  };

  // Filtered books
  const filteredSubjects = useMemo(() => {
    return subjects.filter((s) => {
      // Semester filter
      if (semesterFilter !== "all" && String(s.semester) !== semesterFilter) {
        return false;
      }

      const staticConfig = BOOK_COVER_SELECTION[s.slug] || {};
      const effectiveTemplate = s.coverStyle || staticConfig.template || "T6";

      // Template filter
      if (templateFilter !== "all" && effectiveTemplate !== templateFilter) {
        return false;
      }

      // Image status
      const hasCustomImage = Boolean(staticConfig.image || s.coverImageUrl);
      const isFallback = Boolean(staticConfig.isFallbackT6);
      const isOriginal = Boolean(staticConfig.isOriginal || ORIGINAL_COMPONENTS[s.slug]);

      if (imageFilter === "custom" && !hasCustomImage) return false;
      if (imageFilter === "fallback" && !isFallback) return false;
      if (imageFilter === "original" && !isOriginal) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = (s.name || "").toLowerCase().includes(q);
        const matchesCode = (s.courseCode || "").toLowerCase().includes(q);
        const matchesSlug = (s.slug || "").toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesSlug) return false;
      }

      return true;
    });
  }, [subjects, semesterFilter, templateFilter, imageFilter, searchQuery]);

  const activeSizeConfig = WIDTH_OPTIONS[previewSize] || WIDTH_OPTIONS.medium;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight flex items-center gap-2">
            <ImageIcon className="w-6 h-6 text-[var(--admin-accent)]" />
            <span>Subject Covers & Artwork</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Manage cover templates, preview at three scales, and audit visual asset status across curriculum books.
          </p>
        </div>

        {/* Preview Size Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-[var(--admin-radius-input)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-xs">
          {Object.entries(WIDTH_OPTIONS).map(([key, cfg]) => {
            const Icon = cfg.icon;
            const active = previewSize === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPreviewSize(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-sm)] text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--admin-primary)] text-white shadow-xs"
                    : "text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-4 shadow-[var(--admin-shadow-sm)] space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-text-subtle)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books by title, code (e.g. MGT 231) or slug..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-page)] text-[var(--admin-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] transition-colors"
            />
          </div>

          {/* Reset Filters */}
          {(searchQuery || semesterFilter !== "all" || templateFilter !== "all" || imageFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSemesterFilter("all");
                setTemplateFilter("all");
                setImageFilter("all");
              }}
              className="text-xs font-semibold text-[var(--admin-accent)] hover:underline whitespace-nowrap cursor-pointer px-2"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[var(--admin-border-subtle)] text-xs">
          {/* Semester Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-[var(--admin-text-subtle)] uppercase text-[10px] tracking-wider">
              Semester:
            </span>
            {["all", "1", "2", "3", "4", "5", "6", "7", "8"].map((sem) => (
              <button
                key={sem}
                type="button"
                onClick={() => setSemesterFilter(sem)}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  semesterFilter === sem
                    ? "bg-[var(--admin-primary)] text-white"
                    : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
                }`}
              >
                {sem === "all" ? "All" : `S${sem}`}
              </button>
            ))}
          </div>

          {/* Template Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-[var(--admin-text-subtle)] uppercase text-[10px] tracking-wider">
              Template:
            </span>
            {["all", "T1", "T2", "T3", "T4", "T5", "T6"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTemplateFilter(t)}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  templateFilter === t
                    ? "bg-[var(--admin-accent)] text-[#12264F] font-bold"
                    : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
                }`}
              >
                {t === "all" ? "All Templates" : t}
              </button>
            ))}
          </div>

          {/* Image Status Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-[var(--admin-text-subtle)] uppercase text-[10px] tracking-wider">
              Image:
            </span>
            {[
              { id: "all", label: "All" },
              { id: "custom", label: "Custom Artwork" },
              { id: "fallback", label: "Fallback T6" },
              { id: "original", label: "Original" },
            ].map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setImageFilter(img.id)}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  imageFilter === img.id
                    ? "bg-[var(--admin-primary)] text-white"
                    : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
                }`}
              >
                {img.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-6 space-y-4 animate-pulse"
            >
              <div className="h-6 w-32 bg-[var(--admin-bg-muted)] rounded" />
              <div className="h-64 bg-[var(--admin-bg-muted)] rounded-lg mx-auto" style={{ width: "220px" }} />
              <div className="h-8 bg-[var(--admin-bg-muted)] rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-8">
          <ErrorState
            title="Failed to load subjects"
            message={error}
            retryHref="/admin/covers"
            retryLabel="Reload Covers"
          />
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="py-20 text-center rounded-[var(--admin-radius-card)] border border-dashed border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-subtle)] space-y-2">
          <ImageIcon className="w-10 h-10 mx-auto opacity-30" />
          <p className="text-sm font-bold text-[var(--admin-text-main)]">No book covers match your filters.</p>
          <p className="text-xs">Try clearing the search query or adjusting the template and semester filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredSubjects.map((sub) => {
            const staticConfig = BOOK_COVER_SELECTION[sub.slug] || {};
            const assignedTemplate = sub.coverStyle || staticConfig.template || "T6";
            const isOriginal = Boolean(ORIGINAL_COMPONENTS[sub.slug] && (sub.coverStyle === "original" || !sub.coverStyle));
            const OriginalCoverComp = ORIGINAL_COMPONENTS[sub.slug];

            const CoverComponent = isOriginal && OriginalCoverComp
              ? OriginalCoverComp
              : (TEMPLATE_COMPONENTS[assignedTemplate] || TemplateT1);

            const hasCustomImage = Boolean(staticConfig.image || sub.coverImageUrl);
            const isFallback = Boolean(staticConfig.isFallbackT6);
            const isUpdating = updatingSubjectId === sub.id;

            return (
              <div
                key={sub.id}
                className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 shadow-[var(--admin-shadow-sm)] flex flex-col justify-between gap-4 transition-all hover:shadow-[var(--admin-shadow-md)]"
              >
                {/* Book Card Header */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[var(--admin-text-main)] leading-snug line-clamp-2">
                        {sub.name}
                      </h3>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--admin-text-subtle)]">
                        <span className="font-mono font-bold text-[var(--admin-text-main)] bg-[var(--admin-bg-subtle)] px-1.5 py-0.2 rounded">
                          {sub.courseCode || "N/A"}
                        </span>
                        <span>•</span>
                        <span>Sem {sub.semester}</span>
                        {sub.sortOrder !== undefined && (
                          <>
                            <span>•</span>
                            <span className="font-mono text-[10px]">#{sub.sortOrder}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Status Pill */}
                    <div className="shrink-0 flex flex-col items-end gap-1">
                      {isOriginal ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          Original Art
                        </span>
                      ) : hasCustomImage ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          Custom Artwork
                        </span>
                      ) : isFallback ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                          Fallback T6
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          Default Brand
                        </span>
                      )}
                    </div>
                  </div>

                  {staticConfig.rationale && (
                    <p className="text-[11px] text-[var(--admin-text-subtle)] line-clamp-1 italic">
                      &ldquo;{staticConfig.rationale}&rdquo;
                    </p>
                  )}
                </div>

                {/* Visual Book Preview at Selected Size */}
                <div className="py-2 flex items-center justify-center bg-[var(--admin-bg-subtle)] rounded-xl border border-[var(--admin-border-subtle)]/60 overflow-hidden min-h-[250px]">
                  <div
                    style={{ width: activeSizeConfig.widthStyle }}
                    className="transition-all duration-300"
                  >
                    {isOriginal && OriginalCoverComp ? (
                      <OriginalCoverComp
                        heightClass={activeSizeConfig.heightClass}
                        priority={false}
                      />
                    ) : (
                      <CoverComponent
                        title={sub.name}
                        semester={sub.semester}
                        courseCode={sub.courseCode}
                        slug={sub.slug}
                        tagline={staticConfig.tagline || ""}
                        image={staticConfig.image || sub.coverImageUrl}
                        focalPoint={staticConfig.focalPoint}
                        authorLine="BY BBA EASY NOTES"
                        heightClass={activeSizeConfig.heightClass}
                      />
                    )}
                  </div>
                </div>

                {/* Template Picker & Actions */}
                <div className="pt-3 border-t border-[var(--admin-border-subtle)] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[var(--admin-text-subtle)] uppercase tracking-wider flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
                      <span>Template Style:</span>
                    </span>

                    {/* Template Picker Dropdown */}
                    <select
                      value={assignedTemplate}
                      disabled={isUpdating}
                      onChange={(e) => handleTemplateChange(sub, e.target.value)}
                      className="text-xs font-bold rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-page)] text-[var(--admin-text-main)] px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] cursor-pointer disabled:opacity-50"
                    >
                      {TEMPLATE_LIST.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label} ({t.desc})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <Link
                      href={`/admin/subjects/${sub.id}/edit`}
                      className="inline-flex items-center gap-1 text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] font-semibold"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Edit Details</span>
                    </Link>

                    <Link
                      href={`/notes/${sub.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--admin-accent)] hover:underline font-bold"
                    >
                      <span>Public Reader</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {!loading && !error && filteredSubjects.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t border-[var(--admin-border-subtle)] text-xs text-[var(--admin-text-subtle)]">
          <div>
            Showing <strong className="text-[var(--admin-text-main)]">{filteredSubjects.length}</strong> of{" "}
            <strong className="text-[var(--admin-text-main)]">{meta?.total ?? subjects.length}</strong> books across all pages
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span>Show</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] rounded px-2 py-1 text-xs text-[var(--admin-text-main)] font-semibold cursor-pointer"
              >
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
                <option value={100}>100 per page</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs">
                Page {page} of {meta?.totalPages || 1}
              </span>
              <div className="inline-flex rounded-md shadow-2xs">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-l border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= (meta?.totalPages || 1)}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-2.5 py-1 rounded-r border border-l-0 border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
