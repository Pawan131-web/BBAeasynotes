"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ALLOW_PAPER_DOWNLOAD, SOURCE_NOTE } from "@/constants/papers";
import EmptyState from "@/components/EmptyState";

const SuggestChangesModal = dynamic(() => import("./SuggestChangesModal"), { ssr: false });
const PaperZoomViewer = dynamic(() => import("./PaperZoomViewer"), { ssr: false });

/**
 * Editorial Academic Reader Themes
 * Light mode features the authentic Embossed Floral Linen Paper pattern with high clarity.
 */
const THEME_VARS = {
  light: {
    "--reader-bg": "#FAF7F2",
    "--reader-surface": "rgba(255, 255, 255, 0.65)",
    "--reader-surface-hover": "rgba(255, 255, 255, 0.85)",
    "--reader-border": "#E2DACD",
    "--reader-text": "#1E242B",
    "--reader-heading": "#0F172A",
    "--reader-muted": "#5C6675",
    "--reader-link": "#1D5FD1",
    "--reader-active-bg": "rgba(238, 242, 255, 0.85)",
    "--reader-active-text": "#1E40AF",
    "--reader-table-head": "rgba(241, 245, 249, 0.85)",
  },
  dark: {
    "--reader-bg": "#0B0F17",
    "--reader-surface": "#111827",
    "--reader-surface-hover": "#1F2937",
    "--reader-border": "#1E293B",
    "--reader-text": "#CBD5E1",
    "--reader-heading": "#F8FAFC",
    "--reader-muted": "#94A3B8",
    "--reader-link": "#38BDF8",
    "--reader-active-bg": "#1E293B",
    "--reader-active-text": "#93C5FD",
    "--reader-table-head": "#1E293B",
  },
  sepia: {
    "--reader-bg": "#FBF7EE",
    "--reader-surface": "#F3EBD9",
    "--reader-surface-hover": "#EBDFC7",
    "--reader-border": "#D8CAA9",
    "--reader-text": "#382D21",
    "--reader-heading": "#1F160E",
    "--reader-muted": "#6B5A47",
    "--reader-link": "#96510A",
    "--reader-active-bg": "#EBDCC0",
    "--reader-active-text": "#1F160E",
    "--reader-table-head": "#ECE0C8",
  },
};

/**
 * PaperReaderClient
 * Dedicated full-page distraction-free reading experience for BBA Past Questions and Model Questions.
 * Completely harmonized with the notes reader: full-bleed embossed floral linen wallpaper,
 * collapsible sliding index, academic serif titles, adaptive wide layout, and right appearance/facts panel.
 */
