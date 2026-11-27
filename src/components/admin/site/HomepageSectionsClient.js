"use client";

import { useState, useMemo } from "react";
import {
  GripVertical,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Sparkles,
  GraduationCap,
  BookOpen,
  Pin,
  Award,
  Layers,
  HelpCircle,
  Heart,
  Megaphone,
  RotateCcw,
  Layout,
  ExternalLink,
  Flame,
} from "lucide-react";
import { updateAdminSetting } from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";
import SaveDiscardBar from "@/components/admin/ui/SaveDiscardBar";
import { DEFAULT_HOME_SECTIONS } from "@/constants/launch";

const SECTION_METADATA = {
  hero: {
    title: "Hero Banner",
    description: "Welcome headline, brand introduction, search bar, and direct CTAs",
    badge: "Core Header",
    badgeColor: "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    icon: Sparkles,
  },
  universities: {
    title: "Universities Strip",
    description: "Nepali university affiliations (Tribhuvan, Pokhara, Kathmandu, Purbanchal)",
    badge: "Affiliations",
    badgeColor: "bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 border-sky-200 dark:border-sky-800",
    icon: GraduationCap,
  },
  studyResources: {
    title: "Study Resources",
    description: "Chapter notes, past question papers, syllabus outlines, and model sets",
    badge: "Curriculum Notes",
    badgeColor: "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    icon: BookOpen,
  },
  noticeBoard: {
    title: "Notice Board & Stories",
    description: "Campus announcements, exam routines, and student community updates",
    badge: "Alerts & News",
    badgeColor: "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200 dark:border-rose-800",
    icon: Pin,
  },
  practiceTests: {
    title: "Practice Tests & Quizzes",
    description: "Interactive semester quizzes and self-evaluation tests",
    badge: "Interactive",
    badgeColor: "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800",
    icon: Award,
  },
  bbaGlance: {
    title: "BBA at a Glance",
    description: "Academic degree roadmap, credit hours, and core curriculum statistics",
    badge: "Degree Roadmap",
    badgeColor: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    icon: Layers,
  },
  beforeYouStart: {
    title: "Before You Start Guide",
    description: "Orientation essentials and tips for first-year BBA students",
    badge: "Student Guide",
    badgeColor: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 border-teal-200 dark:border-teal-800",
    icon: HelpCircle,
  },
  about: {
    title: "About Our Mission",
    description: "Free student-led initiative, values, and open educational philosophy",
    badge: "Mission & Values",
    badgeColor: "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800",
    icon: Heart,
  },
  cta: {
    title: "Get Started Banner",
    description: "Bottom call-to-action banner driving university selection and community joins",
    badge: "Footer Banner",
    badgeColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700",
    icon: Megaphone,
  },
};

