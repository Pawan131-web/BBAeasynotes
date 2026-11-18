"use client";

import Link from "next/link";
import { isSafeHttpUrl } from "@/lib/api";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

// Row 2: Leading BBA Business Colleges across Nepal (kept untouched per Task F1)
const COLLEGES_LIST = [
  {
    name: "Apex College",
    affiliation: "Pokhara University",
    location: "Mid-Baneshwor, Kathmandu",
    badge: "PU",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    href: "/universities/pu",
  },
  {
    name: "Ace Institute of Management",
    affiliation: "Pokhara University",
    location: "Sinamangal, Kathmandu",
    badge: "PU",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    href: "/universities/pu",
  },
  {
    name: "Thames International College",
    affiliation: "Tribhuvan University",
    location: "Old Baneshwor, Kathmandu",
    badge: "TU",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    href: "/universities/tu",
  },
  {
    name: "Kathmandu College of Management",
    affiliation: "KCM · Siam University",
    location: "Gwarko, Lalitpur",
    badge: "KU/Intl",
    color: "bg-purple-50 text-purple-700 border-purple-200",
    href: "/universities/ku",
  },
  {
    name: "King's College",
    affiliation: "Westcliff University",
    location: "Babarmahal, Kathmandu",
    badge: "BBA Tech",
    color: "bg-rose-50 text-rose-700 border-rose-200",
    href: "/universities",
  },
  {
    name: "Quest International College",
    affiliation: "Pokhara University",
    location: "Gwarko, Lalitpur",
    badge: "PU",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    href: "/universities/pu",
  },
  {
    name: "DAV College of Management",
    affiliation: "Tribhuvan University",
    location: "Bhanimandal, Lalitpur",
    badge: "TU",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    href: "/universities/tu",
  },
  {
    name: "SAIM College",
    affiliation: "Pokhara University",
    location: "Old Baneshwor, Kathmandu",
    badge: "PU",
    color: "bg-sky-50 text-sky-700 border-sky-200",
    href: "/universities/pu",
  },
  {
    name: "Uniglobe College",
    affiliation: "Pokhara University",
    location: "New Baneshwor, Kathmandu",
    badge: "PU",
    color: "bg-violet-50 text-violet-700 border-violet-200",
    href: "/universities/pu",
  },
];

const LOOPED_COLLEGES = [...COLLEGES_LIST, ...COLLEGES_LIST];

export default function UniversitySection({ universities = [], error = null }) {
  const safeUniversities = Array.isArray(universities) ? universities : [];
  const repeatCount =
    safeUniversities.length > 0 ? Math.max(2, Math.ceil(10 / safeUniversities.length)) : 0;
  const loopedUniversities = Array.from({ length: repeatCount }, () => safeUniversities).flat();

  return (
    <section className="relative py-7 sm:py-10 bg-white border-b border-slate-100 overflow-hidden">
      {/* Edge Gradient Mask: Gives the popular smooth fade effect on sides */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 lg:w-44 bg-gradient-to-r from-white via-white/80 to-transparent z-20" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 lg:w-44 bg-gradient-to-l from-white via-white/80 to-transparent z-20" />

      {/* ========================================================================= */}
      {/* 1. ROW 1: UNIVERSITIES SLIDESHOW (Live API Data, Infinite Marquee Left)   */}
      {/* ========================================================================= */}
      {error ? (
        <div className="relative z-30 max-w-lg mx-auto px-4 mb-5">
          <ErrorState
            compact
            title="Could not load universities"
            message={error}
          />
        </div>
      ) : safeUniversities.length === 0 ? (
        <div className="relative z-30 max-w-lg mx-auto px-4 mb-5">
          <EmptyState
            compact
            title="No universities yet"
            message="Universities will appear here once published."
          />
        </div>
      ) : (
        <div className="relative w-full overflow-hidden mb-4 sm:mb-5 select-none">
          <div className="animate-marquee-left flex gap-4 sm:gap-5 py-1">
            {loopedUniversities.map((uni, idx) => {
              const subjectLabel =
                typeof uni.subjectCount === "number"
                  ? `${uni.subjectCount} ${uni.subjectCount === 1 ? "subject" : "subjects"}`
                  : null;
              const subline = uni.description || subjectLabel;
              const badgeText = (uni.shortName || uni.name?.slice(0, 2) || "U").toUpperCase();

              return (
                <Link
                  key={`uni-${uni.id ?? uni.slug}-${idx}`}
                  href={`/notes?uni=${encodeURIComponent(uni.slug)}`}
                  className="group flex items-center gap-3.5 px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300 shrink-0 cursor-pointer"
                >
                  {/* Emblem Logo */}
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-slate-200/70 p-1.5 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-300">
                    {isSafeHttpUrl(uni.logoUrl) ? (
                      <img
                        src={uni.logoUrl}
                        alt={uni.name}
                        loading="lazy"
                        className="object-contain max-h-full max-w-full"
                      />
                    ) : (
                      <span className="text-xs font-extrabold text-slate-700 tracking-wide">
                        {badgeText}
                      </span>
                    )}
                  </div>

                  {/* University Title & Real API Metadata */}
                  <div className="flex flex-col text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-blue-600 tracking-tight whitespace-nowrap transition-colors">
                        {uni.name}
                      </span>
                      {uni.shortName && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200/80 uppercase">
                          {uni.shortName}
                        </span>
                      )}
                    </div>
                    {subline && (
                      <span className="text-[11px] text-slate-500 font-medium whitespace-nowrap max-w-xs truncate">
                        {subline}
                      </span>
                    )}
                  </div>

                  {/* Subtle Arrow hint on hover */}
                  <span className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all text-xs font-bold pl-1">
                    →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. ROW 2: COLLEGES SLIDESHOW (Infinite Smooth Marquee Right)              */}
      {/* ========================================================================= */}
      <div className="relative w-full overflow-hidden select-none">
        <div className="animate-marquee-right flex gap-3.5 sm:gap-4 py-1">
          {LOOPED_COLLEGES.map((col, idx) => (
            <Link
              key={`col-${idx}`}
              href={col.href}
              className="group flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-white hover:bg-blue-50/40 border border-slate-200/70 hover:border-blue-200 hover:shadow-md transition-all duration-300 shrink-0 cursor-pointer"
            >
              {/* University Affiliation Badge */}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border tracking-wider uppercase ${col.color}`}
              >
                {col.badge}
              </span>

              {/* College Information */}
              <div className="flex flex-col text-left">
                <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 tracking-tight whitespace-nowrap transition-colors">
                  {col.name}
                </span>
                <span className="text-[10px] sm:text-[11px] text-slate-500 whitespace-nowrap">
                  {col.location}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Subtle Explorer Action */}
      <div className="mt-8 text-center">
        <Link
          href="/universities"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition"
        >
          <span>Looking for a specific college curriculum? Browse directory</span>
          <span className="font-bold">→</span>
        </Link>
      </div>
    </section>
  );
}
