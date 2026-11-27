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
import { formatSpacedSemester, splitT1Title, computeTitleTypography } from "../covers/titleTypography";

/**
 * Template T1 — Warm Cinematic Literary Cover
 * Modeled pixel-identically on OriginalPOMCover ("Principles of Management").
 */
export function TemplateT1({
  title = "Principles of Management",
  semester = "Semester 1",
  courseCode = "",
  tagline = "",
  image = "/subjects/pom.jpg",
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
  const { prefix, main } = splitT1Title(title);
  const titleStyle = computeTitleTypography(main, 'T1');

  const content = (
    <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
      <div className="@container relative w-full h-full bg-slate-950 border-y border-slate-800/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]">
        {isComingSoon && <ComingSoonCornerBadge />}

        {/* Background Cover Image */}
        <Image
          src={image || "/subjects/pom.jpg"}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-106 transition-transform duration-700 ease-out"
          style={{ objectPosition: focalPoint }}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          decoding="async"
        />

      {/* Atmospheric Lighting Layers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(245,184,46,0.2)_0%,rgba(14,24,54,0.65)_55%,rgba(5,9,20,0.95)_100%)] pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 via-black/50 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none" />
      <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20" />

      {/* Top Header: "SEMESTER N" */}
      <div className={`relative z-10 ${isComingSoon ? "pt-7.5 sm:pt-8" : "pt-4 sm:pt-4.5"} px-3.5 text-center`}>
        <span className="inline-block font-['Cormorant_Garamond',serif] text-[11px] sm:text-xs font-semibold text-white/95 uppercase tracking-[0.35em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          {formatSpacedSemester(semester)}
        </span>
        <span className="block text-[8.5px] sm:text-[9px] font-bold text-amber-300/80 uppercase tracking-[0.25em] mt-0.5">
          {authorLine || "BBA Academic Series"}
        </span>
      </div>

      {/* Bottom Title & Subtitle */}
      <div className="relative z-10 p-4 sm:p-4.5 pb-4 sm:pb-4.5">
        <div className="leading-none select-none">
          {prefix && (
            <span className="block font-['Cormorant_Garamond',serif] italic font-semibold text-lg sm:text-xl text-amber-200/95 tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] mb-0.5">
              {prefix}
            </span>
          )}
          <span
            className="block font-['Playfair_Display',serif] italic font-black text-[#FDE68A] drop-shadow-[0_4px_16px_rgba(245,184,46,0.35)]"
            style={{
              fontSize: titleStyle.fontSize,
              lineHeight: titleStyle.lineHeight,
              wordBreak: 'normal',
              overflowWrap: 'normal',
              hyphens: 'none',
              textWrap: 'balance'
            }}
          >
            {main}
          </span>
        </div>

        {tagline ? (
          <p className="font-['Cormorant_Garamond',serif] italic text-[11px] sm:text-[11.5px] text-white/90 leading-snug mt-1.5 line-clamp-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {tagline}
          </p>
        ) : null}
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

export default TemplateT1;
