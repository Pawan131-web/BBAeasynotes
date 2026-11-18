"use client";

import Link from "next/link";
import SubjectIcon from "@/components/notes/SubjectIcon";
import { isSafeHttpUrl } from "@/lib/api";

// Domain visual styles (pill badge, cover gradient fallback, and icon key)
const DOMAIN_STYLES = {
  management: {
    pill: "bg-amber-500 text-white",
    cover: "from-amber-950 via-slate-900 to-slate-950",
    icon: "notebook",
  },
  accounting: {
    pill: "bg-emerald-600 text-white",
    cover: "from-emerald-950 via-slate-900 to-slate-950",
    icon: "accounting",
  },
  finance: {
    pill: "bg-blue-600 text-white",
    cover: "from-blue-950 via-slate-900 to-slate-950",
    icon: "finance",
  },
  marketing: {
    pill: "bg-purple-600 text-white",
    cover: "from-purple-950 via-slate-900 to-slate-950",
    icon: "megaphone",
  },
  economics: {
    pill: "bg-teal-600 text-white",
    cover: "from-teal-950 via-slate-900 to-slate-950",
    icon: "economics",
  },
  "business law": {
    pill: "bg-rose-600 text-white",
    cover: "from-rose-950 via-slate-900 to-slate-950",
    icon: "gavel",
  },
  "information technology": {
    pill: "bg-indigo-600 text-white",
    cover: "from-indigo-950 via-slate-900 to-slate-950",
    icon: "it",
  },
  "human resources": {
    pill: "bg-orange-600 text-white",
    cover: "from-orange-950 via-slate-900 to-slate-950",
    icon: "hr",
  },
};

const DEFAULT_DOMAIN_STYLE = {
  pill: "bg-slate-800 text-white",
  cover: "from-slate-800 via-slate-900 to-slate-950",
  icon: "default",
};

function getDomainStyle(domain) {
  if (!domain) return DEFAULT_DOMAIN_STYLE;
  return DOMAIN_STYLES[domain.toLowerCase()] || DEFAULT_DOMAIN_STYLE;
}

// Left Hardcover Spine & Hinge Groove
function BookSpine() {
  return (
    <div className="absolute left-0 top-0 bottom-0 w-3.5 sm:w-4 bg-gradient-to-r from-[#1A1C23] via-[#2D313E] to-[#1E212B] border-y border-l border-slate-700/80 rounded-l-[5px] z-30 flex flex-col justify-between py-6 shadow-[inset_-2px_0_5px_rgba(0,0,0,0.5)]">
      <div className="h-5 w-full border-y border-amber-500/40" />
      <div className="h-5 w-full border-y border-amber-500/40" />
    </div>
  );
}

// Back Cover Foundation & Right-Side Page Edge Stack
function BookBacking() {
  return (
    <div className="absolute top-0 bottom-0 left-[13px] sm:left-[15px] right-0 rounded-r-2xl border-y border-r shadow-md overflow-hidden z-0 bg-[#0B0F19] border-slate-800">
      <div className="absolute top-[3px] bottom-[3px] right-[2px] w-4 sm:w-5 bg-[#FAF8F5] border-y border-r border-slate-300 rounded-r-[3px] flex flex-row items-stretch justify-around px-[2px] shadow-[inset_2px_0_4px_rgba(0,0,0,0.1),3px_4px_12px_rgba(0,0,0,0.15)] overflow-hidden">
        <div className="absolute -top-[3px] right-0 w-full h-[3px] bg-[#F0EEE8] border-t border-slate-300" />
        <div className="absolute -bottom-[3px] right-0 w-full h-[3px] bg-[#E8E5DF] border-b border-slate-300" />
        <span className="w-[1px] h-full bg-slate-300/80" />
        <span className="w-[1px] h-full bg-slate-200/90" />
        <span className="w-[1px] h-full bg-slate-300/70" />
        <span className="w-[1px] h-full bg-slate-200/90" />
        <span className="w-[1px] h-full bg-slate-300/80" />
        <span className="w-[1px] h-full bg-slate-200/90" />
        <span className="w-[1px] h-full bg-slate-300/80" />
      </div>
    </div>
  );
}

// Interior First Page Sheet (Exposed when front cover lifts open ~15%)
function InsideFirstPage({ name, semesterLabel, uniShortName }) {
  return (
    <div className="book-3d-inside-page absolute top-[3px] bottom-[3px] left-[13px] sm:left-[15px] right-[10px] sm:right-[12px] bg-[#FDFBF7] rounded-r-xl border-y border-r border-slate-200/90 overflow-hidden z-10 shadow-xs">
      <div className="absolute inset-0 p-3.5 sm:p-4 flex flex-col justify-between bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:12px_12px]">
        <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-black/25 via-black/10 to-transparent pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between border-b border-slate-200/90 pb-1.5">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
            BBA CURRICULUM
          </span>
          <span className="text-[9px] font-semibold text-slate-400 tracking-wider">
            PAGE 1
          </span>
        </div>

        <div className="relative z-10 space-y-2 my-auto max-w-[85%] select-none">
          <div className="h-1.5 w-3/4 bg-slate-200/90 rounded-full" />
          <div className="h-1 w-full bg-slate-200/60 rounded-full" />
          <div className="h-1 w-5/6 bg-slate-200/60 rounded-full" />
          <div className="py-0.5">
            <span className="block font-serif italic text-xs text-slate-600 font-semibold line-clamp-1">
              {name}
            </span>
            <span className="text-[9.5px] text-slate-400 font-medium">
              {semesterLabel}
            </span>
          </div>
          <div className="h-1 w-2/3 bg-slate-200/60 rounded-full" />
        </div>

        <div className="relative z-10 border-t border-slate-200/90 pt-2 flex items-center justify-between text-[9px] font-semibold text-slate-400">
          <span>{uniShortName || "BBA"}</span>
          <span>BBA EASY NOTES</span>
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-black/10 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </div>
  );
}

