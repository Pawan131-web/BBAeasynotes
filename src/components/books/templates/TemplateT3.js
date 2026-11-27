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
 * Template T3 — Classic Editorial Noir with Star Flourish
 * Modeled pixel-identically on OriginalMMCover ("Marketing Management").
 */
export function TemplateT3({
  title = "Marketing Management",
  semester = "Semester 3",
  courseCode = "",
  tagline = "",
  image = "/subjects/mm-dark-v1.jpg",
  focalPoint = "center",
  authorLine = "BBA Series",
  university = "TU",
  href = "",
  className = "",
  isComingSoon = false,
  showAnatomy = true,
  heightClass,
  priority = false,
}) {
  const semNum = extractSemesterNumber(semester);
  const titleStyle = computeTitleTypography(title, 'T3');

  const content = (
    <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
      <div className="@container relative w-full h-full bg-slate-950 border-y border-slate-800/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]">
        {isComingSoon && <ComingSoonCornerBadge />}

        {/* Background Night Cover Art */}
        <Image
          src={image || "/subjects/mm-dark-v1.jpg"}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          style={{ objectPosition: focalPoint }}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          decoding="async"
        />

      {/* Dark Cinematic Atmospheric Overlays */}
      <div className="absolute inset-0 bg-slate-950/25 mix-blend-multiply pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,30,0.85)_85%)] pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 via-black/55 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none" />
      <div className="absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20" />

      {/* Top Header Row */}
      <div className={`relative z-10 ${isComingSoon ? "pt-8 sm:pt-8.5" : "pt-3.5 sm:pt-4"} px-3 sm:px-3.5 flex items-start justify-between gap-2`}>
        {/* Top-Left: Tagline / Principle (Omitted if no tagline provided) */}
        {tagline ? (
          <div className="text-left max-w-[125px] sm:max-w-[135px]">
            <p className="font-['Cormorant_Garamond',serif] italic text-[10px] sm:text-[10.5px] leading-[1.15] text-slate-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] line-clamp-2">
              &ldquo;{tagline}&rdquo;
            </p>
            {courseCode && (
              <span className="block font-['Cinzel',serif] text-[7.5px] sm:text-[8px] font-bold text-amber-300/85 tracking-[0.2em] uppercase mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                &mdash; {courseCode}
              </span>
            )}
          </div>
        ) : (
          <div />
        )}

        {/* Top-Right: Semester Tag */}
        <div className="text-right shrink-0">
          <span className="font-['Cinzel',serif] text-[10px] sm:text-[11px] font-black text-white/95 tracking-[0.25em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] block">
            SEMESTER {semNum}
          </span>
          <span className="font-['Cinzel',serif] text-[8px] sm:text-[8.5px] font-bold text-amber-300/80 tracking-[0.2em] uppercase block mt-0.5">
            {authorLine || "BBA Series"}
          </span>
        </div>
      </div>

      {/* Bottom Title Area: Grand Roman Serif Typography with Star Flourish */}
      <div className="relative z-10 px-3.5 pb-4 sm:pb-5 flex flex-col items-center text-center select-none">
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

        {/* Classical Diamond Ornament Motif (— ❖ —) */}
        <div className="flex items-center justify-center gap-2 my-1.5 opacity-90">
          <span className="w-7 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-amber-300" />
          <svg viewBox="0 0 24 24" className="w-3 h-3 text-amber-300 fill-current drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]">
            <path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z" />
          </svg>
          <span className="w-7 h-[1px] bg-gradient-to-l from-transparent via-amber-400/60 to-amber-300" />
        </div>

        <span className="font-['Cinzel',serif] text-[8.5px] sm:text-[9px] font-bold text-amber-300/85 tracking-[0.28em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] block">
          BBA ACADEMIC CURRICULUM
        </span>

        <span className="font-['Cinzel',serif] text-[7.5px] sm:text-[8px] font-semibold text-slate-400 tracking-[0.35em] uppercase block mt-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
          {courseCode ? `${courseCode} • 2026 EDITION` : "2 0 2 6   E D I T I O N"}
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
      <BookSpine />
      <BookBacking />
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

export default TemplateT3;
