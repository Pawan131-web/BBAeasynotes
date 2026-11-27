"use client";

import React, { useState } from "react";
import Image from "next/image";

/**
 * Audit Deny-List: Images that violate BC1 requirements:
 * (a) contain baked-in titles/text
 * (b) display recognizable real people
 * (c) display well-known franchises or characters
 */
export const FLAGGED_IMAGE_SET = new Set([
  "/subjects/the-idiot.png",
  "/designs/the-idiot.png",
  "/subjects/space-noir.png",
  "/designs/image copy 2.png",
  "/subjects/sherlock.png",
  "/designs/sherlock.png",
  "/subjects/puffs-of-sand.png",
  "/designs/puffs-of-sand.png",
  "/subjects/rainlit-umbrella.png",
  "book designs/image copy 4.png",
  "/subjects/modern-catalog.png",
  "book designs/image copy 5.png",
  "/designs/cyborgs.png",
  "book designs/image copy 3.png",
  "/designs/image.png",
  "/subjects/math-calculus.jpg",
  "/subjects/tech-portrait.jpg",
  "/subjects/ecom-card-pay.jpg",
  "/subjects/ecom-dollar-tech.jpg",
  "/subjects/mm-billboard.jpg",
  "/subjects/mm-shibuya-vert.jpg",
  "/subjects/mm-ts-neon.jpg",
  "/subjects/mm-ts-street.jpg",
]);

/**
 * Checks whether an image path is safe and compliant for generated covers.
 */
export function isCompliantCoverImage(url) {
  if (!url || typeof url !== "string") return false;
  const cleanUrl = url.trim();
  if (FLAGGED_IMAGE_SET.has(cleanUrl)) return false;
  for (const flagged of FLAGGED_IMAGE_SET) {
    if (cleanUrl.endsWith(flagged) || cleanUrl.includes(flagged)) return false;
  }
  return true;
}

/**
 * Dynamic Typography Sizing Algorithm
 * Computes font-size and letter-spacing strictly in container query units (cqw).
 * Guarantees that no whole word ever breaks mid-word, allowing 1 to 4 balanced lines.
 * Titles up to 60 characters fit without overflow.
 */
export function computeTitleTypography(title) {
  if (!title) {
    return { fontSize: "8.5cqw", letterSpacing: "0.08em" };
  }

  const cleanTitle = title.trim();
  const words = cleanTitle.split(/\s+/);
  const longestWordLen = Math.max(...words.map((w) => w.length));
  const totalLen = cleanTitle.length;

  // Available container width is ~80cqw (allowing ~10cqw padding on left and right)
  // Average serif uppercase character width factor is ~0.70em
  const wordConstraint = 80 / (longestWordLen * 0.70);

  // Character length budget to naturally distribute across 1-4 lines
  let lenConstraint = 11.5;
  if (totalLen > 48) {
    lenConstraint = 5.8;
  } else if (totalLen > 36) {
    lenConstraint = 6.6;
  } else if (totalLen > 24) {
    lenConstraint = 7.8;
  } else if (totalLen > 14) {
    lenConstraint = 9.2;
  } else {
    lenConstraint = 11.5;
  }

  // Clamped font size in cqw (between 5.5cqw min and 12.0cqw max)
  const computedSize = Math.max(5.5, Math.min(lenConstraint, wordConstraint, 12.0));

  // Letter-spacing: wider for monumental short titles, refined for longer titles
  let letterSpacing = "0.08em";
  if (totalLen <= 12) {
    letterSpacing = "0.18em";
  } else if (totalLen <= 24) {
    letterSpacing = "0.12em";
  } else if (totalLen <= 38) {
    letterSpacing = "0.06em";
  } else {
    letterSpacing = "0.02em";
  }

  return {
    fontSize: `${computedSize.toFixed(2)}cqw`,
    letterSpacing,
    longestWordLen,
    totalLen,
  };
}

/**
 * Task BC1: GeneratedCoverFace
 *
 * Rebuilds the cover FACE for generated covers with strict layer separation:
 * 1. Artwork or designed fallback (100% textless)
 * 2. Color grading (vignette, scrims, accent tint)
 * 3. Typography (container query units, no broken words, text-wrap: balance)
 * 4. Fine details (accent rule, diamond/star ornament)
 * 5. Book effects & badges (spine groove, page edge highlight, gloss, TU badge)
 */
