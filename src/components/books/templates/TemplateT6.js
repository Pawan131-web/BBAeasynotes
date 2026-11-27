"use client";

import React from "react";
import Image from "next/image";
import {
  BookCardRoot,
  BookSpine,
  BookBacking,
  InsideFirstPage,
  ComingSoonCornerBadge,
} from "../covers/BookAnatomy";
import { extractSemesterNumber, computeTitleTypography } from "../covers/titleTypography";

/**
 * Template T6 — BBA Easy Notes Brand Cover
 * The official platform fallback hardcover specified in COVER_TEMPLATES.md.
 */
export function TemplateT6({
  title = "Subject Notes",
  semester = "Semester 1",
  courseCode = "",
  tagline = "",
  authorLine = "BBA Easy Notes",
  university = "TU",
  href = "",
  className = "",
  isComingSoon = false,
  showAnatomy = true,
  heightClass,
  priority = false,
}) {
  const semNum = extractSemesterNumber(semester);
  const titleStyle = computeTitleTypography(title, 'T6');

  const content = (
    <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
      <div className="@container relative w-full h-full bg-[#0B192C] border-y border-blue-900/80 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.35),5px_6px_18px_rgba(0,0,0,0.4)]">
        {isComingSoon && <ComingSoonCornerBadge />}

      {/* Atmospheric Vertical Gradient Canvas */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1E3E62]/90 via-[#0B192C] to-[#040812] pointer-events-none" />

      {/* Subtle Geometric Micro-Lattice Grid */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="t6Lattice" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M12 0 L24 12 L12 24 L0 12 Z" fill="none" stroke="#FFFFFF" strokeWidth="0.75" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#t6Lattice)" />
      </svg>

      {/* Left Hinge Crease Shadow */}
      <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/80 to-transparent pointer-events-none z-20" />

      {/* Top Header Zone */}
      <div className={`relative z-10 ${isComingSoon ? "pt-8 sm:pt-8.5" : "pt-4.5 sm:pt-5"} px-3.5 text-center select-none`}>
        <span className="inline-block font-['Cinzel',serif] text-[11px] sm:text-xs font-bold text-white/95 uppercase tracking-[0.35em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          SEMESTER {semNum}
        </span>
        <span className="block text-[8px] sm:text-[8.5px] font-bold text-amber-300 tracking-[0.25em] uppercase mt-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
          {university === "PU"
            ? "POKHARA UNIVERSITY BBA SERIES"
            : university === "KU"
            ? "KATHMANDU UNIVERSITY BBA SERIES"
            : university === "PU-East"
            ? "PURBANCHAL UNIVERSITY BBA SERIES"
            : "TRIBHUVAN UNIVERSITY BBA SERIES"}
        </span>
      </div>

      {/* Middle Zone: Centered Brand Emblem with Ambient Radial Glow */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-2 select-none pointer-events-none">
        <div className="relative flex items-center justify-center">
          {/* Radial Backlight */}
          <div className="absolute w-36 h-36 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.2)_0%,rgba(30,62,98,0.3)_50%,transparent_75%)] blur-md pointer-events-none" />
          <div className="relative w-28 sm:w-32 aspect-auto drop-shadow-[0_4px_16px_rgba(250,204,21,0.3)]">
            <Image
              src="/bbaeasynoteslogo-white.png"
              alt="BBA Easy Notes Brand Logo"
              width={140}
              height={50}
              className="w-full h-auto object-contain opacity-95 group-hover:scale-105 transition-transform duration-500"
              priority
            />
          </div>
        </div>
      </div>

      {/* Bottom Title Zone: Classic Roman Serif & Star Flourish */}
      <div className="relative z-10 px-3.5 pb-4.5 sm:pb-5 flex flex-col items-center text-center select-none">
        <h2
          className="font-['Cinzel',serif] font-black uppercase text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] transition-colors group-hover:text-amber-100"
          style={{
            fontSize: titleStyle.fontSize,
            lineHeight: titleStyle.lineHeight,
            letterSpacing: titleStyle.letterSpacing,
            wordBreak: 'normal',
            overflowWrap: 'normal',
            hyphens: 'none',
            textWrap: 'balance'
          }}
        >
          {title}
        </h2>

        {/* Classical Star Flourish Motif (— ❖ —) */}
        <div className="flex items-center justify-center gap-2 my-1.5 opacity-90">
          <span className="w-7 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-amber-300" />
          <svg viewBox="0 0 24 24" className="w-3 h-3 text-amber-300 fill-current drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]">
            <path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z" />
          </svg>
          <span className="w-7 h-[1px] bg-gradient-to-l from-transparent via-amber-400/60 to-amber-300" />
        </div>

        <span className="font-mono text-[8.5px] sm:text-[9px] font-semibold text-amber-300/85 tracking-[0.2em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] block">
          {courseCode ? `${courseCode} • BBA CURRICULUM` : "BBA ACADEMIC CURRICULUM"}
        </span>

        <span className="font-['Cinzel',serif] text-[7.5px] sm:text-[8px] font-semibold text-slate-400 tracking-[0.3em] uppercase block mt-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
          BBA EASY NOTES • OFFICIAL SERIES
        </span>
      </div>
    </div>
  </div>
);

  if (!showAnatomy) {
    return <div className={`relative aspect-[2/3] w-full ${className}`}>{content}</div>;
  }

  return (
    <BookCardRoot href={href} className={className} heightClass={heightClass}>
      <BookSpine spineColor="navy" />
      <BookBacking spineColor="default" />
      <InsideFirstPage
        name={title}
        semesterLabel={typeof semester === "number" ? `Semester ${semester}` : semester}
        uniShortName={university}
        showSemester={false}
      />
      {content}
    </BookCardRoot>
  );
}

export default TemplateT6;
