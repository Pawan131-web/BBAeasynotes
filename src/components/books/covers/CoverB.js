"use client";

import Image from "next/image";
import { BookSpine, BookBacking, InsideFirstPage, BookCardRoot, ComingSoonCornerBadge } from "./BookAnatomy";

/**
 * CoverB — Double-Exposure Metallic Chrome Cover
 * Reproduces the Financial Accounting (FA) design.
 * Props: title, semester, tagline, image, accent, university, href, className, isComingSoon, showSemester
 */
export default function CoverB({
  title = "Financial Accounting",
  semester = 2,
  tagline,
  image,
  accent = "#CBD5E1",
  university = "TU",
  href,
  className = "",
  isComingSoon = false,
  showSemester = false,
}) {
  const coverImage = image !== undefined ? image : "/subjects/fa-double-exposure-v1.jpg";
  const semesterNum = typeof semester === "number" ? semester : parseInt(String(semester).match(/\d+/)?.[0] || "2", 10);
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
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B1528] via-[#080D19] to-[#04060B] flex items-center justify-center">
            <div className="w-36 h-36 border border-slate-700/40 rounded-full bg-slate-800/20 blur-xs" />
          </div>
        )}

        <div className="absolute inset-0 bg-slate-950/35 mix-blend-multiply pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,30,0.85)_85%)] pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/85 via-black/40 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none" />
        <div className="absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20" />

        {/* Top Header */}
        <div className="relative z-20 pt-3 px-3.5 flex items-center justify-between select-none">
          <span className="px-2 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider bg-black/50 text-slate-200 border border-white/10 backdrop-blur-xs">
            {university || "TU"}
          </span>
        </div>

        {/* Bottom Title Area */}
        <div className="relative z-20 px-3 pb-5 sm:pb-6 flex flex-col items-center justify-center w-full select-none text-center">
          <h2
            className={`font-['Bebas_Neue',Impact,sans-serif] uppercase font-black bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] leading-tight line-clamp-3 max-w-[95%] mx-auto ${
              title.length > 40
                ? "text-lg sm:text-xl tracking-normal"
                : title.length > 36
                ? "text-xl sm:text-2xl tracking-wide"
                : title.length > 22
                ? "text-2xl sm:text-3xl tracking-wider"
                : "text-3xl sm:text-[34px] tracking-wider"
            }`}
          >
            {title}
          </h2>

          {/* Subtle Flare line divider */}
          <div className="relative mt-2 w-28 mx-auto flex items-center justify-center">
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-white/80 to-transparent" />
            <div className="absolute w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_#FDE68A]" />
          </div>
        </div>
      </div>
    </BookCardRoot>
  );
}
