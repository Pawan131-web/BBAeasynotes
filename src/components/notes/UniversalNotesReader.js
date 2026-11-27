"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { sendMessage } from "@/lib/api";
import { resolveSubjectCoverImage } from "@/constants/subjectCovers";

/**
 * Editorial Academic Reader Themes
 * Light mode features the user's authentic Embossed Floral Linen Paper pattern with high clarity.
 */
const THEME_VARS = {
  light: {
    "--reader-bg": "#FAF7F2",
    "--reader-surface": "rgba(255, 255, 255, 0.65)",
    "--reader-surface-hover": "rgba(255, 255, 255, 0.85)",
    "--reader-border": "#E2DACD",
    "--reader-text": "#1E242B",
    "--reader-heading": "#0F172A",
    "--reader-muted": "#5C6675",
    "--reader-link": "#1D5FD1",
    "--reader-active-bg": "rgba(238, 242, 255, 0.8)",
    "--reader-active-text": "#1E40AF",
    "--reader-code-bg": "rgba(255, 255, 255, 0.85)",
    "--reader-code-text": "#1E242B",
    "--reader-pre-bg": "rgba(255, 255, 255, 0.9)",
    "--reader-pre-text": "#0F172A",
    "--reader-quote-bg": "rgba(255, 255, 255, 0.7)",
    "--reader-quote-border": "#1D5FD1",
    "--reader-table-head": "rgba(241, 245, 249, 0.85)",
    "--reader-table-stripe": "rgba(255, 255, 255, 0.5)",
  },
  dark: {
    "--reader-bg": "#0B0F17",
    "--reader-surface": "#111827",
    "--reader-surface-hover": "#1F2937",
    "--reader-border": "#1E293B",
    "--reader-text": "#CBD5E1",
    "--reader-heading": "#F8FAFC",
    "--reader-muted": "#94A3B8",
    "--reader-link": "#38BDF8",
    "--reader-active-bg": "#1E293B",
    "--reader-active-text": "#93C5FD",
    "--reader-code-bg": "#1E293B",
    "--reader-code-text": "#F8FAFC",
    "--reader-pre-bg": "#030712",
    "--reader-pre-text": "#E2E8F0",
    "--reader-quote-bg": "#111827",
    "--reader-quote-border": "#38BDF8",
    "--reader-table-head": "#1E293B",
    "--reader-table-stripe": "#0F172A",
  },
  sepia: {
    "--reader-bg": "#FBF7EE",
    "--reader-surface": "#F3EBD9",
    "--reader-surface-hover": "#EBDFC7",
    "--reader-border": "#D8CAA9",
    "--reader-text": "#382D21",
    "--reader-heading": "#1F160E",
    "--reader-muted": "#6B5A47",
    "--reader-link": "#96510A",
    "--reader-active-bg": "#EBDCC0",
    "--reader-active-text": "#1F160E",
    "--reader-code-bg": "#ECE1CB",
    "--reader-code-text": "#382D21",
    "--reader-pre-bg": "#2E241B",
    "--reader-pre-text": "#FBF7EE",
    "--reader-quote-bg": "#F3EBD9",
    "--reader-quote-border": "#96510A",
    "--reader-table-head": "#ECE0C8",
    "--reader-table-stripe": "#F5EEDD",
  },
};

const FONT_SIZE_CLASSES = {
  small: "text-[14.5px] sm:text-[15px] leading-relaxed",
  standard: "text-[16px] sm:text-[16.5px] leading-[1.75]",
  large: "text-[18px] sm:text-[18.5px] leading-[1.85]",
};

function buildUnitHref(slug, unitNumber) {
  return `/notes/${encodeURIComponent(slug)}/read?unit=${encodeURIComponent(String(unitNumber))}`;
}

/**
 * Builds a hierarchical TOC tree
 * (Level 2: "1", "2"; Level 3: "1.1", "1.2")
 */
function buildHierarchicalToc(flatToc) {
  if (!Array.isArray(flatToc)) return [];
  const result = [];
  let currentParent = null;
  let sectionIndex = 0;

  for (const item of flatToc) {
    if (item.level === 2) {
      sectionIndex += 1;
      currentParent = {
        id: item.id,
        text: item.text,
        level: 2,
        number: `${sectionIndex}`,
        children: [],
      };
      result.push(currentParent);
    } else if (item.level === 3) {
      if (currentParent) {
        const subIndex = currentParent.children.length + 1;
        currentParent.children.push({
          id: item.id,
          text: item.text,
          level: 3,
          number: `${currentParent.number}.${subIndex}`,
        });
      } else {
        sectionIndex += 1;
        const rootItem = {
          id: item.id,
          text: item.text,
          level: 3,
          number: `${sectionIndex}`,
          children: [],
        };
        result.push(rootItem);
      }
    }
  }
  return result;
}

/**
 * Quick Facts & Metadata Card (Embossed Glass Paper Style)
 */
