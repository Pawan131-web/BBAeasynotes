"use client";

import React from "react";
import Image from "next/image";
import {
  BookCardRoot,
  BookSpine,
  BookBacking,
  InsideFirstPage,
  ComingSoonCornerBadge,
} from "./covers/BookAnatomy";

// =========================================================================
// 1. ORIGINAL PRINCIPLES OF MANAGEMENT (POM) COVER
// Full-bleed desert sunset artwork, spaced semester, Alex Brush script & Playfair Display italic serif
// Exact code preserved from commit bde75d2 ("Before connecting the API")
// =========================================================================
export function OriginalPOMCover({
  title = "Principles of Management",
  semester = "Semester 1",
  university = "TU",
  href = "/notes/principles-of-management",
  className = "",
  isComingSoon = false,
  heightClass,
  priority = false,
}) {
  return (
    <BookCardRoot href={href} className={className} heightClass={heightClass}>
      <BookSpine />
      <BookBacking />
      <InsideFirstPage
        name="Principles of Management"
        semesterLabel="Semester 1"
        uniShortName={university}
        showSemester={false}
      />

      {/* 3D Hinge: pure 3D transform container without clipping */}
      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
        {/* Inner 2D Face: handles clipping, rounded-r-2xl, borders and shadows */}
        <div className="relative w-full h-full bg-slate-950 border-y border-slate-800/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]">
          {isComingSoon && <ComingSoonCornerBadge />}

          {/* Background Full-Bleed Cover Image */}
          <Image
            src="/subjects/pom.jpg"
            alt="Principles of Management"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center group-hover:scale-106 transition-transform duration-700 ease-out"
            priority={priority}
            loading={priority ? undefined : "lazy"}
            decoding="async"
          />

          {/* Atmospheric Lighting Layers */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(245,184,46,0.2)_0%,rgba(14,24,54,0.65)_55%,rgba(5,9,20,0.95)_100%)] pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 via-black/50 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none" />
          <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20" />

          {/* Top Header: "SEMESTER 1" */}
          <div className={`relative z-10 ${isComingSoon ? "pt-7.5 sm:pt-8" : "pt-4 sm:pt-4.5"} px-3.5 text-center`}>
            <span className="inline-block font-['Cormorant_Garamond',serif] text-[11px] sm:text-xs font-semibold text-white/95 uppercase tracking-[0.35em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              S E M E S T E R &nbsp; 1
            </span>
            <span className="block text-[8.5px] sm:text-[9px] font-bold text-amber-300/80 uppercase tracking-[0.25em] mt-0.5">
              BBA Academic Series
            </span>
          </div>

          {/* Bottom Title & Subtitle */}
          <div className="relative z-10 p-4 sm:p-4.5 pb-4 sm:pb-4.5">
            <div className="leading-none select-none">
              <span className="block font-['Alex_Brush',cursive] text-3xl sm:text-[36px] text-white font-normal tracking-wide drop-shadow-[0_3px_12px_rgba(0,0,0,0.9)] -mb-1 group-hover:text-amber-100 transition-colors">
                Principles of
              </span>
              <span className="block font-['Playfair_Display',serif] italic font-black text-xl sm:text-[23px] text-[#FDE68A] tracking-tight drop-shadow-[0_4px_16px_rgba(245,184,46,0.35)]">
                Management
              </span>
            </div>

            <p className="font-['Cormorant_Garamond',serif] italic text-[11px] sm:text-[11.5px] text-white/90 leading-snug mt-1.5 line-clamp-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
              Introduction to management theories, leadership frameworks & organization structure.
            </p>
          </div>
        </div>
      </div>
    </BookCardRoot>
  );
}

