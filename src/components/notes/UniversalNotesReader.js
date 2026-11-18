"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { isSafeHttpUrl } from "@/lib/api";

const RESOURCE_GROUPS = [
  { key: "syllabus", label: "Syllabus" },
  { key: "past_paper", label: "Past papers" },
  { key: "model_paper", label: "Model papers" },
  { key: "student_note", label: "Student notes" },
];

const THEME_VARS = {
  light: {
    "--reader-bg": "#ffffff",
    "--reader-surface": "#f8fafc",
    "--reader-surface-hover": "#f1f5f9",
    "--reader-border": "#e2e8f0",
    "--reader-text": "#202122",
    "--reader-heading": "#12264f",
    "--reader-muted": "#54595d",
    "--reader-link": "#1d5fd1",
    "--reader-active-bg": "#eaf1ff",
    "--reader-active-text": "#12264f",
    "--reader-code-bg": "#f1f5f9",
    "--reader-code-text": "#0f172a",
    "--reader-pre-bg": "#0f172a",
    "--reader-pre-text": "#e2e8f0",
    "--reader-quote-bg": "#f8fafc",
    "--reader-quote-border": "#1d5fd1",
    "--reader-table-head": "#f1f5f9",
    "--reader-table-stripe": "#f8fafc",
  },
  dark: {
    "--reader-bg": "#101418",
    "--reader-surface": "#171c22",
    "--reader-surface-hover": "#1f262e",
    "--reader-border": "#2a323c",
    "--reader-text": "#e1e3e5",
    "--reader-heading": "#f8fafc",
    "--reader-muted": "#9aa4b2",
    "--reader-link": "#7ab3ff",
    "--reader-active-bg": "#1e2a3b",
    "--reader-active-text": "#ffffff",
    "--reader-code-bg": "#1e2630",
    "--reader-code-text": "#f1f5f9",
    "--reader-pre-bg": "#090c10",
    "--reader-pre-text": "#e2e8f0",
    "--reader-quote-bg": "#151b22",
    "--reader-quote-border": "#7ab3ff",
    "--reader-table-head": "#1c232b",
    "--reader-table-stripe": "#141920",
  },
  sepia: {
    "--reader-bg": "#f5efe0",
    "--reader-surface": "#ede4cf",
    "--reader-surface-hover": "#e4d8bd",
    "--reader-border": "#d6c8aa",
    "--reader-text": "#3b2f22",
    "--reader-heading": "#261c12",
    "--reader-muted": "#6e5d4b",
    "--reader-link": "#8a4b08",
    "--reader-active-bg": "#e4d5b7",
    "--reader-active-text": "#261c12",
    "--reader-code-bg": "#e8dec6",
    "--reader-code-text": "#2f2419",
    "--reader-pre-bg": "#2b2219",
    "--reader-pre-text": "#f3ead8",
    "--reader-quote-bg": "#ede4cf",
    "--reader-quote-border": "#9a6324",
    "--reader-table-head": "#e6dac0",
    "--reader-table-stripe": "#efe7d4",
  },
};

const FONT_SIZE_CLASSES = {
  small: "text-[14px] sm:text-[14.5px] leading-relaxed",
  standard: "text-[15.5px] sm:text-[16.5px] leading-[1.75]",
  large: "text-[17.5px] sm:text-[18.5px] leading-[1.85]",
};

function buildUnitHref(slug, unitNumber) {
  return `/notes/${encodeURIComponent(slug)}/read?unit=${encodeURIComponent(String(unitNumber))}`;
}

