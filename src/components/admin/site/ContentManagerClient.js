"use client";

import { useState, useMemo, useRef, useCallback } from "react";
import Image from "next/image";
import {
  Sparkles,
  BookOpen,
  Layers,
  HelpCircle,
  Heart,
  Megaphone,
  Award,
  PanelBottom,
  GraduationCap,
  AlertTriangle,
  RotateCcw,
  Check,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  GripVertical,
  ExternalLink,
  Eye,
  Monitor,
  Smartphone,
  Info,
} from "lucide-react";
import {
  getAdminContentBlock,
  updateAdminContentBlock,
  resetAdminContentBlock,
} from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";
import SaveDiscardBar from "@/components/admin/ui/SaveDiscardBar";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { CONTENT_DEFAULTS_MAP } from "@/constants/contentDefaults";

// Real public components for live preview
import HeroSection from "@/components/home/HeroSection";
import StudyResourcesSection from "@/components/home/StudyResourcesSection";
import BbaGlanceSection from "@/components/home/BbaGlanceSection";
import BeforeYouStartSection from "@/components/home/BeforeYouStartSection";
import AboutUsSection from "@/components/about/AboutUsSection";
import CtaBanner from "@/components/home/CtaBanner";
import PracticeTestsSection from "@/components/home/PracticeTestsSection";
import Footer from "@/components/Footer";
import BbaInfoSection from "@/components/bba-info/BbaInfoSection";

const BLOCKS_CONFIG = [
  {
    key: "hero",
    label: "Hero Banner",
    description: "Welcome headline, search pills, and feature cards",
    icon: Sparkles,
    component: HeroSection,
  },
  {
    key: "studyResources",
    label: "Study Resources",
    description: "Resource carousel with syllabus, notes, and past paper cards",
    icon: BookOpen,
    component: StudyResourcesSection,
  },
  {
    key: "bbaGlance",
    label: "BBA at a Glance",
    description: "Overview metrics, 3D illustration, and degree roadmap",
    icon: Layers,
    component: BbaGlanceSection,
  },
  {
    key: "beforeYouStart",
    label: "Before You Start",
    description: "Illustrated student guidance, slideshow, and interactive FAQs",
    icon: HelpCircle,
    component: BeforeYouStartSection,
  },
  {
    key: "about",
    label: "About Us & Story",
    description: "Mission pillars, stats counter, and governance policies",
    icon: Heart,
    component: AboutUsSection,
  },
  {
    key: "cta",
    label: "CTA Banner",
    description: "Bottom action strip driving university selection & Telegram",
    icon: Megaphone,
    component: CtaBanner,
  },
  {
    key: "practiceTests",
    label: "Practice Tests Teaser",
    description: "Self-evaluation preview card, checklist, and coming-soon state",
    icon: Award,
    component: PracticeTestsSection,
  },
  {
    key: "footer",
    label: "Footer & Links",
    description: "Mission statement, office locations, multi-column links, copyright",
    icon: PanelBottom,
    component: Footer,
  },
  {
    key: "bbaInfo",
    label: "About BBA Guide",
    description: "Editorial overview of BBA curriculum, semester cadence, and career scope",
    icon: GraduationCap,
    component: BbaInfoSection,
  },
];

function isSafeUrl(url) {
  if (!url) return true;
  return url.startsWith("/") || url.startsWith("https://");
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj || {}));
}

