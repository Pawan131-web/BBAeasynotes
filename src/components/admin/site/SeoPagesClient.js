"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Globe,
  Search,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  ExternalLink,
  RotateCcw,
  Sparkles,
  FileText,
  Sliders,
  Check,
} from "lucide-react";
import { getAdminSettings, updateAdminSetting } from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";
import SaveDiscardBar from "@/components/admin/ui/SaveDiscardBar";
import Switch from "@/components/admin/ui/Switch";
import Badge from "@/components/admin/ui/Badge";
import ErrorState from "@/components/admin/ui/ErrorState";

const DEFAULT_PUBLIC_PAGES = [
  {
    path: "/",
    name: "Homepage",
    group: "Core",
    defaultTitle: "BBA Easy Notes — Study Materials for BBA Students in Nepal",
    defaultDescription:
      "BBA study materials in Nepal: chapter notes, syllabus outlines, past question papers, and model questions across Nepali universities.",
  },
  {
    path: "/notes",
    name: "Study Library",
    group: "Academic",
    defaultTitle: "BBA Notes & Study Library",
    defaultDescription:
      "Browse BBA subjects, chapter notes, past papers, syllabus outlines, and model questions across Nepali universities.",
  },
  {
    path: "/resources",
    name: "Resources Hub",
    group: "Academic",
    defaultTitle: "BBA Study Resources — Notes, Syllabus, Question Papers & Results",
    defaultDescription:
      "Curated academic materials for BBA students across Nepal: chapter notes by subject, official syllabus outlines, previous board exam question papers, and university results.",
  },
  {
    path: "/resources/past-questions",
    name: "Past Question Papers",
    group: "Academic",
    defaultTitle: "BBA Questions — Board Exam Question Papers",
    defaultDescription:
      "Practice authentic BBA board examination question papers organized by semester and year across Tribhuvan, Pokhara, Kathmandu, and Purbanchal universities.",
  },
  {
    path: "/resources/syllabus",
    name: "Course Syllabus",
    group: "Academic",
    defaultTitle: "BBA Syllabus — Course Outlines by Semester",
    defaultDescription:
      "Explore official BBA course outlines, credit hour structures, lecture schemes, and semester marking guides across Nepali universities.",
  },
  {
    path: "/universities",
    name: "Universities Directory",
    group: "Academic",
    defaultTitle: "Colleges & Universities",
    defaultDescription: "Explore universities and business colleges offering BBA in Nepal.",
  },
  {
    path: "/colleges",
    name: "Colleges Directory",
    group: "Academic",
    defaultTitle: "Colleges & Universities",
    defaultDescription: "Explore universities and business colleges offering BBA in Nepal.",
  },
  {
    path: "/about-bba",
    name: "BBA Overview & Guide",
    group: "Informational",
    defaultTitle: "BBA Info & Details",
    defaultDescription:
      "Comprehensive guide to the Bachelor of Business Administration (BBA) in Nepal across TU, PU, KU, and Purbanchal University. Syllabuses, curriculum, core specializations, and career pathways.",
  },
  {
    path: "/about-us",
    name: "About Us & Vision",
    group: "Informational",
    defaultTitle: "About Us & Vision",
    defaultDescription:
      "Discover the origin story, creator vision, and governance policies of BBA Easy Notes, Nepal's student-first management learning sanctuary.",
  },
  {
    path: "/results",
    name: "Results Portal",
    group: "Services",
    defaultTitle: "Results Portal • Coming Soon",
    defaultDescription:
      "Official BBA examination results portal coming soon. Real-time Nepal Standard Time clock.",
  },
  {
    path: "/community",
    name: "Student Community",
    group: "Services",
    defaultTitle: "BBA Community — Connect, Ask & Learn Together",
    defaultDescription:
      "A dedicated hub for BBA students across Nepal to ask questions, discuss semester coursework, share study materials, and learn together.",
  },
  {
    path: "/support",
    name: "Support Us",
    group: "Services",
    defaultTitle: "Support BBA Easy Notes — Keep BBA Notes Free",
    defaultDescription:
      "Help keep BBA study materials free for students across Nepal. Back our server costs, verified note transcription, and student community.",
  },
  {
    path: "/privacy",
    name: "Privacy Policy",
    group: "Legal",
    defaultTitle: "Privacy Policy",
    defaultDescription:
      "Plain-language summary of what BBA Easy Notes collects through its forms, how it is stored, and how to ask for deletion.",
  },
  {
    path: "/terms",
    name: "Terms of Use",
    group: "Legal",
    defaultTitle: "Terms of Use",
    defaultDescription:
      "Plain-language terms for reading study materials and using forms on BBA Easy Notes.",
  },
  {
    path: "/copyright",
    name: "Copyright & DMCA",
    group: "Legal",
    defaultTitle: "Copyright & DMCA Report",
    defaultDescription:
      "How to report material on BBA Easy Notes that you believe infringes your rights.",
  },
];

