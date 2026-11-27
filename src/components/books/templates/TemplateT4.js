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
 * Template T4 — Monumental Roman Editorial
 * Modeled pixel-identically on OriginalBLCover ("Business Law").
 */
export function TemplateT4({
  title = "Business Law",
  semester = "Semester 2",
  courseCode = "",
  tagline = "",
  image = "/subjects/bl-editorial-cover.jpg",
  focalPoint = "center",
  authorLine = "BY BBA ACADEMIC SERIES",
  university = "TU",
  href = "",
  className = "",
  isComingSoon = false,
  showAnatomy = true,
  heightClass,
  priority = false,
}) {
  const semNum = extractSemesterNumber(semester);
  const titleStyle = computeTitleTypography(title, 'T4');

  const content = (
    <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
      <div className="@container relative w-full h-full bg-black border-y border-neutral-900 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.4),5px_6px_20px_rgba(0,0,0,0.45)]">
        {isComingSoon && <ComingSoonCornerBadge />}

        {/* Background Editorial Art */}
        <Image
          src={image || "/subjects/bl-editorial-cover.jpg"}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          style={{ objectPosition: focalPoint }}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          decoding="async"
        />

      {/* Left spine shadow overlay */}
      <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/80 to-transparent pointer-events-none z-20" />

      {/* Top pure black blend gradient */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black via-black/90 to-transparent pointer-events-none z-10" />

      {/* TOP TITLE AREA: Monumental High-Contrast Roman Serif */}
      <div className={`relative z-20 ${isComingSoon ? "pt-8 sm:pt-8.5" : "pt-4.5 sm:pt-5"} px-3.5 select-none text-center`}>
        <h2
          className="font-['Cinzel',serif] font-black uppercase text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] transition-colors group-hover:text-cyan-100"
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

        <div className="mt-2">
          <span className="font-['Cinzel',serif] text-[8.5px] sm:text-[9px] font-semibold text-slate-300 tracking-[0.32em] uppercase block drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {authorLine || "BY BBA ACADEMIC SERIES"}
          </span>
          <span className="font-sans text-[7.5px] sm:text-[8px] font-bold text-amber-300/80 tracking-[0.25em] uppercase block mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            SEMESTER {semNum} {courseCode ? `• ${courseCode}` : "• LEGAL FRAMEWORKS"}
          </span>
        </div>
      </div>

      {/* BOTTOM AREA: Editorial Attribution & Badge */}
      <div className="relative z-20 pb-3 px-4 select-none flex items-end justify-between">
        <div>
          <span className="font-['Cinzel',serif] text-[8px] sm:text-[8.5px] font-semibold text-slate-400 tracking-[0.25em] uppercase block leading-none">
            {tagline ? tagline.toUpperCase() : (courseCode ? `${courseCode} • 2026` : "LEGAL FRAMEWORKS • 2026")}
          </span>
        </div>

        <div className="text-right">
          <span className="font-mono text-[8px] sm:text-[8.5px] font-bold text-cyan-300/90 tracking-[0.15em] bg-cyan-950/60 border border-cyan-800/50 px-1.5 py-0.5 rounded">
            SEM {semNum}
          </span>
        </div>
      </div>
    </div>
  </div>
);

  if (!showAnatomy) {
    return <div className={`relative aspect-[2/3] w-full ${className}`}>{content}</div>;
  }

  return (
    <BookCardRoot href={href} className={className} heightClass={heightClass}>
      <BookSpine spineColor="black" />
      <BookBacking spineColor="black" />
      <InsideFirstPage
        name={title}
        semesterLabel={typeof semester === "number" ? `Semester ${semester}` : semester}
        uniShortName={university}
        showSemester={false}
        spineColor="black"
      />
      {content}
    </BookCardRoot>
  );
}

export default TemplateT4;