function QuickFactsCard({ subject, unit, sortedUnits, readingTimeMinutes, bookCover, colorMode }) {
  return (
    <aside
      aria-label="Subject quick facts"
      className="w-full rounded-2xl border text-[13px] overflow-hidden shadow-xs backdrop-blur-md"
      style={{
        backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.65)" : "var(--reader-surface)",
        borderColor: "var(--reader-border)",
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 border-b"
        style={{
          backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.75)" : "var(--reader-table-head)",
          borderColor: "var(--reader-border)",
          color: "var(--reader-heading)",
        }}
      >
        <div className="font-serif font-bold text-[15px] leading-snug">{subject.name}</div>
        <div className="text-[11.5px] opacity-75 mt-0.5" style={{ color: "var(--reader-muted)" }}>
          BBA Curriculum Notes &bull; Sem {subject.semester}
        </div>
      </div>

      {/* Book Cover / Illustration Thumbnail */}
      {bookCover && (
        <div
          className="p-3.5 flex flex-col items-center border-b"
          style={{ borderColor: "var(--reader-border)" }}
        >
          <div
            className="relative w-[150px] h-[215px] rounded-lg border overflow-hidden shadow-xs"
            style={{ borderColor: "var(--reader-border)" }}
          >
            {bookCover.isLocal ? (
              <Image
                src={bookCover.src}
                alt={subject.name}
                fill
                sizes="150px"
                className="object-cover object-center"
                priority
              />
            ) : (
              <img
                src={bookCover.src}
                alt={subject.name}
                width={150}
                height={225}
                loading="lazy"
                className="w-full h-full object-cover object-center"
              />
            )}
          </div>
          <p
            className="text-[11.5px] text-center mt-2 italic"
            style={{ color: "var(--reader-muted)" }}
          >
            Course reference edition
          </p>
        </div>
      )}

      {/* Metadata Table */}
      <table className="w-full border-collapse">
        <tbody className="divide-y text-[12.5px]" style={{ borderColor: "var(--reader-border)" }}>
          {subject.courseCode && (
            <tr>
              <th
                className="px-4 py-2 text-left font-semibold w-[42%] align-top"
                style={{ color: "var(--reader-muted)" }}
              >
                Code
              </th>
              <td className="px-4 py-2 font-mono font-medium" style={{ color: "var(--reader-heading)" }}>
                {subject.courseCode}
              </td>
            </tr>
          )}
          <tr>
            <th
              className="px-4 py-2 text-left font-semibold w-[42%] align-top"
              style={{ color: "var(--reader-muted)" }}
            >
              Semester
            </th>
            <td className="px-4 py-2" style={{ color: "var(--reader-heading)" }}>
              Semester {subject.semester}
            </td>
          </tr>
          <tr>
            <th
              className="px-4 py-2 text-left font-semibold w-[42%] align-top"
              style={{ color: "var(--reader-muted)" }}
            >
              University
            </th>
            <td className="px-4 py-2" style={{ color: "var(--reader-heading)" }}>
              {subject.university?.shortName || "Tribhuvan University"}
            </td>
          </tr>
          <tr>
            <th
              className="px-4 py-2 text-left font-semibold w-[42%] align-top"
              style={{ color: "var(--reader-muted)" }}
            >
              Unit
            </th>
            <td className="px-4 py-2 font-bold" style={{ color: "var(--reader-link)" }}>
              Unit {unit.unitNumber} of {sortedUnits.length}
            </td>
          </tr>
          <tr>
            <th
              className="px-4 py-2 text-left font-semibold w-[42%] align-top"
              style={{ color: "var(--reader-muted)" }}
            >
              Reading
            </th>
            <td className="px-4 py-2" style={{ color: "var(--reader-heading)" }}>
              ~{readingTimeMinutes} mins
            </td>
          </tr>
        </tbody>
      </table>
    </aside>
  );
}

