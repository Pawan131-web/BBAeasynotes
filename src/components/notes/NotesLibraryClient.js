"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSubjects, isValidSlug } from "@/lib/api";
import { SUBJECT_DOMAINS } from "@/constants/domains";
import BookSpineFilter from "@/components/notes/BookSpineFilter";
import NotesCard from "@/components/notes/NotesCard";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const PAGE_LIMIT = 20;
const SEARCH_DEBOUNCE_MS = 300;
const ALLOWED_SORTS = new Set(["recommended", "files", "title"]);

function parseUniversityParam(raw) {
  if (!raw || raw === "all") return "";
  const trimmed = raw.trim().toLowerCase();
  return isValidSlug(trimmed) ? trimmed : "";
}

function parseSemesterParam(raw) {
  if (!raw || raw === "all") return "";
  const match = String(raw).trim().match(/\d+/);
  if (!match) return "";
  const num = Number(match[0]);
  return Number.isInteger(num) && num >= 1 && num <= 8 ? String(num) : "";
}

function parseDomainParam(raw) {
  if (!raw || raw === "all") return "";
  const trimmed = raw.trim();
  const matched = SUBJECT_DOMAINS.find(
    (d) => d.toLowerCase() === trimmed.toLowerCase(),
  );
  return matched || "";
}

function parseSearchParam(raw) {
  if (!raw) return "";
  let q = raw.trim();
  if (q.includes("-") && !q.includes(" ")) {
    q = q.replace(/-/g, " ");
  }
  return q.slice(0, 100);
}

function parseSortParam(raw) {
  if (!raw) return "recommended";
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === "popular") return "files";
  if (trimmed === "az") return "title";
  return ALLOWED_SORTS.has(trimmed) ? trimmed : "recommended";
}

function parsePageParam(raw) {
  if (!raw) return 1;
  const trimmed = String(raw).trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return 1;
  const num = Number(trimmed);
  return Number.isSafeInteger(num) && num >= 1 ? num : 1;
}

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set([1, totalPages, currentPage]);
  if (currentPage > 1) pages.add(currentPage - 1);
  if (currentPage < totalPages) pages.add(currentPage + 1);
  const sorted = Array.from(pages).sort((a, b) => a - b);

  const output = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      output.push("ellipsis-" + i);
    }
    output.push(sorted[i]);
  }
  return output;
}

