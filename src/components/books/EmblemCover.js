"use client";

import React, { useId } from "react";
import { getEmblemComponent } from "./emblems";

/**
 * Deterministic PRNG for particle placement.
 * Uses a string hash so coordinates and opacities are 100% stable
 * between SSR and client renders (zero hydration mismatch).
 */
function getSeededParticles(seedString, count = 10) {
  const str = String(seedString || "bba-default-cover");
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
  }
  const rand = () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.round((18 + rand() * 64) * 10) / 10, // 18% to 82% horizontal
      y: Math.round((38 + rand() * 26) * 10) / 10, // 38% to 64% vertical (middle zone)
      r: Math.round((1.2 + rand() * 2.2) * 10) / 10,
      opacity: Math.round((0.25 + rand() * 0.45) * 100) / 100,
    });
  }
  return particles;
}

/**
 * Dynamic Typography Sizing Algorithm (COVER_SPEC.md)
 * Computes font-size and letter-spacing in container query units (cqw).
 * Guarantees that whole words never break mid-word and scale across 160px–300px+ cards.
 */
export function computeTitleTypography(title) {
  if (!title) {
    return { fontSize: "8.5cqw", letterSpacing: "0.08em" };
  }

  const cleanTitle = title.trim();
  const words = cleanTitle.split(/\s+/);
  const longestWordLen = Math.max(...words.map((w) => w.length));
  const totalLen = cleanTitle.length;

  // Available container width ~80cqw (allowing ~10cqw padding on left and right)
  const wordConstraint = 80 / (longestWordLen * 0.70);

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

  const computedSize = Math.max(5.5, Math.min(lenConstraint, wordConstraint, 12.0));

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
 * Task BC2: EmblemCover
 *
 * Programmatic hardcover face drawn purely in code:
 * 1. Near-black background with subtle SVG turbulence film grain.
 * 2. Accent radial glow behind emblem.
 * 3. Soft atmospheric haze.
 * 4. Seeded random particles (keyed on slug, zero hydration mismatch).
 * 5. Middle-zone EMBLEM (40-55% cover height, glowing, strictly non-overlapping).
 * 6. Title zone with gradient scrim.
 * 7. Typography from COVER_SPEC.md (non-breaking words, balanced, container units).
 * 8. Book anatomy effects (spine groove, page edge highlight, soft gloss).
 */
export default function EmblemCover({
  title = "Subject Notes",
  semester = 1,
  accent = "#F59E0B",
  emblem = "book",
  titlePosition = "bottom",
  authorLine = "BY BBA EASY NOTES",
  tagline,
  university = "TU",
  courseCode,
  isComingSoon = false,
  slug = "",
  className = "",
}) {
  const grainId = useId().replace(/:/g, "_") + "grain";
  const semesterNum =
    typeof semester === "number"
      ? semester
      : parseInt(String(semester || "").match(/\d+/)?.[0] || "1", 10);

  const typo = computeTitleTypography(title);
  const particles = getSeededParticles(slug || title);
  const EmblemComponent =
    typeof emblem === "string" ? getEmblemComponent(emblem) : emblem || getEmblemComponent("book");

  const isTopTitle = titlePosition === "top";

  return (
    <div
      className={`bba-cover-container relative w-full h-full overflow-hidden select-none bg-[#070B14] ${className}`}
      style={{ containerType: "inline-size" }}
    >
      {/* ================================================================= */}
      {/* LAYER 1: FILM GRAIN & NEAR-BLACK CANVAS                          */}
      {/* ================================================================= */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.035] pointer-events-none mix-blend-overlay z-0">
        <defs>
          <filter id={grainId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      {/* ================================================================= */}
      {/* LAYER 2: ACCENT GLOW BEHIND EMBLEM & SOFT HAZE                    */}
      {/* ================================================================= */}
      {/* Accent volumetric glow centered on the middle emblem zone */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${accent}38 0%, ${accent}14 36%, transparent 70%)`,
        }}
      />

      {/* Atmospheric center haze */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.025) 0%, transparent 68%)",
        }}
      />

      {/* ================================================================= */}
      {/* LAYER 3: SEEDED STABLE DUST PARTICLES                             */}
      {/* ================================================================= */}
      {particles.map((p, idx) => (
        <div
          key={idx}
          className="absolute rounded-full pointer-events-none z-1"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.r * 2}px`,
            height: `${p.r * 2}px`,
            backgroundColor: "#FFFFFF",
            opacity: p.opacity,
            boxShadow: `0 0 ${p.r * 3}px ${accent}`,
          }}
        />
      ))}

      {/* ================================================================= */}
      {/* LAYER 4: GRADIENT SCRIMS FOR TITLE CONTRAST                       */}
      {/* ================================================================= */}
      {isTopTitle ? (
        <div className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-[#04070D]/95 via-[#04070D]/65 to-transparent pointer-events-none z-10" />
      ) : (
        <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#04070D]/98 via-[#04070D]/80 to-transparent pointer-events-none z-10" />
      )}

      {/* ================================================================= */}
      {/* LAYER 5: MIDDLE-ZONE EMBLEM (40-55% Height, Non-Overlapping)       */}
      {/* ================================================================= */}
      <div
        className={`absolute inset-x-0 flex items-center justify-center pointer-events-none z-15 transition-transform duration-500 group-hover:scale-106 ${
          isTopTitle ? "top-[42%] bottom-[24%]" : "top-[20%] bottom-[42%]"
        }`}
      >
        <div className="w-[34cqw] h-[34cqw] max-w-[140px] max-h-[140px] flex items-center justify-center drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
          <EmblemComponent accent={accent} className="w-full h-full" />
        </div>
      </div>

      {/* ================================================================= */}
      {/* LAYER 6: TYPOGRAPHY, LABELS & ORNAMENTS                           */}
      {/* ================================================================= */}
      {isTopTitle ? (
        /* --------------------------------------------------------------- */
        /* VARIANT "TOP": Monumental Roman Serif (Title Top, Labels Bottom)*/
        /* --------------------------------------------------------------- */
        <div className="relative z-20 w-full h-full flex flex-col justify-between p-[4.5cqw] pointer-events-none">
          {/* Top Title Zone (Padded clear of "TU" and "Coming soon" badges) */}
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

            {/* Author Line directly below title */}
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

          {/* Bottom Footnote Zone: Accent Rule & Small Caps Labels */}
          <div className="pb-[2.5cqw] text-center flex flex-col items-center">
            {/* Fine Accent Hairline Line */}
            <div
              className="w-[28cqw] h-[1.5px] rounded-full mx-auto"
              style={{
                background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
              }}
            />

            {/* Small Caps Metadata Label */}
            <div className="mt-[1.8cqw] flex items-center justify-center gap-[1.5cqw]">
              <span
                className="font-['Cinzel',serif] font-bold text-slate-300 uppercase tracking-[0.28em] block drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                style={{ fontSize: "2.6cqw" }}
              >
                SEMESTER {semesterNum} &bull; BBA ACADEMIC SERIES
              </span>
            </div>

            {/* Course Code / Edition */}
            <span
              className="font-mono font-medium text-slate-400 uppercase tracking-[0.2em] block mt-[0.8cqw]"
              style={{ fontSize: "2.2cqw" }}
            >
              {courseCode ? `${courseCode} \u2022 2026 EDITION` : "2026 EDITION"}
            </span>
          </div>
        </div>
      ) : (
        /* --------------------------------------------------------------- */
        /* VARIANT "BOTTOM": Classic Literary (Labels Top, Title Bottom)   */
        /* --------------------------------------------------------------- */
        <div className="relative z-20 w-full h-full flex flex-col justify-between p-[4.5cqw] pointer-events-none">
          {/* Top Header Label Zone: "SEMESTER N / BBA ACADEMIC SERIES" */}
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

          {/* Bottom Title Zone */}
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

      {/* Top-Right "Coming soon" Pill (Clear of Title Text) */}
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
