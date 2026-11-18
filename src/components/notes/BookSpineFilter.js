"use client";

import { useState } from "react";
import { SUBJECT_DOMAINS } from "@/constants/domains";

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function BookSpineFilter({
  universities = [],
  universitiesError = null,
  searchInput = "",
  onSearchChange,
  sortBy = "recommended",
  onSortChange,
  totalResultsCount,
  isLoadingResults = false,
  selectedUniversity = "",
  onSelectUniversity,
  selectedSemester = "",
  onSelectSemester,
  onSelectUniversityAndSemester,
  selectedDomain = "",
  onSelectDomain,
  onResetFilters,
}) {
  const safeUniversities = Array.isArray(universities) ? universities : [];
  const totalUniversitySubjects = safeUniversities.reduce(
    (sum, uni) => sum + (typeof uni.subjectCount === "number" ? uni.subjectCount : 0),
    0,
  );

  // Accordion state derived from selected filters with manual override support
  const [allUnisOpenOverride, setAllUnisOpenOverride] = useState(null);
  const [expandedUniOverride, setExpandedUniOverride] = useState(undefined);
  const [semesterOpenOverride, setSemesterOpenOverride] = useState(null);
  const [domainOpenOverride, setDomainOpenOverride] = useState(null);

  const isAllUnisOpen = allUnisOpenOverride ?? Boolean(selectedUniversity);
  const expandedUni =
    expandedUniOverride !== undefined
      ? expandedUniOverride
      : selectedUniversity || null;
  const isSemesterOpen =
    semesterOpenOverride ?? (Boolean(selectedSemester) && !selectedUniversity);
  const isDomainOpen = domainOpenOverride ?? Boolean(selectedDomain);

  const isFiltered =
    Boolean(searchInput && searchInput.trim() !== "") ||
    Boolean(selectedUniversity) ||
    Boolean(selectedSemester) ||
    Boolean(selectedDomain) ||
    sortBy !== "recommended";

  const handleReset = () => {
    setAllUnisOpenOverride(false);
    setExpandedUniOverride(null);
    setSemesterOpenOverride(false);
    setDomainOpenOverride(false);
    if (onResetFilters) onResetFilters();
  };

  // Master "All Universities" spine click handler
  const handleAllUniversitiesSpineClick = () => {
    if (!isAllUnisOpen) {
      setAllUnisOpenOverride(true);
      if (selectedUniversity) {
        onSelectUniversityAndSemester("", "");
        setExpandedUniOverride(null);
      }
    } else if (selectedUniversity) {
      onSelectUniversityAndSemester("", "");
      setExpandedUniOverride(null);
    } else {
      setAllUnisOpenOverride(false);
      setExpandedUniOverride(null);
    }
  };

  // Click on a specific university inside "All Universities"
  const handleUniversityClick = (e, uniSlug) => {
    e.stopPropagation();
    if (!uniSlug) {
      onSelectUniversityAndSemester("", "");
      setExpandedUniOverride(null);
      return;
    }

    if (uniSlug === selectedUniversity && expandedUni === uniSlug) {
      setExpandedUniOverride(null);
      return;
    }

    onSelectUniversityAndSemester(uniSlug, "");
    setExpandedUniOverride(uniSlug);
  };

  // Click on a semester nested under a university
  const handleUniSemesterClick = (e, uniSlug, semValue) => {
    e.stopPropagation();
    onSelectUniversityAndSemester(uniSlug, semValue);
  };

  return (
    <aside className="w-full lg:w-[350px] xl:w-[370px] shrink-0 lg:sticky lg:top-20 self-start">
      {/* UNIFIED FILTER CARD: UNIVERSITIES, SEMESTERS & SUBJECT DOMAINS */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs transition-all duration-300">
        {/* Card Header */}
        <div className="pb-3.5 mb-3.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-[17px] sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
              Select Filters
            </h3>
            {typeof totalResultsCount === "number" && !isLoadingResults && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold text-[11px] border border-slate-200/80">
                {totalResultsCount}
              </span>
            )}
          </div>
          {isFiltered && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-syllabus hover:underline cursor-pointer transition-colors px-2 py-1 rounded-md hover:bg-syllabus-light"
            >
              Reset
            </button>
          )}
        </div>

        {/* Search Bar & Clean Inline Sort */}
        <div className="mb-4 space-y-2">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-slate-600 transition-colors">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35"
                />
              </svg>
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              maxLength={100}
              placeholder="Search subjects, topics, codes..."
              aria-label="Search subjects"
              className="w-full pl-9.5 pr-8 py-2 bg-slate-50/90 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-100 transition-all font-normal"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-semibold p-1 cursor-pointer"
                title="Clear search"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Inline Total & Sort Control */}
          <div className="flex items-center justify-between px-1 text-xs text-slate-500 pt-0.5">
            <span className="text-[11.5px] text-slate-500 font-medium">
              {isLoadingResults
                ? "Loading subjects..."
                : typeof totalResultsCount === "number"
                ? `${totalResultsCount} subjects`
                : "All subjects"}
            </span>

            <div className="flex items-center gap-1.5">
              <span className="text-[11.5px] text-slate-400 font-normal">Sort:</span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value)}
                  aria-label="Sort subjects"
                  className="appearance-none bg-slate-100/80 hover:bg-slate-200/60 text-slate-700 text-[11.5px] font-semibold py-1 pl-2.5 pr-6 rounded-lg border border-slate-200/60 focus:outline-none cursor-pointer transition-colors"
                >
                  <option value="recommended">Recommended</option>
                  <option value="files">Most Files</option>
                  <option value="title">Title (A-Z)</option>
                </select>
                <svg
                  className="w-3 h-3 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Stacked Book Spines on Shelf */}
        <div className="space-y-3.5">
          {/* ============================================================== */}
          {/* SECTION 1: ALL UNIVERSITIES (LIVE API DATA)                    */}
          {/* ============================================================== */}
          <div className="relative">
            {/* Level 0: Master "All Universities" Book Spine */}
            <div
              onClick={handleAllUniversitiesSpineClick}
              className={`
                relative group flex items-center justify-between px-4 py-3.5 sm:py-4 rounded-r-xl border transition-all duration-300 ease-out cursor-pointer select-none
                ${
                  !selectedUniversity
                    ? "translate-x-3 sm:translate-x-3.5 bg-yellow border-slate-900 shadow-md z-10"
                    : "translate-x-0 bg-white border-slate-800/80 hover:translate-x-2.5 hover:bg-yellow hover:border-slate-900 hover:shadow-sm"
                }
              `}
            >
              <div
                className={`
                  absolute left-0 top-0 bottom-0 w-1.5 rounded-l transition-colors duration-200
                  ${
                    !selectedUniversity
                      ? "bg-[#D97706]"
                      : "bg-transparent group-hover:bg-[#D97706]"
                  }
                `}
              />

              <div className="pl-1.5 flex-1 pr-2 min-w-0">
                <span
                  className={`
                    block text-[13.5px] sm:text-sm font-bold tracking-tight leading-tight transition-colors duration-200 whitespace-nowrap truncate
                    ${!selectedUniversity ? "text-navy" : "text-slate-900 group-hover:text-navy"}
                  `}
                >
                  All Universities
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`
                    text-xs font-semibold transition-colors duration-200 whitespace-nowrap
                    ${
                      !selectedUniversity
                        ? "text-navy/80 font-bold"
                        : "text-slate-500 group-hover:text-navy/80"
                    }
                  `}
                >
                  {totalUniversitySubjects} Subjects
                </span>

                <svg
                  className={`
                    w-3.5 h-3.5 transition-transform duration-300 shrink-0
                    ${isAllUnisOpen ? "rotate-90 text-navy font-bold" : "text-slate-400 group-hover:text-navy"}
                  `}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>

                <div className="flex items-center gap-[2px] pr-0.5 opacity-60 group-hover:opacity-100 transition-opacity shrink-0">
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                </div>
              </div>
            </div>

            {/* LEVEL 1: UNIVERSITIES LIST */}
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                isAllUnisOpen
                  ? "max-h-[2000px] opacity-100 my-2.5"
                  : "max-h-0 opacity-0 my-0 pointer-events-none"
              }`}
            >
              <div className="ml-3 sm:ml-4 pl-3 sm:pl-3.5 border-l-2 border-slate-300/90 space-y-2.5 py-1">
                {/* Child Option: All Universities Overview */}
                <div
                  onClick={(e) => handleUniversityClick(e, "")}
                  className={`
                    relative group/sub flex items-center justify-between px-3.5 py-2.5 rounded-r-xl border transition-all duration-200 cursor-pointer select-none text-xs
                    ${
                      !selectedUniversity
                        ? "translate-x-2 bg-yellow border-slate-900 text-navy font-bold shadow-2xs z-10"
                        : "bg-slate-50/90 border-slate-200/90 text-slate-700 hover:bg-yellow hover:border-slate-800 hover:translate-x-1.5 hover:text-navy"
                    }
                  `}
                >
                  <div
                    className={`
                      absolute left-0 top-0 bottom-0 w-1.5 rounded-l transition-colors
                      ${
                        !selectedUniversity
                          ? "bg-[#D97706]"
                          : "bg-transparent group-hover/sub:bg-[#D97706]"
                      }
                    `}
                  />
                  <span className="pl-1 font-semibold text-xs sm:text-[13px] whitespace-nowrap">
                    All Universities
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-semibold opacity-85 whitespace-nowrap">
                      {totalUniversitySubjects} Subjects
                    </span>
                    <div className="flex items-center gap-[1.5px] pr-0.5 shrink-0">
                      <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                      <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                      <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                    </div>
                  </div>
                </div>

                {universitiesError ? (
                  <p className="px-3 py-2 text-xs text-rose-600 bg-rose-50 border border-rose-200/80 rounded-xl">
                    Could not load universities right now.
                  </p>
                ) : safeUniversities.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl">
                    No universities listed yet.
                  </p>
                ) : (
                  safeUniversities.map((uni) => {
                    const isUniSelected = selectedUniversity === uni.slug;
                    const isUniExpanded = expandedUni === uni.slug;
                    const uniSubjectCount =
                      typeof uni.subjectCount === "number" ? uni.subjectCount : 0;

                    return (
                      <div key={uni.id ?? uni.slug} className="transition-all duration-200">
                        {/* University Book Spine Item */}
                        <div
                          onClick={(e) => handleUniversityClick(e, uni.slug)}
                          className={`
                            relative group/uni flex items-center justify-between px-3.5 py-2.5 sm:py-3 rounded-r-xl border transition-all duration-200 cursor-pointer select-none text-xs
                            ${
                              isUniSelected
                                ? "translate-x-2.5 bg-yellow border-slate-900 text-navy font-bold shadow-2xs z-10"
                                : "bg-white border-slate-800/70 text-slate-800 hover:bg-yellow hover:border-slate-900 hover:translate-x-2 hover:text-navy"
                            }
                          `}
                        >
                          <div
                            className={`
                              absolute left-0 top-0 bottom-0 w-1.5 rounded-l transition-colors
                              ${
                                isUniSelected
                                  ? "bg-[#D97706]"
                                  : "bg-transparent group-hover/uni:bg-[#D97706]"
                              }
                            `}
                          />

                          <div className="pl-1 pr-2 flex-1 min-w-0">
                            <span className="font-bold text-[12.5px] sm:text-[13px] block leading-snug truncate">
                              {uni.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[11px] font-semibold opacity-80 whitespace-nowrap">
                              {uniSubjectCount} Subjects
                            </span>

                            <svg
                              className={`
                                w-3 h-3 transition-transform duration-300 shrink-0
                                ${
                                  isUniExpanded
                                    ? "rotate-90 text-navy font-bold"
                                    : "text-slate-400 group-hover/uni:text-navy"
                                }
                              `}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              strokeWidth="2.5"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 5l7 7-7 7"
                              />
                            </svg>

                            <div className="flex items-center gap-[1.5px] pr-0.5 opacity-60 group-hover/uni:opacity-100 shrink-0">
                              <span className="w-[1px] h-3.5 bg-slate-900 rounded-full" />
                              <span className="w-[1px] h-3.5 bg-slate-900 rounded-full" />
                              <span className="w-[1px] h-3.5 bg-slate-900 rounded-full" />
                              <span className="w-[1px] h-3.5 bg-slate-900 rounded-full" />
                            </div>
                          </div>
                        </div>

                        {/* LEVEL 2: STATIC SEMESTERS 1 TO 8 INSIDE THIS UNIVERSITY */}
                        <div
                          className={`overflow-hidden transition-all duration-300 ease-in-out ${
                            isUniExpanded
                              ? "max-h-[600px] opacity-100 my-2"
                              : "max-h-0 opacity-0 my-0 pointer-events-none"
                          }`}
                        >
                          <div className="ml-3 sm:ml-3.5 pl-3 border-l-2 border-amber-400/80 space-y-1.5 py-1">
                            {/* All Semesters Option */}
                            <div
                              onClick={(e) => handleUniSemesterClick(e, uni.slug, "")}
                              className={`
                                relative group/sem flex items-center justify-between px-3 py-2 rounded-r-lg border transition-all duration-200 cursor-pointer select-none text-xs
                                ${
                                  isUniSelected && !selectedSemester
                                    ? "translate-x-1.5 bg-yellow border-slate-900 text-navy font-bold shadow-2xs z-10"
                                    : "bg-slate-50/80 border-slate-200/90 text-slate-700 hover:bg-yellow hover:border-slate-800 hover:translate-x-1 hover:text-navy"
                                }
                              `}
                            >
                              <div
                                className={`
                                  absolute left-0 top-0 bottom-0 w-1 rounded-l transition-colors
                                  ${
                                    isUniSelected && !selectedSemester
                                      ? "bg-[#D97706]"
                                      : "bg-transparent group-hover/sem:bg-[#D97706]"
                                  }
                                `}
                              />
                              <span className="pl-1 font-semibold text-[12px] whitespace-nowrap">
                                All {uni.shortName || uni.name} Semesters
                              </span>
                              <span className="text-[10px] font-semibold opacity-75 whitespace-nowrap">
                                {uniSubjectCount} Subjects
                              </span>
                            </div>

                            {/* Semesters 1 to 8 */}
                            {SEMESTERS.map((semNum) => {
                              const semStr = String(semNum);
                              const isSemActive =
                                isUniSelected && selectedSemester === semStr;

                              return (
                                <div
                                  key={semNum}
                                  onClick={(e) =>
                                    handleUniSemesterClick(e, uni.slug, semStr)
                                  }
                                  className={`
                                    relative group/sem flex items-center justify-between px-3 py-2 rounded-r-lg border transition-all duration-200 cursor-pointer select-none text-xs
                                    ${
                                      isSemActive
                                        ? "translate-x-1.5 bg-yellow border-slate-900 text-navy font-bold shadow-2xs z-10"
                                        : "bg-white border-slate-200/80 text-slate-700 hover:bg-yellow hover:border-slate-800 hover:translate-x-1 hover:text-navy"
                                    }
                                  `}
                                >
                                  <div
                                    className={`
                                      absolute left-0 top-0 bottom-0 w-1 rounded-l transition-colors
                                      ${
                                        isSemActive
                                          ? "bg-[#D97706]"
                                          : "bg-transparent group-hover/sem:bg-[#D97706]"
                                      }
                                    `}
                                  />

                                  <div className="pl-1 flex items-center gap-1.5 min-w-0">
                                    <span
                                      className={`
                                        w-3.5 h-3.5 rounded-full text-[8.5px] flex items-center justify-center font-bold shrink-0 transition-colors
                                        ${
                                          isSemActive
                                            ? "bg-navy text-yellow"
                                            : "bg-slate-200/80 text-slate-600 group-hover/sem:bg-navy group-hover/sem:text-yellow"
                                        }
                                      `}
                                    >
                                      {semNum}
                                    </span>
                                    <span className="font-semibold tracking-tight text-[12px] whitespace-nowrap">
                                      Semester {semNum}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-[1px] pr-0.5 shrink-0 opacity-70 group-hover/sem:opacity-100">
                                    <span className="w-[1px] h-2.5 bg-slate-800 rounded-full" />
                                    <span className="w-[1px] h-2.5 bg-slate-800 rounded-full" />
                                    <span className="w-[1px] h-2.5 bg-slate-800 rounded-full" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* SECTION 2: SEMESTER FILTER (STATIC 1 TO 8)                     */}
          {/* ============================================================== */}
          <div className="relative">
            <div
              onClick={() => setSemesterOpenOverride(!isSemesterOpen)}
              className={`
                relative group flex items-center justify-between px-4 py-3.5 sm:py-4 rounded-r-xl border transition-all duration-300 ease-out cursor-pointer select-none
                ${
                  selectedSemester
                    ? "translate-x-3 sm:translate-x-3.5 bg-yellow border-slate-900 shadow-md z-10"
                    : "translate-x-0 bg-white border-slate-800/80 hover:translate-x-2.5 hover:bg-yellow hover:border-slate-900 hover:shadow-sm"
                }
              `}
            >
              <div
                className={`
                  absolute left-0 top-0 bottom-0 w-1.5 rounded-l transition-colors duration-200
                  ${
                    selectedSemester
                      ? "bg-[#D97706]"
                      : "bg-transparent group-hover:bg-[#D97706]"
                  }
                `}
              />

              <div className="pl-1.5 flex-1 pr-2">
                <span
                  className={`
                    block text-[13.5px] sm:text-sm font-bold tracking-tight leading-tight transition-colors duration-200 whitespace-nowrap
                    ${selectedSemester ? "text-navy" : "text-slate-900 group-hover:text-navy"}
                  `}
                >
                  Semester
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`
                    text-xs font-semibold transition-colors duration-200 whitespace-nowrap
                    ${
                      selectedSemester
                        ? "text-navy/80 font-bold"
                        : "text-slate-500 group-hover:text-navy/80"
                    }
                  `}
                >
                  {selectedSemester ? `Semester ${selectedSemester}` : "All Semesters"}
                </span>

                <svg
                  className={`
                    w-3.5 h-3.5 transition-transform duration-300 shrink-0
                    ${isSemesterOpen ? "rotate-90 text-navy font-bold" : "text-slate-400 group-hover:text-navy"}
                  `}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>

                <div className="flex items-center gap-[2px] pr-0.5 opacity-60 group-hover:opacity-100 transition-opacity shrink-0">
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                </div>
              </div>
            </div>

            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                isSemesterOpen
                  ? "max-h-[500px] opacity-100 my-2.5"
                  : "max-h-0 opacity-0 my-0 pointer-events-none"
              }`}
            >
              <div className="ml-3 sm:ml-4 pl-3 sm:pl-3.5 border-l-2 border-slate-300/90 space-y-1.5 py-1">
                <div
                  onClick={() => onSelectSemester("")}
                  className={`
                    relative group/sem flex items-center justify-between px-3.5 py-2 rounded-r-xl border transition-all duration-200 cursor-pointer select-none text-xs
                    ${
                      !selectedSemester
                        ? "translate-x-2 bg-yellow border-slate-900 text-navy font-bold shadow-2xs z-10"
                        : "bg-slate-50/90 border-slate-200/90 text-slate-700 hover:bg-yellow hover:border-slate-800 hover:translate-x-1.5 hover:text-navy"
                    }
                  `}
                >
                  <span className="pl-1 font-semibold">All Semesters</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  {SEMESTERS.map((semNum) => {
                    const semStr = String(semNum);
                    const isActive = selectedSemester === semStr;
                    return (
                      <button
                        key={semNum}
                        type="button"
                        onClick={() => onSelectSemester(semStr)}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer text-left flex items-center gap-1.5 ${
                          isActive
                            ? "bg-yellow border-slate-900 text-navy font-bold shadow-2xs"
                            : "bg-white border-slate-200/90 text-slate-700 hover:bg-yellow hover:border-slate-800 hover:text-navy"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold shrink-0 ${
                            isActive
                              ? "bg-navy text-yellow"
                              : "bg-slate-200/80 text-slate-600"
                          }`}
                        >
                          {semNum}
                        </span>
                        <span>Sem {semNum}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* SECTION 3: SUBJECT DOMAIN FILTER (FROM constants/domains.js)   */}
          {/* ============================================================== */}
          <div className="relative">
            <div
              onClick={() => setDomainOpenOverride(!isDomainOpen)}
              className={`
                relative group flex items-center justify-between px-4 py-3.5 sm:py-4 rounded-r-xl border transition-all duration-300 ease-out cursor-pointer select-none
                ${
                  selectedDomain
                    ? "translate-x-3 sm:translate-x-3.5 bg-yellow border-slate-900 shadow-md z-10"
                    : "translate-x-0 bg-white border-slate-800/80 hover:translate-x-2.5 hover:bg-yellow hover:border-slate-900 hover:shadow-sm"
                }
              `}
            >
              <div
                className={`
                  absolute left-0 top-0 bottom-0 w-1.5 rounded-l transition-colors duration-200
                  ${
                    selectedDomain
                      ? "bg-[#D97706]"
                      : "bg-transparent group-hover:bg-[#D97706]"
                  }
                `}
              />

              <div className="pl-1.5 flex-1 pr-2">
                <span
                  className={`
                    block text-[13.5px] sm:text-sm font-bold tracking-tight leading-tight transition-colors duration-200 whitespace-nowrap
                    ${selectedDomain ? "text-navy" : "text-slate-900 group-hover:text-navy"}
                  `}
                >
                  Subject Domain
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`
                    text-xs font-semibold transition-colors duration-200 whitespace-nowrap max-w-[110px] truncate
                    ${
                      selectedDomain
                        ? "text-navy/80 font-bold"
                        : "text-slate-500 group-hover:text-navy/80"
                    }
                  `}
                >
                  {selectedDomain || "All Domains"}
                </span>

                <svg
                  className={`
                    w-3.5 h-3.5 transition-transform duration-300 shrink-0
                    ${isDomainOpen ? "rotate-90 text-navy font-bold" : "text-slate-400 group-hover:text-navy"}
                  `}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>

                <div className="flex items-center gap-[2px] pr-0.5 opacity-60 group-hover:opacity-100 transition-opacity shrink-0">
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                  <span className="w-[1px] h-4 bg-slate-900 rounded-full" />
                </div>
              </div>
            </div>

            {/* Nested Domain Options */}
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                isDomainOpen
                  ? "max-h-[600px] opacity-100 my-2.5"
                  : "max-h-0 opacity-0 my-0 pointer-events-none"
              }`}
            >
              <div className="ml-3 sm:ml-4 pl-3 sm:pl-3.5 border-l-2 border-slate-300/90 space-y-2 py-1">
                {/* All Domains */}
                <div
                  onClick={() => onSelectDomain("")}
                  className={`
                    relative group/cat flex items-center justify-between px-3.5 py-2.5 rounded-r-xl border transition-all duration-200 cursor-pointer select-none text-xs
                    ${
                      !selectedDomain
                        ? "translate-x-2 bg-yellow border-slate-900 text-navy font-bold shadow-2xs z-10"
                        : "bg-white border-slate-200/90 text-slate-700 hover:bg-yellow hover:border-slate-800 hover:translate-x-1.5 hover:text-navy"
                    }
                  `}
                >
                  <div
                    className={`
                      absolute left-0 top-0 bottom-0 w-1.5 rounded-l transition-colors
                      ${
                        !selectedDomain
                          ? "bg-[#D97706]"
                          : "bg-transparent group-hover/cat:bg-[#D97706]"
                      }
                    `}
                  />
                  <span className="pl-1 font-semibold text-xs sm:text-[13px] whitespace-nowrap">
                    All Subject Domains
                  </span>
                  <div className="flex items-center gap-[1.5px] pr-0.5 shrink-0">
                    <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                    <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                    <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                  </div>
                </div>

                {/* Domain Items from SUBJECT_DOMAINS */}
                {SUBJECT_DOMAINS.map((domain) => {
                  const isDomainActive =
                    selectedDomain.toLowerCase() === domain.toLowerCase();

                  return (
                    <div
                      key={domain}
                      onClick={() => onSelectDomain(domain)}
                      className={`
                        relative group/cat flex items-center justify-between px-3.5 py-2.5 rounded-r-xl border transition-all duration-200 cursor-pointer select-none text-xs
                        ${
                          isDomainActive
                            ? "translate-x-2 bg-yellow border-slate-900 text-navy font-bold shadow-2xs z-10"
                            : "bg-white border-slate-200/90 text-slate-700 hover:bg-yellow hover:border-slate-800 hover:translate-x-1.5 hover:text-navy"
                        }
                      `}
                    >
                      <div
                        className={`
                          absolute left-0 top-0 bottom-0 w-1.5 rounded-l transition-colors
                          ${
                            isDomainActive
                              ? "bg-[#D97706]"
                              : "bg-transparent group-hover/cat:bg-[#D97706]"
                          }
                        `}
                      />

                      <span className="pl-1 font-semibold text-xs sm:text-[13px] whitespace-nowrap">
                        {domain}
                      </span>

                      <div className="flex items-center gap-[1.5px] pr-0.5 shrink-0 opacity-75">
                        <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                        <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                        <span className="w-[1px] h-3 bg-slate-800 rounded-full" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Book Shelf Base Line */}
        <div className="h-2.5 w-full bg-[#18181B] rounded-full mt-6 shadow-xs" />
      </div>
    </aside>
  );
}
