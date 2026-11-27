"use client";

import Image from "next/image";
import { BookSpine, BookBacking, InsideFirstPage, BookCardRoot, ComingSoonCornerBadge } from "./BookAnatomy";

/**
 * CoverF — Atmospheric Rainlit / Emotive Showcase
 * Directly inspired by "Beautiful Lies" (book designs/image copy 4.png).
 * Props: title, semester, tagline, image, accent, university, href, className, isComingSoon, showSemester
 */
export default function CoverF({
  title = "Business Communication",
  semester = 3,
  tagline,
  image,
  accent = "#F5B82E",
  university = "TU",
  href,
  className = "",
  isComingSoon = false,
  showSemester = false,
}) {
  const coverImage = image !== undefined ? image : "/subjects/bc.jpg";
  const semesterNum = typeof semester === "number" ? semester : parseInt(String(semester).match(/\d+/)?.[0] || "3", 10);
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

      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] bg-[#080C14] border-y border-slate-800/90 rounded-r-2xl z-20 flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.3),5px_6px_20px_rgba(0,0,0,0.35)]">
        {isComingSoon && <ComingSoonCornerBadge />}
        {coverImage ? (
          <Image
            src={coverImage}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center group-hover:scale-106 transition-transform duration-700 ease-out"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#0B1220] to-[#05080E] flex items-center justify-center">
            <div className="w-32 h-32 rounded-full border border-amber-400/20 bg-amber-500/5 blur-sm" />
          </div>
        )}

        {/* Golden Radiance gradient */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(circle at 50% 30%, rgba(245,184,46,0.22) 0%, rgba(14,24,54,0.65) 50%, rgba(5,9,20,0.94) 100%)",
          }}
        />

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
            className={`font-['Playfair_Display',serif] italic font-bold text-amber-200 tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] leading-tight line-clamp-3 max-w-[92%] mx-auto transition-colors group-hover:text-white ${
              title.length > 36
                ? "text-base sm:text-lg"
                : title.length > 22
                ? "text-lg sm:text-xl"
                : "text-xl sm:text-2xl"
            }`}
          >
            {title}
          </h2>
        </div>
      </div>
    </BookCardRoot>
  );
}