// =========================================================================
// 2. ORIGINAL FINANCIAL ACCOUNTING (FA) COVER
// Double-exposure silhouette, SVG Chrome metallic title with horizontal lens flare
// Inspired directly by book designs/image.png (Native Invisibility)
// Exact code preserved from commit bde75d2 ("Before connecting the API")
// =========================================================================
export function OriginalFACover({
  title = "Financial Accounting",
  semester = "Semester 2",
  university = "TU",
  href = "/notes/financial-accounting",
  className = "",
  isComingSoon = false,
  heightClass,
  priority = false,
}) {
  return (
    <BookCardRoot href={href} className={className} heightClass={heightClass}>
      <BookSpine />
      <BookBacking />
      <InsideFirstPage
        name="Financial Accounting"
        semesterLabel="Semester 2"
        uniShortName={university}
        showSemester={false}
      />

      {/* 3D Hinge: pure 3D transform container without clipping */}
      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
        {/* Inner 2D Face: handles clipping, rounded-r-2xl, borders and shadows */}
        <div className="relative w-full h-full bg-slate-950 border-y border-slate-800/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]">
          {isComingSoon && <ComingSoonCornerBadge />}

          {/* Background Double-Exposure Art */}
          <Image
            src="/subjects/fa-double-exposure-v1.jpg"
            alt="Financial Accounting"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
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

          {/* Top Header: "SEMESTER 2" */}
          <div className={`relative z-10 ${isComingSoon ? "pt-7.5 sm:pt-8" : "pt-4 sm:pt-4.5"} px-3.5 text-center`}>
            <span className="inline-block font-sans text-[11px] sm:text-xs font-bold text-white/95 uppercase tracking-[0.4em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              S E M E S T E R &nbsp; 2
            </span>
            <span className="block text-[8.5px] sm:text-[9px] font-bold text-amber-300/80 uppercase tracking-[0.25em] mt-0.5">
              BBA Academic Series
            </span>
          </div>

          {/* Bottom Title Area: Bold, Luminous Chrome Title (Auto-Scales, Never Cuts Off) */}
          <div className="relative z-10 px-3 pb-5 sm:pb-6 flex flex-col items-center justify-center w-full">
            <svg
              viewBox="0 0 320 110"
              className="w-full max-w-[225px] mx-auto select-none overflow-visible drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
              aria-label="Financial Accounting"
            >
              <defs>
                <linearGradient id="faLuminousChrome" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="55%" stopColor="#FFFFFF" />
                  <stop offset="80%" stopColor="#F1F5F9" />
                  <stop offset="100%" stopColor="#CBD5E1" />
                </linearGradient>

                <linearGradient id="faFlareGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.3" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>

              {/* LINE 1: FINANCIAL */}
              <text
                x="160"
                y="42"
                textAnchor="middle"
                fontFamily="'Bebas Neue', Impact, 'Arial Black', sans-serif"
                fontSize="42"
                fontWeight="900"
                letterSpacing="2.5"
                fill="url(#faLuminousChrome)"
                stroke="#FFFFFF"
                strokeWidth="0.5"
                strokeOpacity="0.8"
              >
                FINANCIAL
              </text>

              {/* Horizontal Anamorphic Lens Flare Streak */}
              <line
                x1="15"
                y1="51"
                x2="305"
                y2="51"
                stroke="url(#faFlareGrad)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle
                cx="160"
                cy="51"
                r="4"
                fill="#FFFFFF"
                opacity="1"
                filter="drop-shadow(0 0 6px #FDE68A)"
              />

              {/* LINE 2: ACCOUNTING */}
              <text
                x="160"
                y="96"
                textAnchor="middle"
                fontFamily="'Bebas Neue', Impact, 'Arial Black', sans-serif"
                fontSize="44"
                fontWeight="900"
                letterSpacing="1.8"
                fill="url(#faLuminousChrome)"
                stroke="#FFFFFF"
                strokeWidth="0.5"
                strokeOpacity="0.8"
              >
                ACCOUNTING
              </text>
            </svg>
          </div>
        </div>
      </div>
    </BookCardRoot>
  );
}

