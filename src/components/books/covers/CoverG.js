"use client";

import Image from "next/image";
import { BookSpine, BookBacking, InsideFirstPage, BookCardRoot, ComingSoonCornerBadge } from "./BookAnatomy";

/**
 * CoverG — Modern Glassmorphic Product Catalog Cover
 * Directly inspired by the card showcase in book designs/image copy 5.png.
 * Props: title, semester, tagline, image, accent, university, href, className, isComingSoon, showSemester
 */
export default function CoverG({
  title = "Operations Management",
  semester = 5,
  tagline,
  image,
  accent = "#0284C7",
  university = "TU",
  href,
  className = "",
  isComingSoon = false,
  showSemester = false,
}) {
  const cleanTitle = (title || "Operations Management").trim();
  const coverImage = image !== undefined ? image : "/subjects/scm.jpg";
  const semesterNum = typeof semester === "number" ? semester : parseInt(String(semester).match(/\d+/)?.[0] || "5", 10);
  const semesterLabel = `Semester ${semesterNum}`;

  return (
    <BookCardRoot href={href} className={className}>
      <BookSpine />
      <BookBacking />
      <InsideFirstPage
        name={cleanTitle}
        semesterLabel={semesterLabel}
        uniShortName={university}
        showSemester={showSemester}
      />

      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] bg-[#0A0E17] border-y border-slate-800 rounded-r-2xl z-20 flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.3),5px_6px_22px_rgba(0,0,0,0.35)]">
        {isComingSoon && <ComingSoonCornerBadge />}
        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/70 to-transparent pointer-events-none z-30" />

        {/* Top Photographic Half (58% height) */}
        <div className="relative h-[58%] w-full overflow-hidden bg-slate-900">
          {coverImage ? (
            <Image
              src={coverImage}
              alt={cleanTitle}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-out"
              priority
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-[#0A0E17] flex items-center justify-center">
              <div className="w-24 h-24 rounded-full border border-white/10 bg-white/5" />
            </div>
          )}

          {/* Top Tag: University on left, leaves right free for Coming Soon badge */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10 select-none">
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-black/60 text-white backdrop-blur-md border border-white/10 shadow-xs">
              {university || "TU"}
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A0E17] via-[#0A0E17]/60 to-transparent pointer-events-none" />
        </div>

        {/* Lower Glassmorphic Product Card Container (42% height) */}
        <div className="relative z-20 h-[42%] bg-[#0B1324]/95 backdrop-blur-md border-t border-white/10 p-3.5 flex flex-col justify-between select-none">
          <div className="flex items-center justify-between gap-2">
            <h2
              className={`font-sans font-bold text-white tracking-tight leading-snug line-clamp-2 ${
                cleanTitle.length > 35
                  ? "text-xs sm:text-sm"
                  : cleanTitle.length > 20
                  ? "text-sm sm:text-base"
                  : "text-base sm:text-[17px]"
              }`}
            >
              {cleanTitle}
            </h2>
            <span className="shrink-0 px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-black/50 text-white border border-white/15">
              BBA
            </span>
          </div>

          <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
            <span className="text-[10px] font-bold text-amber-400">BBA Curriculum</span>
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-white text-slate-950 shadow-xs">
              Read Notes
            </span>
          </div>
        </div>
      </div>
    </BookCardRoot>
  );
}
