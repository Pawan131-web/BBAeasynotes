"use client";

import { useState } from "react";
import Image from "next/image";
import { UNIVERSITIES } from "@/constants/universities";

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

/**
 * ResourceFilterPanel
 * E-commerce style product catalog sidebar filter matching the user's reference design.
 * Features collapsible sections: UNIVERSITIES, SEMESTER, QUICK SEMESTER pills, and RESET button.
 * Scoped to the site's navy (#12264F), yellow (#F5B82E), and slate palette.
 */
export default function ResourceFilterPanel({
  selectedUniversity = "",
  selectedSemester = "",
  onSelectUniversity,
  onSelectSemester,
  onResetFilters,
  totalResultsCount = null,
}) {
  const [uniSectionOpen, setUniSectionOpen] = useState(true);
  const [semSectionOpen, setSemSectionOpen] = useState(true);
  const [quickSemOpen, setQuickSemOpen] = useState(true);

  const isFiltered = Boolean(selectedUniversity) || Boolean(selectedSemester);

  return (
    <aside
      aria-label="Product catalog filters"
      className="w-full lg:w-[260px] xl:w-[280px] shrink-0 lg:sticky lg:top-24 self-start space-y-6 select-none"
    >
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-6">
        {/* ============================================================== */}
        {/* SECTION 1: UNIVERSITIES (CATEGORIES)                          */}
        {/* ============================================================== */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Universities
            </h3>
            <button
              type="button"
              onClick={() => setUniSectionOpen((prev) => !prev)}
              aria-label="Toggle Universities filter"
              className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 cursor-pointer"
            >
              {uniSectionOpen ? "—" : "+"}
            </button>
          </div>

          {uniSectionOpen && (
            <div className="space-y-2 pt-1 animate-in fade-in duration-200">
              {/* All Universities Option */}
              <button
                type="button"
                onClick={() => onSelectUniversity("")}
                className="w-full flex items-center justify-between text-left group cursor-pointer py-1"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                      !selectedUniversity
                        ? "border-[#12264F] bg-white"
                        : "border-slate-300 group-hover:border-slate-400 bg-white"
                    }`}
                  >
                    {!selectedUniversity && (
                      <span className="w-2 h-2 rounded-full bg-[#12264F]" />
                    )}
                  </span>
                  <span
                    className={`text-xs ${
                      !selectedUniversity
                        ? "font-bold text-slate-900"
                        : "text-slate-600 group-hover:text-slate-900"
                    }`}
                  >
                    All Universities
                  </span>
                </div>
              </button>

              {/* Individual Universities */}
              {UNIVERSITIES.map((uni) => {
                const isSelected = selectedUniversity === uni.slug;

                return (
                  <button
                    key={uni.slug}
                    type="button"
                    onClick={() => onSelectUniversity(isSelected ? "" : uni.slug)}
                    className="w-full flex items-center justify-between text-left group cursor-pointer py-1"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                          isSelected
                            ? "border-[#12264F] bg-white"
                            : "border-slate-300 group-hover:border-slate-400 bg-white"
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-[#12264F]" />
                        )}
                      </span>

                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`text-xs truncate ${
                            isSelected
                              ? "font-bold text-slate-900"
                              : "text-slate-600 group-hover:text-slate-900"
                          }`}
                        >
                          {uni.name}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold text-slate-400 group-hover:text-slate-600 shrink-0 ml-1">
                      {uni.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* SECTION 2: SEMESTER LIST (GENDER / OPTION IN REFERENCE)       */}
        {/* ============================================================== */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Semester
            </h3>
            <button
              type="button"
              onClick={() => setSemSectionOpen((prev) => !prev)}
              aria-label="Toggle Semester filter"
              className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 cursor-pointer"
            >
              {semSectionOpen ? "—" : "+"}
            </button>
          </div>

          {semSectionOpen && (
            <div className="space-y-2 pt-1 animate-in fade-in duration-200">
              {/* All Semesters */}
              <button
                type="button"
                onClick={() => onSelectSemester("")}
                className="w-full flex items-center justify-between text-left group cursor-pointer py-1"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                      !selectedSemester
                        ? "border-[#12264F] bg-white"
                        : "border-slate-300 group-hover:border-slate-400 bg-white"
                    }`}
                  >
                    {!selectedSemester && (
                      <span className="w-2 h-2 rounded-full bg-[#12264F]" />
                    )}
                  </span>
                  <span
                    className={`text-xs ${
                      !selectedSemester
                        ? "font-bold text-slate-900"
                        : "text-slate-600 group-hover:text-slate-900"
                    }`}
                  >
                    All Semesters
                  </span>
                </div>
              </button>

              {/* Semesters 1 to 8 */}
              {SEMESTERS.map((semNum) => {
                const semStr = String(semNum);
                const isSelected = selectedSemester === semStr;

                return (
                  <button
                    key={semNum}
                    type="button"
                    onClick={() => onSelectSemester(isSelected ? "" : semStr)}
                    className="w-full flex items-center justify-between text-left group cursor-pointer py-1"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                          isSelected
                            ? "border-[#12264F] bg-white"
                            : "border-slate-300 group-hover:border-slate-400 bg-white"
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-[#12264F]" />
                        )}
                      </span>
                      <span
                        className={`text-xs ${
                          isSelected
                            ? "font-bold text-slate-900"
                            : "text-slate-600 group-hover:text-slate-900"
                        }`}
                      >
                        Semester {semNum}
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-400">
                      Year {Math.ceil(semNum / 2)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* SECTION 3: QUICK SEMESTER PILLS (LIKE SIZE PILLS IN REFERENCE)*/}
        {/* ============================================================== */}
        <div className="space-y-3 pb-5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Quick Semester
            </h3>
            <button
              type="button"
              onClick={() => setQuickSemOpen((prev) => !prev)}
              aria-label="Toggle Quick Semester"
              className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 cursor-pointer"
            >
              {quickSemOpen ? "—" : "+"}
            </button>
          </div>

          {quickSemOpen && (
            <div className="grid grid-cols-4 gap-2 pt-1 animate-in fade-in duration-200">
              {SEMESTERS.map((semNum) => {
                const semStr = String(semNum);
                const isSelected = selectedSemester === semStr;

                return (
                  <button
                    key={semNum}
                    type="button"
                    onClick={() => onSelectSemester(isSelected ? "" : semStr)}
                    className={`h-9 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                      isSelected
                        ? "bg-[#12264F] text-white border-[#12264F] shadow-xs scale-105"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-50"
                    }`}
                  >
                    S{semNum}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* SECTION 4: RESET FILTERS (ALL RESET BUTTON IN REFERENCE)      */}
        {/* ============================================================== */}
        <div>
          <button
            type="button"
            onClick={onResetFilters}
            disabled={!isFiltered}
            className="w-full py-2.5 px-4 rounded-xl bg-[#12264F] hover:bg-[#0E1E45] text-white text-xs font-bold transition-colors shadow-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>
    </aside>
  );
}
