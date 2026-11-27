"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { getResources, getPapersSummary, isSafeHttpUrl, normalizeResourceUrl } from "@/lib/api";
import { UNIVERSITIES } from "@/constants/universities";
import ResourceFilterPanel from "@/components/resources/ResourceFilterPanel";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import papersManifest from "@/data/papers.manifest.json";
import { mergeSummaryCounts } from "@/lib/papersMerge";

const SEARCH_DEBOUNCE_MS = 300;

const UNIVERSITY_SHORT_TO_SLUG = {
  tu: "tribhuvan-university",
  "tribhuvan-university": "tribhuvan-university",
  pu: "pokhara-university",
  "pokhara-university": "pokhara-university",
  ku: "kathmandu-university",
  "kathmandu-university": "kathmandu-university",
  purbanchal: "purbanchal-university",
  "pu-east": "purbanchal-university",
  "purbanchal-university": "purbanchal-university",
};

const UNIVERSITY_SLUG_TO_SHORT = {
  "tribhuvan-university": "tu",
  "pokhara-university": "pu",
  "kathmandu-university": "ku",
  "purbanchal-university": "purbanchal",
};

/**
 * TU BBA Semester Syllabus Catalog
 * Direct links provided by user for Tribhuvan University BBA curriculum (Semesters 1 - 8).
 * Respective book/curriculum covers from public/covers/.
 */
const TU_SEMESTER_SYLLABUS_CATALOG = [
  {
    id: "tu-syllabus-sem-1",
    name: "Semester 1",
    semester: 1,
    cover: "/covers/tu/syllabus/semester-1-syllabus.webp",
    url: "https://drive.google.com/file/d/1SXvcPO7Kh3Nk0TxNs0kXJWXHLhGk0gUe/view?usp=drivesdk",
  },
  {
    id: "tu-syllabus-sem-2",
    name: "Semester 2",
    semester: 2,
    cover: "/covers/tu/syllabus/semester-2-syllabus.webp",
    url: "https://drive.google.com/file/d/1XumJZ3l1LqeQ750YiGVJYwIm57fzOocv/view?usp=drivesdk",
  },
  {
    id: "tu-syllabus-sem-3",
    name: "Semester 3",
    semester: 3,
    cover: "/covers/tu/syllabus/semester-3-syllabus.webp",
    url: "https://drive.google.com/file/d/11DVMq-AIyBb3zOAVeyKHpn6Rmn-FC_TQ/view?usp=drive_link",
  },
  {
    id: "tu-syllabus-sem-4",
    name: "Semester 4",
    semester: 4,
    cover: "/covers/tu/syllabus/semester-4-syllabus.webp",
    url: "https://drive.google.com/file/d/1yC3oQzak2HY8M4PrCuAVKplq_2aFQsBA/view?usp=drivesdk",
  },
  {
    id: "tu-syllabus-sem-5",
    name: "Semester 5",
    semester: 5,
    cover: "/covers/tu/syllabus/semester-5-syllabus.webp",
    url: "https://drive.google.com/file/d/1TwxI6Y-zSr7fKVG0Lb1e1HO1c5Xfr7wy/view?usp=drivesdk",
  },
  {
    id: "tu-syllabus-sem-6",
    name: "Semester 6",
    semester: 6,
    cover: "/covers/tu/syllabus/semester-6-syllabus.webp",
    url: "https://drive.google.com/file/d/1oZ5kSlWPFmv9eiUQY7qrwledJV1DSJ_F/view?usp=drivesdk",
  },
  {
    id: "tu-syllabus-sem-7",
    name: "Semester 7",
    semester: 7,
    cover: "/covers/tu/syllabus/semester-7-syllabus.webp",
    url: "https://drive.google.com/file/d/11keoSS4qSVqadcJ98EPziR2Wu92sBWed/view?usp=drivesdk",
  },
  {
    id: "tu-syllabus-sem-8",
    name: "Semester 8",
    semester: 8,
    cover: "/covers/tu/syllabus/semester-8-syllabus.webp",
    url: "https://drive.google.com/file/d/1oEphm-2quiRAXDSXyhJr-yA7l_sfnixS/view?usp=drivesdk",
  },
];

/**
 * TU BBA Semester Questions Catalog
 * Features bespoke high-impact academic volume covers explicitly marking Semesters 1 - 8.
 */