export default function ContentManagerClient({ initialBlocks = {} }) {
  const toast = useToast();

  const [activeKey, setActiveKey] = useState("hero");
  const [savedBlocks, setSavedBlocks] = useState(() => {
    const map = {};
    for (const b of BLOCKS_CONFIG) {
      const fromDb = initialBlocks[b.key] || initialBlocks[`content.${b.key}`];
      map[b.key] = fromDb ? deepClone(fromDb) : deepClone(CONTENT_DEFAULTS_MAP[b.key]);
    }
    return map;
  });

  const [customStatus, setCustomStatus] = useState(() => {
    const map = {};
    for (const b of BLOCKS_CONFIG) {
      map[b.key] = Boolean(initialBlocks[b.key] || initialBlocks[`content.${b.key}`]);
    }
    return map;
  });

  const [draftBlocks, setDraftBlocks] = useState(() => deepClone(savedBlocks));
  const [saving, setSaving] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState("desktop"); // 'desktop' | 'mobile'

  const activeDraft = draftBlocks[activeKey];
  const activeSaved = savedBlocks[activeKey];
  const isCustomized = customStatus[activeKey];

  const isDirty = useMemo(() => {
    return JSON.stringify(activeDraft) !== JSON.stringify(activeSaved);
  }, [activeDraft, activeSaved]);

  const updateDraft = useCallback((updater) => {
    setDraftBlocks((prev) => {
      const current = prev[activeKey];
      const updated = typeof updater === "function" ? updater(current) : { ...current, ...updater };
      return { ...prev, [activeKey]: updated };
    });
  }, [activeKey]);

  // Reorder helper
  const moveItem = (listName, fromIdx, toIdx) => {
    updateDraft((prev) => {
      const list = [...(prev[listName] || [])];
      if (toIdx < 0 || toIdx >= list.length) return prev;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...prev, [listName]: list };
    });
  };

  const removeItem = (listName, index) => {
    updateDraft((prev) => {
      const list = [...(prev[listName] || [])];
      list.splice(index, 1);
      return { ...prev, [listName]: list };
    });
  };

  const addItem = (listName, template) => {
    updateDraft((prev) => {
      const list = [...(prev[listName] || [])];
      return { ...prev, [listName]: [...list, template] };
    });
  };

  // Drag and drop state
  const dragItemRef = useRef(null);
  const handleDragStart = (e, index) => {
    dragItemRef.current = index;
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const handleDrop = (e, targetIndex, listName) => {
    e.preventDefault();
    const sourceIndex = dragItemRef.current;
    if (sourceIndex !== null && sourceIndex !== targetIndex) {
      moveItem(listName, sourceIndex, targetIndex);
    }
    dragItemRef.current = null;
  };

  // Save handler
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateAdminContentBlock(activeKey, activeDraft);
      if (res?.error) {
        toast?.error?.(res.error || "Failed to save content block.");
      } else {
        setSavedBlocks((prev) => ({ ...prev, [activeKey]: deepClone(activeDraft) }));
        setCustomStatus((prev) => ({ ...prev, [activeKey]: true }));
        toast?.success?.(`Saved ${BLOCKS_CONFIG.find((b) => b.key === activeKey)?.label || activeKey} successfully.`);
      }
    } catch (err) {
      toast?.error?.(err.message || "Failed to save content block.");
    } finally {
      setSaving(false);
    }
  };

  // Discard handler
  const handleDiscard = () => {
    setDraftBlocks((prev) => ({ ...prev, [activeKey]: deepClone(activeSaved) }));
    toast?.info?.("Discarded unsaved changes.");
  };

  // Reset to default handler
  const handleResetConfirm = async () => {
    setSaving(true);
    try {
      const res = await resetAdminContentBlock(activeKey);
      if (res?.error) {
        toast?.error?.(res.error || "Failed to reset content block.");
      } else {
        const defaultBlock = deepClone(CONTENT_DEFAULTS_MAP[activeKey]);
        setSavedBlocks((prev) => ({ ...prev, [activeKey]: defaultBlock }));
        setDraftBlocks((prev) => ({ ...prev, [activeKey]: defaultBlock }));
        setCustomStatus((prev) => ({ ...prev, [activeKey]: false }));
        toast?.success?.(`Reset ${BLOCKS_CONFIG.find((b) => b.key === activeKey)?.label || activeKey} to default.`);
      }
    } catch (err) {
      toast?.error?.(err.message || "Failed to reset content block.");
    } finally {
      setSaving(false);
      setResetDialogOpen(false);
    }
  };

  const activeConfig = BLOCKS_CONFIG.find((b) => b.key === activeKey) || BLOCKS_CONFIG[0];
  const ActiveComponent = activeConfig.component;

  return (
    <div className="space-y-6 max-w-[1700px] mx-auto pb-24">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <activeConfig.icon className="w-6 h-6 text-[#12264F] dark:text-[#F5B82E]" />
            <span>Content Blocks</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Customize copy, headline messages, feature cards, and FAQs with real-time live preview.
          </p>
        </div>

        {/* Status & Reset button */}
        <div className="flex items-center gap-3">
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
              isCustomized
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
            }`}
          >
            {isCustomized ? "Customized in Database" : "Using Built-in Defaults"}
          </span>

          <button
            type="button"
            onClick={() => setResetDialogOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to default</span>
          </button>
        </div>
      </div>

      {/* Block Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200 dark:border-slate-800">
        {BLOCKS_CONFIG.map((b) => {
          const Icon = b.icon;
          const isActive = b.key === activeKey;
          const isModified = customStatus[b.key];
          return (
            <button
              key={b.key}
              type="button"
              onClick={() => setActiveKey(b.key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-[#12264F] text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{b.label}</span>
              {isModified && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Mandatory Claim Warning Banner */}
      <div className="bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-300 px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2.5 shadow-2xs">
        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span className="font-medium">
          Do not write statistics or claims you cannot support.
        </span>
      </div>

      {/* 2-Column Split: Editor Form on Left (50%), Live Preview on Right (50%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ============================================================== */}
        {/* LEFT COLUMN: EDITOR FORM                                        */}
        {/* ============================================================== */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6 shadow-xs max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{activeConfig.label} Settings</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any section card below to expand and edit its content.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-orange-600 dark:text-amber-400 bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 px-2.5 py-1 rounded-full">
              Collapsible Cards
            </span>
          </div>

          {/* Render Active Editor Form */}
          {activeKey === "hero" && (
            <HeroEditor draft={activeDraft} updateDraft={updateDraft} />
          )}

          {activeKey === "studyResources" && (
            <StudyResourcesEditor
              draft={activeDraft}
              updateDraft={updateDraft}
              moveItem={moveItem}
              removeItem={removeItem}
              addItem={addItem}
              handleDragStart={handleDragStart}
              handleDragOver={handleDragOver}
              handleDrop={handleDrop}
            />
          )}

          {activeKey === "bbaGlance" && (
            <BbaGlanceEditor
              draft={activeDraft}
              updateDraft={updateDraft}
              moveItem={moveItem}
              removeItem={removeItem}
              addItem={addItem}
              handleDragStart={handleDragStart}
              handleDragOver={handleDragOver}
              handleDrop={handleDrop}
            />
          )}

          {activeKey === "beforeYouStart" && (
            <BeforeYouStartEditor
              draft={activeDraft}
              updateDraft={updateDraft}
              moveItem={moveItem}
              removeItem={removeItem}
              addItem={addItem}
              handleDragStart={handleDragStart}
              handleDragOver={handleDragOver}
              handleDrop={handleDrop}
            />
          )}

          {activeKey === "about" && (
            <AboutEditor
              draft={activeDraft}
              updateDraft={updateDraft}
              moveItem={moveItem}
              removeItem={removeItem}
              addItem={addItem}
              handleDragStart={handleDragStart}
              handleDragOver={handleDragOver}
              handleDrop={handleDrop}
            />
          )}

          {activeKey === "cta" && (
            <CtaEditor draft={activeDraft} updateDraft={updateDraft} />
          )}

          {activeKey === "practiceTests" && (
            <PracticeTestsEditor draft={activeDraft} updateDraft={updateDraft} />
          )}

          {activeKey === "footer" && (
            <FooterEditor draft={activeDraft} updateDraft={updateDraft} />
          )}

          {activeKey === "bbaInfo" && (
            <BbaInfoEditor draft={activeDraft} updateDraft={updateDraft} />
          )}
        </div>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: LIVE COMPONENT PREVIEW                            */}
        {/* ============================================================== */}
        <div className="lg:col-span-6 bg-slate-100 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3 sticky top-4 max-h-[85vh] flex flex-col">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-slate-300">
                Live Preview
              </span>
              <span className="text-[11px] text-slate-500">
                (Real Component)
              </span>
            </div>

            <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setPreviewViewport("desktop")}
                className={`p-1 rounded text-xs transition-colors ${
                  previewViewport === "desktop"
                    ? "bg-[#12264F] text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
                title="Desktop Viewport"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewport("mobile")}
                className={`p-1 rounded text-xs transition-colors ${
                  previewViewport === "mobile"
                    ? "bg-[#12264F] text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
                title="Mobile Viewport (375px)"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Render Preview Frame */}
          <div className="flex-1 overflow-y-auto rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-inner">
            <div
              className={`transition-all duration-300 mx-auto ${
                previewViewport === "mobile" ? "max-w-[390px] shadow-2xl border-x" : "w-full"
              }`}
            >
              <ActiveComponent content={activeDraft} />
            </div>
          </div>
        </div>
      </div>

      {/* Save & Discard Floating Bar */}
      <SaveDiscardBar
        show={isDirty}
        saving={saving}
        onSave={handleSave}
        onDiscard={handleDiscard}
        message="You have unsaved changes in this content block."
      />

      {/* Confirmation Dialog for Reset */}
      <ConfirmDialog
        isOpen={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={handleResetConfirm}
        title={`Reset ${activeConfig.label} to Default?`}
        message="This will remove custom database values for this section and restore the built-in frontend default text and cards."
        confirmLabel="Reset to Default"
        danger={true}
        loading={saving}
      />
    </div>
  );
}

// ─── Reusable Field Components ────────────────────────────────────────────────

function TextInput({ label, value = "", onChange, max = 100, placeholder, required = false }) {
  const currentLen = (value || "").length;
  const isOver = currentLen > max;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
        <span>{label} {required && <span className="text-rose-500">*</span>}</span>
        <span className={`font-mono text-[11px] ${isOver ? "text-rose-500 font-bold" : "text-slate-600 dark:text-slate-300"}`}>
          {currentLen}/{max}
        </span>
      </div>
      <input
        type="text"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#12264F] dark:focus:ring-[#F5B82E]"
      />
    </div>
  );
}

function TextArea({ label, value = "", onChange, max = 300, rows = 3, placeholder, required = false }) {
  const currentLen = (value || "").length;
  const isOver = currentLen > max;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
        <span>{label} {required && <span className="text-rose-500">*</span>}</span>
        <span className={`font-mono text-[11px] ${isOver ? "text-rose-500 font-bold" : "text-slate-600 dark:text-slate-300"}`}>
          {currentLen}/{max}
        </span>
      </div>
      <textarea
        rows={rows}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#12264F] dark:focus:ring-[#F5B82E]"
      />
    </div>
  );
}

function UrlInput({ label, value = "", onChange, max = 300, placeholder = "/notes or https://...", required = false }) {
  const currentLen = (value || "").length;
  const valid = isSafeUrl(value);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <span>{label} {required && <span className="text-rose-500">*</span>}</span>
          {!valid && (
            <span className="text-[10px] text-rose-500 font-normal">
              (Must start with / or https://)
            </span>
          )}
        </span>
        <span className={`font-mono text-[11px] ${currentLen > max ? "text-rose-500 font-bold" : "text-slate-600 dark:text-slate-300"}`}>
          {currentLen}/{max}
        </span>
      </div>
      <div className="relative">
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full text-xs sm:text-sm px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 ${
            valid
              ? "border-slate-200 dark:border-slate-700 focus:ring-[#12264F] dark:focus:ring-[#F5B82E]"
              : "border-rose-400 focus:ring-rose-400"
          }`}
        />
      </div>
    </div>
  );
}