// =========================================================================
// 3. ORIGINAL MARKETING MANAGEMENT (MM) COVER
// Dark nocturnal metropolis, Peter Drucker quote, Cinzel Roman serif & gold diamond star ornament
// Inspired directly by book designs/image copy.png (The Idiot / Dostoevsky style)
// Exact code preserved from commit bde75d2 ("Before connecting the API")
// =========================================================================
export function OriginalMMCover({
  title = "Marketing Management",
  semester = "Semester 3",
  university = "TU",
  href = "/notes/marketing-management",
  className = "",
  isComingSoon = false,
  heightClass,
  priority = false,
}) {
  return (
    <BookCardRoot href={href} className={className} heightClass={heightClass}>
      <BookSpine />
      <BookBacking />
      <InsideFirstPage
        name="Marketing Management"
        semesterLabel="Semester 3"
        uniShortName={university}
        showSemester={false}
      />

      {/* 3D Hinge: pure 3D transform container without clipping */}
      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
        {/* Inner 2D Face: handles clipping, rounded-r-2xl, borders and shadows */}
        <div className="relative w-full h-full bg-slate-950 border-y border-slate-800/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]">
          {isComingSoon && <ComingSoonCornerBadge />}

          {/* Background Night Commercial Metropolis */}
          <Image
            src="/subjects/mm-dark-v1.jpg"
            alt="Marketing Management"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            priority={priority}
            loading={priority ? undefined : "lazy"}
            decoding="async"
          />

          {/* Dark Cinematic Atmospheric Lighting Overlays */}
          <div className="absolute inset-0 bg-slate-950/25 mix-blend-multiply pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,30,0.85)_85%)] pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/90 via-black/55 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none" />
          <div className="absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-20" />

          {/* TOP HEADER ROW: Peter Drucker Quote (Left) & Semester 3 (Right) */}
          <div className={`relative z-10 ${isComingSoon ? "pt-8 sm:pt-8.5" : "pt-3.5 sm:pt-4"} px-3 sm:px-3.5 flex items-start justify-between gap-2`}>
            {/* Top-Left Literary Quote */}
            <div className="text-left max-w-[125px] sm:max-w-[135px]">
              <p className="font-['Cormorant_Garamond',serif] italic text-[10px] sm:text-[10.5px] leading-[1.15] text-slate-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                &ldquo;The aim of marketing is to know the customer.&rdquo;
              </p>
              <span className="block font-['Cinzel',serif] text-[7.5px] sm:text-[8px] font-bold text-amber-300/85 tracking-[0.2em] uppercase mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                &mdash; Peter Drucker
              </span>
            </div>

            {/* Top-Right Semester Tag */}
            <div className="text-right shrink-0">
              <span className="font-['Cinzel',serif] text-[10px] sm:text-[11px] font-black text-white/95 tracking-[0.25em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] block">
                SEMESTER 3
              </span>
              <span className="font-['Cinzel',serif] text-[8px] sm:text-[8.5px] font-bold text-amber-300/80 tracking-[0.2em] uppercase block mt-0.5">
                BBA Series
              </span>
            </div>
          </div>

          {/* BOTTOM TITLE AREA: Grand Roman Serif Typography */}
          <div className="relative z-10 px-3.5 pb-4 sm:pb-5 flex flex-col items-center text-center select-none">
            <h2 className="font-['Cinzel',serif] text-[23px] sm:text-[26px] leading-[0.95] font-black tracking-[0.2em] uppercase text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] transition-colors group-hover:text-amber-100">
              MARKETING
            </h2>

            <h2 className="font-['Cinzel',serif] text-[17px] sm:text-[19px] leading-[1] font-bold tracking-[0.24em] uppercase text-slate-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] mt-1 group-hover:text-white transition-colors">
              MANAGEMENT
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
              2 0 2 6 &nbsp; E D I T I O N
            </span>
          </div>
        </div>
      </div>
    </BookCardRoot>
  );
}

