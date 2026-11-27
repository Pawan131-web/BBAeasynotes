"use client";

import Image from "next/image";
import { BookSpine, BookBacking, InsideFirstPage, BookCardRoot, ComingSoonCornerBadge } from "./BookAnatomy";

/**
 * CoverD — Cyberpunk / High-Tech Telemetry HUD Cover
 * Reproduces the E-Commerce & Digital Business (e-com) design.
 * Props: title, semester, tagline, image, accent, university, href, className, isComingSoon, showSemester
 */
export default function CoverD({
  title = "E-Commerce & Digital Business",
  semester = 6,
  tagline,
  image,
  accent = "#FACC15",
  university = "TU",
  href,
  className = "",
  isComingSoon = false,
  showSemester = false,
}) {
  const coverImage = image !== undefined ? image : "/subjects/ecom-cover-v1.jpg";
  const semesterNum = typeof semester === "number" ? semester : parseInt(String(semester).match(/\d+/)?.[0] || "6", 10);
  const semesterLabel = `Semester ${semesterNum}`;

  return (
    <BookCardRoot href={href} className={className}>
      <BookSpine spineColor="amber" />
      <BookBacking spineColor="amber" />
      <InsideFirstPage
        name={title}
        semesterLabel={semesterLabel}
        uniShortName={university}
        showSemester={showSemester}
      />

      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] bg-[#FACC15] border-y border-amber-400/90 rounded-r-2xl z-20 flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.2),5px_6px_18px_rgba(0,0,0,0.2)]">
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
          <div className="absolute inset-0 bg-[#FACC15]" />
        )}

        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-amber-700/35 to-transparent pointer-events-none z-20" />

        {/* Subtle Vector Radar Accent */}
        <svg
          viewBox="0 0 340 500"
          className="absolute inset-0 w-full h-full pointer-events-none z-15 overflow-visible select-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.3)] opacity-60"
        >
          <g className="stroke-white fill-none">
            <circle cx="230" cy="250" r="28" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
            <circle cx="230" cy="250" r="54" strokeWidth="1.4" strokeDasharray="18 10 4 10" opacity="0.75" />
            <circle cx="230" cy="250" r="82" strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />
          </g>
        </svg>

        {/* Top Header Badge */}
        <div className="relative z-20 pt-3 px-3.5 flex items-center justify-between select-none">
          <span className="px-2 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider bg-black/80 text-amber-300 border border-black shadow-xs">
            {university || "TU"}
          </span>
        </div>

        {/* Bottom Title Area: Clean, readable, and bold */}
        <div className="relative z-20 px-3.5 pb-5 pt-2 select-none text-center">
          <h2
            className={`font-sans font-black tracking-tight uppercase leading-tight text-black drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] line-clamp-3 max-w-[92%] mx-auto ${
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