function ResourceListPanel({ groupedResources, hasAnyResources, subjectSlug }) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{
        backgroundColor: "var(--reader-surface)",
        borderColor: "var(--reader-border)",
      }}
    >
      <h2
        className="text-[13.5px] font-bold pb-2 mb-3 border-b"
        style={{
          color: "var(--reader-heading)",
          borderColor: "var(--reader-border)",
        }}
      >
        More for this subject
      </h2>

      {!hasAnyResources ? (
        <div className="space-y-2 text-[12.5px]" style={{ color: "var(--reader-muted)" }}>
          <p>No additional resources have been published for this subject yet.</p>
          <Link
            href={`/notes/${encodeURIComponent(subjectSlug)}`}
            className="inline-block font-semibold hover:underline"
            style={{ color: "var(--reader-link)" }}
          >
            View subject overview →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {RESOURCE_GROUPS.map((group) => {
            const items = groupedResources[group.key] || [];
            if (items.length === 0) return null;

            return (
              <div key={group.key}>
                <h3
                  className="text-[11px] font-bold uppercase tracking-wider mb-1.5"
                  style={{ color: "var(--reader-muted)" }}
                >
                  {group.label} ({items.length})
                </h3>
                <ul className="space-y-1.5">
                  {items.map((res) => (
                    <li key={res.id}>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block rounded-lg px-2.5 py-2 border transition-colors hover:opacity-90"
                        style={{
                          backgroundColor: "var(--reader-bg)",
                          borderColor: "var(--reader-border)",
                        }}
                      >
                        <div
                          className="text-[12.5px] font-semibold leading-snug group-hover:underline flex items-start justify-between gap-2"
                          style={{ color: "var(--reader-link)" }}
                        >
                          <span className="break-words">{res.title}</span>
                          <span className="shrink-0 text-[11px]" aria-hidden="true">
                            ↗
                          </span>
                        </div>
                        {(res.year || res.sharedBy) && (
                          <div
                            className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]"
                            style={{ color: "var(--reader-muted)" }}
                          >
                            {res.year ? <span>{res.year}</span> : null}
                            {res.year && res.sharedBy ? <span aria-hidden="true">•</span> : null}
                            {res.sharedBy ? <span>Shared by {res.sharedBy}</span> : null}
                          </div>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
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
    <div className="space-y-4">
      {/* Text Size Control */}
      <div>
        <span
          className="font-semibold text-[11.5px] uppercase tracking-wider block mb-1.5"
          style={{ color: "var(--reader-muted)" }}
        >
          Text
        </span>
        <div className="space-y-1.5">
          {[
            { value: "small", label: "Small" },
            { value: "standard", label: "Standard" },
            { value: "large", label: "Large" },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer text-[13px]"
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
          Width
        </span>
        <div className="space-y-1.5">
          {[
            { value: "standard", label: "Standard" },
            { value: "wide", label: "Wide" },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer text-[13px]"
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
          Color
        </span>
        <div className="space-y-1.5">
          {[
            { value: "light", label: "Light" },
            { value: "sepia", label: "Sepia" },
            { value: "dark", label: "Dark" },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer text-[13px]"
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

export default function UniversalNotesReader({
  subject,
  unit,
  toc = [],
  readingTimeMinutes = 1,
  children,
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [fontSize, setFontSize] = useState("standard"); // 'small' | 'standard' | 'large'
  const [contentWidth, setContentWidth] = useState("standard"); // 'standard' | 'wide'
  const [colorMode, setColorMode] = useState("light"); // 'light' | 'sepia' | 'dark'
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(true);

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

  const { groupedResources, hasAnyResources } = useMemo(() => {
    const map = {
      syllabus: [],
      past_paper: [],
      model_paper: [],
      student_note: [],
    };
    const raw = Array.isArray(subject?.resources) ? subject.resources : [];
    let count = 0;
    for (const res of raw) {
      if (map[res.type] && isSafeHttpUrl(res.url)) {
        map[res.type].push(res);
        count += 1;
      }
    }
    return { groupedResources: map, hasAnyResources: count > 0 };
  }, [subject]);

  const prevUnitNumber =
    typeof unit?.previousUnitNumber === "number" ? unit.previousUnitNumber : null;
  const nextUnitNumber =
    typeof unit?.nextUnitNumber === "number" ? unit.nextUnitNumber : null;

  const prevUnitMeta = prevUnitNumber !== null ? unitByNumber.get(prevUnitNumber) : null;
  const nextUnitMeta = nextUnitNumber !== null ? unitByNumber.get(nextUnitNumber) : null;

  const themeStyle = THEME_VARS[colorMode] || THEME_VARS.light;
  const subjectHref = `/notes/${encodeURIComponent(subject.slug)}`;

  return (
    <div
      data-reader-theme={colorMode}
      style={{
        ...themeStyle,
        backgroundColor: "var(--reader-bg)",
        color: "var(--reader-text)",
      }}
      className="min-h-screen font-sans selection:bg-amber-200 selection:text-navy flex flex-col transition-colors duration-200"
    >
      <div className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col lg:flex-row items-start gap-8 lg:gap-10">
        {/* =========================================================== */}
        {/* LEFT COLUMN: UNITS NAVIGATION & ON-THIS-PAGE TOC            */}
        {/* =========================================================== */}
        <aside
          aria-label="Units and table of contents"
          style={{
            backgroundColor: mobileDrawerOpen ? "var(--reader-bg)" : "transparent",
            borderColor: "var(--reader-border)",
          }}
          className={`w-full lg:w-[250px] xl:w-[265px] shrink-0 transition-all ${
            mobileDrawerOpen
              ? "fixed inset-0 z-50 p-6 overflow-y-auto block shadow-2xl"
              : "hidden lg:block lg:sticky lg:top-8 max-h-[calc(100vh-4rem)] overflow-y-auto pr-2"
          }`}
        >
          {/* Mobile Drawer Close Header */}
          {mobileDrawerOpen && (
            <div
              className="lg:hidden flex items-center justify-between pb-3 border-b mb-4"
              style={{ borderColor: "var(--reader-border)" }}
            >
              <span
                className="font-sans font-bold text-base"
                style={{ color: "var(--reader-heading)" }}
              >
                Contents &amp; Settings
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="text-sm font-bold px-2 py-1 rounded cursor-pointer"
                style={{ color: "var(--reader-muted)" }}
              >
                ✕ Close
              </button>
            </div>
          )}

          {/* Back to Subject Study Room */}
          <div
            className="pb-3 mb-4 border-b space-y-1.5"
            style={{ borderColor: "var(--reader-border)" }}
          >
            <Link
              href={subjectHref}
              onClick={() => setMobileDrawerOpen(false)}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold hover:underline"
              style={{ color: "var(--reader-link)" }}
            >
              <span aria-hidden="true">←</span>
              <span className="truncate">{subject.name}</span>
            </Link>
            <div>
              <Link
                href="/notes"
                onClick={() => setMobileDrawerOpen(false)}
                className="text-[11.5px] hover:underline"
                style={{ color: "var(--reader-muted)" }}
              >
                All BBA Notes
              </Link>
            </div>
          </div>

          {/* All Units of the Subject */}
          <nav aria-label="Subject units" className="mb-6">
            <div
              className="text-[11.5px] font-bold uppercase tracking-wider pb-2 mb-2 border-b"
              style={{
                color: "var(--reader-muted)",
                borderColor: "var(--reader-border)",
              }}
            >
              Units ({sortedUnits.length})
            </div>

            <ul className="space-y-1 text-[13px]">
              {sortedUnits.map((u) => {
                const isCurrent = u.unitNumber === unit.unitNumber;
                return (
                  <li key={u.id ?? u.unitNumber}>
                    <Link
                      href={buildUnitHref(subject.slug, u.unitNumber)}
                      onClick={() => setMobileDrawerOpen(false)}
                      aria-current={isCurrent ? "page" : undefined}
                      style={{
                        backgroundColor: isCurrent
                          ? "var(--reader-active-bg)"
                          : "transparent",
                        color: isCurrent
                          ? "var(--reader-active-text)"
                          : "var(--reader-link)",
                      }}
                      className={`flex items-start gap-2 rounded-lg px-2.5 py-2 leading-snug transition-colors ${
                        isCurrent ? "font-bold" : "hover:underline"
                      }`}
                    >
                      <span
                        className="font-mono text-[11.5px] shrink-0 mt-0.5 opacity-75"
                        style={{
                          color: isCurrent
                            ? "var(--reader-active-text)"
                            : "var(--reader-muted)",
                        }}
                      >
                        {u.unitNumber}.
                      </span>
                      <span className="break-words">{u.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Table of Contents (H2 & H3 headings of the current unit) */}
          {toc.length > 0 && (
            <nav aria-label="On this page" className="mb-6">
              <div
                className="text-[11.5px] font-bold uppercase tracking-wider pb-2 mb-2 border-b"
                style={{
                  color: "var(--reader-muted)",
                  borderColor: "var(--reader-border)",
                }}
              >
                On this page
              </div>

              <ul
                className="space-y-1 text-[12.5px] border-l pl-3"
                style={{ borderColor: "var(--reader-border)" }}
              >
                {toc.map((entry) => (
                  <li
                    key={entry.id}
                    className={entry.level === 3 ? "pl-3" : ""}
                  >
                    <a
                      href={`#${entry.id}`}
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block py-1 leading-snug hover:underline break-words"
                      style={{
                        color:
                          entry.level === 3
                            ? "var(--reader-muted)"
                            : "var(--reader-link)",
                      }}
                    >
                      {entry.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Mobile/Tablet Reading Settings inside drawer */}
          <div
            className="xl:hidden pt-4 border-t"
            style={{ borderColor: "var(--reader-border)" }}
          >
            <div
              className="text-[12px] font-bold uppercase tracking-wider mb-3"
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
        {/* CENTER COLUMN: UNIT ARTICLE CANVAS                          */}
        {/* =========================================================== */}
        <main
          className={`flex-1 min-w-0 w-full mx-auto transition-all ${
            contentWidth === "wide" ? "max-w-5xl" : "max-w-3xl"
          }`}
        >
          {/* Compact Top Navigation for Mobile/Tablet */}
          <div className="lg:hidden flex items-center justify-between gap-2 mb-4">
            <Link
              href={subjectHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline truncate"
              style={{ color: "var(--reader-link)" }}
            >
              <span aria-hidden="true">←</span>
              <span className="truncate">{subject.name}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="shrink-0 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: "var(--reader-surface)",
                borderColor: "var(--reader-border)",
                color: "var(--reader-heading)",
              }}
            >
              Units &amp; Settings
            </button>
          </div>

          {/* Unit Header */}
          <header
            className="pb-5 border-b"
            style={{ borderColor: "var(--reader-border)" }}
          >
            <div
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12.5px] font-medium mb-3"
              style={{ color: "var(--reader-muted)" }}
            >
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-bold"
                style={{
                  backgroundColor: "var(--reader-active-bg)",
                  color: "var(--reader-active-text)",
                }}
              >
                Unit {unit.unitNumber}
              </span>
              {subject.university?.shortName && (
                <>
                  <span aria-hidden="true">•</span>
                  <span>{subject.university.shortName}</span>
                </>
              )}
              {subject.semester ? (
                <>
                  <span aria-hidden="true">•</span>
                  <span>Semester {subject.semester}</span>
                </>
              ) : null}
              {subject.courseCode ? (
                <>
                  <span aria-hidden="true">•</span>
                  <span className="font-mono text-[12px]">{subject.courseCode}</span>
                </>
              ) : null}
              <span aria-hidden="true">•</span>
              <span>{readingTimeMinutes} min read</span>
            </div>

            <h1
              className="font-serif text-3xl sm:text-[38px] lg:text-[42px] font-normal tracking-tight leading-tight"
              style={{ color: "var(--reader-heading)" }}
            >
              {unit.title}
            </h1>

            {unit.summary ? (
              <p
                className="mt-3 text-[15px] sm:text-[16px] leading-relaxed"
                style={{ color: "var(--reader-muted)" }}
              >
                {unit.summary}
              </p>
            ) : null}
          </header>

          {/* Server-Rendered Markdown Content */}
          <article
            className={`pt-7 pb-12 ${
              FONT_SIZE_CLASSES[fontSize] || FONT_SIZE_CLASSES.standard
            }`}
          >
            {children}
          </article>

          {/* Previous / Next Unit Navigation */}
          <nav
            aria-label="Unit pagination"
            className="pt-6 pb-8 border-t grid grid-cols-1 sm:grid-cols-2 gap-3"
            style={{ borderColor: "var(--reader-border)" }}
          >
            <div>
              {prevUnitNumber !== null ? (
                <Link
                  href={buildUnitHref(subject.slug, prevUnitNumber)}
                  className="group block h-full rounded-xl border p-4 transition-colors"
                  style={{
                    backgroundColor: "var(--reader-surface)",
                    borderColor: "var(--reader-border)",
                  }}
                >
                  <span
                    className="block text-[11.5px] font-bold uppercase tracking-wider mb-1"
                    style={{ color: "var(--reader-muted)" }}
                  >
                    ← Previous unit
                  </span>
                  <span
                    className="block text-[14px] font-semibold group-hover:underline"
                    style={{ color: "var(--reader-link)" }}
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
                    backgroundColor: "var(--reader-surface)",
                    borderColor: "var(--reader-border)",
                  }}
                >
                  <span
                    className="block text-[11.5px] font-bold uppercase tracking-wider mb-1"
                    style={{ color: "var(--reader-muted)" }}
                  >
                    ← Subject overview
                  </span>
                  <span
                    className="block text-[14px] font-semibold group-hover:underline"
                    style={{ color: "var(--reader-link)" }}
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
                    backgroundColor: "var(--reader-surface)",
                    borderColor: "var(--reader-border)",
                  }}
                >
                  <span
                    className="block text-[11.5px] font-bold uppercase tracking-wider mb-1"
                    style={{ color: "var(--reader-muted)" }}
                  >
                    Next unit →
                  </span>
                  <span
                    className="block text-[14px] font-semibold group-hover:underline"
                    style={{ color: "var(--reader-link)" }}
                  >
                    Unit {nextUnitNumber}
                    {nextUnitMeta?.title ? `: ${nextUnitMeta.title}` : ""}
                  </span>
                </Link>
              ) : null}
            </div>
          </nav>

          {/* More for this subject (Mobile/Tablet fallback below article) */}
          <div className="xl:hidden pb-12">
            <ResourceListPanel
              groupedResources={groupedResources}
              hasAnyResources={hasAnyResources}
              subjectSlug={subject.slug}
            />
          </div>
        </main>

        {/* =========================================================== */}
        {/* RIGHT COLUMN: READING SETTINGS & MORE FOR THIS SUBJECT      */}
        {/* =========================================================== */}
        <aside
          aria-label="Reading settings and subject resources"
          className="hidden xl:flex flex-col w-[260px] 2xl:w-[280px] shrink-0 sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto space-y-6 pr-1"
        >
          {/* Appearance / Reading Settings Panel */}
          <div
            className="rounded-xl border p-4"
            style={{
              backgroundColor: "var(--reader-surface)",
              borderColor: "var(--reader-border)",
            }}
          >
            <div
              className="flex items-center justify-between pb-2 border-b mb-3"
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

          {/* More for this subject */}
          <ResourceListPanel
            groupedResources={groupedResources}
            hasAnyResources={hasAnyResources}
            subjectSlug={subject.slug}
          />
        </aside>
      </div>

      {/* Floating Mobile Contents Button */}
      <button
        type="button"
        onClick={() => setMobileDrawerOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-40 bg-navy text-white px-3.5 py-2.5 rounded-full shadow-xl text-xs font-bold flex items-center gap-2 cursor-pointer active:scale-95 border border-white/20"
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