// =========================================================================
// 4. ORIGINAL BUSINESS LAW (BL) COVER
// Pure obsidian-black spine, Lady Justice in chiaroscuro, Monumental Cinzel Roman Serif near top
// Inspired directly by book designs/image copy 2.png (Space / Olivia Wilson style)
// Exact code preserved from commit bde75d2 ("Before connecting the API")
// =========================================================================
export function OriginalBLCover({
  title = "Business Law",
  semester = "Semester 2",
  university = "TU",
  href = "/notes/business-law",
  className = "",
  isComingSoon = false,
  heightClass,
  priority = false,
}) {
  return (
    <BookCardRoot href={href} className={className} heightClass={heightClass}>
      <BookSpine spineColor="black" />
      <BookBacking spineColor="black" />
      <InsideFirstPage
        name="Business Law"
        semesterLabel="Semester 2"
        uniShortName={university}
        showSemester={false}
        spineColor="black"
      />

      {/* 3D Hinge: pure 3D transform container without clipping */}
      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
        {/* Inner 2D Face: handles clipping, rounded-r-2xl, borders and shadows */}
        <div className="relative w-full h-full bg-black border-y border-neutral-900 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.4),5px_6px_20px_rgba(0,0,0,0.45)]">
          {isComingSoon && <ComingSoonCornerBadge />}

          {/* Background Editorial Art: Lady Justice, Dark Mist & Glowing Blue Butterflies */}
          <Image
            src="/subjects/bl-editorial-cover.jpg"
            alt="Business Law"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            priority={priority}
            loading={priority ? undefined : "lazy"}
            decoding="async"
          />

          {/* Left spine shadow overlay */}
          <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/80 to-transparent pointer-events-none z-20" />

          {/* Top pure black blend gradient */}
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black via-black/90 to-transparent pointer-events-none z-10" />

          {/* TOP TITLE AREA: Monumental High-Contrast Roman Serif (Matching "SPACE") */}
          <div className={`relative z-20 ${isComingSoon ? "pt-8 sm:pt-8.5" : "pt-4.5 sm:pt-5"} px-3.5 select-none text-center`}>
            <h2 className="font-['Cinzel',serif] text-[25px] sm:text-[28px] font-black tracking-[0.24em] uppercase text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] leading-[0.95] transition-colors group-hover:text-cyan-100">
              BUSINESS
            </h2>

            <h2 className="font-['Cinzel',serif] text-[27px] sm:text-[30px] font-black tracking-[0.38em] uppercase text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] leading-[0.95] mt-1 transition-colors group-hover:text-cyan-100">
              LAW
            </h2>

            <div className="mt-2">
              <span className="font-['Cinzel',serif] text-[8.5px] sm:text-[9px] font-semibold text-slate-300 tracking-[0.32em] uppercase block drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                BY BBA ACADEMIC SERIES
              </span>
              <span className="font-sans text-[7.5px] sm:text-[8px] font-bold text-amber-300/80 tracking-[0.25em] uppercase block mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                SEMESTER 2 &bull; CORPORATE & CONTRACT LAW
              </span>
            </div>
          </div>

          {/* BOTTOM AREA: Editorial Attribution */}
          <div className="relative z-20 pb-3 px-4 select-none flex items-end justify-between">
            <div>
              <span className="font-['Cinzel',serif] text-[8px] sm:text-[8.5px] font-semibold text-slate-400 tracking-[0.25em] uppercase block leading-none">
                LEGAL FRAMEWORKS &bull; 2026
              </span>
            </div>

            <div className="text-right">
              <span className="font-mono text-[8px] sm:text-[8.5px] font-bold text-cyan-300/90 tracking-[0.15em] bg-cyan-950/60 border border-cyan-800/50 px-1.5 py-0.5 rounded">
                SEM 2
              </span>
            </div>
          </div>
        </div>
      </div>
    </BookCardRoot>
  );
}