function CollapsibleSection({
  title,
  icon: Icon,
  badge,
  badgeColor = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  defaultOpen = false,
  children,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden transition-all">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between p-3.5 sm:p-4 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors text-left cursor-pointer select-none"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <div className="w-7 h-7 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/60 flex items-center justify-center shrink-0">
              <Icon className="w-3.5 h-3.5" />
            </div>
          )}
          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {badge && (
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}
            >
              {badge}
            </span>
          )}
          <div className="w-5 h-5 rounded-md flex items-center justify-center text-slate-400">
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800/80 space-y-4 animate-in fade-in-50 duration-150">
          {children}
        </div>
      )}
    </div>
  );
}

function CollapsibleItem({
  title,
  subtitle,
  badge,
  defaultOpen = false,
  onDelete,
  dragHandle,
  reorderControls,
  children,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-850 overflow-hidden transition-all shadow-2xs">
      <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800/80 hover:bg-slate-50/80 dark:hover:bg-slate-800 transition-colors select-none">
        <div
          className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {dragHandle}
          <div className="w-5 h-5 rounded flex items-center justify-center text-slate-400 shrink-0">
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">
              {title}
            </span>
            {subtitle && (
              <span className="text-[11px] text-slate-400 truncate block mt-0.5">
                {subtitle}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {badge && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
              {badge}
            </span>
          )}
          {reorderControls}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              title="Remove"
              className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="p-3.5 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 animate-in fade-in-50 duration-150">
          {children}
        </div>
      )}
    </div>
  );
}

// ─── Block Specific Editors ───────────────────────────────────────────────────

