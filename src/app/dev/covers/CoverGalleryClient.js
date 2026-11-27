"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  OriginalPOMCover,
  OriginalFACover,
  OriginalMMCover,
  OriginalBLCover,
  OriginalEComCover,
} from "@/components/books/OriginalCovers";
import {
  TemplateT1,
  TemplateT2,
  TemplateT3,
  TemplateT4,
  TemplateT5,
  TemplateT6,
} from "@/components/books/templates";
import {
  BOOK_COVER_SELECTION,
  getSubjectCoverConfig,
} from "@/constants/bookCoverSelection";

// The 10 longest curriculum titles across the Tribhuvan University BBA curriculum
const TEN_LONGEST_TITLES = [
  {
    title: "Seminar on Contemporary Issues of Macro Economics",
    semester: 2,
    code: "ECO 205",
    slug: "tu-seminar-on-contemporary-issues-of-macro-economics",
    template: "T3",
    tagline: "Contemporary macroeconomic policy debates.",
    image: "/covers/tu-seminar-on-contemporary-issues-of-macro-economics.webp",
    focalPoint: "50% 50%",
    rationale: "Economic symposium, monetary policy discourse and academic macroeconomic debate",
  },
  {
    title: "Seminar in Leadership and Organizational Behavior",
    semester: 3,
    code: "MGT 233",
    slug: "tu-seminar-in-leadership-and-organizational-behavior",
    template: "T1",
    tagline: "Executive case studies in leadership dynamics.",
    image: "/covers/tu-seminar-in-leadership-and-organizational-behavior.webp",
    focalPoint: "50% 40%",
    rationale: "Executive round-table discussion, leadership seminar and organizational analysis",
  },
  {
    title: "Entrepreneurship & Business Resource Mapping",
    semester: 6,
    code: "MGT 237",
    slug: "tu-entrepreneurship-and-business-resource-mapping",
    template: "T1",
    tagline: "Venture incubation and market opportunities.",
    image: "/covers/tu-entrepreneurship-and-business-resource-mapping.webp",
    focalPoint: "50% 50%",
    rationale: "Venture incubation, capital allocation roadmap and enterprise resource planning",
  },
  {
    title: "Project Planning & Entrepreneurial Marketing",
    semester: 8,
    code: "MEM 207",
    slug: "tu-project-planning-and-entrepreneurial-marketing",
    template: "T3",
    tagline: "Market feasibility and promotional planning.",
    image: "/covers/tu-project-planning-and-entrepreneurial-marketing.webp",
    focalPoint: "50% 45%",
    rationale: "Gantt timeline roadmaps, marketing launch plans and campaign prototyping",
  },
  {
    title: "Human Resource Management and Technology",
    semester: 4,
    code: "MGT 235",
    slug: "tu-human-resource-management-and-technology",
    template: "T5",
    tagline: "HRIS systems and workforce analytics.",
    image: "/covers/tu-human-resource-management-and-technology.webp",
    focalPoint: "50% 50%",
    rationale: "Workplace human capital development, employee engagement and talent planning",
  },
  {
    title: "Business Ethics and Corporate Governance",
    semester: 7,
    code: "MGT 239",
    slug: "tu-business-ethics-and-corporate-governance",
    template: "T4",
    tagline: "Fiduciary accountability and corporate ethics.",
    image: "/covers/tu-business-ethics-and-corporate-governance.webp",
    focalPoint: "50% 45%",
    rationale: "Corporate boardroom integrity, ethical fiduciary duty and transparency",
  },
  {
    title: "Legal Environment for Business in Nepal",
    semester: 4,
    code: "MGT 234",
    slug: "tu-legal-environment-for-business-in-nepal",
    template: "T4",
    tagline: "Corporate contracts, statutory rights, and arbitration.",
    image: "/covers/tu-legal-environment-for-business-in-nepal.webp",
    focalPoint: "50% 50%",
    rationale: "Commercial jurisdiction, corporate dispute arbitration and corporate law",
  },
  {
    title: "Foundation of Business Management",
    semester: 1,
    code: "MGT 231",
    slug: "tu-foundation-of-business-management",
    template: "T1",
    tagline: "Principles of organizational structures and governance.",
    image: "/covers/tu-foundation-of-business-management.webp",
    focalPoint: "50% 40%",
    rationale: "Foundational principles of business management and organization",
  },
  {
    title: "Sociology for Business Management",
    semester: 4,
    code: "SOC 203",
    slug: "tu-sociology-for-business-management",
    template: "T1",
    tagline: "Cultural institutions, workplace dynamics and societal impact.",
    image: "/covers/tu-sociology-for-business-management.webp",
    focalPoint: "50% 45%",
    rationale: "Social structure analysis, cultural institutions and societal behavior",
  },
  {
    title: "Fundamentals of Cooperative Management",
    semester: 7,
    code: "COOP 201",
    slug: "tu-fundamentals-of-cooperative-management",
    template: "T1",
    tagline: "Credit unions, rural financial institutions and member equity.",
    image: "/covers/tu-fundamentals-of-cooperative-management.webp",
    focalPoint: "50% 50%",
    rationale: "Cooperative societies, credit union governance and mutual self-help",
  },
];