export default function PaperReaderClient({
  universitySlug = "tu",
  universityName = "Tribhuvan University",
  semesterNumber = 8,
  semesterData = { past: [], model: [] },
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL state
  const rawType = searchParams.get("type");
  const pastCountInitial = useMemo(() => {
    return (semesterData.past || []).reduce((acc, s) => acc + (s.papers?.length || 0), 0);
  }, [semesterData]);
  const defaultTab = pastCountInitial > 0 ? "past" : "model";
  const activeTab = rawType === "model" ? "model" : rawType === "past" ? "past" : defaultTab;
  const urlSubject = searchParams.get("subject") || "";
  const urlPaper = searchParams.get("paper") || "";

  // Layout States
  const [colorMode, setColorMode] = useState("light");
  const [contentWidth, setContentWidth] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("bba_paper_width") || "standard";
    }
    return "standard";
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [suggestModalOpen, setSuggestModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleWidthChange = useCallback((w) => {
    setContentWidth(w);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("bba_paper_width", w);
      } catch {}
    }
  }, []);

  // Available subjects for active tab
  const subjects = useMemo(() => {
    return Array.isArray(semesterData[activeTab]) ? semesterData[activeTab] : [];
  }, [semesterData, activeTab]);

  // Flattened papers list for active tab
  const allPapers = useMemo(() => {
    const list = [];
    subjects.forEach((subj) => {
      (subj.papers || []).forEach((paper) => {
        list.push({
          ...paper,
          subjectName: subj.name,
          subjectSlug: subj.slug,
        });
      });
    });
    return list;
  }, [subjects]);

  // Selected paper resolution
  const selectedPaper = useMemo(() => {
    if (allPapers.length === 0) return null;

    if (urlPaper) {
      const found = allPapers.find((p) => p.id === urlPaper);
      if (found) return found;
    }

    if (urlSubject) {
      const foundSubj = allPapers.find((p) => p.subjectSlug === urlSubject);
      if (foundSubj) return foundSubj;
    }

    return allPapers[0];
  }, [allPapers, urlPaper, urlSubject]);

  // Papers belonging to the currently selected subject (for quick year pills)
  const currentSubjectPapers = useMemo(() => {
    if (!selectedPaper) return [];
    return allPapers.filter((p) => p.subjectSlug === selectedPaper.subjectSlug);
  }, [allPapers, selectedPaper]);

  // Navigation index of selected paper
  const currentPaperIndex = useMemo(() => {
    if (!selectedPaper) return -1;
    return allPapers.findIndex((p) => p.id === selectedPaper.id);
  }, [allPapers, selectedPaper]);

  // URL state updater
  const updateParams = useCallback(
    (newParams) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(newParams).forEach(([k, v]) => {
        if (!v) {
          params.delete(k);
        } else {
          params.set(k, v);
        }
      });
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  // Sync default URL state on initial load
  useEffect(() => {
    if (selectedPaper && (!urlSubject || !urlPaper)) {
      updateParams({
        type: activeTab,
        subject: selectedPaper.subjectSlug,
        paper: selectedPaper.id,
      });
    }
  }, [selectedPaper, urlSubject, urlPaper, activeTab, updateParams]);

  // Full-screen viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerPageIndex, setViewerPageIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);

  const openViewer = (pageIdx) => {
    setViewerPageIndex(pageIdx);
    setZoomLevel(100);
    setViewerOpen(true);
  };

  const closeViewer = useCallback(() => {
    setViewerOpen(false);
  }, []);

  // Keyboard navigation inside viewer (Esc, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!viewerOpen || !selectedPaper) return;

    const totalPages = selectedPaper.pages?.length || 0;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        closeViewer();
      } else if (e.key === "ArrowRight") {
        setViewerPageIndex((prev) => (prev < totalPages - 1 ? prev + 1 : prev));
      } else if (e.key === "ArrowLeft") {
        setViewerPageIndex((prev) => (prev > 0 ? prev - 1 : prev));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [viewerOpen, selectedPaper, closeViewer]);

  // Total counts for tabs
  const pastPapersCount = useMemo(() => {
    return (semesterData.past || []).reduce((acc, s) => acc + (s.papers?.length || 0), 0);
  }, [semesterData]);

  const modelPapersCount = useMemo(() => {
    return (semesterData.model || []).reduce((acc, s) => acc + (s.papers?.length || 0), 0);
  }, [semesterData]);

  const handleContextMenu = (e) => {
    if (!ALLOW_PAPER_DOWNLOAD) {
      e.preventDefault();
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const themeStyle = THEME_VARS[colorMode] || THEME_VARS.light;

  return (
    <div
      data-reader-theme={colorMode}
      style={{
        ...themeStyle,
        backgroundColor: "var(--reader-bg)",
        backgroundImage: colorMode === "light" ? "url('/reader-bg-embossed.jpg')" : "none",
        backgroundRepeat: "repeat",
        backgroundSize: colorMode === "light" ? "576px auto" : "auto",
        backgroundAttachment: "fixed",
        color: "var(--reader-text)",
      }}
      className="min-h-screen font-sans selection:bg-blue-100 selection:text-blue-950 flex flex-col transition-colors duration-200"
    >
      {/* Print protection stylesheet */}
      <style>{`
        @media print {
          .paper-page-image,
          .paper-viewer-modal {
            display: none !important;
          }
          .print-warning-banner {
            display: block !important;
          }
        }
      `}</style>

      {/* Print warning banner hidden on screen, visible only when printing */}
      <div className="hidden print-warning-banner p-8 text-center text-slate-900 border-2 border-dashed border-slate-300 m-8 rounded-xl font-bold">
        Printing is disabled. Visit bbaeasynotes.com
      </div>

      {/* Suggest Edit Modal */}
      <SuggestChangesModal
        isOpen={suggestModalOpen}
        onClose={() => setSuggestModalOpen(false)}
        universityName={universityName}
        semesterNumber={semesterNumber}
        selectedPaper={selectedPaper}
      />

      {/* Pinned Tab to restore left sidebar when hidden */}
      {!isSidebarOpen && (
        <button
          type="button"
          onClick={() => setIsSidebarOpen(true)}
          className="hidden lg:flex fixed left-0 top-6 z-40 items-center gap-2 px-3 py-2 rounded-r-lg border border-l-0 shadow-lg cursor-pointer transition-all duration-200 group text-[13.5px] font-bold backdrop-blur-md"
          style={{
            backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.75)" : "var(--reader-surface)",
            borderColor: "var(--reader-border)",
            color: "var(--reader-heading)",
          }}
          title="Open Papers index (Slide in)"
        >
          <span className="group-hover:translate-x-0.5 transition-transform" style={{ color: "var(--reader-link)" }} aria-hidden="true">
            ▶
          </span>
          <span>Papers</span>
        </button>
      )}

      {/* ============================================================== */}
      {/* MAIN 3-COLUMN READER LAYOUT (EXACT SAME AS NOTES READER)       */}
      {/* ============================================================== */}
      <div className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row items-start gap-8 lg:gap-8 justify-center">
        {/* ============================================================ */}
        {/* 1. LEFT COLUMN: SLIDING PAPERS INDEX (EMBOSSED GLASS CARD)   */}
        {/* ============================================================ */}
        {allPapers.length > 0 && (
          <aside
            aria-label="Subjects and papers index"
            style={{
              backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.65)" : "var(--reader-surface)",
              borderColor: "var(--reader-border)",
            }}
            className={`transition-all duration-300 ease-in-out shrink-0 rounded-2xl border shadow-xs backdrop-blur-md select-none ${
              isSidebarOpen
                ? "w-[270px] xl:w-[290px] opacity-100 translate-x-0 block p-4"
                : "w-0 -translate-x-full opacity-0 pointer-events-none hidden lg:block overflow-hidden p-0"
            } lg:sticky lg:top-6 max-h-[calc(100vh-3rem)] overflow-y-auto [scrollbar-width:thin]`}
          >
            {/* Top Navigation & Hide Button */}
            <div
              className="flex items-center justify-between pb-2 mb-2 border-b"
              style={{ borderColor: "var(--reader-border)" }}
            >
              <Link
                href="/resources/past-questions"
                className="text-xs font-semibold hover:underline inline-flex items-center gap-1"
                style={{ color: "var(--reader-muted)" }}
              >
                &larr; All Questions
              </Link>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="inline-flex items-center gap-1 text-[12px] font-medium px-2 py-0.5 rounded border border-[var(--reader-border)] hover:bg-white/50 cursor-pointer transition-colors"
                style={{ color: "var(--reader-muted)" }}
                title="Hide sidebar to the left"
                aria-label="Hide papers index"
              >
                <span aria-hidden="true">◀</span>
                <span>Hide</span>
              </button>
            </div>

            {/* University & Semester Header */}
            <div className="space-y-2">
              <div>
                <div className="font-serif font-bold text-sm" style={{ color: "var(--reader-heading)" }}>
                  {universityName}
                </div>
                <div className="text-[11.5px] font-medium" style={{ color: "var(--reader-muted)" }}>
                  Semester {semesterNumber} Archive
                </div>
              </div>

              {/* Quick Link to Semester Syllabus */}
              <Link
                href={`/resources/syllabus?university=${universitySlug || "tu"}&semester=${semesterNumber}`}
                className="w-full py-1.5 px-2.5 rounded-lg border border-[var(--reader-border)] hover:border-slate-400 bg-white/70 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-800 text-[11.5px] font-semibold transition-all flex items-center justify-between group shadow-2xs"
                style={{ color: "var(--reader-heading)" }}
                title={`View Semester ${semesterNumber} Official Syllabus`}
              >
                <span className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <span>Semester {semesterNumber} Syllabus</span>
                </span>
                <span className="group-hover:translate-x-0.5 transition-transform text-xs" style={{ color: "var(--reader-link)" }}>&rarr;</span>
              </Link>
            </div>

            {/* Type Switcher Pills */}
            <div
              className="flex p-0.5 rounded-lg border my-2.5"
              style={{ borderColor: "var(--reader-border)", backgroundColor: "var(--reader-table-head)" }}
            >
              <button
                type="button"
                onClick={() => {
                  const firstSubj = semesterData.past?.[0] || null;
                  const firstPaper = firstSubj?.papers?.[0] || null;
                  updateParams({
                    type: "past",
                    subject: firstSubj?.slug || "",
                    paper: firstPaper?.id || "",
                  });
                }}
                className={`flex-1 py-1 rounded text-[11.5px] font-bold text-center transition-all cursor-pointer ${
                  activeTab === "past" ? "shadow-2xs" : "opacity-70 hover:opacity-100"
                }`}
                style={{
                  backgroundColor: activeTab === "past" ? "var(--reader-link)" : "transparent",
                  color: activeTab === "past" ? "#ffffff" : "var(--reader-text)",
                }}
              >
                Past ({pastPapersCount})
              </button>

              <button
                type="button"
                onClick={() => {
                  const firstSubj = semesterData.model?.[0] || null;
                  const firstPaper = firstSubj?.papers?.[0] || null;
                  updateParams({
                    type: "model",
                    subject: firstSubj?.slug || "",
                    paper: firstPaper?.id || "",
                  });
                }}
                className={`flex-1 py-1 rounded text-[11.5px] font-bold text-center transition-all cursor-pointer ${
                  activeTab === "model" ? "shadow-2xs" : "opacity-70 hover:opacity-100"
                }`}
                style={{
                  backgroundColor: activeTab === "model" ? "var(--reader-link)" : "transparent",
                  color: activeTab === "model" ? "#ffffff" : "var(--reader-text)",
                }}
              >
                Model ({modelPapersCount})
              </button>
            </div>

            {/* Subjects and Papers List */}
            <div className="space-y-4">
              {subjects.map((subj) => (
                <div key={subj.slug} className="space-y-1">
                  <div
                    className="text-xs font-bold px-2 py-1 truncate"
                    style={{ color: "var(--reader-heading)" }}
                  >
                    {subj.name}
                  </div>

                  <div className="space-y-1 pl-1">
                    {(subj.papers || []).map((paper) => {
                      const isSelected = selectedPaper?.id === paper.id;
                      return (
                        <button
                          key={paper.id}
                          type="button"
                          onClick={() => {
                            updateParams({
                              type: activeTab,
                              subject: subj.slug,
                              paper: paper.id,
                            });
                          }}
                          className={`w-full text-left p-2 rounded-xl transition-all flex items-center gap-2.5 cursor-pointer group border ${
                            isSelected ? "shadow-2xs font-bold" : "hover:bg-white/50 border-transparent"
                          }`}
                          style={{
                            backgroundColor: isSelected
                              ? "var(--reader-active-bg)"
                              : "transparent",
                            borderColor: isSelected
                              ? "var(--reader-link)"
                              : "transparent",
                            color: isSelected
                              ? "var(--reader-active-text)"
                              : "var(--reader-text)",
                            borderLeftWidth: isSelected ? "4px" : "1px",
                          }}
                        >
                          {/* Thumbnail preview */}
                          <div
                            className="relative w-7 h-10 rounded shrink-0 overflow-hidden border shadow-2xs bg-white"
                            style={{ borderColor: "var(--reader-border)" }}
                          >
                            {paper.thumb ? (
                              <Image
                                src={paper.thumb}
                                alt=""
                                fill
                                sizes="28px"
                                className="object-cover object-top"
                              />
                            ) : (
                              <div
                                className="w-full h-full flex items-center justify-center text-[9px] font-mono"
                                style={{
                                  backgroundColor: "var(--reader-table-head)",
                                  color: "var(--reader-muted)",
                                }}
                              >
                                DOC
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="text-xs truncate">{paper.label}</div>
                            <div className="text-[10px]" style={{ color: "var(--reader-muted)" }}>
                              {paper.pages?.length || 1} {paper.pages?.length === 1 ? "page" : "pages"}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Reading Width Controls */}
            <div className="pt-3 border-t mt-3" style={{ borderColor: "var(--reader-border)" }}>
              <span className="font-semibold text-[11px] uppercase tracking-wider block mb-1.5" style={{ color: "var(--reader-muted)" }}>
                Reading Width
              </span>
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg border text-xs" style={{ borderColor: "var(--reader-border)", backgroundColor: "var(--reader-table-head)" }}>
                <button
                  type="button"
                  onClick={() => handleWidthChange("standard")}
                  className={`py-1 rounded text-center font-semibold cursor-pointer transition-all ${contentWidth === "standard" ? "shadow-2xs font-bold" : "opacity-70 hover:opacity-100"}`}
                  style={{
                    backgroundColor: contentWidth === "standard" ? "var(--reader-link)" : "transparent",
                    color: contentWidth === "standard" ? "#ffffff" : "var(--reader-text)"
                  }}
                  title="Standard width (compact, comfortable reading)"
                >
                  Standard
                </button>
                <button
                  type="button"
                  onClick={() => handleWidthChange("wide")}
                  className={`py-1 rounded text-center font-semibold cursor-pointer transition-all ${contentWidth === "wide" ? "shadow-2xs font-bold" : "opacity-70 hover:opacity-100"}`}
                  style={{
                    backgroundColor: contentWidth === "wide" ? "var(--reader-link)" : "transparent",
                    color: contentWidth === "wide" ? "#ffffff" : "var(--reader-text)"
                  }}
                  title="Wide view (increase paper size)"
                >
                  Wide
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* ============================================================ */}
        {/* 2. MIDDLE COLUMN: MAIN READING CANVAS (STANDARD / WIDE)      */}
        {/* ============================================================ */}
        <main
          className={`flex-1 min-w-0 w-full transition-all duration-300 ${
            contentWidth === "wide"
              ? !isSidebarOpen
                ? "max-w-6xl xl:max-w-[1360px]"
                : "max-w-5xl xl:max-w-6xl"
              : "max-w-3xl xl:max-w-4xl mx-auto"
          }`}
          role="region"
          aria-label="Paper viewer"
        >
          {allPapers.length === 0 ? (
            <div
              className="py-16 text-center rounded-2xl border p-8 max-w-lg mx-auto shadow-xs backdrop-blur-xs"
              style={{
                backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.65)" : "var(--reader-surface)",
                borderColor: "var(--reader-border)",
              }}
            >
              <EmptyState
                title={`${
                  activeTab === "past" ? "Past questions" : "Model questions"
                } for this semester will be added soon.`}
                message="Curated exam papers and official model schemes are uploaded as soon as they are released."
              />
            </div>
          ) : !selectedPaper ? (
            <div
              className="py-16 text-center rounded-2xl border p-8 text-sm"
              style={{
                backgroundColor: "var(--reader-surface)",
                borderColor: "var(--reader-border)",
                color: "var(--reader-muted)",
              }}
            >
              Please choose a paper from the left panel.
            </div>
          ) : (
            <article
              className="rounded-2xl border p-6 sm:p-8 lg:p-10 shadow-xs backdrop-blur-[1.5px] transition-colors space-y-6"
              style={{
                backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.55)" : "var(--reader-surface)",
                borderColor: "var(--reader-border)",
              }}
            >
              {/* Top Row: Breadcrumbs, Syllabus Link & Year Pills */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 text-xs pb-3 border-b"
                style={{ borderColor: "var(--reader-border)" }}
              >
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1.5 font-medium"
                  style={{ color: "var(--reader-muted)" }}
                >
                  <Link href="/resources" className="hover:underline">
                    Resources
                  </Link>
                  <span>/</span>
                  <Link href="/resources/past-questions" className="hover:underline">
                    Past questions
                  </Link>
                  <span>/</span>
                  <span style={{ color: "var(--reader-link)" }}>{universityName}</span>
                  <span>/</span>
                  <span className="font-bold" style={{ color: "var(--reader-heading)" }}>
                    Semester {semesterNumber}
                  </span>
                </nav>

                <div className="flex items-center gap-2.5">
                  {/* Link to Official Syllabus */}
                  <Link
                    href={`/resources/syllabus?university=${universitySlug || "tu"}&semester=${semesterNumber}`}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold px-2.5 py-1 rounded-md border border-[var(--reader-border)] hover:bg-white/80 dark:hover:bg-slate-800 transition-colors shadow-2xs group"
                    style={{ color: "var(--reader-link)" }}
                    title={`Open Semester ${semesterNumber} Official Syllabus`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <span>View Syllabus</span>
                    <span className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true">&rarr;</span>
                  </Link>

                  {/* Quick year pills for this subject */}
                  {currentSubjectPapers.length > 1 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pl-2 border-l" style={{ borderColor: "var(--reader-border)" }}>
                      <span className="text-[11px] font-semibold" style={{ color: "var(--reader-muted)" }}>
                        Years:
                      </span>
                      {currentSubjectPapers.map((p) => {
                        const isPActive = p.id === selectedPaper.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              updateParams({
                                type: activeTab,
                                subject: p.subjectSlug,
                                paper: p.id,
                              })
                            }
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold border transition-all cursor-pointer ${
                              isPActive ? "shadow-2xs font-bold" : "opacity-75 hover:opacity-100"
                            }`}
                            style={{
                              backgroundColor: isPActive ? "var(--reader-link)" : "var(--reader-surface)",
                              borderColor: isPActive ? "var(--reader-link)" : "var(--reader-border)",
                              color: isPActive ? "#ffffff" : "var(--reader-text)",
                            }}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Paper Visible Heading (H1) & Right Action Icons */}
              <div>
                <span
                  className="text-[11px] font-bold uppercase tracking-[0.18em] block mb-1"
                  style={{ color: "var(--reader-link)" }}
                >
                  {universityName} &bull; Semester {semesterNumber}
                </span>

                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
                  <h1
                    className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight"
                    style={{ color: "var(--reader-heading)" }}
                  >
                    {selectedPaper.subjectName}
                  </h1>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    {/* Width Toggle (Standard vs Wide) */}
                    <div
                      className="inline-flex items-center p-0.5 rounded-lg border text-xs font-semibold"
                      style={{
                        backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.8)" : "var(--reader-table-head)",
                        borderColor: "var(--reader-border)",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleWidthChange("standard")}
                        className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 text-xs ${
                          contentWidth === "standard"
                            ? "shadow-2xs font-bold"
                            : "opacity-70 hover:opacity-100"
                        }`}
                        style={{
                          backgroundColor: contentWidth === "standard" ? "var(--reader-link)" : "transparent",
                          color: contentWidth === "standard" ? "#ffffff" : "var(--reader-text)",
                        }}
                        title="Standard size (comfortable, proportional reading)"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M7 12h10M9 18h6" />
                        </svg>
                        <span>Standard</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleWidthChange("wide")}
                        className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 text-xs ${
                          contentWidth === "wide"
                            ? "shadow-2xs font-bold"
                            : "opacity-70 hover:opacity-100"
                        }`}
                        style={{
                          backgroundColor: contentWidth === "wide" ? "var(--reader-link)" : "transparent",
                          color: contentWidth === "wide" ? "#ffffff" : "var(--reader-text)",
                        }}
                        title="Wide view (increase paper size)"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                        <span>Wide</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSuggestModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-all cursor-pointer shadow-2xs hover:opacity-90"
                      style={{
                        backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.8)" : "var(--reader-surface)",
                        borderColor: "var(--reader-border)",
                        color: "var(--reader-link)",
                      }}
                      title="Suggest edit or report paper issue"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      <span>Suggest edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer"
                      style={{
                        backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.8)" : "var(--reader-surface)",
                        borderColor: "var(--reader-border)",
                        color: "var(--reader-muted)",
                      }}
                      title="Share link to this paper"
                    >
                      {copied ? (
                        <span className="font-bold" style={{ color: "var(--reader-link)" }}>✓ Copied!</span>
                      ) : (
                        <>
                          <span aria-hidden="true">🔗</span>
                          <span>Share</span>
                        </>
                      )}
                    </button>

                    <span
                      className="text-[11px] font-bold px-2.5 py-1 rounded-md border"
                      style={{
                        backgroundColor: "var(--reader-table-head)",
                        borderColor: "var(--reader-border)",
                        color: "var(--reader-muted)",
                      }}
                    >
                      Tap page to zoom
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm font-medium mt-1" style={{ color: "var(--reader-muted)" }}>
                  {selectedPaper.label} &bull; {selectedPaper.pages?.length || 1}{" "}
                  {selectedPaper.pages?.length === 1 ? "Page" : "Pages"} &bull; Verified Board Exam Paper
                </p>
              </div>

              {/* Stacked Vertical Portrait Pages */}
              <div className="space-y-8 select-none">
                {(selectedPaper.pages || []).map((page, index) => {
                  const pageNum = index + 1;
                  const totalPages = selectedPaper.pages.length;
                  const altText = `${universityName} BBA Semester ${semesterNumber}, ${selectedPaper.subjectName}, ${selectedPaper.label}, page ${pageNum}`;

                  return (
                    <div
                      key={page.src}
                      className={`rounded-2xl border shadow-xs hover:shadow-md transition-all overflow-hidden group cursor-zoom-in ${
                        contentWidth === "wide" ? "w-full" : "max-w-[760px] mx-auto"
                      }`}
                      style={{
                        backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.85)" : "var(--reader-surface)",
                        borderColor: "var(--reader-border)",
                      }}
                      onClick={() => openViewer(index)}
                      onContextMenu={handleContextMenu}
                    >
                      {/* Header label for each page */}
                      <div
                        className="px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold"
                        style={{
                          backgroundColor: "var(--reader-table-head)",
                          borderColor: "var(--reader-border)",
                          color: "var(--reader-muted)",
                        }}
                      >
                        <span>
                          Page {pageNum} of {totalPages}
                        </span>
                        <span
                          className="transition-colors text-[11px] flex items-center gap-1 group-hover:underline"
                          style={{ color: "var(--reader-link)" }}
                        >
                          Click to enlarge
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"
                            />
                          </svg>
                        </span>
                      </div>

                      {/* Paper Page Image */}
                      <div
                        className="relative w-full flex items-center justify-center p-3 sm:p-6 bg-white/70 dark:bg-black/30 paper-page-image"
                        style={{
                          userSelect: "none",
                          WebkitUserSelect: "none",
                          WebkitTouchCallout: "none",
                        }}
                      >
                        <Image
                          src={page.src}
                          alt={altText}
                          width={page.width || 720}
                          height={page.height || 1019}
                          loading={index === 0 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                          onContextMenu={handleContextMenu}
                          className="w-full h-auto max-w-full rounded-md shadow-xs object-contain pointer-events-none"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Prev / Next Paper Buttons & Source Note */}
              <div className="pt-6 border-t space-y-6" style={{ borderColor: "var(--reader-border)" }}>
                <div className="flex items-center justify-between gap-4">
                  {currentPaperIndex > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        const prev = allPapers[currentPaperIndex - 1];
                        updateParams({
                          type: activeTab,
                          subject: prev.subjectSlug,
                          paper: prev.id,
                        });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs hover:opacity-80"
                      style={{
                        backgroundColor: "var(--reader-surface)",
                        borderColor: "var(--reader-border)",
                        color: "var(--reader-heading)",
                      }}
                    >
                      &larr; Previous paper
                    </button>
                  ) : (
                    <div />
                  )}

                  {currentPaperIndex >= 0 && currentPaperIndex < allPapers.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = allPapers[currentPaperIndex + 1];
                        updateParams({
                          type: activeTab,
                          subject: next.subjectSlug,
                          paper: next.id,
                        });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="px-4 py-2.5 rounded-xl text-white text-xs font-bold transition-opacity hover:opacity-90 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      style={{ backgroundColor: "var(--reader-link)" }}
                    >
                      Next paper &rarr;
                    </button>
                  )}
                </div>

                {/* Academic Source Note */}
                <div
                  className="p-4 rounded-xl border text-xs leading-relaxed text-center"
                  style={{
                    backgroundColor: "var(--reader-surface)",
                    borderColor: "var(--reader-border)",
                    color: "var(--reader-muted)",
                  }}
                >
                  {SOURCE_NOTE}
                </div>
              </div>
            </article>
          )}
        </main>
      </div>

      {/* Floating Mobile Papers Button */}
      <button
        type="button"
        onClick={() => setMobileDrawerOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-40 text-white px-3.5 py-2.5 rounded-full shadow-xl text-xs font-bold flex items-center gap-2 cursor-pointer active:scale-95 border border-white/20"
        style={{ backgroundColor: "var(--reader-link)" }}
        aria-label="Open Papers Index"
      >
        <span className="text-sm" aria-hidden="true">
          ≡
        </span>
        <span>Papers ({allPapers.length})</span>
      </button>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end lg:hidden animate-fadeIn"
        >
          <div
            className="w-full max-w-xs h-full p-5 overflow-y-auto shadow-2xl flex flex-col justify-between"
            style={{
              backgroundColor: "var(--reader-bg)",
              color: "var(--reader-text)",
            }}
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b mb-3" style={{ borderColor: "var(--reader-border)" }}>
                <div className="font-serif font-bold text-base" style={{ color: "var(--reader-heading)" }}>
                  Papers Index
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Mobile Quick Link to Syllabus */}
              <Link
                href={`/resources/syllabus?university=${universitySlug || "tu"}&semester=${semesterNumber}`}
                className="w-full mb-4 py-2 px-3 rounded-lg border border-[var(--reader-border)] hover:border-slate-400 bg-white/70 dark:bg-slate-900/60 text-xs font-semibold flex items-center justify-between shadow-2xs"
                style={{ color: "var(--reader-heading)" }}
              >
                <span className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <span>Semester {semesterNumber} Syllabus</span>
                </span>
                <span aria-hidden="true">&rarr;</span>
              </Link>

              {/* Mobile Subject/Paper list */}
              <div className="space-y-4">
                {subjects.map((subj) => (
                  <div key={subj.slug} className="space-y-1">
                    <div className="text-xs font-bold px-2 py-1" style={{ color: "var(--reader-heading)" }}>
                      {subj.name}
                    </div>
                    <div className="space-y-1 pl-1">
                      {(subj.papers || []).map((paper) => {
                        const isSelected = selectedPaper?.id === paper.id;
                        return (
                          <button
                            key={paper.id}
                            type="button"
                            onClick={() => {
                              updateParams({
                                type: activeTab,
                                subject: subj.slug,
                                paper: paper.id,
                              });
                              setMobileDrawerOpen(false);
                            }}
                            className={`w-full text-left p-2 rounded-xl text-xs font-medium cursor-pointer ${
                              isSelected ? "font-bold shadow-2xs" : "opacity-80"
                            }`}
                            style={{
                              backgroundColor: isSelected ? "var(--reader-active-bg)" : "transparent",
                              color: isSelected ? "var(--reader-active-text)" : "var(--reader-text)",
                            }}
                          >
                            {paper.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

              {/* Mobile Reading Width */}
              <div className="pt-3 border-t mt-4 space-y-2" style={{ borderColor: "var(--reader-border)" }}>
                <div className="text-xs font-bold" style={{ color: "var(--reader-heading)" }}>
                  Reading Width
                </div>
                <div className="flex gap-2">
                  {[
                    { key: "standard", label: "Standard" },
                    { key: "wide", label: "Wide" },
                  ].map((wOpt) => (
                    <button
                      key={wOpt.key}
                      type="button"
                      onClick={() => handleWidthChange(wOpt.key)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-all"
                      style={{
                        backgroundColor: contentWidth === wOpt.key ? "var(--reader-link)" : "var(--reader-surface)",
                        borderColor: "var(--reader-border)",
                        color: contentWidth === wOpt.key ? "#ffffff" : "var(--reader-text)",
                      }}
                    >
                      {wOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Controls */}
              <div className="pt-3 border-t mt-4 space-y-2" style={{ borderColor: "var(--reader-border)" }}>
                <div className="text-xs font-bold" style={{ color: "var(--reader-heading)" }}>
                  Theme
                </div>
              <div className="flex gap-2">
                {[
                  { key: "light", label: "Paper" },
                  { key: "sepia", label: "Sepia" },
                  { key: "dark", label: "Dark" },
                ].map((th) => (
                  <button
                    key={th.key}
                    type="button"
                    onClick={() => setColorMode(th.key)}
                    className="flex-1 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
                    style={{
                      backgroundColor: colorMode === th.key ? "var(--reader-link)" : "var(--reader-surface)",
                      borderColor: "var(--reader-border)",
                      color: colorMode === th.key ? "#ffffff" : "var(--reader-text)",
                    }}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN ZOOM VIEWER MODAL (Lazily Loaded) */}
      <PaperZoomViewer
        isOpen={viewerOpen}
        onClose={closeViewer}
        selectedPaper={selectedPaper}
        viewerPageIndex={viewerPageIndex}
        setViewerPageIndex={setViewerPageIndex}
        zoomLevel={zoomLevel}
        setZoomLevel={setZoomLevel}
        handleContextMenu={handleContextMenu}
      />
    </div>
  );
}