const TU_SEMESTER_PAST_QUESTIONS_CATALOG = [
  {
    id: "tu-pq-sem-1",
    name: "Semester 1",
    semester: 1,
    cover: "/covers/tu/questions/semester-1-cover.webp",
    url: "https://drive.google.com/file/d/1SXvcPO7Kh3Nk0TxNs0kXJWXHLhGk0gUe/view?usp=drivesdk",
  },
  {
    id: "tu-pq-sem-2",
    name: "Semester 2",
    semester: 2,
    cover: "/covers/tu/questions/semester-2-cover.webp",
    url: "https://drive.google.com/file/d/1XumJZ3l1LqeQ750YiGVJYwIm57fzOocv/view?usp=drivesdk",
  },
  {
    id: "tu-pq-sem-3",
    name: "Semester 3",
    semester: 3,
    cover: "/covers/tu/questions/semester-3-cover.webp",
    url: "https://drive.google.com/file/d/11DVMq-AIyBb3zOAVeyKHpn6Rmn-FC_TQ/view?usp=drive_link",
  },
  {
    id: "tu-pq-sem-4",
    name: "Semester 4",
    semester: 4,
    cover: "/covers/tu/questions/semester-4-cover.webp",
    url: "https://drive.google.com/file/d/1yC3oQzak2HY8M4PrCuAVKplq_2aFQsBA/view?usp=drivesdk",
  },
  {
    id: "tu-pq-sem-5",
    name: "Semester 5",
    semester: 5,
    cover: "/covers/tu/questions/semester-5-cover.webp",
    url: "https://drive.google.com/file/d/1TwxI6Y-zSr7fKVG0Lb1e1HO1c5Xfr7wy/view?usp=drivesdk",
  },
  {
    id: "tu-pq-sem-6",
    name: "Semester 6",
    semester: 6,
    cover: "/covers/tu/questions/semester-6-cover.webp",
    url: "https://drive.google.com/file/d/1oZ5kSlWPFmv9eiUQY7qrwledJV1DSJ_F/view?usp=drivesdk",
  },
  {
    id: "tu-pq-sem-7",
    name: "Semester 7",
    semester: 7,
    cover: "/covers/tu/questions/semester-7-cover.webp",
    url: "https://drive.google.com/file/d/11keoSS4qSVqadcJ98EPziR2Wu92sBWed/view?usp=drivesdk",
  },
  {
    id: "tu-pq-sem-8",
    name: "Semester 8",
    semester: 8,
    cover: "/covers/tu/questions/semester-8-cover.webp",
    url: "https://drive.google.com/file/d/1oEphm-2quiRAXDSXyhJr-yA7l_sfnixS/view?usp=drivesdk",
  },
];

