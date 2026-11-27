"use client";

import Image from "next/image";
import { BookSpine, BookBacking, InsideFirstPage, BookCardRoot, ComingSoonCornerBadge } from "./BookAnatomy";

/**
 * CoverH — Minimal Emblem / Gold Foil Medallion
 * Layout: Luxury minimalist dark matte with a central gold foil crest, double hairline border, Cinzel typography.
 * Props: title, semester, tagline, image, accent, university, href, className, isComingSoon, showSemester
 */
export default function CoverH({
  title = "Business Ethics & Governance",
  semester = 7,
  tagline,
  image,
  accent = "#F5B82E",
  university = "TU",
  href,
  className = "",
  isComingSoon = false,
  showSemester = false,
}) {
  const cleanTitle = (title || "Subject Title").trim();
  const semesterNum = typeof semester === "number" ? semester : parseInt(String(semester).match(/\d+/)?.[0] || "7", 10);
  const semesterLabel = `Semester ${semesterNum}`;

  return (
    <BookCardRoot href={href} className={className}>
      <BookSpine spineColor="navy" />
      <BookBacking />
      <InsideFirstPage
        name={cleanTitle}
        semesterLabel={semesterLabel}
        uniShortName={university}
        showSemester={showSemester}
      />

      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] bg-[#070A11] border-y border-neutral-800 rounded-r-2xl z-20 flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.4),5px_6px_22px_rgba(0,0,0,0.45)]">
        {isComingSoon && <ComingSoonCornerBadge />}
        {image && (
          <div className="absolute inset-0 z-0 opacity-20 mix-blend-luminosity">
            <Image
              src={image}
              alt={cleanTitle}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-[#070A11]/85" />
          </div>
        )}

        {/* Double Hairline Gold Border Inset */}
        <div className="absolute inset-[10px] sm:inset-[12px] border border-amber-400/35 rounded-r-xl pointer-events-none z-10" />
        <div className="absolute inset-[13px] sm:inset-[15px] border border-amber-400/15 rounded-r-lg pointer-events-none z-10" />

        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/80 to-transparent pointer-events-none z-20" />

        {/* Top Header */}
        <div className="relative z-20 pt-4 px-4 flex items-center justify-between select-none">
          <span className="px-2 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider bg-black/60 text-amber-300/90 border border-amber-400/20">
            {university || "TU"}
          </span>
        </div>

        {/* Centerpiece Vector Academic Medallion */}
        <div className="relative z-20 my-auto flex flex-col items-center justify-center px-4 select-none">
          <svg
            viewBox="0 0 100 100"
            className="w-14 h-14 sm:w-16 sm:h-16 text-amber-400 drop-shadow-[0_0_12px_rgba(245,184,46,0.35)] mb-3 select-none"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="50" cy="50" r="46" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.6" />
            <circle cx="50" cy="50" r="41" strokeWidth="1.8" />
            <circle cx="50" cy="50" r="38" strokeWidth="0.8" opacity="0.4" />
            <path d="M 22 55 C 20 40, 26 28, 38 22 C 34 29, 34 40, 36 50" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 78 55 C 80 40, 74 28, 62 22 C 66 29, 66 40, 64 50" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 36 62 Q 50 56 64 62 L 64 45 Q 50 39 36 45 Z" strokeWidth="1.4" fill="rgba(245,184,46,0.1)" />
            <line x1="50" y1="41" x2="50" y2="59" strokeWidth="1.2" />
            <polygon points="50,22 47,33 53,33" fill="currentColor" strokeWidth="0.5" />
            <circle cx="50" cy="18" r="2" fill="currentColor" />
          </svg>

          {/* Subject Title: Exact, centered, and proportional */}
          <h2
            className={`font-['Cinzel',serif] text-center font-bold text-white uppercase leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] max-w-[90%] mx-auto line-clamp-3 transition-colors group-hover:text-amber-100 ${
              cleanTitle.length > 40
                ? "text-sm sm:text-base tracking-tight"
                : cleanTitle.length > 36
                ? "text-sm sm:text-base tracking-normal"
                : cleanTitle.length > 22
                ? "text-base sm:text-lg tracking-[0.08em]"
                : "text-lg sm:text-xl tracking-[0.14em]"
            }`}
          >
            {cleanTitle}
          </h2>
        </div>

        {/* Bottom space */}
        <div className="relative z-20 pb-4 px-4" />
      </div>
    </BookCardRoot>
  );
}