function HeroEditor({ draft, updateDraft }) {
  const cards = draft.cards || [];
  const popular = draft.popularSubjects || [];

  return (
    <div className="space-y-4">
      {/* 1. Main Headlines & Copy */}
      <CollapsibleSection
        title="Main Headline & Subtitle"
        icon={Sparkles}
        badge="Primary Copy"
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={true}
      >
        <TextInput
          label="Hero Headline"
          value={draft.title}
          onChange={(v) => updateDraft({ title: v })}
          max={100}
          required
        />

        <TextArea
          label="Hero Subtitle"
          value={draft.subtitle}
          onChange={(v) => updateDraft({ subtitle: v })}
          max={300}
          rows={3}
          required
        />
      </CollapsibleSection>

      {/* 2. Popular Subject Search Pills */}
      <CollapsibleSection
        title="Popular Search Pills"
        icon={BookOpen}
        badge={`${popular.length} Active Pills`}
        badgeColor="bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800"
        defaultOpen={false}
      >
        <div className="flex items-center justify-between pb-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Clickable subject tags displayed below the search bar (Max 8).
          </p>
          {popular.length < 8 && (
            <button
              type="button"
              onClick={() =>
                updateDraft({
                  popularSubjects: [...popular, { label: "New Subject", href: "/notes" }],
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 text-xs font-bold hover:bg-orange-100 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Pill</span>
            </button>
          )}
        </div>

        <div className="space-y-2">
          {popular.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
            >
              <input
                type="text"
                placeholder="Subject Label (e.g. Financial Accounting)"
                value={item.label || ""}
                onChange={(e) => {
                  const updated = [...popular];
                  updated[idx] = { ...updated[idx], label: e.target.value };
                  updateDraft({ popularSubjects: updated });
                }}
                className="w-1/2 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="/notes?search=..."
                value={item.href || ""}
                onChange={(e) => {
                  const updated = [...popular];
                  updated[idx] = { ...updated[idx], href: e.target.value };
                  updateDraft({ popularSubjects: updated });
                }}
                className="w-1/2 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  const updated = [...popular];
                  updated.splice(idx, 1);
                  updateDraft({ popularSubjects: updated });
                }}
                className="text-slate-400 hover:text-rose-500 p-1 rounded"
                title="Remove"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      {/* 3. Hero Feature Cards */}
      <CollapsibleSection
        title="Hero Feature Cards"
        icon={Layers}
        badge={`${cards.length} Cards`}
        badgeColor="bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800"
        defaultOpen={false}
      >
        <p className="text-xs text-slate-500 dark:text-slate-400 pb-2">
          Click any card to expand and edit its content.
        </p>

        <div className="space-y-2.5">
          {cards.map((c, idx) => (
            <CollapsibleItem
              key={c.id || idx}
              title={`Card #${idx + 1}: ${c.title || "Untitled Card"}`}
              subtitle={c.description ? (c.description.slice(0, 60) + "...") : ""}
              badge={c.id}
              defaultOpen={idx === 0}
            >
              <TextInput
                label="Card Title"
                value={c.title}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[idx] = { ...updated[idx], title: v };
                  updateDraft({ cards: updated });
                }}
                max={100}
              />
              <TextArea
                label="Card Description"
                value={c.description}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[idx] = { ...updated[idx], description: v };
                  updateDraft({ cards: updated });
                }}
                max={300}
                rows={2}
              />
              <UrlInput
                label="Image Path"
                value={c.image}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[idx] = { ...updated[idx], image: v };
                  updateDraft({ cards: updated });
                }}
                max={300}
              />
            </CollapsibleItem>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  );
}

function StudyResourcesEditor({
  draft,
  updateDraft,
  moveItem,
  removeItem,
  addItem,
  handleDragStart,
  handleDragOver,
  handleDrop,
}) {
  const cards = draft.cards || [];

  return (
    <div className="space-y-4">
      <CollapsibleSection
        title="Section Header & Tag"
        icon={BookOpen}
        badge="Header Copy"
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={true}
      >
        <TextInput
          label="Top Pill Tag"
          value={draft.tag}
          onChange={(v) => updateDraft({ tag: v })}
          max={100}
        />

        <TextInput
          label="Section Title"
          value={draft.title}
          onChange={(v) => updateDraft({ title: v })}
          max={100}
        />
      </CollapsibleSection>

      <CollapsibleSection
        title="Resource Cards Carousel"
        icon={Layers}
        badge={`${cards.length} Cards`}
        badgeColor="bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800"
        defaultOpen={false}
      >
        <div className="flex items-center justify-between pb-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Curriculum cards featured in the carousel (Max 8).
          </p>
          {cards.length < 8 && (
            <button
              type="button"
              onClick={() =>
                addItem("cards", {
                  id: `res-${Date.now()}`,
                  title: "New Resource",
                  tag: "CATEGORY",
                  headline: "Resource Headline",
                  subhead: "Short subtitle description",
                  quote: "Student review or quote here",
                  badges: ["Verified"],
                  image: "/real-notes.jpg",
                  imageBadgeTitle: "Badge Title",
                  imageBadgeSubtitle: "Subtitle",
                  href: "/resources",
                  cta: "Read More",
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 text-xs font-bold hover:bg-orange-100 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Card</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {cards.map((c, idx) => (
            <CollapsibleItem
              key={c.id || idx}
              title={`Card #${idx + 1}: ${c.title || "Untitled"}`}
              subtitle={c.headline || c.subhead || ""}
              badge={c.tag}
              defaultOpen={idx === 0}
              onDelete={() => removeItem("cards", idx)}
              dragHandle={
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, idx, "cards")}
                  className="cursor-grab p-1 text-slate-400 hover:text-slate-600"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </div>
              }
              reorderControls={
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem("cards", idx, idx - 1)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                    title="Move Up"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === cards.length - 1}
                    onClick={() => moveItem("cards", idx, idx + 1)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                    title="Move Down"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
              }
            >
              <div className="grid grid-cols-2 gap-2">
                <TextInput
                  label="Title"
                  value={c.title}
                  onChange={(v) => {
                    const updated = [...cards];
                    updated[idx] = { ...updated[idx], title: v };
                    updateDraft({ cards: updated });
                  }}
                  max={100}
                />
                <TextInput
                  label="Tag"
                  value={c.tag}
                  onChange={(v) => {
                    const updated = [...cards];
                    updated[idx] = { ...updated[idx], tag: v };
                    updateDraft({ cards: updated });
                  }}
                  max={100}
                />
              </div>

              <TextInput
                label="Headline"
                value={c.headline}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[idx] = { ...updated[idx], headline: v };
                  updateDraft({ cards: updated });
                }}
                max={150}
              />

              <TextArea
                label="Subhead"
                value={c.subhead}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[idx] = { ...updated[idx], subhead: v };
                  updateDraft({ cards: updated });
                }}
                max={300}
                rows={2}
              />

              <TextArea
                label="Quote / Pullquote"
                value={c.quote}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[idx] = { ...updated[idx], quote: v };
                  updateDraft({ cards: updated });
                }}
                max={300}
                rows={2}
              />

              <div className="grid grid-cols-2 gap-2">
                <UrlInput
                  label="Destination Link"
                  value={c.href}
                  onChange={(v) => {
                    const updated = [...cards];
                    updated[idx] = { ...updated[idx], href: v };
                    updateDraft({ cards: updated });
                  }}
                  max={300}
                />
                <TextInput
                  label="Button Text (CTA)"
                  value={c.cta}
                  onChange={(v) => {
                    const updated = [...cards];
                    updated[idx] = { ...updated[idx], cta: v };
                    updateDraft({ cards: updated });
                  }}
                  max={100}
                />
              </div>

              <UrlInput
                label="Image Path"
                value={c.image}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[idx] = { ...updated[idx], image: v };
                  updateDraft({ cards: updated });
                }}
                max={300}
              />
            </CollapsibleItem>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  );
}