function AppearanceControls({
  fontSize,
  setFontSize,
  contentWidth,
  setContentWidth,
  colorMode,
  setColorMode,
  namePrefix,
}) {
  return (
    <div className="space-y-3.5 text-[13px]">
      {/* Text Size Control */}
      <div>
        <span
          className="font-semibold text-[11.5px] uppercase tracking-wider block mb-1.5"
          style={{ color: "var(--reader-muted)" }}
        >
          Text Size
        </span>
        <div className="space-y-1.5">
          {[
            { value: "small", label: "Small" },
            { value: "standard", label: "Standard" },
            { value: "large", label: "Large" },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer"
              style={{ color: "var(--reader-text)" }}
            >
              <input
                type="radio"
                name={`${namePrefix}-fontSize`}
                checked={fontSize === opt.value}
                onChange={() => setFontSize(opt.value)}
                className="cursor-pointer accent-blue-600"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Width Control */}
      <div>
        <span
          className="font-semibold text-[11.5px] uppercase tracking-wider block mb-1.5"
          style={{ color: "var(--reader-muted)" }}
        >
          Reading Width
        </span>
        <div className="space-y-1.5">
          {[
            { value: "standard", label: "Standard" },
            { value: "wide", label: "Wide" },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer"
              style={{ color: "var(--reader-text)" }}
            >
              <input
                type="radio"
                name={`${namePrefix}-contentWidth`}
                checked={contentWidth === opt.value}
                onChange={() => setContentWidth(opt.value)}
                className="cursor-pointer accent-blue-600"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Color Mode Control */}
      <div>
        <span
          className="font-semibold text-[11.5px] uppercase tracking-wider block mb-1.5"
          style={{ color: "var(--reader-muted)" }}
        >
          Reading Canvas
        </span>
        <div className="space-y-1.5">
          {[
            { value: "light", label: "Embossed Paper (Floral)" },
            { value: "sepia", label: "Sepia Parchment" },
            { value: "dark", label: "Dark OLED" },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer"
              style={{ color: "var(--reader-text)" }}
            >
              <input
                type="radio"
                name={`${namePrefix}-colorMode`}
                checked={colorMode === opt.value}
                onChange={() => setColorMode(opt.value)}
                className="cursor-pointer accent-blue-600"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Professional Suggest Changes Modal Dialog
 */
function SuggestChangesModal({ isOpen, onClose, subject, unit, toc }) {
  const [section, setSection] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setSection("");
      setSuggestion("");
      setStudentName("");
      setStudentEmail("");
      setIsSubmitting(false);
      setSubmitted(false);
      setErrorMsg("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedSuggestion = suggestion.trim();
    if (trimmedSuggestion.length < 10) {
      setErrorMsg("Please describe your suggestion with at least 10 characters.");
      return;
    }

    setIsSubmitting(true);

    const formattedMessage = `[Unit Suggestion: ${subject.name} - Unit ${unit.unitNumber}: ${unit.title}]
Section: ${section || "General / Whole Unit"}
Suggestion / Correction:
${trimmedSuggestion}`;

    const payload = {
      type: "request",
      name: studentName.trim() || "BBA Student",
      email: studentEmail.trim() || "student-suggestion@bbaeasynotes.com",
      message: formattedMessage,
    };

    try {
      const res = await sendMessage(payload);
      if (res.error) {
        console.warn("Suggest edit feedback error:", res.error);
      }
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="suggest-changes-title"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
    >
      <div
        className="w-full max-w-lg rounded-2xl border p-6 sm:p-7 shadow-2xl transition-all"
        style={{
          backgroundColor: "var(--reader-bg)",
          borderColor: "var(--reader-border)",
          color: "var(--reader-text)",
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b mb-4" style={{ borderColor: "var(--reader-border)" }}>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-[var(--reader-link)]" aria-hidden="true">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </span>
            <div>
              <h2 id="suggest-changes-title" className="font-serif font-bold text-lg sm:text-xl" style={{ color: "var(--reader-heading)" }}>
                Suggest an Edit
              </h2>
              <p className="text-xs" style={{ color: "var(--reader-muted)" }}>
                Help keep BBA Easy Notes accurate, clear, and up to date.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        {submitted ? (
          /* Success Screen */
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 dark:bg-blue-950/50 text-[var(--reader-link)] flex items-center justify-center text-2xl font-bold">
              ✓
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg" style={{ color: "var(--reader-heading)" }}>
                Thank you for your suggestion!
              </h3>
              <p className="text-xs sm:text-sm mt-1.5 max-w-sm mx-auto" style={{ color: "var(--reader-muted)" }}>
                Your edit suggestion for Unit {unit.unitNumber} has been received and will be reviewed by the editorial team.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white transition-opacity hover:opacity-90 cursor-pointer shadow-sm"
              style={{ backgroundColor: "var(--reader-link)" }}
            >
              Done
            </button>
          </div>
        ) : (
          /* Suggestion Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Unit Context Tag */}
            <div
              className="p-2.5 rounded-lg border text-xs flex items-center justify-between"
              style={{
                backgroundColor: "var(--reader-surface)",
                borderColor: "var(--reader-border)",
              }}
            >
              <span className="font-semibold" style={{ color: "var(--reader-heading)" }}>
                Unit {unit.unitNumber}: {unit.title}
              </span>
              <span style={{ color: "var(--reader-muted)" }}>{subject.name}</span>
            </div>

            {/* Target Topic / Section */}
            <div>
              <label htmlFor="suggest-section" className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--reader-muted)" }}>
                Topic / Section (Optional)
              </label>
              <select
                id="suggest-section"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full text-xs sm:text-[13px] px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                style={{
                  backgroundColor: "var(--reader-surface)",
                  borderColor: "var(--reader-border)",
                  color: "var(--reader-heading)",
                }}
              >
                <option value="">General / Entire Unit</option>
                {toc.map((t) => (
                  <option key={t.id} value={t.text}>
                    {t.level === 3 ? "— " : ""}{t.text}
                  </option>
                ))}
              </select>
            </div>

            {/* Suggestion Text */}
            <div>
              <label htmlFor="suggest-text" className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--reader-muted)" }}>
                What needs correction or improvement? <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="suggest-text"
                rows={4}
                required
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="Describe the typo, factual correction, outdated syllabus topic, or missing formula you'd like improved..."
                className="w-full text-xs sm:text-[13px] px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors resize-y"
                style={{
                  backgroundColor: "var(--reader-surface)",
                  borderColor: "var(--reader-border)",
                  color: "var(--reader-heading)",
                }}
              />
            </div>

            {/* Optional Student Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="suggest-name" className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--reader-muted)" }}>
                  Your Name (Optional)
                </label>
                <input
                  id="suggest-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. BBA Student"
                  className="w-full text-xs px-3 py-1.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                  style={{
                    backgroundColor: "var(--reader-surface)",
                    borderColor: "var(--reader-border)",
                    color: "var(--reader-heading)",
                  }}
                />
              </div>

              <div>
                <label htmlFor="suggest-email" className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--reader-muted)" }}>
                  Email (Optional)
                </label>
                <input
                  id="suggest-email"
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="For update when fixed"
                  className="w-full text-xs px-3 py-1.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                  style={{
                    backgroundColor: "var(--reader-surface)",
                    borderColor: "var(--reader-border)",
                    color: "var(--reader-heading)",
                  }}
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-semibold text-rose-500">{errorMsg}</p>
            )}

            {/* Actions */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg text-xs font-semibold border hover:opacity-80 transition-colors cursor-pointer"
                style={{ borderColor: "var(--reader-border)", color: "var(--reader-muted)" }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-lg text-xs font-bold text-white transition-opacity hover:opacity-90 cursor-pointer shadow-xs disabled:opacity-50"
                style={{ backgroundColor: "var(--reader-link)" }}
              >
                {isSubmitting ? "Submitting..." : "Send Suggestion"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function UniversalNotesReader({
  subject,
  unit,
  toc = [],
  readingTimeMinutes = 1,
  children,
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isContentsOpen, setIsContentsOpen] = useState(true);
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(true);
  const [suggestModalOpen, setSuggestModalOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState({});
  const [activeId, setActiveId] = useState("");
  const [copied, setCopied] = useState(false);
  const [fontSize, setFontSize] = useState("standard");
  const [contentWidth, setContentWidth] = useState("standard");
  const [colorMode, setColorMode] = useState("light");

  const sortedUnits = useMemo(() => {
    const raw = Array.isArray(subject?.units) ? subject.units : [];
    return [...raw].sort((a, b) => a.unitNumber - b.unitNumber);
  }, [subject]);

  const unitByNumber = useMemo(() => {
    const map = new Map();
    for (const u of sortedUnits) {
      map.set(u.unitNumber, u);
    }
    return map;
  }, [sortedUnits]);

  const hierarchicalToc = useMemo(() => {
    return buildHierarchicalToc(toc);
  }, [toc]);

  // Active section scroll-spy
  useEffect(() => {
    let animId;
    const updateActiveSection = () => {
      if (window.scrollY < 120) {
        setActiveId("");
        return;
      }

      const headingElements = toc
        .map((entry) => document.getElementById(entry.id))
        .filter(Boolean);

      if (headingElements.length === 0) return;

      const offset = 140;
      let current = "";
      for (let i = headingElements.length - 1; i >= 0; i--) {
        const el = headingElements[i];
        if (el.getBoundingClientRect().top <= offset) {
          current = el.id;
          break;
        }
      }
      setActiveId(current || (headingElements[0] ? headingElements[0].id : ""));
    };

    const onScroll = () => {
      cancelAnimationFrame(animId);
      animId = requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateActiveSection();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(animId);
    };
  }, [toc]);

  const toggleSectionCollapse = (number) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [number]: !prev[number],
    }));
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const prevUnitNumber =
    typeof unit?.previousUnitNumber === "number" ? unit.previousUnitNumber : null;
  const nextUnitNumber =
    typeof unit?.nextUnitNumber === "number" ? unit.nextUnitNumber : null;

  const prevUnitMeta = prevUnitNumber !== null ? unitByNumber.get(prevUnitNumber) : null;
  const nextUnitMeta = nextUnitNumber !== null ? unitByNumber.get(nextUnitNumber) : null;

  const themeStyle = THEME_VARS[colorMode] || THEME_VARS.light;
  const subjectHref = `/notes/${encodeURIComponent(subject.slug)}`;
  const bookCover = resolveSubjectCoverImage(subject, { preferBespoke: true });

  return (
    <div
      data-reader-theme={colorMode}
      style={{
        ...themeStyle,
        backgroundColor: "var(--reader-bg)",
        backgroundImage: colorMode === "light" ? "url('/reader-bg-embossed.jpg')" : "none",
        backgroundRepeat: "repeat",
        backgroundSize: colorMode === "light" ? "576px auto" : "auto",
        backgroundAttachment: "fixed",
        color: "var(--reader-text)",
      }}
      className="min-h-screen font-sans selection:bg-blue-100 selection:text-blue-950 flex flex-col transition-colors duration-200"
    >
      {/* Pinned Tab to restore left sidebar when hidden */}
      {!isContentsOpen && (
        <button
          type="button"
          onClick={() => setIsContentsOpen(true)}
          className="hidden lg:flex fixed left-0 top-24 z-40 items-center gap-2 px-3 py-2 rounded-r-lg border border-l-0 shadow-lg cursor-pointer transition-all duration-200 group text-[13.5px] font-bold backdrop-blur-md"
          style={{
            backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.75)" : "var(--reader-surface)",
            borderColor: "var(--reader-border)",
            color: "var(--reader-heading)",
          }}
          title="Open Contents sidebar (Slide in)"
        >
          <span className="group-hover:translate-x-0.5 transition-transform" style={{ color: "var(--reader-link)" }} aria-hidden="true">
            ▶
          </span>
          <span>Contents</span>
        </button>
      )}

      {/* Suggestion / Correction Modal Dialog */}
      <SuggestChangesModal
        isOpen={suggestModalOpen}
        onClose={() => setSuggestModalOpen(false)}
        subject={subject}
        unit={unit}
        toc={toc}
      />

      <div className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row items-start gap-8 lg:gap-8">
        {/* =========================================================== */}
        {/* LEFT COLUMN: SLIDING CONTENTS SIDEBAR (EMBOSSED GLASS CARD) */}
        {/* =========================================================== */}
        <aside
          aria-label="Table of contents"
          style={{
            backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.65)" : "var(--reader-surface)",
            borderColor: "var(--reader-border)",
          }}
          className={`transition-all duration-300 ease-in-out shrink-0 rounded-2xl border shadow-xs backdrop-blur-md ${
            isContentsOpen
              ? "w-full lg:w-[270px] xl:w-[290px] opacity-100 translate-x-0 block p-4 sm:p-5"
              : "w-0 -translate-x-full opacity-0 pointer-events-none hidden lg:block overflow-hidden p-0"
          } ${
            mobileDrawerOpen
              ? "!fixed !inset-0 !z-50 !p-6 !overflow-y-auto !block !w-full !translate-x-0 !opacity-100 !pointer-events-auto shadow-2xl !rounded-none"
              : "lg:sticky lg:top-6 max-h-[calc(100vh-3rem)] overflow-y-auto [scrollbar-width:thin]"
          }`}
        >
          {/* Mobile Drawer Close Header */}
          {mobileDrawerOpen && (
            <div
              className="lg:hidden flex items-center justify-between pb-3 border-b mb-4"
              style={{ borderColor: "var(--reader-border)" }}
            >
              <span
                className="font-bold text-lg"
                style={{ color: "var(--reader-heading)" }}
              >
                Contents &amp; Settings
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="text-sm font-semibold px-2 py-1 rounded cursor-pointer"
                style={{ color: "var(--reader-muted)" }}
              >
                ✕ Close
              </button>
            </div>
          )}

          {/* Subject Context & Compact Unit Switcher */}
          <div
            className="pb-3.5 mb-3.5 border-b"
            style={{ borderColor: "var(--reader-border)" }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <Link
                href={subjectHref}
                onClick={() => setMobileDrawerOpen(false)}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold hover:underline truncate"
                style={{ color: "var(--reader-link)" }}
                title={subject.name}
              >
                <span aria-hidden="true">←</span>
                <span className="truncate">{subject.name}</span>
              </Link>
              <Link
                href="/notes"
                onClick={() => setMobileDrawerOpen(false)}
                className="text-[12px] hover:underline shrink-0 ml-1.5"
                style={{ color: "var(--reader-muted)" }}
              >
                Library
              </Link>
            </div>

            {/* Compact Dropdown Unit Switcher */}
            <div className="mt-2">
              <label htmlFor="unit-switcher-select" className="sr-only">
                Switch Unit
              </label>
              <select
                id="unit-switcher-select"
                value={unit.unitNumber}
                onChange={(e) => {
                  const targetUnit = Number(e.target.value);
                  if (targetUnit && targetUnit !== unit.unitNumber) {
                    window.location.href = buildUnitHref(subject.slug, targetUnit);
                  }
                }}
                className="w-full text-[13px] font-medium py-1.5 px-2.5 rounded-lg border cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                style={{
                  backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.8)" : "var(--reader-surface)",
                  borderColor: "var(--reader-border)",
                  color: "var(--reader-heading)",
                }}
              >
                {sortedUnits.map((u) => (
                  <option key={u.unitNumber} value={u.unitNumber}>
                    Unit {u.unitNumber}: {u.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Contents Header with Sliding Hide Button */}
          <div
            className="flex items-center justify-between pb-2 mb-2.5 border-b"
            style={{ borderColor: "var(--reader-border)" }}
          >
            <h2
              className="text-[15.5px] font-bold"
              style={{ color: "var(--reader-heading)" }}
            >
              Contents
            </h2>
            <button
              type="button"
              onClick={() => setIsContentsOpen(false)}
              className="hidden lg:inline-flex items-center gap-1 text-[12.5px] font-medium px-2 py-0.5 rounded border border-[var(--reader-border)] hover:bg-white/50 cursor-pointer transition-colors"
              style={{ color: "var(--reader-muted)" }}
              title="Hide sidebar to the left"
              aria-label="Hide table of contents to the left"
            >
              <span aria-hidden="true">◀</span>
              <span>Hide</span>
            </button>
          </div>

          {/* Table of Contents List with Larger Font */}
          <nav aria-label="Table of contents">
            <ul className="space-y-1 text-[14.5px] leading-snug">
              {/* (Top) Link */}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    setMobileDrawerOpen(false);
                  }}
                  className={`block w-full text-left py-1.5 px-2 rounded-md hover:underline cursor-pointer transition-colors ${
                    activeId === "" ? "font-bold" : ""
                  }`}
                  style={{
                    color:
                      activeId === ""
                        ? "var(--reader-link)"
                        : "var(--reader-text)",
                    borderLeft:
                      activeId === ""
                        ? "3px solid var(--reader-link)"
                        : "3px solid transparent",
                    paddingLeft: activeId === "" ? "10px" : "8px",
                  }}
                >
                  (Top)
                </button>
              </li>

              {/* Hierarchical Sections (Bigger Font, Clear Spacing) */}
              {hierarchicalToc.map((section) => {
                const hasChildren = section.children.length > 0;
                const isCollapsed = Boolean(collapsedSections[section.number]);
                const isSectionActive =
                  activeId === section.id ||
                  section.children.some((c) => c.id === activeId);

                return (
                  <li key={section.id} className="pt-0.5">
                    <div className="flex items-start group">
                      {hasChildren ? (
                        <button
                          type="button"
                          onClick={() => toggleSectionCollapse(section.number)}
                          className="p-1 -ml-1 text-[12px] opacity-70 hover:opacity-100 cursor-pointer select-none transition-opacity"
                          style={{ color: "var(--reader-muted)" }}
                          aria-label={
                            isCollapsed
                              ? `Expand ${section.text}`
                              : `Collapse ${section.text}`
                          }
                        >
                          <span
                            className={`inline-block transition-transform duration-150 ${
                              isCollapsed ? "rotate-0" : "rotate-90"
                            }`}
                          >
                            ›
                          </span>
                        </button>
                      ) : (
                        <span className="w-4 shrink-0 inline-block" />
                      )}

                      <a
                        href={`#${section.id}`}
                        onClick={() => setMobileDrawerOpen(false)}
                        className={`flex-1 py-1 pr-1.5 hover:underline break-words transition-colors ${
                          isSectionActive ? "font-bold" : ""
                        }`}
                        style={{
                          color: isSectionActive
                            ? "var(--reader-link)"
                            : "var(--reader-text)",
                          borderLeft: isSectionActive
                            ? "3px solid var(--reader-link)"
                            : "3px solid transparent",
                          paddingLeft: isSectionActive ? "8px" : "6px",
                        }}
                      >
                        <span
                          className="font-mono text-[12.5px] opacity-75 mr-2"
                          style={{ color: "var(--reader-muted)" }}
                        >
                          {section.number}
                        </span>
                        <span>{section.text}</span>
                      </a>
                    </div>

                    {/* Subsections (Level 3) */}
                    {hasChildren && !isCollapsed && (
                      <ul className="pl-6 space-y-1 text-[13.5px] mt-1 border-l border-transparent">
                        {section.children.map((sub) => {
                          const isSubActive = activeId === sub.id;
                          return (
                            <li key={sub.id}>
                              <a
                                href={`#${sub.id}`}
                                onClick={() => setMobileDrawerOpen(false)}
                                className={`block py-0.5 hover:underline break-words transition-colors ${
                                  isSubActive ? "font-bold" : ""
                                }`}
                                style={{
                                  color: isSubActive
                                    ? "var(--reader-link)"
                                    : "var(--reader-muted)",
                                  borderLeft: isSubActive
                                    ? "3px solid var(--reader-link)"
                                    : "3px solid transparent",
                                  paddingLeft: isSubActive ? "8px" : "6px",
                                }}
                              >
                                <span className="font-mono text-[11.5px] opacity-75 mr-1.5">
                                  {sub.number}
                                </span>
                                <span>{sub.text}</span>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Mobile Appearance Settings in Drawer */}
          <div
            className="lg:hidden pt-4 mt-6 border-t"
            style={{ borderColor: "var(--reader-border)" }}
          >
            <div
              className="text-[12.5px] font-bold uppercase tracking-wider mb-2.5"
              style={{ color: "var(--reader-heading)" }}
            >
              Appearance
            </div>
            <AppearanceControls
              fontSize={fontSize}
              setFontSize={setFontSize}
              contentWidth={contentWidth}
              setContentWidth={setContentWidth}
              colorMode={colorMode}
              setColorMode={setColorMode}
              namePrefix="mobile"
            />
          </div>
        </aside>

        {/* =========================================================== */}
        {/* CENTER COLUMN: ARTICLE CANVAS (EMBOSSED FLORAL TRANSLUCENT) */}
        {/* =========================================================== */}
        <main
          className={`flex-1 min-w-0 w-full mx-auto transition-all duration-300 ${
            !isContentsOpen
              ? contentWidth === "wide"
                ? "max-w-[1260px]"
                : "max-w-[1080px]"
              : contentWidth === "wide"
              ? "max-w-5xl"
              : "max-w-4xl"
          }`}
        >
          {/* Main Paper Sheet Container with Visible Embossed Floral Pattern */}
          <div
            className="rounded-2xl border p-6 sm:p-10 shadow-xs backdrop-blur-[1.5px] transition-colors"
            style={{
              backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.45)" : "var(--reader-surface)",
              borderColor: "var(--reader-border)",
            }}
          >
            {/* Mobile Top Bar */}
            <div className="lg:hidden flex items-center justify-between gap-2 mb-4">
              <Link
                href={subjectHref}
                className="inline-flex items-center gap-1 text-xs font-semibold hover:underline truncate"
                style={{ color: "var(--reader-link)" }}
              >
                <span aria-hidden="true">←</span>
                <span className="truncate">{subject.name}</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="shrink-0 px-2.5 py-1 rounded-md border text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: "var(--reader-surface)",
                  borderColor: "var(--reader-border)",
                  color: "var(--reader-heading)",
                }}
              >
                Contents &amp; Settings
              </button>
            </div>

            {/* Breadcrumb Navigation & Unit Numbers */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] pb-2 mb-3"
              style={{ color: "var(--reader-muted)" }}
            >
              <div className="flex items-center gap-1.5">
                <Link href="/notes" className="hover:underline">
                  Notes
                </Link>
                <span>/</span>
                <Link href={subjectHref} className="hover:underline truncate max-w-[200px]">
                  {subject.name}
                </Link>
                <span>/</span>
                <span className="font-semibold" style={{ color: "var(--reader-link)" }}>
                  Unit {unit.unitNumber}
                </span>
              </div>

              {/* Quick unit pills */}
              <div className="hidden sm:flex items-center gap-1 text-[11.5px] font-mono">
                <span className="font-sans text-[12px] mr-1">Units:</span>
                {sortedUnits.map((u) => {
                  const isCurrent = u.unitNumber === unit.unitNumber;
                  return (
                    <Link
                      key={u.unitNumber}
                      href={buildUnitHref(subject.slug, u.unitNumber)}
                      className={`px-1.5 py-0.5 rounded transition-colors ${
                        isCurrent
                          ? "text-white font-bold"
                          : "hover:bg-slate-200 dark:hover:bg-slate-800"
                      }`}
                      style={{
                        backgroundColor: isCurrent ? "var(--reader-link)" : "transparent",
                        color: isCurrent ? "#ffffff" : "var(--reader-text)",
                      }}
                    >
                      {u.unitNumber}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Article Header (Editorial Academic Heading) */}
            <header className="mb-6">
              <div className="space-y-1 mb-2.5">
                <span
                  className="text-[11.5px] font-bold uppercase tracking-[0.2em] block"
                  style={{ color: "var(--reader-link)" }}
                >
                  Tribhuvan University BBA &bull; Semester {subject.semester}
                </span>
                <h1
                  className="font-serif text-3xl sm:text-[38px] lg:text-[44px] font-bold tracking-tight leading-tight"
                  style={{ color: "var(--reader-heading)" }}
                >
                  {unit.title}
                </h1>
              </div>

              {/* Metadata Row with Suggest Edit & Utility Action Icons */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 text-[13px] sm:text-[13.5px] pt-1 pb-3 border-b"
                style={{ borderColor: "var(--reader-border)", color: "var(--reader-muted)" }}
              >
                <div className="flex items-center gap-2">
                  <span>Last Updated : 21 Jan, 2026</span>
                  <span aria-hidden="true">&bull;</span>
                  <span>{readingTimeMinutes} min read</span>
                  <span aria-hidden="true">&bull;</span>
                  <span>{subject.name}</span>
                </div>

                {/* Action Buttons: Suggest Edit, Share, Print */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSuggestModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-all cursor-pointer shadow-2xs hover:opacity-90"
                    style={{
                      backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.8)" : "var(--reader-surface)",
                      borderColor: "var(--reader-border)",
                      color: "var(--reader-link)",
                    }}
                    title="Suggest an edit or correction for this unit"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    <span>Suggest edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.8)" : "var(--reader-surface)",
                      borderColor: "var(--reader-border)",
                      color: "var(--reader-muted)",
                    }}
                    title="Share / Copy Link"
                  >
                    {copied ? (
                      <span className="font-bold" style={{ color: "var(--reader-link)" }}>✓ Copied!</span>
                    ) : (
                      <>
                        <span aria-hidden="true">🔗</span>
                        <span>Share</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="p-1 px-2 rounded-md text-xs font-medium border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.8)" : "var(--reader-surface)",
                      borderColor: "var(--reader-border)",
                      color: "var(--reader-muted)",
                    }}
                    title="Print notes"
                    aria-label="Print unit notes"
                  >
                    🖨️
                  </button>
                </div>
              </div>
            </header>

            {/* Server-Rendered Markdown Content */}
            <article
              className={`pt-1 pb-10 ${
                FONT_SIZE_CLASSES[fontSize] || FONT_SIZE_CLASSES.standard
              }`}
            >
              {children}
            </article>

            {/* Previous / Next Unit Navigation */}
            <nav
              aria-label="Unit pagination"
              className="pt-5 pb-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-3"
              style={{ borderColor: "var(--reader-border)" }}
            >
              <div>
                {prevUnitNumber !== null ? (
                  <Link
                    href={buildUnitHref(subject.slug, prevUnitNumber)}
                    className="group block h-full rounded-xl border p-4 transition-colors"
                    style={{
                      backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.65)" : "var(--reader-surface)",
                      borderColor: "var(--reader-border)",
                    }}
                  >
                    <span
                      className="block text-[11px] font-bold uppercase tracking-wider mb-0.5"
                      style={{ color: "var(--reader-link)" }}
                    >
                      ← Previous unit
                    </span>
                    <span
                      className="block text-[14px] font-semibold group-hover:underline"
                      style={{ color: "var(--reader-heading)" }}
                    >
                      Unit {prevUnitNumber}
                      {prevUnitMeta?.title ? `: ${prevUnitMeta.title}` : ""}
                    </span>
                  </Link>
                ) : (
                  <Link
                    href={subjectHref}
                    className="group block h-full rounded-xl border p-4 transition-colors"
                    style={{
                      backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.65)" : "var(--reader-surface)",
                      borderColor: "var(--reader-border)",
                    }}
                  >
                    <span
                      className="block text-[11px] font-bold uppercase tracking-wider mb-0.5"
                      style={{ color: "var(--reader-link)" }}
                    >
                      ← Subject overview
                    </span>
                    <span
                      className="block text-[14px] font-semibold group-hover:underline"
                      style={{ color: "var(--reader-heading)" }}
                    >
                      Back to {subject.name}
                    </span>
                  </Link>
                )}
              </div>

              <div>
                {nextUnitNumber !== null ? (
                  <Link
                    href={buildUnitHref(subject.slug, nextUnitNumber)}
                    className="group block h-full rounded-xl border p-4 sm:text-right transition-colors"
                    style={{
                      backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.65)" : "var(--reader-surface)",
                      borderColor: "var(--reader-border)",
                    }}
                  >
                    <span
                      className="block text-[11px] font-bold uppercase tracking-wider mb-0.5"
                      style={{ color: "var(--reader-link)" }}
                    >
                      Next unit →
                    </span>
                    <span
                      className="block text-[14px] font-semibold group-hover:underline"
                      style={{ color: "var(--reader-heading)" }}
                    >
                      Unit {nextUnitNumber}
                      {nextUnitMeta?.title ? `: ${nextUnitMeta.title}` : ""}
                    </span>
                  </Link>
                ) : null}
              </div>
            </nav>
          </div>
        </main>

        {/* =========================================================== */}
        {/* RIGHT COLUMN: APPEARANCE & QUICK FACTS (EMBOSSED GLASS CARDS)*/}
        {/* =========================================================== */}
        <aside
          aria-label="Article tools and quick facts"
          className="hidden xl:flex flex-col w-[250px] 2xl:w-[270px] shrink-0 sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto space-y-4 pr-1 [scrollbar-width:thin]"
        >
          {/* 1. Appearance Panel */}
          <div
            className="rounded-2xl border p-4 shadow-xs backdrop-blur-md"
            style={{
              backgroundColor: colorMode === "light" ? "rgba(255, 255, 255, 0.65)" : "var(--reader-surface)",
              borderColor: "var(--reader-border)",
            }}
          >
            <div
              className="flex items-center justify-between pb-1.5 border-b mb-2"
              style={{ borderColor: "var(--reader-border)" }}
            >
              <span
                className="font-bold text-[13.5px]"
                style={{ color: "var(--reader-heading)" }}
              >
                Appearance
              </span>
              <button
                type="button"
                onClick={() => setIsAppearanceOpen((open) => !open)}
                className="hover:underline text-[12px] cursor-pointer"
                style={{ color: "var(--reader-link)" }}
              >
                {isAppearanceOpen ? "hide" : "show"}
              </button>
            </div>

            {isAppearanceOpen && (
              <AppearanceControls
                fontSize={fontSize}
                setFontSize={setFontSize}
                contentWidth={contentWidth}
                setContentWidth={setContentWidth}
                colorMode={colorMode}
                setColorMode={setColorMode}
                namePrefix="desktop"
              />
            )}
          </div>

          {/* 2. Quick Facts Card */}
          <QuickFactsCard
            subject={subject}
            unit={unit}
            sortedUnits={sortedUnits}
            readingTimeMinutes={readingTimeMinutes}
            bookCover={bookCover}
            colorMode={colorMode}
          />
        </aside>
      </div>

      {/* Floating Mobile Contents Button */}
      <button
        type="button"
        onClick={() => setMobileDrawerOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-40 text-white px-3.5 py-2.5 rounded-full shadow-xl text-xs font-bold flex items-center gap-2 cursor-pointer active:scale-95 border border-white/20"
        style={{ backgroundColor: "var(--reader-link)" }}
        aria-label="Open Contents and Reading Settings"
      >
        <span className="text-sm" aria-hidden="true">
          ≡
        </span>
        <span>Contents</span>
      </button>
    </div>
  );
}