export default function NotesLibraryClient({
  universities = [],
  universitiesError = null,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Derive canonical filter state directly from URL query string
  const selectedUniversity = parseUniversityParam(
    searchParams.get("university") || searchParams.get("uni"),
  );
  const selectedSemester = parseSemesterParam(
    searchParams.get("semester") || searchParams.get("sem"),
  );
  const selectedDomain = parseDomainParam(
    searchParams.get("domain") ||
      searchParams.get("cat") ||
      searchParams.get("category"),
  );
  const urlSearch = parseSearchParam(
    searchParams.get("search") || searchParams.get("q"),
  );
  const sortBy = parseSortParam(searchParams.get("sort"));
  const currentPage = parsePageParam(searchParams.get("page"));

  // Local input for 300ms debounced search; stays synced when URL changes (back/reset)
  const [searchInput, setSearchInput] = useState(urlSearch);
  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  // API fetch state
  const [subjects, setSubjects] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_LIMIT, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  // Helper to push updated query state to URL (preserves Back button & shareable URLs)
  const pushFilters = useCallback(
    (overrides, { scroll = false } = {}) => {
      const next = {
        university:
          overrides.university !== undefined
            ? overrides.university
            : selectedUniversity,
        semester:
          overrides.semester !== undefined ? overrides.semester : selectedSemester,
        domain:
          overrides.domain !== undefined ? overrides.domain : selectedDomain,
        search: overrides.search !== undefined ? overrides.search : urlSearch,
        sort: overrides.sort !== undefined ? overrides.sort : sortBy,
        page: overrides.page !== undefined ? overrides.page : 1,
      };

      const params = new URLSearchParams();
      if (next.university) params.set("university", next.university);
      if (next.semester) params.set("semester", next.semester);
      if (next.domain) params.set("domain", next.domain);
      if (next.search && next.search.trim()) {
        params.set("search", next.search.trim());
      }
      if (next.sort && next.sort !== "recommended") {
        params.set("sort", next.sort);
      }
      if (next.page && next.page > 1) {
        params.set("page", String(next.page));
      }

      const qs = params.toString();
      router.push(qs ? `/notes?${qs}` : "/notes", { scroll });
    },
    [router, selectedUniversity, selectedSemester, selectedDomain, urlSearch, sortBy],
  );

  // Debounce search input by 300ms before updating URL
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlSearch) return;

    const timer = setTimeout(() => {
      pushFilters({ search: trimmed, page: 1 });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, pushFilters]);

  // Fetch subjects from API whenever URL filters change; cancel in-flight request on change
  useEffect(() => {
    const controller = new AbortController();

    async function fetchLibrary() {
      setIsLoading(true);
      setError(null);

      const res = await getSubjects(
        {
          university: selectedUniversity || undefined,
          semester: selectedSemester || undefined,
          domain: selectedDomain || undefined,
          search: urlSearch || undefined,
          sort: sortBy,
          page: currentPage,
          limit: PAGE_LIMIT,
        },
        { signal: controller.signal },
      );

      if (controller.signal.aborted) return;

      if (res.error) {
        setSubjects([]);
        setError(res.error);
      } else {
        const list = Array.isArray(res.data) ? res.data : [];
        setSubjects(list);
        setMeta({
          page: res.meta?.page ?? currentPage,
          limit: res.meta?.limit ?? PAGE_LIMIT,
          total: typeof res.meta?.total === "number" ? res.meta.total : list.length,
        });
      }
      setIsLoading(false);
    }

    fetchLibrary();

    return () => {
      controller.abort();
    };
  }, [
    selectedUniversity,
    selectedSemester,
    selectedDomain,
    urlSearch,
    sortBy,
    currentPage,
    retryTick,
  ]);

  const handleResetFilters = () => {
    setSearchInput("");
    router.push("/notes", { scroll: false });
  };

  const handleRetry = () => {
    setRetryTick((prev) => prev + 1);
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    pushFilters({ page: nextPage }, { scroll: true });
  };

  const totalCount = meta.total;
  const totalPages = Math.max(1, Math.ceil(totalCount / (meta.limit || PAGE_LIMIT)));
  const pageNumbers = useMemo(
    () => buildPageNumbers(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const hasActiveFilters =
    Boolean(selectedUniversity) ||
    Boolean(selectedSemester) ||
    Boolean(selectedDomain) ||
    Boolean(urlSearch);

  const activeUniversityName = useMemo(() => {
    if (!selectedUniversity) return null;
    const found = (Array.isArray(universities) ? universities : []).find(
      (u) => u.slug === selectedUniversity,
    );
    return found?.name || selectedUniversity;
  }, [universities, selectedUniversity]);

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-6 sm:py-8">
      <div className="w-full px-3 sm:px-5 lg:px-6 xl:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-6 xl:gap-8">
          {/* LEFT SIDEBAR: LIVE UNIVERSITIES, STATIC SEMESTERS 1-8, DOMAINS */}
          <BookSpineFilter
            universities={universities}
            universitiesError={universitiesError}
            searchInput={searchInput}
            onSearchChange={setSearchInput}
            sortBy={sortBy}
            onSortChange={(nextSort) => pushFilters({ sort: nextSort, page: 1 })}
            totalResultsCount={error ? undefined : totalCount}
            isLoadingResults={isLoading}
            selectedUniversity={selectedUniversity}
            onSelectUniversity={(uniSlug) =>
              pushFilters({ university: uniSlug, page: 1 })
            }
            selectedSemester={selectedSemester}
            onSelectSemester={(sem) => pushFilters({ semester: sem, page: 1 })}
            onSelectUniversityAndSemester={(uniSlug, sem) =>
              pushFilters({ university: uniSlug, semester: sem, page: 1 })
            }
            selectedDomain={selectedDomain}
            onSelectDomain={(dom) => pushFilters({ domain: dom, page: 1 })}
            onResetFilters={handleResetFilters}
          />

          {/* RIGHT MAIN CONTENT AREA */}
          <div className="flex-1 w-full min-w-0">
            {/* Library Results Header */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-1">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Study Library
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  {isLoading
                    ? "Loading subjects..."
                    : error
                    ? "Unable to load subjects"
                    : `${totalCount} subjects`}
                </p>
              </div>

              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeUniversityName && (
                    <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700">
                      {activeUniversityName}
                    </span>
                  )}
                  {selectedSemester && (
                    <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700">
                      Semester {selectedSemester}
                    </span>
                  )}
                  {selectedDomain && (
                    <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700">
                      {selectedDomain}
                    </span>
                  )}
                  {urlSearch && (
                    <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700">
                      &ldquo;{urlSearch}&rdquo;
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Loading / Error / Empty / Subject Grid */}
            {isLoading ? (
              <LoadingSkeleton variant="books" count={8} />
            ) : error ? (
              <ErrorState
                title="Could not load subjects"
                message={error}
                onRetry={handleRetry}
              />
            ) : subjects.length === 0 ? (
              <EmptyState
                title="No subjects found"
                message={
                  hasActiveFilters
                    ? "No published subjects match your current filters. Try adjusting or resetting your filters."
                    : "Published subjects will appear here once added."
                }
                action={
                  hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-5 py-2.5 bg-yellow text-navy font-bold text-xs rounded-xl hover:bg-[#ffc642] transition-colors shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Show All Subjects</span>
                      <span>↺</span>
                    </button>
                  ) : null
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
                  {subjects.map((subject) => (
                    <NotesCard key={subject.id ?? subject.slug} subject={subject} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Subjects pagination"
                    className="mt-10 flex flex-wrap items-center justify-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage <= 1}
                      className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-slate-400 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      ← Previous
                    </button>

                    <div className="flex items-center gap-1.5">
                      {pageNumbers.map((item) =>
                        typeof item === "string" ? (
                          <span
                            key={item}
                            className="px-2 text-xs font-semibold text-slate-400"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handlePageChange(item)}
                            aria-current={item === currentPage ? "page" : undefined}
                            className={`min-w-9 h-9 px-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              item === currentPage
                                ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                                : "bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:text-slate-900"
                            }`}
                          >
                            {item}
                          </button>
                        ),
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage >= totalPages}
                      className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-slate-400 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next →
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