function BbaGlanceEditor({
  draft,
  updateDraft,
  moveItem,
  removeItem,
  addItem,
  handleDragStart,
  handleDragOver,
  handleDrop,
}) {
  const items = draft.items || [];

  return (
    <div className="space-y-4">
      <CollapsibleSection
        title="Heading, Description & 3D Illustration"
        icon={Layers}
        badge="Degree Overview"
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={true}
      >
        <TextInput
          label="Heading"
          value={draft.heading}
          onChange={(v) => updateDraft({ heading: v })}
          max={100}
        />

        <TextArea
          label="Description"
          value={draft.description}
          onChange={(v) => updateDraft({ description: v })}
          max={300}
          rows={3}
        />

        <UrlInput
          label="3D Asset Image"
          value={draft.image}
          onChange={(v) => updateDraft({ image: v })}
          max={300}
        />
      </CollapsibleSection>

      <CollapsibleSection
        title="Glance Metric Cards"
        icon={BookOpen}
        badge={`${items.length} Cards`}
        badgeColor="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
        defaultOpen={false}
      >
        <div className="flex items-center justify-between pb-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Metrics & statistics featured in BBA at a Glance (Max 8).
          </p>
          {items.length < 8 && (
            <button
              type="button"
              onClick={() =>
                addItem("items", {
                  key: `item-${Date.now()}`,
                  label: "New Metric",
                  subtitle: "Subtitle",
                  description: "Metric description",
                  icon: "book",
                  href: "/about-bba",
                  hasActionArrow: false,
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 text-xs font-bold hover:bg-orange-100 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {items.map((it, idx) => (
            <CollapsibleItem
              key={it.key || idx}
              title={`Card #${idx + 1}: ${it.label || "Metric"}`}
              subtitle={it.subtitle || it.description || ""}
              badge={it.icon}
              defaultOpen={idx === 0}
              onDelete={() => removeItem("items", idx)}
              dragHandle={
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, idx, "items")}
                  className="cursor-grab p-1 text-slate-400 hover:text-slate-600"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </div>
              }
              reorderControls={
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem("items", idx, idx - 1)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                    title="Move Up"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem("items", idx, idx + 1)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                    title="Move Down"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
              }
            >
              <div className="grid grid-cols-2 gap-2">
                <TextInput
                  label="Label"
                  value={it.label}
                  onChange={(v) => {
                    const updated = [...items];
                    updated[idx] = { ...updated[idx], label: v };
                    updateDraft({ items: updated });
                  }}
                  max={100}
                />
                <TextInput
                  label="Subtitle"
                  value={it.subtitle}
                  onChange={(v) => {
                    const updated = [...items];
                    updated[idx] = { ...updated[idx], subtitle: v };
                    updateDraft({ items: updated });
                  }}
                  max={100}
                />
              </div>

              <TextArea
                label="Description"
                value={it.description}
                onChange={(v) => {
                  const updated = [...items];
                  updated[idx] = { ...updated[idx], description: v };
                  updateDraft({ items: updated });
                }}
                max={300}
                rows={2}
              />

              <div className="grid grid-cols-2 gap-2">
                <UrlInput
                  label="Link"
                  value={it.href}
                  onChange={(v) => {
                    const updated = [...items];
                    updated[idx] = { ...updated[idx], href: v };
                    updateDraft({ items: updated });
                  }}
                  max={300}
                />
                <TextInput
                  label="Icon (calendar, book, briefcase, trend)"
                  value={it.icon}
                  onChange={(v) => {
                    const updated = [...items];
                    updated[idx] = { ...updated[idx], icon: v };
                    updateDraft({ items: updated });
                  }}
                  max={50}
                />
              </div>
            </CollapsibleItem>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  );
}

function BeforeYouStartEditor({
  draft,
  updateDraft,
  moveItem,
  removeItem,
  addItem,
  handleDragStart,
  handleDragOver,
  handleDrop,
}) {
  const slides = draft.showcaseSlides || [];
  const faqs = draft.faqs || [];

  return (
    <div className="space-y-4">
      {/* 1. Header Copy */}
      <CollapsibleSection
        title="Section Tag & Headline"
        icon={HelpCircle}
        badge="Header Copy"
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={true}
      >
        <TextInput
          label="Section Tag"
          value={draft.tag}
          onChange={(v) => updateDraft({ tag: v })}
          max={100}
        />
        <TextInput
          label="Heading"
          value={draft.heading}
          onChange={(v) => updateDraft({ heading: v })}
          max={100}
        />
        <TextArea
          label="Subheading"
          value={draft.subheading}
          onChange={(v) => updateDraft({ subheading: v })}
          max={300}
          rows={2}
        />
      </CollapsibleSection>

      {/* 2. Showcase Slides */}
      <CollapsibleSection
        title="Showcase Slides"
        icon={Layers}
        badge={`${slides.length} Slides`}
        badgeColor="bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800"
        defaultOpen={false}
      >
        <div className="flex items-center justify-between pb-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Interactive slides introducing freshman students to BBA (Max 6).
          </p>
          {slides.length < 6 && (
            <button
              type="button"
              onClick={() =>
                addItem("showcaseSlides", {
                  id: `slide-${Date.now()}`,
                  title: "New Slide Title",
                  description: "Helpful freshman guidance...",
                  tag: "ORIENTATION",
                  stats: "94% satisfaction",
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 text-xs font-bold hover:bg-orange-100 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Slide</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {slides.map((s, idx) => (
            <CollapsibleItem
              key={s.id || idx}
              title={`Slide #${idx + 1}: ${s.title || "Untitled"}`}
              subtitle={s.tag || (s.description ? s.description.slice(0, 50) + "..." : "")}
              badge={s.tag}
              defaultOpen={idx === 0}
              onDelete={() => removeItem("showcaseSlides", idx)}
              reorderControls={
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem("showcaseSlides", idx, idx - 1)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                    title="Move Up"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === slides.length - 1}
                    onClick={() => moveItem("showcaseSlides", idx, idx + 1)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                    title="Move Down"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
              }
            >
              <TextInput
                label="Slide Title"
                value={s.title}
                onChange={(v) => {
                  const updated = [...slides];
                  updated[idx] = { ...updated[idx], title: v };
                  updateDraft({ showcaseSlides: updated });
                }}
                max={100}
              />
              <TextArea
                label="Description"
                value={s.description}
                onChange={(v) => {
                  const updated = [...slides];
                  updated[idx] = { ...updated[idx], description: v };
                  updateDraft({ showcaseSlides: updated });
                }}
                max={300}
                rows={2}
              />
              <div className="grid grid-cols-2 gap-2">
                <TextInput
                  label="Tag"
                  value={s.tag}
                  onChange={(v) => {
                    const updated = [...slides];
                    updated[idx] = { ...updated[idx], tag: v };
                    updateDraft({ showcaseSlides: updated });
                  }}
                  max={100}
                />
                <TextInput
                  label="Highlight Stat"
                  value={typeof s.stats === "string" ? s.stats : ""}
                  onChange={(v) => {
                    const updated = [...slides];
                    updated[idx] = { ...updated[idx], stats: v };
                    updateDraft({ showcaseSlides: updated });
                  }}
                  max={100}
                />
              </div>
            </CollapsibleItem>
          ))}
        </div>
      </CollapsibleSection>

      {/* 3. Interactive FAQs */}
      <CollapsibleSection
        title="Interactive Student FAQs"
        icon={HelpCircle}
        badge={`${faqs.length} FAQs`}
        badgeColor="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
        defaultOpen={false}
      >
        <div className="flex items-center justify-between pb-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Frequently asked questions with senior advice bubbles (Max 12).
          </p>
          {faqs.length < 12 && (
            <button
              type="button"
              onClick={() =>
                addItem("faqs", {
                  id: String(Date.now()),
                  qNum: `Q${faqs.length + 1}`,
                  theme: "blue",
                  tag: "General",
                  studentQuery: "Student conversational query...",
                  question: "Formal question...",
                  answer: "Senior advice answer...",
                  highlights: ["Key point"],
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 text-xs font-bold hover:bg-orange-100 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add FAQ</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {faqs.map((f, idx) => (
            <CollapsibleItem
              key={f.id || idx}
              title={`${f.qNum || `Q${idx + 1}`}: ${f.question || "New Question"}`}
              subtitle={f.studentQuery || (f.answer ? f.answer.slice(0, 50) + "..." : "")}
              badge={f.tag || "FAQ"}
              defaultOpen={idx === 0}
              onDelete={() => removeItem("faqs", idx)}
              dragHandle={
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, idx, "faqs")}
                  className="cursor-grab p-1 text-slate-400 hover:text-slate-600"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </div>
              }
              reorderControls={
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem("faqs", idx, idx - 1)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                    title="Move Up"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === faqs.length - 1}
                    onClick={() => moveItem("faqs", idx, idx + 1)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                    title="Move Down"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
              }
            >
              <TextInput
                label="Formal Question"
                value={f.question}
                onChange={(v) => {
                  const updated = [...faqs];
                  updated[idx] = { ...updated[idx], question: v };
                  updateDraft({ faqs: updated });
                }}
                max={200}
              />

              <TextArea
                label="Student Chat Bubble"
                value={f.studentQuery}
                onChange={(v) => {
                  const updated = [...faqs];
                  updated[idx] = { ...updated[idx], studentQuery: v };
                  updateDraft({ faqs: updated });
                }}
                max={300}
                rows={2}
              />

              <TextArea
                label="Senior Advice (Answer)"
                value={f.answer}
                onChange={(v) => {
                  const updated = [...faqs];
                  updated[idx] = { ...updated[idx], answer: v };
                  updateDraft({ faqs: updated });
                }}
                max={800}
                rows={3}
              />
            </CollapsibleItem>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  );
}

function AboutEditor({
  draft,
  updateDraft,
  moveItem,
  removeItem,
  addItem,
  handleDragStart,
  handleDragOver,
  handleDrop,
}) {
  const stats = draft.stats || [];
  const philosophies = draft.philosophies || [];

  return (
    <div className="space-y-4">
      {/* 1. Mission & Subheading */}
      <CollapsibleSection
        title="Mission & Narrative"
        icon={Heart}
        badge="Mission Copy"
        badgeColor="bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200 dark:border-rose-800"
        defaultOpen={true}
      >
        <TextInput
          label="Heading"
          value={draft.heading}
          onChange={(v) => updateDraft({ heading: v })}
          max={100}
        />
        <TextArea
          label="Subheading"
          value={draft.subheading}
          onChange={(v) => updateDraft({ subheading: v })}
          max={300}
          rows={3}
        />
      </CollapsibleSection>

      {/* 2. Key Stats */}
      <CollapsibleSection
        title="Key Statistics & Numbers"
        icon={Layers}
        badge={`${stats.length} Stats`}
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={false}
      >
        <p className="text-xs text-slate-500 dark:text-slate-400 pb-2">
          Key performance and community metric badges (Max 6).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {stats.map((s, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2"
            >
              <TextInput
                label={`Stat #${idx + 1} Value`}
                value={s.number}
                onChange={(v) => {
                  const updated = [...stats];
                  updated[idx] = { ...updated[idx], number: v };
                  updateDraft({ stats: updated });
                }}
                max={50}
              />
              <TextInput
                label="Label"
                value={s.label}
                onChange={(v) => {
                  const updated = [...stats];
                  updated[idx] = { ...updated[idx], label: v };
                  updateDraft({ stats: updated });
                }}
                max={100}
              />
            </div>
          ))}
        </div>
      </CollapsibleSection>

      {/* 3. Guiding Pillars */}
      <CollapsibleSection
        title="Guiding Pillars & Values"
        icon={BookOpen}
        badge={`${philosophies.length} Pillars`}
        badgeColor="bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800"
        defaultOpen={false}
      >
        <p className="text-xs text-slate-500 dark:text-slate-400 pb-2">
          Core organizational pillars and study principles (Max 6).
        </p>
        <div className="space-y-2.5">
          {philosophies.map((p, idx) => (
            <CollapsibleItem
              key={idx}
              title={`Pillar #${idx + 1}: ${p.title || "Untitled"}`}
              subtitle={p.subtitle || (p.description ? p.description.slice(0, 50) + "..." : "")}
              badge={p.subtitle}
              defaultOpen={idx === 0}
            >
              <TextInput
                label="Title"
                value={p.title}
                onChange={(v) => {
                  const updated = [...philosophies];
                  updated[idx] = { ...updated[idx], title: v };
                  updateDraft({ philosophies: updated });
                }}
                max={100}
              />
              <TextInput
                label="Subtitle"
                value={p.subtitle}
                onChange={(v) => {
                  const updated = [...philosophies];
                  updated[idx] = { ...updated[idx], subtitle: v };
                  updateDraft({ philosophies: updated });
                }}
                max={100}
              />
              <TextArea
                label="Description"
                value={p.description}
                onChange={(v) => {
                  const updated = [...philosophies];
                  updated[idx] = { ...updated[idx], description: v };
                  updateDraft({ philosophies: updated });
                }}
                max={800}
                rows={3}
              />
            </CollapsibleItem>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  );
}

function CtaEditor({ draft, updateDraft }) {
  const primary = draft.primaryCta || {};
  const secondary = draft.secondaryCta || {};

  return (
    <div className="space-y-4">
      {/* 1. Main Headline */}
      <CollapsibleSection
        title="Banner Headline & Subtitle"
        icon={Megaphone}
        badge="Call-to-Action"
        badgeColor="bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300 border-orange-200 dark:border-orange-800"
        defaultOpen={true}
      >
        <TextInput
          label="Banner Headline"
          value={draft.title}
          onChange={(v) => updateDraft({ title: v })}
          max={100}
        />
        <TextArea
          label="Subtitle"
          value={draft.subtitle}
          onChange={(v) => updateDraft({ subtitle: v })}
          max={300}
          rows={2}
        />
      </CollapsibleSection>

      {/* 2. Action Buttons */}
      <CollapsibleSection
        title="Action Buttons"
        icon={ExternalLink}
        badge="2 Buttons"
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={false}
      >
        <div className="space-y-3">
          <CollapsibleItem
            title={`Primary Button: ${primary.label || "Action"}`}
            subtitle={primary.href || "/notes"}
            badge="Primary"
            defaultOpen={true}
          >
            <div className="grid grid-cols-2 gap-2">
              <TextInput
                label="Button Label"
                value={primary.label}
                onChange={(v) => updateDraft({ primaryCta: { ...primary, label: v } })}
                max={50}
              />
              <UrlInput
                label="Target Link"
                value={primary.href}
                onChange={(v) => updateDraft({ primaryCta: { ...primary, href: v } })}
                max={300}
              />
            </div>
          </CollapsibleItem>

          <CollapsibleItem
            title={`Secondary Button: ${secondary.label || "Action"}`}
            subtitle={secondary.href || "/practice"}
            badge="Secondary"
            defaultOpen={false}
          >
            <div className="grid grid-cols-2 gap-2">
              <TextInput
                label="Button Label"
                value={secondary.label}
                onChange={(v) => updateDraft({ secondaryCta: { ...secondary, label: v } })}
                max={50}
              />
              <UrlInput
                label="Target Link"
                value={secondary.href}
                onChange={(v) => updateDraft({ secondaryCta: { ...secondary, href: v } })}
                max={300}
              />
            </div>
          </CollapsibleItem>
        </div>
      </CollapsibleSection>
    </div>
  );
}

function PracticeTestsEditor({ draft, updateDraft }) {
  const mockup = draft.mockup || {};

  return (
    <div className="space-y-4">
      {/* 1. Teaser Copy */}
      <CollapsibleSection
        title="Teaser Headline & Description"
        icon={Award}
        badge="Teaser Copy"
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={true}
      >
        <TextInput
          label="Heading"
          value={draft.title}
          onChange={(v) => updateDraft({ title: v })}
          max={100}
        />
        <TextInput
          label="Badge Text"
          value={draft.badge}
          onChange={(v) => updateDraft({ badge: v })}
          max={50}
        />
        <TextArea
          label="Description"
          value={draft.description}
          onChange={(v) => updateDraft({ description: v })}
          max={300}
          rows={2}
        />
        <TextInput
          label="CTA Button Text"
          value={draft.buttonText}
          onChange={(v) => updateDraft({ buttonText: v })}
          max={50}
        />
      </CollapsibleSection>

      {/* 2. Interactive Mockup Card */}
      <CollapsibleSection
        title="Interactive Mockup Card Preview"
        icon={Layers}
        badge="Card UI"
        badgeColor="bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800"
        defaultOpen={false}
      >
        <div className="space-y-3">
          <TextInput
            label="Subject & Semester Tag"
            value={mockup.subjectLabel}
            onChange={(v) => updateDraft({ mockup: { ...mockup, subjectLabel: v } })}
            max={100}
          />
          <TextInput
            label="Status / Timer"
            value={mockup.statusText}
            onChange={(v) => updateDraft({ mockup: { ...mockup, statusText: v } })}
            max={100}
          />
          <TextArea
            label="Sample Question Prompt"
            value={mockup.questionText}
            onChange={(v) => updateDraft({ mockup: { ...mockup, questionText: v } })}
            max={300}
            rows={2}
          />
          <TextInput
            label="Overlay Hint Box"
            value={mockup.hint}
            onChange={(v) => updateDraft({ mockup: { ...mockup, hint: v } })}
            max={100}
          />
        </div>
      </CollapsibleSection>
    </div>
  );
}

function FooterEditor({ draft, updateDraft }) {
  const groups = draft.linkGroups || [];
  const locationLines = draft.locationLines || [];

  return (
    <div className="space-y-4">
      {/* 1. Mission & Brand Identity */}
      <CollapsibleSection
        title="Brand Mission & Legal Copy"
        icon={PanelBottom}
        badge="Brand Identity"
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={true}
      >
        <TextArea
          label="Mission Statement"
          value={draft.mission}
          onChange={(v) => updateDraft({ mission: v })}
          max={800}
          rows={3}
        />
        <div className="grid grid-cols-2 gap-2">
          <TextInput
            label="Contact Phone"
            value={draft.phone}
            onChange={(v) => updateDraft({ phone: v })}
            max={50}
          />
          <TextInput
            label="Copyright Statement"
            value={draft.copyright}
            onChange={(v) => updateDraft({ copyright: v })}
            max={100}
          />
        </div>
      </CollapsibleSection>

      {/* 2. Address Lines */}
      <CollapsibleSection
        title="Campus Address Lines"
        icon={Layers}
        badge={`${locationLines.length} Lines`}
        badgeColor="bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800"
        defaultOpen={false}
      >
        <p className="text-xs text-slate-500 dark:text-slate-400 pb-2">
          Address lines rendered under the Kathmandu campus section (Max 5).
        </p>
        <div className="space-y-2">
          {locationLines.map((line, idx) => (
            <TextInput
              key={idx}
              label={`Line ${idx + 1}`}
              value={line}
              onChange={(v) => {
                const updated = [...locationLines];
                updated[idx] = v;
                updateDraft({ locationLines: updated });
              }}
              max={100}
            />
          ))}
        </div>
      </CollapsibleSection>

      {/* 3. Link Columns */}
      <CollapsibleSection
        title="Footer Navigation Columns"
        icon={ExternalLink}
        badge={`${groups.length} Columns`}
        badgeColor="bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800"
        defaultOpen={false}
      >
        <p className="text-xs text-slate-500 dark:text-slate-400 pb-2">
          Click any column to edit its title and navigational links (Max 5).
        </p>
        <div className="space-y-2.5">
          {groups.map((g, gIdx) => (
            <CollapsibleItem
              key={gIdx}
              title={`Column #${gIdx + 1}: ${g.title || "Untitled"}`}
              subtitle={`${g.links?.length || 0} links configured`}
              badge={`${g.links?.length || 0} links`}
              defaultOpen={gIdx === 0}
            >
              <TextInput
                label="Column Title"
                value={g.title}
                onChange={(v) => {
                  const updated = [...groups];
                  updated[gIdx] = { ...updated[gIdx], title: v };
                  updateDraft({ linkGroups: updated });
                }}
                max={50}
              />

              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Links ({g.links?.length || 0}/12)
                </span>
                {(g.links || []).map((l, lIdx) => (
                  <div key={lIdx} className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Link Title (e.g. Past Papers)"
                      value={l.name || ""}
                      onChange={(e) => {
                        const updated = [...groups];
                        const updatedLinks = [...updated[gIdx].links];
                        updatedLinks[lIdx] = { ...updatedLinks[lIdx], name: e.target.value };
                        updated[gIdx] = { ...updated[gIdx], links: updatedLinks };
                        updateDraft({ linkGroups: updated });
                      }}
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="/link or https://..."
                      value={l.href || ""}
                      onChange={(e) => {
                        const updated = [...groups];
                        const updatedLinks = [...updated[gIdx].links];
                        updatedLinks[lIdx] = { ...updatedLinks[lIdx], href: e.target.value };
                        updated[gIdx] = { ...updated[gIdx], links: updatedLinks };
                        updateDraft({ linkGroups: updated });
                      }}
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                ))}
              </div>
            </CollapsibleItem>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  );
}

function BbaInfoEditor({ draft, updateDraft }) {
  const paragraphs = draft.paragraphs || [];

  return (
    <div className="space-y-4">
      {/* 1. Guide Overview */}
      <CollapsibleSection
        title="Curriculum Guide Overview"
        icon={GraduationCap}
        badge="Guide Overview"
        badgeColor="bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800"
        defaultOpen={true}
      >
        <TextInput
          label="Guide Headline"
          value={draft.heading}
          onChange={(v) => updateDraft({ heading: v })}
          max={100}
        />
        <TextArea
          label="Subheading"
          value={draft.subheading}
          onChange={(v) => updateDraft({ subheading: v })}
          max={300}
          rows={2}
        />
      </CollapsibleSection>

      {/* 2. Editorial Paragraphs */}
      <CollapsibleSection
        title="Editorial Content Paragraphs"
        icon={BookOpen}
        badge={`${paragraphs.length} Paragraphs`}
        badgeColor="bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800"
        defaultOpen={false}
      >
        <p className="text-xs text-slate-500 dark:text-slate-400 pb-2">
          Click any paragraph card below to expand and edit its content (Max 6).
        </p>
        <div className="space-y-2.5">
          {paragraphs.map((p, idx) => (
            <CollapsibleItem
              key={idx}
              title={`Paragraph #${idx + 1}`}
              subtitle={p ? (p.slice(0, 60) + "...") : "Empty paragraph"}
              defaultOpen={idx === 0}
            >
              <TextArea
                label={`Paragraph #${idx + 1} Content`}
                value={p}
                onChange={(v) => {
                  const updated = [...paragraphs];
                  updated[idx] = v;
                  updateDraft({ paragraphs: updated });
                }}
                max={800}
                rows={4}
              />
            </CollapsibleItem>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  );
}
