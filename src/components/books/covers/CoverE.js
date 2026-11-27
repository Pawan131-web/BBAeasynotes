"use client";

import Image from "next/image";
import { BookSpine, BookBacking, InsideFirstPage, BookCardRoot, ComingSoonCornerBadge } from "./BookAnatomy";

/**
 * CoverE — Monumental Editorial Noir Cover
 * Directly reproduces the Business Law (BL) design inspired by Olivia Wilson's "SPACE".
 * Props: title, semester, tagline, image, accent, university, href, className, isComingSoon, showSemester
 */
export default function CoverE({
  title = "Business Law",
  semester = 4,
  tagline,
  image,
  accent = "#06B6D4",
  university = "TU",
  href,
  className = "",
  isComingSoon = false,
  showSemester = false,
}) {
  const coverImage = image !== undefined ? image : "/subjects/bl-editorial-cover.jpg";
  const semesterNum = typeof semester === "number" ? semester : parseInt(String(semester).match(/\d+/)?.[0] || "4", 10);
  const semesterLabel = `Semester ${semesterNum}`;

  return (
    <BookCardRoot href={href} className={className}>
      {/* Left Hardcover Spine: Pure Obsidian Black */}
      <BookSpine spineColor="black" />

      {/* Back Cover: Pure Obsidian Black */}
      <BookBacking spineColor="black" />

      <InsideFirstPage
        name={title}
        semesterLabel={semesterLabel}
        uniShortName={university}
        showSemester={showSemester}
      />

      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] bg-black border-y border-neutral-900 rounded-r-2xl z-20 flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.4),5px_6px_20px_rgba(0,0,0,0.45)]">
        {isComingSoon && <ComingSoonCornerBadge />}
        {/* Background Editorial Art */}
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
          <div className="absolute inset-0 bg-[#070709] flex items-center justify-center">
            <div className="w-40 h-40 rounded-full border border-cyan-500/20 bg-cyan-950/20 blur-md" />
          </div>
        )}

        {/* Left spine shadow overlay */}
        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/80 to-transparent pointer-events-none z-20" />

        {/* Vignette gradients */}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/85 via-black/40 to-transparent pointer-events-none z-10" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none z-10" />

        {/* Top Header Badge */}
        <div className="relative z-20 pt-3 px-3.5 flex items-center justify-between select-none">
          <span className="px-2 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider bg-black/70 text-cyan-300 border border-cyan-800/50 backdrop-blur-xs">
            {university || "TU"}
          </span>
        </div>

        {/* Bottom Title Area */}
        <div className="relative z-20 px-3.5 pb-5 sm:pb-6 flex flex-col items-center justify-center w-full select-none text-center">
          <h2
            className={`font-['Cinzel',serif] font-bold uppercase text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] leading-tight line-clamp-3 max-w-[92%] mx-auto transition-colors group-hover:text-cyan-100 ${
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

          <div className="w-12 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent mx-auto mt-2" />
        </div>
      </div>
    </BookCardRoot>
  );
}
