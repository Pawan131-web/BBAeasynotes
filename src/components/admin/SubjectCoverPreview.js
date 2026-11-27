"use client";

import Image from "next/image";
import Badge from "@/components/admin/ui/Badge";
import { BookOpen, Sparkles } from "lucide-react";

/**
 * SubjectCoverPreview
 * Displays a live preview of the subject card based on form values.
 * Designed as a clean component that can easily be swapped with the 3D book card (NotesCard) later.
 */
export default function SubjectCoverPreview({ values, universityName = "University" }) {
  const {
    name = "",
    courseCode = "",
    semester = "1",
    domain = "",
    coverImageUrl = "",
    isPublished = false,
  } = values || {};

  const titleText = name.trim() || "Subject Title Here";
  const codeText = courseCode.trim() || "CODE101";
  const domainText = domain.trim() || "General Business";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-subtle)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
          <span>Cover Preview</span>
        </h4>
        <Badge variant={isPublished ? "success" : "default"} size="sm">
          {isPublished ? "Published" : "Draft"}
        </Badge>
      </div>

      {/* Card Surface */}
      <div className="relative overflow-hidden rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-md)] transition-all">
        {/* Cover Header Banner */}
        <div className="relative h-36 bg-gradient-to-br from-[#12264F] to-[#1E3A8A] p-4 text-white flex flex-col justify-between overflow-hidden">
          {coverImageUrl ? (
            <div className="absolute inset-0 z-0 opacity-40">
              <Image
                src={coverImageUrl}
                alt={titleText}
                fill
                className="object-cover"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#12264F] to-transparent" />
            </div>
          ) : (
            <div className="absolute -right-6 -bottom-6 opacity-10 pointer-events-none">
              <BookOpen className="w-36 h-36 text-white" />
            </div>
          )}

          {/* Top Chips */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/20 backdrop-blur-xs text-white">
              {universityName}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--admin-accent)] text-[#12264F]">
              Sem {semester}
            </span>
          </div>

          {/* Bottom Chips in Cover Header */}
          <div className="relative z-10">
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/10 text-white/90">
              {codeText}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--admin-text-subtle)]">
              {domainText}
            </span>
          </div>

          <h3 className="text-sm font-bold text-[var(--admin-text-main)] leading-snug line-clamp-2">
            {titleText}
          </h3>

          <p className="text-[11px] text-[var(--admin-text-subtle)] line-clamp-2 leading-relaxed">
            {values?.description?.trim() || "Subject description will appear here on student notes index."}
          </p>
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2 bg-[var(--admin-bg-page)] border-t border-[var(--admin-border-subtle)] text-[10px] text-[var(--admin-text-subtle)] flex items-center justify-between">
          <span>Card display preview</span>
          <span className="font-mono text-[9px]">3D Book Ready</span>
        </div>
      </div>
    </div>
  );
}
