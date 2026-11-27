"use client";

import Image from "next/image";
import { BookSpine, BookBacking, InsideFirstPage, BookCardRoot, ComingSoonCornerBadge } from "./BookAnatomy";

/**
 * CoverC — Editorial Classic Dark Cover
 * Reproduces the Marketing Management (MM) design.
 * Props: title, semester, tagline, image, accent, university, href, className, isComingSoon, showSemester
 */
export default function CoverC({
  title = "Marketing Management",
  semester = 4,
  tagline,
  image,
  accent = "#F59E0B",
  university = "TU",
  courseCode,
  href,
  className = "",
  isComingSoon = false,
  showSemester = false,
}) {
  const coverImage = image !== undefined ? image : "/subjects/mm-dark-v1.jpg";
  const semesterNum = typeof semester === "number" ? semester : parseInt(String(semester).match(/\d+/)?.[0] || "4", 10);
  const semesterLabel = `Semester ${semesterNum}`;

  return (
    <BookCardRoot href={href} className={className}>
      <BookSpine />
      <BookBacking />
      <InsideFirstPage
        name={title}
        semesterLabel={semesterLabel}
        uniShortName={university}
        showSemester={showSemester}
      />

      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] bg-slate-950 border-y border-slate-800/90 rounded-r-2xl z-20 flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]">
        {isComingSoon && <ComingSoonCornerBadge />}
        {coverImage ? (
          <Image
            src={coverImage}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#121824] via-[#090D15] to-[#04060A]" />
        )}

        <div className="absolute inset-0 bg-slate-950/25 mix-blend-multiply pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,30,0.85)_85%)] pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/85 via-black/40 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none" />
        <div className="absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20" />

        {/* Top Header */}
        <div className="relative z-20 pt-3 px-3.5 flex items-center justify-between select-none">
          <span className="px-2 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider bg-black/50 text-amber-300/90 border border-white/10 backdrop-blur-xs">
            {university || "TU"}
          </span>
        </div>

        {/* Bottom Title Area */}
        <div className="relative z-20 px-3.5 pb-5 sm:pb-6 flex flex-col items-center justify-center w-full select-none text-center">
          <h2
            className={`font-['Cinzel',serif] font-bold uppercase text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] leading-tight line-clamp-3 max-w-[90%] mx-auto ${
              title.length > 40
                ? "text-sm sm:text-base tracking-tight"
                : title.length > 36
                ? "text-sm sm:text-base tracking-normal"
                : title.length > 22
                ? "text-base sm:text-lg tracking-[0.08em]"
                : "text-lg sm:text-xl tracking-[0.14em]"
            }`}
          >
            {title}
          </h2>

          <div className="flex items-center justify-center gap-2 mt-2 opacity-80">
            <span className="w-6 h-[1px] bg-gradient-to-r from-transparent to-amber-300" />
            <span className="text-[10px] text-amber-300">&#9733;</span>
            <span className="w-6 h-[1px] bg-gradient-to-l from-transparent to-amber-300" />
          </div>
        </div>
      </div>
    </BookCardRoot>
  );
}