export default function ResourceBrowser({
  type = "syllabus",
  title = "Syllabus",
  itemLabel = "Syllabus",
  initialResources = [],
  initialPapersSummary = null,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read URL query parameters
  const urlUniParam = searchParams.get("university") || "";
  const selectedSemester = searchParams.get("semester") || "";
  const urlSearch = searchParams.get("search") || "";

  // Resolved University Object
  const selectedUniObj = useMemo(() => {
    if (!urlUniParam) return null;
    const lower = urlUniParam.toLowerCase().trim();
    const resolvedSlug = UNIVERSITY_SHORT_TO_SLUG[lower] || lower;
    return UNIVERSITIES.find((u) => u.slug === resolvedSlug) || null;
  }, [urlUniParam]);

  // Local debounced search input
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [apiResources, setApiResources] = useState(initialResources);
  const [papersSummary, setPapersSummary] = useState(initialPapersSummary);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  // Synchronize papers summary for active university in past questions mode
  useEffect(() => {
    if (type !== "past_question") return;
    const targetUniSlug = selectedUniObj?.slug || "tribhuvan-university";

    // If initial summary matches the target, retain it
    if (papersSummary?.university === targetUniSlug) {
      return;
    }

    let active = true;
    async function loadSummary() {
      const res = await getPapersSummary(targetUniSlug);
      if (active && res.data) {
        setPapersSummary(res.data);
      }
    }

    loadSummary();
    return () => {
      active = false;
    };
  }, [selectedUniObj, type, papersSummary?.university]);

  // URL state updater helper
  const updateUrl = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, val]) => {
        if (val === null || val === undefined || val === "") {
          params.delete(key);
        } else if (key === "university") {
          const short = UNIVERSITY_SLUG_TO_SHORT[val] || val;
          params.set(key, short);
        } else {
          params.set(key, String(val));
        }
      });

      const qs = params.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      router.push(target, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  // Debounce search input by 300 ms
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlSearch) return;

    const timer = setTimeout(() => {
      updateUrl({ search: trimmed });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateUrl]);

  // Fetch real resources if endpoint has items
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setIsLoading(true);
      setFetchError(null);

      const apiType = type === "syllabus" ? "syllabus" : undefined;

      const res = await getResources(
        {
          type: apiType,
          university: selectedUniObj?.slug || undefined,
          semester: selectedSemester || undefined,
          search: urlSearch || undefined,
          limit: 50,
        },
        { signal: controller.signal },
      );

      if (controller.signal.aborted) return;

      if (!res.error && Array.isArray(res.data) && res.data.length > 0) {
        setApiResources(res.data);
      } else {
        setApiResources([]);
      }
      setIsLoading(false);
    }

    loadData();

    return () => controller.abort();
  }, [selectedUniObj, selectedSemester, urlSearch, type]);

  // Catalog items: TU Semesters 1 to 8
  const baseCatalog = useMemo(() => {
    return type === "past_question"
      ? TU_SEMESTER_PAST_QUESTIONS_CATALOG
      : TU_SEMESTER_SYLLABUS_CATALOG;
  }, [type]);

  // Filter items matching the e-commerce product catalog:
  // MERGE database resources with static catalog entries, de-duplicated by normalized URL (database wins)
  const displayedItems = useMemo(() => {
    // 1. Format database resources and apply active semester & search filters
    const rawDb = (apiResources || []).filter((item) => {
      if (type === "past_question") {
        return item.type === "past_paper" || item.type === "model_paper";
      }
      return item.type === "syllabus";
    });

    const dbItems = rawDb
      .map((item) => {
        const sem = item.subject?.semester || item.semester || 1;
        const defaultCover =
          type === "past_question"
            ? `/covers/tu/questions/semester-${sem}-cover.webp`
            : `/covers/tu/syllabus/semester-${sem}-syllabus.webp`;
        return {
          id: String(item.id),
          name: item.title || `Semester ${sem}`,
          semester: sem,
          cover: baseCatalog.find((c) => c.semester === sem)?.cover || defaultCover,
          url: item.url,
          type: item.type,
          year: item.year,
          subject: item.subject,
          isFromDb: true,
        };
      })
      .filter((item) => {
        // Semester filter
        if (selectedSemester && String(item.semester) !== selectedSemester) {
          return false;
        }
        // Search filter
        if (urlSearch) {
          const q = urlSearch.toLowerCase().trim();
          const numMatch = q.match(/\b([1-8])\b/) || q.match(/([1-8])/);
          const targetNum = numMatch ? parseInt(numMatch[1], 10) : null;

          const matchesName = item.name.toLowerCase().includes(q);
          const matchesNum = targetNum !== null && item.semester === targetNum;
          if (!matchesName && !matchesNum) return false;
        }
        return true;
      });

    // 2. Set of normalized URLs from the database (database wins)
    const dbNormalizedUrls = new Set(
      dbItems.map((item) => normalizeResourceUrl(item.url)).filter(Boolean),
    );

    // 3. Static catalog entries: only apply for Tribhuvan University (or when no university filter is set)
    let staticItems = [];
    if (!selectedUniObj || selectedUniObj.slug === "tribhuvan-university") {
      staticItems = baseCatalog
        .filter((item) => {
          // Semester filter
          if (selectedSemester && String(item.semester) !== selectedSemester) {
            return false;
          }
          // Search filter
          if (urlSearch) {
            const q = urlSearch.toLowerCase().trim();
            const numMatch = q.match(/\b([1-8])\b/) || q.match(/([1-8])/);
            const targetNum = numMatch ? parseInt(numMatch[1], 10) : null;

            const matchesName = item.name.toLowerCase().includes(q);
            const matchesNum = targetNum !== null && item.semester === targetNum;
            if (!matchesName && !matchesNum) return false;
          }
          return true;
        })
        .filter((item) => {
          // De-duplicate: If database already has an entry with the same normalized URL, skip static entry
          return !dbNormalizedUrls.has(normalizeResourceUrl(item.url));
        });
    }

    // 4. Combine database items and non-duplicated static items
    const merged = [...dbItems, ...staticItems];

    // 5. Keep consistent ordering: by semester ascending, then name
    merged.sort((a, b) => {
      if (a.semester !== b.semester) return a.semester - b.semester;
      return (a.name || "").localeCompare(b.name || "");
    });

    return merged;
  }, [apiResources, baseCatalog, selectedUniObj, selectedSemester, urlSearch, type]);

  const handleSelectUniversity = useCallback(
    (uniSlug) => {
      updateUrl({ university: uniSlug });
    },
    [updateUrl],
  );

  const handleSelectSemester = useCallback(
    (semStr) => {
      updateUrl({ semester: semStr });
    },
    [updateUrl],
  );

  const handleReset = useCallback(() => {
    setSearchInput("");
    updateUrl({ university: "", semester: "", search: "" });
    setMobileDrawerOpen(false);
  }, [updateUrl]);

  const activeFilterCount =
    (selectedUniObj ? 1 : 0) + (selectedSemester ? 1 : 0) + (urlSearch ? 1 : 0);

  const activeUniSlug = selectedUniObj ? selectedUniObj.slug : "tribhuvan-university";
  const activeUniShort = UNIVERSITY_SLUG_TO_SHORT[activeUniSlug] || "tu";
  const staticUniData =
    papersManifest?.universities?.[activeUniShort] ||
    papersManifest?.universities?.[activeUniSlug];

  const mergedCountsBySem = useMemo(() => {
    return mergeSummaryCounts(staticUniData, papersSummary);
  }, [staticUniData, papersSummary]);

  return (
    <main className="bg-white min-h-screen text-slate-900 py-8 sm:py-12 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ============================================================== */}
        {/* TOP HEADER: BREADCRUMB & HERO                                  */}
        {/* Only title as requested, no unnecessary descriptive subtitle  */}
        {/* ============================================================== */}
        <div className="mb-8 sm:mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                Explore All {itemLabel}
              </h1>
            </div>

            {/* Search Input Bar (Matching Catalog Search in reference) */}
            <div className="relative w-full sm:w-72 md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
                </svg>
              </div>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                maxLength={100}
                placeholder="What are you looking for?"
                aria-label={`Search ${itemLabel}`}
                className="w-full pl-10 pr-9 py-2.5 bg-[#F7F7F8] hover:bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#12264F] transition-all"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    updateUrl({ search: "" });
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Filter Toggle Button */}
        <div className="lg:hidden mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F7F7F8] border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4 text-slate-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h18m-14 7.5h10m-7 7.5h4" />
            </svg>
            <span>Filter Catalog</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#12264F] text-white text-[11px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-[#12264F] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* ============================================================== */}
        {/* MAIN LAYOUT: LEFT SIDEBAR FILTERS + RIGHT PRODUCT GRID         */}
        {/* ============================================================== */}
        <div className="flex flex-col lg:flex-row items-start gap-8 xl:gap-10">
          {/* DESKTOP SIDEBAR FILTER */}
          <div className="hidden lg:block">
            <ResourceFilterPanel
              selectedUniversity={selectedUniObj ? selectedUniObj.slug : ""}
              selectedSemester={selectedSemester}
              onSelectUniversity={handleSelectUniversity}
              onSelectSemester={handleSelectSemester}
              onResetFilters={handleReset}
              totalResultsCount={displayedItems.length}
            />
          </div>

          {/* MAIN PRODUCT CATALOG SHOWCASE GRID */}
          <main className="flex-1 w-full min-w-0" role="region" aria-label="Catalog items">
            {/* Active Filter Chips & Result Counter */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                {selectedUniObj && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-800">
                    <span>{selectedUniObj.name}</span>
                    <button
                      type="button"
                      onClick={() => updateUrl({ university: "" })}
                      className="text-slate-400 hover:text-slate-700 font-bold ml-0.5 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                )}

                {selectedSemester && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-800">
                    <span>Semester {selectedSemester}</span>
                    <button
                      type="button"
                      onClick={() => updateUrl({ semester: "" })}
                      className="text-slate-400 hover:text-slate-700 font-bold ml-0.5 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                )}

                {urlSearch && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-800">
                    <span>&ldquo;{urlSearch}&rdquo;</span>
                    <button
                      type="button"
                      onClick={() => updateUrl({ search: "" })}
                      className="text-slate-400 hover:text-slate-700 font-bold ml-0.5 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                )}

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer ml-1"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <span className="text-xs font-semibold text-slate-500">
                Showing <strong className="text-slate-900">{displayedItems.length}</strong> items
              </span>
            </div>

            {/* Error State */}
            {fetchError ? (
              <div className="mb-6">
                <ErrorState message={fetchError} onRetry={() => updateUrl({})} />
              </div>
            ) : displayedItems.length === 0 ? (
              <div className="py-12 bg-white rounded-2xl border border-slate-200/90 p-8 text-center max-w-lg mx-auto">
                {selectedUniObj && selectedUniObj.slug !== "tribhuvan-university" ? (
                  <EmptyState
                    title={`${itemLabel} for ${selectedUniObj.name} are not available yet. They will be added soon.`}
                    message={`Official curriculum documents and resources are currently available for Tribhuvan University (TU). ${itemLabel} for other universities will be added soon.`}
                    action={
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleSelectUniversity("tribhuvan-university")}
                          className="px-5 py-2.5 rounded-xl bg-[#12264F] hover:bg-[#0E1E45] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                        >
                          View Tribhuvan University
                        </button>
                        <button
                          type="button"
                          onClick={handleReset}
                          className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      </div>
                    }
                  />
                ) : (
                  <EmptyState
                    title={`No ${itemLabel.toLowerCase()} matched your filter criteria`}
                    message="Try clearing your semester or search filter to explore all semesters."
                    action={
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-5 py-2.5 rounded-xl bg-[#12264F] hover:bg-[#0E1E45] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                      >
                        Reset All Filters
                      </button>
                    }
                  />
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {displayedItems.map((item) => {
                  const hasSafeUrl = isSafeHttpUrl(item.url);
                  const semKey = String(item.semester);
                  const semCounts = mergedCountsBySem[semKey] || { past: 0, model: 0, total: 0 };
                  const pastCount = semCounts.past;
                  const modelCount = semCounts.model;
                  const totalCount = semCounts.total;
                  const hasContent = totalCount > 0;

                  return (
                    <div
                      key={item.id}
                      className="group relative flex flex-col justify-between bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden"
                    >
                      <div>
                        {/* ==================================================== */}
                        {/* 1. TOP PREVIEW CONTAINER                            */}
                        {/* Clean slate background with centered cover image     */}
                        {/* ==================================================== */}
                        <div className="relative w-full h-52 bg-[#F7F7F8] p-5 flex items-center justify-center overflow-hidden">
                          <div className="relative w-28 sm:w-32 h-36 sm:h-40 drop-shadow-md group-hover:scale-105 transition-transform duration-300 select-none">
                            <Image
                              src={item.cover}
                              alt={item.name}
                              fill
                              className="object-cover rounded-md shadow-md border border-slate-200/60"
                              sizes="140px"
                            />
                          </div>
                        </div>

                        {/* ==================================================== */}
                        {/* 2. CARD BODY: ONLY TITLE (Clean & clutter-free)      */}
                        {/* ==================================================== */}
                        <div className="p-5 text-center">
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#12264F] transition-colors leading-snug">
                            {item.name}
                          </h3>
                          {item.isFromDb ? (
                            <p className="text-xs text-slate-500 font-medium mt-1">
                              {item.type === "model_paper"
                                ? "Model Question Paper"
                                : item.type === "past_paper"
                                ? "Past Question Paper"
                                : "Official Syllabus"}
                              {item.year ? ` • ${item.year}` : ""}
                            </p>
                          ) : type === "past_question" && hasContent ? (
                            <p className="text-xs text-slate-500 font-medium mt-1">
                              {pastCount > 0 ? `${pastCount} question paper${pastCount > 1 ? "s" : ""}` : ""}
                              {pastCount > 0 && modelCount > 0 ? ", " : ""}
                              {modelCount > 0 ? `${modelCount} model paper${modelCount > 1 ? "s" : ""}` : ""}
                            </p>
                          ) : type === "syllabus" ? (
                            <p className="text-xs text-slate-500 font-medium mt-1">
                              Official Curriculum &amp; Lecture Scheme
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {/* ==================================================== */}
                      {/* 3. CARD FOOTER: ACTION BUTTON & QUICK CROSS-LINK    */}
                      {/* ==================================================== */}
                      <div className="p-5 pt-0 flex flex-col gap-2">
                        {item.isFromDb && hasSafeUrl ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-resource-id={item.id}
                            className="w-full py-2.5 px-3 rounded-xl bg-[#12264F] hover:bg-[#0E1E45] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs group-hover:shadow-md cursor-pointer"
                          >
                            <span>Open {itemLabel}</span>
                            <span aria-hidden="true">&rarr;</span>
                          </a>
                        ) : type === "past_question" ? (
                          hasContent ? (
                            <Link
                              href={`/resources/past-questions/${activeUniShort}/semester-${item.semester}`}
                              className="w-full py-2.5 px-3 rounded-xl bg-[#12264F] hover:bg-[#0E1E45] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs group-hover:shadow-md cursor-pointer"
                            >
                              <span>Open {itemLabel}</span>
                              <span aria-hidden="true">&rarr;</span>
                            </Link>
                          ) : hasSafeUrl ? (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-resource-id={item.id}
                              className="w-full py-2.5 px-3 rounded-xl bg-[#12264F] hover:bg-[#0E1E45] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs group-hover:shadow-md cursor-pointer"
                            >
                              <span>Open {itemLabel}</span>
                              <span aria-hidden="true">&rarr;</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              className="w-full py-2.5 px-3 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed border border-slate-200/60"
                            >
                              <span>Coming soon</span>
                            </button>
                          )
                        ) : hasSafeUrl ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-resource-id={item.id}
                            className="w-full py-2.5 px-3 rounded-xl bg-[#12264F] hover:bg-[#0E1E45] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs group-hover:shadow-md cursor-pointer"
                          >
                            <span>Open {itemLabel}</span>
                            <span aria-hidden="true">&rarr;</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              alert(`Opening ${item.name}`);
                            }}
                            className="w-full py-2.5 px-3 rounded-xl bg-[#12264F] hover:bg-[#0E1E45] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs group-hover:shadow-md cursor-pointer"
                          >
                            <span>Open {itemLabel}</span>
                            <span aria-hidden="true">&rarr;</span>
                          </button>
                        )}

                        {/* Quick cross-navigation between Syllabus and Question Papers */}
                        {type === "syllabus" && item.semester ? (
                          <Link
                            href={`/resources/past-questions/${
                              selectedUniObj?.slug === "tribhuvan-university" || !selectedUniObj
                                ? "tu"
                                : selectedUniObj.shortCode?.toLowerCase() || "tu"
                            }/semester-${item.semester}`}
                            className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100/90 text-slate-700 hover:text-[#12264F] border border-slate-200/90 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-2xs group/link"
                            title={`View Semester ${item.semester} Question Papers`}
                          >
                            <svg
                              className="w-3.5 h-3.5 text-slate-400 group-hover/link:text-[#12264F] transition-colors"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                            <span>Question Papers</span>
                            <span aria-hidden="true" className="group-hover/link:translate-x-0.5 transition-transform">&rarr;</span>
                          </Link>
                        ) : type === "past_question" && item.semester ? (
                          <Link
                            href={`/resources/syllabus?university=${
                              selectedUniObj
                                ? selectedUniObj.slug === "tribhuvan-university"
                                  ? "tu"
                                  : selectedUniObj.slug
                                : "tu"
                            }&semester=${item.semester}`}
                            className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100/90 text-slate-700 hover:text-[#12264F] border border-slate-200/90 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-2xs group/link"
                            title={`View Semester ${item.semester} Course Syllabus`}
                          >
                            <svg
                              className="w-3.5 h-3.5 text-slate-400 group-hover/link:text-[#12264F] transition-colors"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                              />
                            </svg>
                            <span>Course Syllabus</span>
                            <span aria-hidden="true" className="group-hover/link:translate-x-0.5 transition-transform">&rarr;</span>
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MOBILE FILTER BOTTOM SHEET DRAWER                              */}
      {/* ============================================================== */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer content */}
          <div className="fixed inset-x-0 bottom-0 max-h-[85vh] bg-white rounded-t-2xl shadow-xl flex flex-col z-10 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Filter Catalog</h2>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              <ResourceFilterPanel
                selectedUniversity={selectedUniObj ? selectedUniObj.slug : ""}
                selectedSemester={selectedSemester}
                onSelectUniversity={(slug) => {
                  handleSelectUniversity(slug);
                  setMobileDrawerOpen(false);
                }}
                onSelectSemester={(sem) => {
                  handleSelectSemester(sem);
                  setMobileDrawerOpen(false);
                }}
                onResetFilters={handleReset}
                totalResultsCount={displayedItems.length}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
