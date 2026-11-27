"use client";

import { memo } from "react";
import { getOriginalBespokeCover } from "@/components/books/OriginalCovers";
import { getSubjectCoverConfig } from "@/constants/bookCoverSelection";

export { BookSpine, BookBacking, InsideFirstPage } from "@/components/books/covers/BookAnatomy";

function NotesCard({ subject, note, priority = false }) {
  const item = subject ?? note;
  if (!item) return null;

  const semesterNum =
    typeof item.semester === "number"
      ? item.semester
      : parseInt(String(item.semester || "").match(/\d+/)?.[0] || "1", 10);
  const href = `/notes/${encodeURIComponent(item.slug || "")}`;
  const uniShortName = item.university?.shortName || "TU";
  const unitCount = typeof item.unitCount === "number" ? item.unitCount : 0;
  const resourceCount =
    typeof item.resourceCount === "number" ? item.resourceCount : 0;
  const isComingSoon = unitCount === 0 && resourceCount === 0;

  // 1. If subject matches one of the owner's original hand-designed covers, keep it exactly as it is
  const OriginalCover = getOriginalBespokeCover(item.id || item.slug);
  if (OriginalCover) {
    return (
      <OriginalCover
        title={item.name || item.title}
        semester={`Semester ${semesterNum}`}
        university={uniShortName}
        href={href}
        isComingSoon={isComingSoon}
        priority={priority}
      />
    );
  }

  // 2. Retrieve real-image cover configuration from single source of truth (Task BC4b)
  // If public/covers/<slug>.webp exists (built from credited image), use assigned template T1-T5 with image; otherwise fallback to T6.
  const coverConfig = getSubjectCoverConfig(item.slug);
  const CoverComponent = coverConfig.Component;

  return (
    <CoverComponent
      title={item.name || item.title || "Subject Notes"}
      semester={semesterNum}
      courseCode={item.courseCode || coverConfig.courseCode}
      tagline={coverConfig.tagline || item.tagline}
      image={coverConfig.image}
      focalPoint={coverConfig.focalPoint}
      authorLine="BY BBA EASY NOTES"
      university={uniShortName}
      href={href}
      isComingSoon={isComingSoon}
      slug={item.slug}
      priority={priority}
    />
  );
}

export default memo(NotesCard);