export default function NotesCard({ subject, note }) {
  const item = subject ?? note;
  if (!item) return null;

  const domainStyle = getDomainStyle(item.domain);
  const semesterLabel = `Semester ${item.semester}`;
  const uniShortName = item.university?.shortName || "";
  const unitCount = typeof item.unitCount === "number" ? item.unitCount : 0;
  const resourceCount = typeof item.resourceCount === "number" ? item.resourceCount : 0;
  const isComingSoon = unitCount === 0 && resourceCount === 0;
  const hasCoverImage = isSafeHttpUrl(item.coverImageUrl);

  return (
    <Link
      href={`/notes/${encodeURIComponent(item.slug)}`}
      className="group relative flex flex-col transition-all duration-500 ease-out hover:-translate-y-4 sm:hover:-translate-y-5 cursor-pointer block select-none w-full max-w-[270px] sm:max-w-[280px] mx-auto"
    >
      {/* 3D HARDCOVER BOOK WRAPPER */}
      <div className="book-3d-wrapper relative h-[395px] sm:h-[415px] w-full rounded-r-2xl select-none">
        {/* Left Hardcover Spine & Hinge Groove */}
        <BookSpine />

        {/* Back Cover & Right-Side Page Block */}
        <BookBacking />

        {/* Interior First Page (Exposed underneath when cover opens) */}
        <InsideFirstPage
          name={item.name}
          semesterLabel={semesterLabel}
          uniShortName={uniShortName}
        />

        {/* Front Cover Board (Hinged Flap opens ~15% on hover) */}
        <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[13px] sm:left-[15px] right-[6px] bg-white border-y border-slate-200/90 rounded-r-2xl z-20 flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.12),5px_6px_18px_rgba(0,0,0,0.1)]">
          {/* Hinge groove crease shadow along left edge of cover */}
          <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-gradient-to-r from-black/15 to-transparent pointer-events-none z-20" />

          {/* Top Section: Cover Artwork or Domain Icon Fallback */}
          <div>
            <div className="p-2 sm:p-2.5 pb-0">
              <div
                className={`relative h-36 sm:h-40 w-full overflow-hidden rounded-xl shadow-xs border border-slate-200/60 bg-gradient-to-br ${domainStyle.cover}`}
              >
                {hasCoverImage ? (
                  <img
                    src={item.coverImageUrl}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center relative">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_60%)]" />
                    <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center justify-center shadow-inner">
                      <SubjectIcon
                        type={domainStyle.icon}
                        className="w-12 h-12 transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  </div>
                )}

                {/* Contrast Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-black/30 pointer-events-none" />

                {/* Top Badges: Domain & Semester */}
                <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-1.5 z-10">
                  {item.domain ? (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-xs truncate max-w-[58%] ${domainStyle.pill}`}
                    >
                      {item.domain}
                    </span>
                  ) : (
                    <span />
                  )}

                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-yellow text-navy shadow-sm flex items-center gap-1 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-navy/80" />
                    <span>{semesterLabel}</span>
                  </span>
                </div>

                {/* Bottom Badges: Single University & Coming Soon (if empty) */}
                <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1.5 z-10">
                  {uniShortName ? (
                    <span className="px-2 py-0.5 rounded text-[9.5px] font-bold bg-white/20 text-white backdrop-blur-md border border-white/25 uppercase tracking-wide">
                      {uniShortName}
                    </span>
                  ) : (
                    <span />
                  )}

                  {isComingSoon && (
                    <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-amber-400/95 text-slate-950 shadow-sm tracking-wide">
                      Coming soon
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Front Cover Body (Name & Optional Description — never invented) */}
            <div className="p-3 sm:p-3.5 pt-2.5">
              <h3 className="font-bold text-slate-900 text-[15px] sm:text-[16px] leading-snug tracking-tight group-hover:text-syllabus transition-colors line-clamp-2">
                {item.name}
              </h3>

              {item.description && (
                <p className="text-[11px] sm:text-[11.5px] text-slate-600 mt-1.5 leading-relaxed line-clamp-2 font-normal">
                  {item.description}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Section: Real API Counts (Units & Files) or Coming soon */}
          <div className="p-3 sm:p-3.5 pt-0 pb-3">
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              {isComingSoon ? (
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/80">
                  Coming soon
                </span>
              ) : (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10.5px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200/70">
                    {unitCount} Units
                  </span>
                  <span className="text-[10.5px] font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200/70">
                    {resourceCount} Files
                  </span>
                </div>
              )}

              {item.courseCode && (
                <span className="text-[10px] font-semibold text-slate-400 truncate">
                  {item.courseCode}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Realistic Book Drop Shadow on Ground */}
      <div className="h-3 w-[86%] mx-auto bg-slate-900/25 rounded-full blur-[6px] mt-2 group-hover:w-[94%] group-hover:bg-slate-900/35 group-hover:blur-[10px] group-hover:translate-y-2 transition-all duration-500 ease-out" />
    </Link>
  );
}
