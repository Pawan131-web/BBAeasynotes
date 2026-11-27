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
import { formatSpacedSemester, computeTitleTypography } from "../covers/titleTypography";

/**
 * Template T2 — Double-Exposure Chrome Silhouette
 * Modeled pixel-identically on OriginalFACover ("Financial Accounting").
 */
export function TemplateT2({
  title = "Financial Accounting",
  semester = "Semester 2",
  courseCode = "",
  tagline = "",
  image = "/subjects/fa-double-exposure-v1.jpg",
  focalPoint = "center",
  authorLine = "BBA Academic Series",
  university = "TU",
  href = "",
  className = "",
  isComingSoon = false,
  showAnatomy = true,
  heightClass,
  priority = false,
}) {
  const titleStyle = computeTitleTypography(title, 'T2');

  const content = (
    <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
      <div className="@container relative w-full h-full bg-slate-950 border-y border-slate-800/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]">
        {isComingSoon && <ComingSoonCornerBadge />}

        {/* Background Double-Exposure Art */}
        <Image
          src={image || "/subjects/fa-double-exposure-v1.jpg"}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          style={{ objectPosition: focalPoint }}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          decoding="async"
        />

      {/* Dark Cinematic Atmospheric Lighting Layers */}
      <div className="absolute inset-0 bg-slate-950/35 mix-blend-multiply pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,30,0.85)_85%)] pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 via-black/50 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none" />
      <div className="absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20" />

      {/* Top Header: "SEMESTER N" */}
      <div className={`relative z-10 ${isComingSoon ? "pt-7.5 sm:pt-8" : "pt-4 sm:pt-4.5"} px-3.5 text-center`}>
        <span className="inline-block font-sans text-[11px] sm:text-xs font-bold text-white/95 uppercase tracking-[0.4em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          {formatSpacedSemester(semester)}
        </span>
        <span className="block text-[8.5px] sm:text-[9px] font-bold text-amber-300/80 uppercase tracking-[0.25em] mt-0.5">
          {authorLine || "BBA Academic Series"}
        </span>
      </div>

      {/* Bottom Title Area: Bold, Luminous Chrome Title with Anamorphic Lens Flare */}
      <div className="relative z-10 px-3 pb-5 sm:pb-6 flex flex-col items-center justify-center w-full">
        <div className="w-full max-w-[230px] flex flex-col items-center justify-center select-none text-center">
          <h2
            className="font-['Bebas_Neue',Impact,'Arial_Black',sans-serif] uppercase tracking-[0.06em] leading-[0.92] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
            style={{
              fontSize: titleStyle.fontSize,
              background: "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 55%, #F1F5F9 80%, #CBD5E1 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              wordBreak: 'normal',
              overflowWrap: 'normal',
              hyphens: 'none',
              textWrap: 'balance'
            }}
          >
            {title}
          </h2>

          {/* Anamorphic Lens Flare Line Streak */}
          <div className="w-full my-1.5 flex items-center justify-center relative">
            <svg viewBox="0 0 320 12" className="w-full h-3 overflow-visible pointer-events-none">
              <defs>
                <linearGradient id="t2FlareGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.35" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
              <line x1="15" y1="6" x2="305" y2="6" stroke="url(#t2FlareGrad)" strokeWidth="2" strokeLinecap="round" />
              <circle cx="160" cy="6" r="3.5" fill="#FFFFFF" filter="drop-shadow(0 0 6px #FDE68A)" />
            </svg>
          </div>

          {courseCode && (
            <span className="font-mono text-[8px] sm:text-[8.5px] font-bold text-slate-300 tracking-[0.25em] uppercase block drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              {courseCode}
            </span>
          )}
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

export default TemplateT2;