const MAX_TITLE = 70;
const MAX_DESCRIPTION = 170;

export default function SeoPagesClient() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Map of path => { path, title, description, noindex }
  const [pagesState, setPagesState] = useState({});
  const [savedPagesState, setSavedPagesState] = useState({});

  const [selectedPath, setSelectedPath] = useState("/");
  const [filterQuery, setFilterQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminSettings();
      if (!res.ok) {
        throw new Error(res.error || "Failed to load SEO settings");
      }
      const rawPages = res.data?.seoPages?.pages || [];
      const savedMap = {};
      if (Array.isArray(rawPages)) {
        rawPages.forEach((p) => {
          if (p && p.path) {
            savedMap[p.path] = {
              path: p.path,
              title: p.title || "",
              description: p.description || "",
              noindex: Boolean(p.noindex),
            };
          }
        });
      }

      // Initialize all 15 default pages
      const initialized = {};
      DEFAULT_PUBLIC_PAGES.forEach((item) => {
        const existing = savedMap[item.path];
        initialized[item.path] = {
          path: item.path,
          title: existing?.title ?? item.defaultTitle,
          description: existing?.description ?? item.defaultDescription,
          noindex: existing?.noindex ?? false,
        };
      });

      // Keep any extra paths user may have saved
      Object.keys(savedMap).forEach((p) => {
        if (!initialized[p]) {
          initialized[p] = savedMap[p];
        }
      });

      setPagesState(initialized);
      setSavedPagesState(JSON.parse(JSON.stringify(initialized)));
    } catch (err) {
      setError(err.message || "Failed to load SEO settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Check dirty state
  const isDirty = useMemo(() => {
    return JSON.stringify(pagesState) !== JSON.stringify(savedPagesState);
  }, [pagesState, savedPagesState]);

  // Validation
  const validationErrors = useMemo(() => {
    const errors = {};
    Object.values(pagesState).forEach((page) => {
      const pageErrors = {};
      if (!page.path || !page.path.startsWith("/") || page.path.includes("?")) {
        pageErrors.path = "Path must start with / and cannot include query strings";
      }
      if (page.path.length > 200) {
        pageErrors.path = "Path must be 200 characters or fewer";
      }
      if (!page.title || !page.title.trim()) {
        pageErrors.title = "Title is required";
      } else if (page.title.length > MAX_TITLE) {
        pageErrors.title = `Title must be ${MAX_TITLE} characters or fewer`;
      }
      if (!page.description || !page.description.trim()) {
        pageErrors.description = "Description is required";
      } else if (page.description.length > MAX_DESCRIPTION) {
        pageErrors.description = `Description must be ${MAX_DESCRIPTION} characters or fewer`;
      }
      if (Object.keys(pageErrors).length > 0) {
        errors[page.path] = pageErrors;
      }
    });
    return errors;
  }, [pagesState]);

  const hasErrors = Object.keys(validationErrors).length > 0;

  // Selected page data
  const selectedPageDef = useMemo(() => {
    return (
      DEFAULT_PUBLIC_PAGES.find((p) => p.path === selectedPath) || {
        path: selectedPath,
        name: selectedPath,
        group: "Custom",
        defaultTitle: "",
        defaultDescription: "",
      }
    );
  }, [selectedPath]);

  const currentPage = useMemo(() => {
    return (
      pagesState[selectedPath] || {
        path: selectedPath,
        title: selectedPageDef.defaultTitle,
        description: selectedPageDef.defaultDescription,
        noindex: false,
      }
    );
  }, [pagesState, selectedPath, selectedPageDef]);

  const currentErrors = validationErrors[selectedPath] || {};

  // Handlers
  const handleUpdateCurrent = (field, value) => {
    setPagesState((prev) => ({
      ...prev,
      [selectedPath]: {
        ...(prev[selectedPath] || {
          path: selectedPath,
          title: selectedPageDef.defaultTitle,
          description: selectedPageDef.defaultDescription,
          noindex: false,
        }),
        [field]: value,
      },
    }));
  };

  const handleToggleNoindex = (path, currentVal) => {
    setPagesState((prev) => {
      const page = prev[path] || {
        path,
        title: DEFAULT_PUBLIC_PAGES.find((p) => p.path === path)?.defaultTitle || "",
        description:
          DEFAULT_PUBLIC_PAGES.find((p) => p.path === path)?.defaultDescription || "",
        noindex: false,
      };
      return {
        ...prev,
        [path]: {
          ...page,
          noindex: !currentVal,
        },
      };
    });
  };

  const handleResetToDefault = (path) => {
    const def = DEFAULT_PUBLIC_PAGES.find((p) => p.path === path);
    if (!def) return;
    setPagesState((prev) => ({
      ...prev,
      [path]: {
        path,
        title: def.defaultTitle,
        description: def.defaultDescription,
        noindex: false,
      },
    }));
    toast.show({
      type: "info",
      title: "Metadata reset",
      message: `Reset "${def.name}" to standard default metadata.`,
    });
  };

  const handleDiscard = () => {
    setPagesState(JSON.parse(JSON.stringify(savedPagesState)));
    toast.show({
      type: "info",
      title: "Changes discarded",
      message: "Reverted SEO and page configuration to the saved state.",
    });
  };

  const handleSave = async () => {
    if (hasErrors) {
      toast.show({
        type: "error",
        title: "Validation error",
        message: "Please fix all highlighted errors before saving.",
      });
      return;
    }

    setSaving(true);
    try {
      // Build pages array conforming to seoPagesSchema
      const payloadPages = Object.values(pagesState).map((p) => ({
        path: p.path.trim(),
        title: p.title.trim(),
        description: p.description.trim(),
        noindex: Boolean(p.noindex),
      }));

      const res = await updateAdminSetting("seoPages", { pages: payloadPages });
      if (!res.ok) {
        throw new Error(res.error || "Failed to save SEO settings");
      }

      setSavedPagesState(JSON.parse(JSON.stringify(pagesState)));
      toast.show({
        type: "success",
        title: "SEO settings saved",
        message: "Search engine metadata and indexing rules updated.",
      });
    } catch (err) {
      toast.show({
        type: "error",
        title: "Save failed",
        message: err.message || "Failed to update SEO settings",
      });
    } finally {
      setSaving(false);
    }
  };

  // Filtered pages list for table
  const filteredPages = useMemo(() => {
    return DEFAULT_PUBLIC_PAGES.filter((p) => {
      if (selectedGroup !== "all" && p.group.toLowerCase() !== selectedGroup.toLowerCase()) {
        return false;
      }
      if (filterQuery.trim()) {
        const q = filterQuery.toLowerCase().trim();
        const pageData = pagesState[p.path];
        return (
          p.name.toLowerCase().includes(q) ||
          p.path.toLowerCase().includes(q) ||
          (pageData?.title && pageData.title.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [selectedGroup, filterQuery, pagesState]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-56 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="lg:col-span-5 h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <ErrorState
          title="Could not load SEO settings"
          message={error}
          onRetry={loadSettings}
        />
      </div>
    );
  }

  const titleLength = currentPage.title?.length || 0;
  const descLength = currentPage.description?.length || 0;

  return (
    <div className="space-y-6 pb-24">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[var(--admin-navy)]/10 dark:bg-[var(--admin-yellow)]/10 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]">
              <Globe className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-[var(--admin-text-main)]">
              Pages and SEO
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[var(--admin-text-muted)]">
            Manage search engine titles, meta descriptions, and robots indexing rules for all public routes.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Badge variant="neutral" size="sm">
            {DEFAULT_PUBLIC_PAGES.length} standard routes
          </Badge>
          {isDirty && (
            <Badge variant="warning" size="sm" dot>
              Unsaved changes
            </Badge>
          )}
        </div>
      </div>

      {/* Main Grid: Left Table & Right Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Routes Table (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 sm:p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-4">
            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)] pointer-events-none" />
                <input
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter pages or paths..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-[var(--admin-border)] bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] placeholder-[var(--admin-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] transition"
                />
              </div>

              {/* Group pills */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                {["all", "core", "academic", "services", "legal"].map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setSelectedGroup(grp)}
                    className={`px-2.5 py-1 text-xs rounded-full font-medium transition cursor-pointer capitalize shrink-0 ${
                      selectedGroup === grp
                        ? "bg-[var(--admin-navy)] text-white dark:bg-[var(--admin-yellow)] dark:text-[var(--admin-navy)]"
                        : "text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg-muted)]"
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto -mx-4 sm:-mx-5">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--admin-border)] text-[var(--admin-text-muted)] font-semibold uppercase tracking-wider text-[11px] bg-[var(--admin-bg-muted)]/50">
                    <th className="py-2.5 px-4">Page & Path</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--admin-border)]">
                  {filteredPages.map((page) => {
                    const pageData = pagesState[page.path] || {
                      path: page.path,
                      title: page.defaultTitle,
                      description: page.defaultDescription,
                      noindex: false,
                    };
                    const isSelected = selectedPath === page.path;
                    const pageError = validationErrors[page.path];

                    return (
                      <tr
                        key={page.path}
                        onClick={() => setSelectedPath(page.path)}
                        className={`transition cursor-pointer ${
                          isSelected
                            ? "bg-[var(--admin-navy)]/5 dark:bg-[var(--admin-yellow)]/10 font-medium"
                            : "hover:bg-[var(--admin-bg-muted)]/60"
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[var(--admin-text-main)]">
                              {page.name}
                            </span>
                            {pageError && (
                              <AlertTriangle
                                className="w-3.5 h-3.5 text-rose-500 shrink-0"
                                title="Contains errors"
                              />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 font-mono text-[11px] text-[var(--admin-text-muted)]">
                            <span>{page.path}</span>
                            <span className="text-[10px] text-[var(--admin-text-muted)] font-sans">
                              • {page.group}
                            </span>
                          </div>
                          <div className="mt-1 text-[11px] text-[var(--admin-text-muted)] line-clamp-1">
                            {pageData.title || page.defaultTitle}
                          </div>
                        </td>

                        <td className="py-3 px-3 shrink-0 whitespace-nowrap">
                          {pageData.noindex ? (
                            <Badge variant="warning" size="sm">
                              noindex
                            </Badge>
                          ) : (
                            <Badge variant="success" size="sm">
                              indexable
                            </Badge>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right shrink-0 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPath(page.path);
                            }}
                            className={`px-2.5 py-1 text-xs rounded-md font-medium transition cursor-pointer ${
                              isSelected
                                ? "bg-[var(--admin-navy)] text-white dark:bg-[var(--admin-yellow)] dark:text-[var(--admin-navy)]"
                                : "text-[var(--admin-navy)] dark:text-[var(--admin-yellow)] hover:bg-[var(--admin-bg-muted)]"
                            }`}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredPages.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-[var(--admin-text-muted)]">
                        No pages match your filter query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Selected Page Editor & Google Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Editor Card */}
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-5">
            {/* Editor Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--admin-border)] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[var(--admin-text-main)]">
                    {selectedPageDef.name}
                  </h2>
                  <Link
                    href={selectedPath}
                    target="_blank"
                    className="text-[var(--admin-text-muted)] hover:text-[var(--admin-navy)] dark:hover:text-[var(--admin-yellow)] transition"
                    title="Open live page in new tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <p className="text-xs font-mono text-[var(--admin-text-muted)]">
                  {selectedPath}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleResetToDefault(selectedPath)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border border-[var(--admin-border)] hover:bg-[var(--admin-bg-muted)] text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)] transition cursor-pointer"
                title="Reset this page to default title and description"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Title Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="seo-title-input"
                  className="font-semibold text-[var(--admin-text-main)]"
                >
                  Meta Title
                </label>
                <span
                  className={`font-mono text-[11px] ${
                    titleLength > MAX_TITLE
                      ? "text-rose-500 font-bold"
                      : titleLength > 60
                      ? "text-amber-500 font-medium"
                      : "text-[var(--admin-text-muted)]"
                  }`}
                >
                  {titleLength} / {MAX_TITLE}
                </span>
              </div>
              <input
                id="seo-title-input"
                type="text"
                value={currentPage.title}
                maxLength={MAX_TITLE}
                onChange={(e) => handleUpdateCurrent("title", e.target.value)}
                placeholder="Page title tag for search engines..."
                className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] transition focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] ${
                  currentErrors.title
                    ? "border-rose-400 dark:border-rose-600 ring-rose-200"
                    : "border-[var(--admin-border)]"
                }`}
              />
              {currentErrors.title && (
                <p className="text-[11px] text-rose-500">{currentErrors.title}</p>
              )}
            </div>

            {/* Description Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="seo-desc-input"
                  className="font-semibold text-[var(--admin-text-main)]"
                >
                  Meta Description
                </label>
                <span
                  className={`font-mono text-[11px] ${
                    descLength > MAX_DESCRIPTION
                      ? "text-rose-500 font-bold"
                      : descLength > 150
                      ? "text-amber-500 font-medium"
                      : "text-[var(--admin-text-muted)]"
                  }`}
                >
                  {descLength} / {MAX_DESCRIPTION}
                </span>
              </div>
              <textarea
                id="seo-desc-input"
                rows={3}
                value={currentPage.description}
                maxLength={MAX_DESCRIPTION}
                onChange={(e) => handleUpdateCurrent("description", e.target.value)}
                placeholder="Search snippet summary shown in Google results..."
                className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] transition focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] resize-none ${
                  currentErrors.description
                    ? "border-rose-400 dark:border-rose-600 ring-rose-200"
                    : "border-[var(--admin-border)]"
                }`}
              />
              {currentErrors.description && (
                <p className="text-[11px] text-rose-500">{currentErrors.description}</p>
              )}
            </div>

            {/* Noindex Switch */}
            <div className="pt-2 border-t border-[var(--admin-border)]">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--admin-text-main)]">
                      Block from search engines (noindex)
                    </span>
                    {currentPage.noindex && (
                      <Badge variant="warning" size="sm">
                        Hidden
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--admin-text-muted)] leading-relaxed">
                    Adds <code className="font-mono text-[10px] bg-[var(--admin-bg-muted)] px-1 py-0.5 rounded">X-Robots-Tag: noindex, nofollow</code> and excludes this URL from the sitemap.
                  </p>
                </div>
                <Switch
                  checked={Boolean(currentPage.noindex)}
                  onChange={() => handleToggleNoindex(selectedPath, currentPage.noindex)}
                  label={`Block search engines for ${selectedPath}`}
                />
              </div>
            </div>
          </div>

          {/* Google Search Result Preview */}
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-muted)]">
                Google Search Result Preview
              </span>
              <span className="text-[11px] text-[var(--admin-text-muted)]">
                Desktop Snippet
              </span>
            </div>

            <div className="p-4 rounded-xl border border-[var(--admin-border)] bg-white dark:bg-slate-900/60 shadow-inner font-sans space-y-1.5 transition">
              {/* Site breadcrumb & favicon */}
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-300 shrink-0">
                  B
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-medium text-[12px] text-slate-900 dark:text-slate-200">
                    BBA Easy Notes
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-[280px]">
                    https://bbaeasynotes.com{selectedPath === "/" ? "" : selectedPath}
                  </span>
                </div>
              </div>

              {/* Result Title */}
              <h3 className="text-[17px] font-normal leading-snug text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer truncate pt-0.5">
                {currentPage.title || selectedPageDef.defaultTitle || "BBA Easy Notes"}
              </h3>

              {/* Snippet Description */}
              <p className="text-[13px] leading-relaxed text-[#4d5156] dark:text-[#bdc1c6] line-clamp-2">
                {currentPage.description ||
                  selectedPageDef.defaultDescription ||
                  "Study materials for BBA students in Nepal."}
              </p>

              {/* Noindex notice banner inside preview */}
              {currentPage.noindex && (
                <div className="mt-2.5 pt-2 border-t border-amber-200 dark:border-amber-900/60 flex items-center gap-2 text-amber-700 dark:text-amber-400 text-[11px]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Excluded from Google index: will not appear in search engine queries.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Save and Discard Bar */}
      <SaveDiscardBar
        open={isDirty}
        loading={saving}
        disabled={hasErrors}
        onSave={handleSave}
        onDiscard={handleDiscard}
        saveLabel="Save SEO Settings"
        discardLabel="Discard changes"
      />
    </div>
  );
}