export default function GeneratedCoverFace({
  title = "Subject Notes",
  semester = 1,
  accent = "#F5B82E",
  artSrc,
  titlePosition = "bottom",
  authorLine = "BY BBA EASY NOTES",
  tagline,
  university = "TU",
  isComingSoon = false,
  slug,
  courseCode,
  className = "",
}) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Normalize semester number
  const semesterNum =
    typeof semester === "number"
      ? semester
      : parseInt(String(semester || "").match(/\d+/)?.[0] || "1", 10);

  // Typography computation
  const typo = computeTitleTypography(title);

  // Monogram initial for designed fallback
  const monogramInitial = (title || "B").trim().charAt(0).toUpperCase();

  // Determine candidate image source
  let resolvedImage = null;
  if (isCompliantCoverImage(artSrc)) {
    resolvedImage = artSrc;
  } else if (slug && typeof slug === "string") {
    // If slug has a dedicated cover in /covers/<slug>.webp
    resolvedImage = `/covers/${slug}.webp`;
  }

  // Force fallback if flagged or failed
  const showFallback = !resolvedImage || imageError;

  return (
    <div
      className={`bba-cover-face relative w-full h-full overflow-hidden select-none bg-[#03060C] ${className}`}
      style={{ containerType: "inline-size" }}
    >
      {/* ================================================================= */}
      {/* LAYER 1: ARTWORK OR DESIGNED FALLBACK                             */}
      {/* ================================================================= */}
      {showFallback ? (
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 50% 40%, ${accent}22 0%, #070B16 65%, #020408 100%)`,
          }}
        >
          {/* Subtle geometric SVG pattern */}
          <svg
            className="absolute inset-0 w-full h-full opacity-10 pointer-events-none"
            viewBox="0 0 200 300"
            preserveAspectRatio="none"
          >
            <defs>
              <pattern
                id={`gridPattern-${slug || "fallback"}`}
                width="16"
                height="16"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="8" cy="8" r="0.75" fill={accent} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#gridPattern-${slug || "fallback"})`} />
            <circle
              cx="100"
              cy="150"
              r="75"
              stroke={accent}
              strokeWidth="0.6"
              fill="none"
              opacity="0.7"
              strokeDasharray="4 4"
            />
            <circle
              cx="100"
              cy="150"
              r="115"
              stroke={accent}
              strokeWidth="0.4"
              fill="none"
              opacity="0.4"
            />
          </svg>

          {/* Large faint initial monogram */}
          <span
            className="font-['Cinzel',serif] font-black text-[38cqw] text-white/5 select-none pointer-events-none leading-none"
            aria-hidden="true"
          >
            {monogramInitial}
          </span>
        </div>
      ) : (
        <>
          {/* Loading placeholder */}
          {!imageLoaded && (
            <div className="absolute inset-0 bg-[#070B16] animate-pulse flex items-center justify-center pointer-events-none z-0">
              <div
                className="w-[30cqw] h-[30cqw] rounded-full blur-md"
                style={{ background: `${accent}15` }}
              />
            </div>
          )}

          {/* Textless Artwork */}
          <Image
            src={resolvedImage}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className={`object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            priority={false}
          />
        </>
      )}

      {/* ================================================================= */}
      {/* LAYER 2: COLOR-GRADING LAYER (Vignette, Scrims, Accent Glow)      */}
      {/* ================================================================= */}
      {/* Dark Vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: `radial-gradient(circle at 50% 45%, transparent 30%, rgba(2, 6, 23, 0.78) 100%)`,
        }}
      />

      {/* Top Legibility Gradient Scrim */}
      <div className="absolute inset-x-0 top-0 h-[28cqw] bg-gradient-to-b from-black/90 via-black/45 to-transparent pointer-events-none z-10" />

      {/* Bottom Legibility Gradient Scrim */}
      <div className="absolute inset-x-0 bottom-0 h-[44cqw] bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none z-10" />

      {/* Subtle Accent Tint Glow */}
      <div
        className="absolute inset-0 pointer-events-none z-10 opacity-70"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${accent}25 0%, transparent 68%)`,
        }}
      />

      {/* ================================================================= */}
      {/* LAYER 3 & 4: TYPOGRAPHY & FINE ACCENT DETAILS                     */}
      {/* ================================================================= */}
      {titlePosition === "top" ? (
        /* --------------------------------------------------------------- */
        /* VARIANT "TOP": Monumental Roman Serif (Space / BL Reference)   */
        /* --------------------------------------------------------------- */
        <div className="relative z-20 w-full h-full flex flex-col justify-between p-[4.5cqw] pointer-events-none">
          {/* Top Title Area (Clear of "TU" and "Coming soon" badges) */}
          <div className="pt-[11cqw] text-center w-full">
            <h2
              className="font-['Cinzel',serif] font-black uppercase text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] leading-[1.04] mx-auto group-hover:text-amber-100 transition-colors"
              style={{
                fontSize: typo.fontSize,
                letterSpacing: typo.letterSpacing,
                wordBreak: "normal",
                overflowWrap: "normal",
                hyphens: "none",
                textWrap: "balance",
              }}
            >
              {title}
            </h2>

            {/* Small Author Line Under Title */}
            <div className="mt-[2.2cqw]">
              <span
                className="font-['Cinzel',serif] font-bold text-slate-300 uppercase block drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                style={{
                  fontSize: "2.8cqw",
                  letterSpacing: "0.28em",
                }}
              >
                {authorLine}
              </span>
            </div>

            {/* Optional Tagline */}
            {tagline && (
              <p
                className="font-['Cormorant_Garamond',serif] italic text-white/80 leading-snug mt-[1.5cqw] line-clamp-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] mx-auto max-w-[88%]"
                style={{ fontSize: "3.0cqw" }}
              >
                {tagline}
              </p>
            )}
          </div>

          {/* Bottom Footnote Area: Accent Line & Small Caps Labels */}
          <div className="pb-[2.5cqw] text-center flex flex-col items-center">
            {/* Fine Accent Line */}
            <div
              className="w-[28cqw] h-[1.5px] rounded-full mx-auto"
              style={{
                background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
              }}
            />

            {/* Small Caps Metadata Label */}
            <div className="mt-[1.8cqw] flex items-center justify-center gap-[1.5cqw]">
              <span
                className="font-['Cinzel',serif] font-bold text-slate-400 uppercase tracking-[0.28em] block drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                style={{ fontSize: "2.6cqw" }}
              >
                SEMESTER {semesterNum} &bull; BBA SERIES
              </span>
            </div>

            {/* Subtle Edition / Code Seal */}
            <span
              className="font-mono font-medium text-slate-500 uppercase tracking-[0.2em] block mt-[0.8cqw]"
              style={{ fontSize: "2.2cqw" }}
            >
              {courseCode ? `${courseCode} \u2022 2026 EDITION` : "2026 EDITION"}
            </span>
          </div>
        </div>
      ) : (
        /* --------------------------------------------------------------- */
        /* VARIANT "BOTTOM": Classic Literary Atmospheric (POM Reference)  */
        /* --------------------------------------------------------------- */
        <div className="relative z-20 w-full h-full flex flex-col justify-between p-[4.5cqw] pointer-events-none">
          {/* Top Header: "SEMESTER N / BBA ACADEMIC SERIES" */}
          <div className="pt-[1.5cqw] text-center w-full">
            <span
              className="inline-block font-['Cormorant_Garamond',serif] font-bold text-white/95 uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
              style={{
                fontSize: "3.4cqw",
                letterSpacing: "0.35em",
              }}
            >
              S E M E S T E R &nbsp; {semesterNum}
            </span>
            <span
              className="block font-['Cinzel',serif] font-bold uppercase mt-[0.6cqw]"
              style={{
                fontSize: "2.7cqw",
                letterSpacing: "0.25em",
                color: accent,
              }}
            >
              BBA Academic Series
            </span>
          </div>

          {/* Bottom Title Area */}
          <div className="pb-[2.5cqw] text-center flex flex-col items-center">
            {/* Title */}
            <h2
              className="font-['Playfair_Display',serif] italic font-black text-[#FDE68A] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] leading-[1.08] group-hover:text-white transition-colors mx-auto"
              style={{
                fontSize: typo.fontSize,
                letterSpacing: typo.letterSpacing,
                wordBreak: "normal",
                overflowWrap: "normal",
                hyphens: "none",
                textWrap: "balance",
              }}
            >
              {title}
            </h2>

            {/* Classical Diamond/Star Ornament Motif (— ❖ —) */}
            <div className="flex items-center justify-center gap-[1.5cqw] my-[1.8cqw] opacity-90">
              <span
                className="w-[7cqw] h-[1px]"
                style={{
                  background: `linear-gradient(90deg, transparent, ${accent})`,
                }}
              />
              <svg
                viewBox="0 0 24 24"
                className="w-[3cqw] h-[3cqw] fill-current drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]"
                style={{ color: accent }}
              >
                <path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9L12 2Z" />
              </svg>
              <span
                className="w-[7cqw] h-[1px]"
                style={{
                  background: `linear-gradient(270deg, transparent, ${accent})`,
                }}
              />
            </div>

            {/* Author Line */}
            <span
              className="font-['Cinzel',serif] font-bold uppercase tracking-[0.26em] block drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
              style={{
                fontSize: "2.7cqw",
                color: accent,
              }}
            >
              {authorLine}
            </span>

            {/* Optional Tagline */}
            {tagline && (
              <p
                className="font-['Cormorant_Garamond',serif] italic text-white/85 leading-snug mt-[1.2cqw] line-clamp-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] mx-auto max-w-[88%]"
                style={{ fontSize: "2.9cqw" }}
              >
                {tagline}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Top-Left University Badge ("TU") */}
      <div className="absolute top-[3.5cqw] left-[4.5cqw] z-40 select-none">
        <span
          className="px-[2cqw] py-[0.5cqw] rounded font-bold uppercase tracking-wider bg-black/60 text-white/90 border border-white/15 backdrop-blur-xs shadow-xs"
          style={{ fontSize: "2.8cqw" }}
        >
          {university || "TU"}
        </span>
      </div>

      {/* Top-Right "Coming soon" Pill (Clear of Title) */}
      {isComingSoon && (
        <div className="absolute top-[3.5cqw] right-[4cqw] z-40 select-none">
          <span
            className="px-[2.5cqw] py-[0.5cqw] rounded-full font-bold bg-amber-400/95 text-slate-950 tracking-wide shadow-sm"
            style={{ fontSize: "2.7cqw" }}
          >
            Coming soon
          </span>
        </div>
      )}
    </div>
  );
}
