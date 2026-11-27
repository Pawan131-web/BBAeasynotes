"use client";

import React from "react";
import {
  BookCardRoot,
  BookSpine,
  BookBacking,
  InsideFirstPage,
} from "./covers/BookAnatomy";
import EmblemCover from "./EmblemCover";

/**
 * GeneratedCoverCard (Task BC2)
 *
 * Full 3D Hardcover Book Card utilizing EmblemCover for the cover board.
 * Maintains 100% parity with DESIGN_FREEZE.md:
 * - Identical 3D card shell & shadow
 * - Identical lift hover animation (-translate-y-4 sm:-translate-y-5)
 * - Identical left spine groove & right page edge anatomy
 * - Identical inside first page exposed on cover lift (~15%)
 * - 100% code-drawn emblem, textless background, zero photos/screenshots
 */
export default function GeneratedCoverCard({
  title = "Subject Notes",
  semester = 1,
  accent = "#F59E0B",
  emblem = "book",
  titlePosition = "bottom",
  authorLine = "BY BBA EASY NOTES",
  tagline,
  university = "TU",
  courseCode,
  href,
  className = "",
  isComingSoon = false,
  showSemester = false,
  slug,
  spineColor = "default",
}) {
  const semesterNum =
    typeof semester === "number"
      ? semester
      : parseInt(String(semester || "").match(/\d+/)?.[0] || "1", 10);
  const semesterLabel = `Semester ${semesterNum}`;

  return (
    <BookCardRoot href={href} className={className}>
      {/* 1. Left Hardcover Spine & Hinge Groove */}
      <BookSpine spineColor={spineColor} />

      {/* 2. Back Cover & Right-Side Page Edge Stack */}
      <BookBacking spineColor={spineColor} />

      {/* 3. Interior First Page Sheet (Exposed when front cover lifts open ~15%) */}
      <InsideFirstPage
        name={title}
        semesterLabel={semesterLabel}
        uniShortName={university}
        showSemester={showSemester}
      />

      {/* 4. Full-Bleed Front Book Cover Flap (Hinged Flap with EmblemCover) */}
      <div className="book-3d-cover-hinge absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-[6px] z-20 [backface-visibility:hidden]">
        <div className="relative w-full h-full bg-slate-950 border-y border-slate-800/90 rounded-r-2xl flex flex-col justify-between overflow-hidden shadow-[-2px_0_6px_rgba(0,0,0,0.25),5px_6px_18px_rgba(0,0,0,0.25)]">
          <EmblemCover
            title={title}
            semester={semesterNum}
            accent={accent}
            emblem={emblem}
            titlePosition={titlePosition}
            authorLine={authorLine}
            tagline={tagline}
            university={university}
            isComingSoon={isComingSoon}
            slug={slug}
            courseCode={courseCode}
          />
        </div>
      </div>
    </BookCardRoot>
  );
}