const TEMPLATE_COMPONENTS = {
  T1: TemplateT1,
  T2: TemplateT2,
  T3: TemplateT3,
  T4: TemplateT4,
  T5: TemplateT5,
  T6: TemplateT6,
};

const WIDTH_CONFIGS = {
  "300": { width: 300, widthStyle: "300px", heightClass: "h-[450px]", label: "300 px (Desktop)" },
  "220": { width: 220, widthStyle: "220px", heightClass: "h-[330px]", label: "220 px (Tablet)" },
  "160": { width: 160, widthStyle: "160px", heightClass: "h-[240px]", label: "160 px (Mobile)" },
};

const BG_CONFIGS = {
  dark: { id: "dark", label: "Dark Studio", bgClass: "bg-[#070B14] text-slate-100", cardBorder: "border-slate-800" },
  light: { id: "light", label: "Light Desk", bgClass: "bg-[#F8FAFC] text-slate-900", cardBorder: "border-slate-200" },
  slate: { id: "slate", label: "Slate Navy", bgClass: "bg-[#0B192C] text-slate-100", cardBorder: "border-blue-900/40" },
};

export default function CoverGalleryClient({ subjects = [] }) {
  // Requirement 5: ONE card width at a time
  const [activeWidth, setActiveWidth] = useState("300");

  // Requirement 5: ONE background at a time
  const [activeBg, setActiveBg] = useState("dark");

  // Requirement 5: Render ONLY the selected template's books (not all at once)
  const [selectedTemplateTab, setSelectedTemplateTab] = useState("originals");

  // Optional search within the active template
  const [searchQuery, setSearchQuery] = useState("");

  const currentWidthConfig = WIDTH_CONFIGS[activeWidth] || WIDTH_CONFIGS["300"];
  const currentBgConfig = BG_CONFIGS[activeBg] || BG_CONFIGS.dark;

  // Filter books matching selected template
  const booksForSelectedTab = useMemo(() => {
    if (selectedTemplateTab === "originals") {
      return [
        { id: "pom", title: "Principles of Management", sem: "Semester 1", comp: OriginalPOMCover, tag: "Cover A • T1" },
        { id: "fa", title: "Financial Accounting", sem: "Semester 2", comp: OriginalFACover, tag: "Cover B • T2" },
        { id: "mm", title: "Marketing Management", sem: "Semester 3", comp: OriginalMMCover, tag: "Cover C • T3" },
        { id: "bl", title: "Business Law", sem: "Semester 2", comp: OriginalBLCover, tag: "Cover E • T4" },
        { id: "ecom", title: "E-Commerce & Digital Business", sem: "Semester 7", comp: OriginalEComCover, tag: "Cover D • T5" },
      ];
    }

    if (selectedTemplateTab === "stress") {
      return TEN_LONGEST_TITLES.filter((item) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return item.title.toLowerCase().includes(q) || item.code.toLowerCase().includes(q);
      });
    }

    // T1 through T6 tabs
    return subjects
      .filter((s) => {
        const config = BOOK_COVER_SELECTION[s.slug];
        const t = config ? config.template : "T6";
        if (t !== selectedTemplateTab) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (s.name || "").toLowerCase().includes(q) || (s.courseCode || "").toLowerCase().includes(q);
      })
      .map((s) => ({
        ...s,
        config: getSubjectCoverConfig(s.slug),
      }));
  }, [selectedTemplateTab, subjects, searchQuery]);

  return (
    <div className={`min-h-screen py-8 px-4 sm:px-8 transition-colors duration-200 ${currentBgConfig.bgClass}`}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-700/30">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
                Development Gallery
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Task BF2 (Lightweight Inspection Mode)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif tracking-tight mt-1">
              Book Cover Gallery
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 max-w-2xl">
              Strictly rendering ONE width, ONE background, and ONE template at a time per Task BF2 Step 5.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dev/perf"
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg border border-slate-700 transition-colors"
            >
              /dev/perf Telemetry &rarr;
            </Link>
            <Link
              href="/notes"
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors"
            >
              /notes Library &rarr;
            </Link>
          </div>
        </header>

        {/* ============================================================= */}
        {/* CONTROL SWITCHES (Width, Background, Template)                 */}
        {/* ============================================================= */}
        <div className="p-4 rounded-xl border border-slate-700/40 bg-slate-900/40 backdrop-blur-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* SWITCH 1: Card Width */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400 font-semibold uppercase">Width:</span>
              <div className="inline-flex rounded-lg border border-slate-700 bg-slate-800/80 p-0.5">
                {Object.entries(WIDTH_CONFIGS).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveWidth(key)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                      activeWidth === key
                        ? "bg-amber-500 text-slate-950 shadow-xs"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SWITCH 2: Background Environment */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400 font-semibold uppercase">Background:</span>
              <div className="inline-flex rounded-lg border border-slate-700 bg-slate-800/80 p-0.5">
                {Object.entries(BG_CONFIGS).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveBg(key)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                      activeBg === key
                        ? "bg-blue-600 text-white shadow-xs"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SWITCH 3: Template Filter (Renders ONLY this template's books) */}
          <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400 font-semibold uppercase mr-1">Template:</span>
            {[
              { id: "originals", label: "The 5 Originals" },
              { id: "T1", label: "T1 (Warm Literary)" },
              { id: "T2", label: "T2 (Chrome Flare)" },
              { id: "T3", label: "T3 (Nocturne Serif)" },
              { id: "T4", label: "T4 (Obsidian Editorial)" },
              { id: "T5", label: "T5 (Cyber HUD Lens)" },
              { id: "T6", label: "T6 (Brand Fallback)" },
              { id: "stress", label: "10 Longest Titles" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSelectedTemplateTab(tab.id);
                  setSearchQuery("");
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md border transition-all ${
                  selectedTemplateTab === tab.id
                    ? "bg-emerald-600 border-emerald-500 text-white shadow-xs"
                    : "bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Content Area */}
        <main className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-mono">
            <span>
              Showing {booksForSelectedTab.length} book{booksForSelectedTab.length === 1 ? "" : "s"} at{" "}
              <strong className="text-amber-400">{currentWidthConfig.widthStyle}</strong> on{" "}
              <strong className="text-blue-400">{currentBgConfig.label}</strong>
            </span>
            <span>Hover to inspect 3D hinge & inside page</span>
          </div>

          {/* Render Tab: Originals */}
          {selectedTemplateTab === "originals" && (
            <div className="flex flex-wrap items-start justify-center gap-8 py-4">
              {booksForSelectedTab.map((book) => {
                const Cover = book.comp;
                return (
                  <div key={book.id} className="flex flex-col items-center gap-2">
                    <div style={{ width: currentWidthConfig.widthStyle }}>
                      <Cover heightClass={currentWidthConfig.heightClass} priority={true} />
                    </div>
                    <div className="text-center max-w-[240px]">
                      <span className="text-xs font-bold text-slate-200 block">{book.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{book.tag}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Render Tab: 10 Longest Titles */}
          {selectedTemplateTab === "stress" && (
            <div className="flex flex-wrap items-start justify-center gap-8 py-4">
              {booksForSelectedTab.map((item) => {
                const CoverComp = TEMPLATE_COMPONENTS[item.template] || TemplateT1;
                return (
                  <div key={item.slug} className="flex flex-col items-center gap-2">
                    <div style={{ width: currentWidthConfig.widthStyle }}>
                      <CoverComp
                        title={item.title}
                        semester={item.semester}
                        courseCode={item.code}
                        tagline={item.tagline}
                        image={item.image}
                        focalPoint={item.focalPoint}
                        authorLine="BY BBA EASY NOTES"
                        heightClass={currentWidthConfig.heightClass}
                        slug={item.slug}
                      />
                    </div>
                    <div className="text-center max-w-[260px]">
                      <span className="text-xs font-bold text-slate-200 line-clamp-2">{item.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {item.code} • {item.template} • {item.title.length} chars
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Render Tab: T1 through T6 Templates */}
          {selectedTemplateTab !== "originals" && selectedTemplateTab !== "stress" && (
            <div className="flex flex-wrap items-start justify-center gap-8 py-4">
              {booksForSelectedTab.map((sub) => {
                const config = sub.config || getSubjectCoverConfig(sub.slug);
                const CoverComp = config.Component || TemplateT1;
                return (
                  <div key={sub.slug} className="flex flex-col items-center gap-2">
                    <div style={{ width: currentWidthConfig.widthStyle }}>
                      <CoverComp
                        title={sub.name}
                        semester={sub.semester}
                        courseCode={sub.courseCode}
                        slug={sub.slug}
                        tagline={config.tagline || ""}
                        image={config.image}
                        focalPoint={config.focalPoint}
                        authorLine="BY BBA EASY NOTES"
                        href={`/notes/${sub.slug}`}
                        heightClass={currentWidthConfig.heightClass}
                      />
                    </div>
                    <div className="text-center max-w-[240px]">
                      <span className="text-xs font-semibold text-slate-200 line-clamp-1 block">
                        {sub.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {sub.courseCode} • Sem {sub.semester} • Template {config.template}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
