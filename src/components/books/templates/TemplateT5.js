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
 * Template T5 — High-Tech Cyber HUD
 * Modeled pixel-identically on OriginalEComCover ("E-Commerce & Digital Business").
 */
export function TemplateT5({
  title = "E-Commerce & Digital Business",
  semester = "Semester 7",
  courseCode = "",
  tagline = "",
  image = "/subjects/ecom-cover-v1.jpg",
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
  const semNum = extractSemesterNumber(semester);
  const titleStyle = computeTitleTypography(title, 'T5');

  const content = (
    <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
      <div className="@container relative w-full h-full bg-[#FACC15] border-y border-amber-400/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.2),5px_6px_18px_rgba(0,0,0,0.2)]">
        {isComingSoon && <ComingSoonCornerBadge />}

        {/* Integrated Circular HUD Lens Artwork (Problem 3 Fix: never a raw hard-edged rectangle) */}
        {image && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 overflow-hidden">
            <div
              className="absolute rounded-full overflow-hidden flex items-center justify-center"
              style={{
                left: '67.6%',
                top: '51.6%',
                width: '78%',
                aspectRatio: '1/1',
                transform: 'translate(-50%, -50%)',
                boxShadow: 'inset 0 0 20px rgba(217,119,6,0.35), 0 0 16px rgba(250,204,21,0.2)',
              }}
            >
              <Image
                src={image}
                alt={title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover object-center group-hover:scale-106 transition-transform duration-700 ease-out"
                style={{ objectPosition: focalPoint }}
                priority={priority}
                loading={priority ? undefined : "lazy"}
                decoding="async"
              />
              {/* Soft inner vignette so edge dissolves seamlessly into cadmium yellow */}
              <div className="absolute inset-0 rounded-full shadow-[inset_0_0_16px_rgba(234,179,8,0.7)] pointer-events-none" />
            </div>
          </div>
        )}

        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-amber-700/35 to-transparent pointer-events-none z-20" />

        {/* High-Tech Vector HUD Overlay */}
        <svg
          viewBox="0 0 340 500"
          className="absolute inset-0 w-full h-full pointer-events-none z-15 overflow-visible select-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
        >
          <g className="text-white stroke-white fill-none">
            <line x1="205" y1="258" x2="255" y2="258" stroke="white" strokeWidth="1.2" opacity="0.85" />
            <line x1="230" y1="233" x2="230" y2="283" stroke="white" strokeWidth="1.2" opacity="0.85" />
            <circle cx="230" cy="258" r="6" stroke="white" strokeWidth="1.5" opacity="0.95" />
            <circle cx="230" cy="258" r="28" stroke="white" strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />
            <circle cx="230" cy="258" r="54" stroke="white" strokeWidth="1.6" strokeDasharray="18 10 4 10" opacity="0.9" />
            <circle cx="230" cy="258" r="82" stroke="white" strokeWidth="1.2" strokeDasharray="2 4" opacity="0.7" />
            <circle cx="230" cy="258" r="115" stroke="white" strokeWidth="2.2" strokeDasharray="65 15 15 15" opacity="0.9" />
            <circle cx="230" cy="258" r="138" stroke="white" strokeWidth="0.8" strokeDasharray="8 6" opacity="0.55" />
          </g>
        </svg>

      {/* Top Title Area */}
      <div className={`relative z-20 ${isComingSoon ? "pt-8 sm:pt-8.5" : "pt-4 sm:pt-4.5"} px-3.5 select-none`}>
        <h2
          className="font-sans font-black uppercase text-black drop-shadow-[0_1px_2px_rgba(255,255,255,0.4)]"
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

        <div className="mt-1 flex items-center gap-1.5">
          <span className="font-sans font-black text-[8px] sm:text-[8.5px] tracking-[0.18em] uppercase text-black">
            BBA DIGITAL CURRICULUM • SEMESTER {semNum}
          </span>
        </div>
      </div>

      {/* Bottom Area */}
      <div className="relative z-20 pb-3.5 px-4 select-none flex items-end justify-between">
        <div>
          <span className="font-sans text-[11px] sm:text-[12px] font-bold text-black tracking-[0.05em] block leading-none">
            {authorLine || "BBA Academic Series"}
          </span>
          <span className="font-mono text-[7.5px] sm:text-[8px] font-semibold text-black/75 tracking-[0.2em] uppercase block mt-0.5">
            {tagline ? tagline.toUpperCase() : (courseCode ? `${courseCode} • 2026` : "Omnichannel • Fintech • 2026")}
          </span>
        </div>

        <div className="text-right">
          <span className="font-mono text-[8.5px] sm:text-[9px] font-black text-black tracking-[0.15em] bg-black/10 px-1.5 py-0.5 rounded">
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
      <BookSpine spineColor="amber" />
      <BookBacking spineColor="amber" />
      <InsideFirstPage
        name={title}
        semesterLabel={typeof semester === "number" ? `Semester ${semester}` : semester}
        uniShortName={university}
        showSemester={false}
        spineColor="amber"
      />
      {content}
    </BookCardRoot>
  );
}

export default TemplateT5;