// =========================================================================
// 5. ORIGINAL E-COMMERCE & DIGITAL BUSINESS (E-COM) COVER
// Electric Cadmium Yellow, amber spine, vector HUD overlay & bold black title
// Inspired directly by book designs/image copy 3.png (Rise of the Cyborgs style)
// Exact code preserved from commit bde75d2 ("Before connecting the API")
// =========================================================================
export function OriginalEComCover({
  title = "E-Commerce & Digital Business",
  semester = "Semester 7",
  university = "TU",
  href = "/notes/ecommerce-digital-business",
  className = "",
  isComingSoon = false,
  heightClass,
  priority = false,
}) {
  return (
    <BookCardRoot href={href} className={className} heightClass={heightClass}>
      <BookSpine spineColor="amber" />
      <BookBacking spineColor="amber" />
      <InsideFirstPage
        name="E-Commerce & Digital Business"
        semesterLabel="Semester 7"
        uniShortName={university}
        showSemester={false}
        spineColor="amber"
      />

      {/* 3D Hinge: pure 3D transform container without clipping */}
      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
        {/* Inner 2D Face: handles clipping, rounded-r-2xl, borders and shadows */}
        <div className="relative w-full h-full bg-[#FACC15] border-y border-amber-400/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.2),5px_6px_18px_rgba(0,0,0,0.2)]">
          {isComingSoon && <ComingSoonCornerBadge />}

          <Image
            src="/subjects/ecom-cover-v1.jpg"
            alt="E-Commerce & Digital Business"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            priority={priority}
            loading={priority ? undefined : "lazy"}
            decoding="async"
          />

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
            <div className="font-sans font-black tracking-[-0.01em] uppercase leading-[0.88] text-black drop-shadow-[0_1px_2px_rgba(255,255,255,0.4)]">
              <span className="block text-[23px] sm:text-[26px] tracking-[0.04em]">
                E-COMMERCE
              </span>
              <span className="block text-[17px] sm:text-[20px] tracking-[0.06em] mt-0.5">
                & DIGITAL BUSINESS
              </span>
            </div>

            <div className="mt-1 flex items-center gap-1.5">
              <span className="font-sans font-black text-[8px] sm:text-[8.5px] tracking-[0.18em] uppercase text-black">
                BBA DIGITAL CURRICULUM &bull; SEMESTER 7
              </span>
            </div>
          </div>

          {/* Bottom Area */}
          <div className="relative z-20 pb-3.5 px-4 select-none flex items-end justify-between">
            <div>
              <span className="font-sans text-[11px] sm:text-[12px] font-bold text-black tracking-[0.05em] block leading-none">
                BBA Academic Series
              </span>
              <span className="font-mono text-[7.5px] sm:text-[8px] font-semibold text-black/75 tracking-[0.2em] uppercase block mt-0.5">
                Omnichannel &bull; Fintech &bull; 2026
              </span>
            </div>

            <div className="text-right">
              <span className="font-mono text-[8.5px] sm:text-[9px] font-black text-black tracking-[0.15em] bg-black/10 px-1.5 py-0.5 rounded">
                SEM 7
              </span>
            </div>
          </div>
        </div>
      </div>
    </BookCardRoot>
  );
}

/**
 * Returns the bespoke original cover component if the subject matches one of the owner's hand-designed covers.
 */
export function getOriginalBespokeCover(slugOrId) {
  if (!slugOrId) return null;
  const s = String(slugOrId).trim().toLowerCase();

  if (s === "pom" || s === "principles-of-management") {
    return OriginalPOMCover;
  }
  if (s === "fa" || s === "financial-accounting") {
    return OriginalFACover;
  }
  if (s === "mm" || s === "marketing-management") {
    return OriginalMMCover;
  }
  if (s === "bl" || s === "business-law") {
    return OriginalBLCover;
  }
  if (s === "e-com" || s === "ecommerce-digital-business") {
    return OriginalEComCover;
  }

  return null;
}