export default function HomepageSectionsClient({ initialSections }) {
  const toast = useToast();

  const parseInitial = () => {
    const raw = initialSections?.items || DEFAULT_HOME_SECTIONS.items;
    return [...raw].sort((a, b) => a.order - b.order);
  };

  const [savedSections, setSavedSections] = useState(parseInitial);
  const [sections, setSections] = useState(parseInitial);
  const [saving, setSaving] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [hoveredSectionId, setHoveredSectionId] = useState(null);

  // Check if modified
  const hasChanges = useMemo(() => {
    if (sections.length !== savedSections.length) return true;
    return sections.some((item, idx) => {
      const saved = savedSections[idx];
      return (
        !saved ||
        item.id !== saved.id ||
        item.visible !== saved.visible ||
        item.order !== saved.order
      );
    });
  }, [sections, savedSections]);

  // Re-number order 1..N
  const normalizeOrder = (items) => {
    return items.map((item, index) => ({
      ...item,
      order: index + 1,
    }));
  };

  const moveUp = (index) => {
    if (index <= 0) return;
    const updated = [...sections];
    const [moved] = updated.splice(index, 1);
    updated.splice(index - 1, 0, moved);
    setSections(normalizeOrder(updated));
  };

  const moveDown = (index) => {
    if (index >= sections.length - 1) return;
    const updated = [...sections];
    const [moved] = updated.splice(index, 1);
    updated.splice(index + 1, 0, moved);
    setSections(normalizeOrder(updated));
  };

  const toggleVisibility = (id) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
    );
  };

  // Drag and drop
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    const updated = [...sections];
    const [dragged] = updated.splice(draggedIndex, 1);
    updated.splice(index, 0, dragged);
    setDraggedIndex(index);
    setSections(normalizeOrder(updated));
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Presets
  const applyExamPreset = () => {
    // Moves study resources & notices to immediate top right after hero
    const priority = ["hero", "noticeBoard", "studyResources", "practiceTests", "universities", "bbaGlance", "beforeYouStart", "about", "cta"];
    const reordered = [...sections].sort((a, b) => {
      const posA = priority.indexOf(a.id);
      const posB = priority.indexOf(b.id);
      return (posA !== -1 ? posA : 99) - (posB !== -1 ? posB : 99);
    });
    setSections(normalizeOrder(reordered));
    toast.success("Applied 'Exam Season Focus' layout priority.");
  };

  // Discard
  const handleDiscard = () => {
    setSections(savedSections);
    toast.info("Changes discarded.");
  };

  // Save
  const handleSave = async () => {
    setSaving(true);
    const payload = {
      items: sections.map((s, idx) => ({
        id: s.id,
        visible: Boolean(s.visible),
        order: idx + 1,
      })),
    };

    const res = await updateAdminSetting("homeSections", payload);
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Homepage layout saved successfully.");
    const saved = res.data?.items || payload.items;
    setSavedSections(saved);
    setSections(saved);
  };

  const visibleCount = sections.filter((s) => s.visible).length;
  const hiddenCount = sections.length - visibleCount;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-24">
      {/* Header bar */}
      <div className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-[var(--admin-text-main)] flex items-center gap-2">
              <Layout className="w-5 h-5 text-orange-600 dark:text-amber-400" />
              <span>Homepage Section Manager</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              {visibleCount} Visible · {hiddenCount} Hidden
            </span>
          </div>
          <p className="text-xs text-[var(--admin-text-subtle)] mt-1">
            Drag sections to reorder how they appear on the homepage, or toggle visibility to publish/hide.
          </p>
        </div>

        {/* Action Preset Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={applyExamPreset}
            title="Puts Study Resources and Notice Board at top"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-xs font-semibold text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
            <span>Exam Season Preset</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSections(DEFAULT_HOME_SECTIONS.items);
              toast.info("Reset to default layout order.");
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to default</span>
          </button>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] transition-colors"
          >
            <span>View site</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Main Grid: Reorder List + Live Wireframe Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Reorderable List (8 cols) */}
        <div className="lg:col-span-8 space-y-3">
          {sections.map((section, idx) => {
            const meta = SECTION_METADATA[section.id] || {
              title: section.id,
              description: "Custom homepage section",
              badge: "Section",
              badgeColor: "bg-slate-100 text-slate-700",
              icon: Layout,
            };
            const Icon = meta.icon;
            const isFirst = idx === 0;
            const isLast = idx === sections.length - 1;
            const isDragging = draggedIndex === idx;
            const isHovered = hoveredSectionId === section.id;

            return (
              <div
                key={section.id}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={handleDragEnd}
                onMouseEnter={() => setHoveredSectionId(section.id)}
                onMouseLeave={() => setHoveredSectionId(null)}
                className={`bg-[var(--admin-bg-surface)] border rounded-2xl p-3.5 sm:p-4 transition-all select-none ${
                  isDragging
                    ? "opacity-50 border-dashed border-orange-500 shadow-lg scale-[1.01]"
                    : isHovered
                    ? "border-orange-300 dark:border-orange-600 shadow-md ring-2 ring-orange-500/10"
                    : "border-[var(--admin-border-subtle)] shadow-xs hover:border-slate-300 dark:hover:border-slate-700"
                } ${!section.visible ? "opacity-60 bg-slate-50/50 dark:bg-slate-900/30" : ""}`}
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Drag Grip + Order index */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Drag to reorder"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-grab active:cursor-grabbing"
                    >
                      <GripVertical className="w-4 h-4" />
                    </button>
                    <span className="w-7 h-7 rounded-xl bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)] text-xs font-bold text-[var(--admin-text-subtle)] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                  </div>

                  {/* Section Title & Info */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        section.visible
                          ? "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border-orange-200/80 dark:border-orange-800/60"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-[var(--admin-text-main)] truncate">
                          {meta.title}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${meta.badgeColor}`}
                        >
                          {meta.badge}
                        </span>
                        {!section.visible && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--admin-text-subtle)] truncate mt-0.5">
                        {meta.description}
                      </p>
                    </div>
                  </div>

                  {/* Reorder Buttons & Visibility Switch */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Up / Down buttons */}
                    <div className="flex items-center bg-[var(--admin-bg-subtle)] rounded-xl p-0.5 border border-[var(--admin-border-subtle)]">
                      <button
                        type="button"
                        disabled={isFirst}
                        onClick={() => moveUp(idx)}
                        title="Move up"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isLast}
                        onClick={() => moveDown(idx)}
                        title="Move down"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Visibility Toggle Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(section.visible)}
                      onClick={() => toggleVisibility(section.id)}
                      title={section.visible ? "Click to hide from homepage" : "Click to show on homepage"}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        section.visible
                          ? "bg-emerald-600"
                          : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                          section.visible ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Live Interactive Miniature Wireframe (4 cols) */}
        <div className="lg:col-span-4 sticky top-24">
          <div className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--admin-border-subtle)]">
              <div>
                <span className="text-xs font-bold text-[var(--admin-text-main)] block">Live Layout Preview</span>
                <span className="text-[10px] text-[var(--admin-text-subtle)]">Updates dynamically</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {visibleCount} Live
              </span>
            </div>

            {/* Miniature Browser Mockup */}
            <div className="rounded-xl border border-slate-300 dark:border-slate-800 bg-[#F8FAFD] dark:bg-[#080E1A] overflow-hidden p-2.5 space-y-2 shadow-inner">
              {/* Fake Browser Bar */}
              <div className="flex items-center justify-between pb-2 px-1 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF5F56]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFBD2E]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#27C93F]" />
                </div>
                <span className="text-[9px] font-mono text-slate-400 truncate">bbaeasynotes.com</span>
                <span className="w-3" />
              </div>

              {/* Stack of Sections */}
              <div className="space-y-1.5">
                {sections.map((section, idx) => {
                  const meta = SECTION_METADATA[section.id] || { title: section.id };
                  const isHovered = hoveredSectionId === section.id;

                  if (!section.visible) {
                    return (
                      <div
                        key={section.id}
                        onMouseEnter={() => setHoveredSectionId(section.id)}
                        onMouseLeave={() => setHoveredSectionId(null)}
                        className={`py-1 px-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between opacity-40 transition-all ${
                          isHovered ? "border-orange-400 opacity-80" : ""
                        }`}
                      >
                        <span className="truncate">{meta.title}</span>
                        <EyeOff className="w-3 h-3 text-slate-400" />
                      </div>
                    );
                  }

                  const isHero = section.id === "hero";
                  const isResources = section.id === "studyResources";
                  const isNotice = section.id === "noticeBoard";

                  return (
                    <div
                      key={section.id}
                      onMouseEnter={() => setHoveredSectionId(section.id)}
                      onMouseLeave={() => setHoveredSectionId(null)}
                      className={`py-2 px-2.5 rounded-lg text-[10px] font-semibold flex items-center justify-between shadow-2xs transition-all cursor-pointer ${
                        isHovered
                          ? "ring-2 ring-orange-500 scale-[1.02]"
                          : ""
                      } ${
                        isHero
                          ? "bg-slate-900 text-amber-400 border border-slate-800"
                          : isResources
                          ? "bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800"
                          : isNotice
                          ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                          : "bg-white dark:bg-[#162035] text-[var(--admin-text-main)] border border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-[9px] opacity-60 font-mono">{idx + 1}.</span>
                        <span className="truncate">{meta.title}</span>
                      </div>
                      <Eye className="w-3 h-3 opacity-60 shrink-0" />
                    </div>
                  );
                })}
              </div>

              {/* Fake Footer */}
              <div className="py-2 px-2 rounded-lg bg-slate-900 text-[9px] text-slate-400 text-center font-mono">
                © BBA Easy Notes • Footer
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Save & Discard Bar */}
      <SaveDiscardBar
        show={hasChanges}
        saving={saving}
        onSave={handleSave}
        onDiscard={handleDiscard}
        saveLabel="Save homepage layout"
        message="Homepage section order or visibility has changed."
      />
    </div>
  );
}
