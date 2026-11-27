"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import {
  Compass,
  BookOpen,
  FileText,
  Info,
  GraduationCap,
  Users,
  Search,
  Heart,
  Eye,
  EyeOff,
  RotateCcw,
} from "lucide-react";
import { updateAdminSetting } from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";
import SaveDiscardBar from "@/components/admin/ui/SaveDiscardBar";

const NAV_ITEMS_DEF = [
  {
    id: "library",
    label: "Library",
    href: "/notes",
    description: "Curriculum subjects, syllabus books, and notes reader",
    icon: BookOpen,
  },
  {
    id: "resources",
    label: "Resources",
    href: "/resources",
    description: "Past question papers, model sets, syllabus outlines",
    icon: FileText,
  },
  {
    id: "bbaInfo",
    label: "BBA Info",
    href: "/about-bba",
    description: "Degree roadmap, career tracks, and curriculum info",
    icon: Info,
  },
  {
    id: "colleges",
    label: "Colleges",
    href: "/universities",
    description: "Affiliated universities and colleges across Nepal",
    icon: GraduationCap,
  },
  {
    id: "community",
    label: "Community",
    href: "/community",
    description: "Student discussion hub and study groups",
    icon: Users,
  },
  {
    id: "aboutUs",
    label: "About Us",
    href: "/about-us",
    description: "Mission, student team, and free education commitment",
    icon: Info,
  },
  {
    id: "search",
    label: "Search Bar Trigger",
    href: "#search",
    description: "Header search icon button triggering curriculum search",
    icon: Search,
  },
  {
    id: "support",
    label: "Support Us Button",
    href: "/support",
    description: "Heart icon button linking to the support page",
    icon: Heart,
  },
];

export default function NavigationManagerClient({ initialNavigation }) {
  const toast = useToast();

  const savedHidden = useMemo(() => {
    return Array.isArray(initialNavigation?.hidden) ? initialNavigation.hidden : [];
  }, [initialNavigation]);

  const [hiddenItems, setHiddenItems] = useState(savedHidden);
  const [saving, setSaving] = useState(false);

  // Check for unsaved changes
  const hasChanges = useMemo(() => {
    if (hiddenItems.length !== savedHidden.length) return true;
    return hiddenItems.some((id) => !savedHidden.includes(id));
  }, [hiddenItems, savedHidden]);

  const toggleItem = (id) => {
    setHiddenItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDiscard = () => {
    setHiddenItems(savedHidden);
    toast.info("Changes discarded.");
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = { hidden: hiddenItems };
    const res = await updateAdminSetting("navigation", payload);
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Navigation settings saved successfully.");
    const saved = res.data?.hidden || payload.hidden;
    setHiddenItems(saved);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-24">
      {/* Header bar */}
      <div className="bg-white dark:bg-[#121A2B] border border-[#E6EAF3] dark:border-[#1F2A44] rounded-[16px] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#101828] dark:text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#12264F] dark:text-[#F5B82E]" />
            <span>Navigation & Menu Manager</span>
          </h2>
          <p className="text-xs text-[#667085] dark:text-[#94A3B8] mt-0.5">
            Control which items appear in the public header navigation and mobile drawer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setHiddenItems([]);
            toast.info("All navigation items enabled.");
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#F4F6FB] dark:bg-[#162035] border border-[#E6EAF3] dark:border-[#1F2A44] text-xs font-semibold text-[#101828] dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Show all</span>
        </button>
      </div>

      {/* Main Grid: Toggle List + Live Mini Header Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Item Toggles (7 cols) */}
        <div className="lg:col-span-7 space-y-2.5">
          {NAV_ITEMS_DEF.map((item) => {
            const isVisible = !hiddenItems.includes(item.id);
            const Icon = item.icon;

            return (
              <div
                key={item.id}
                className={`bg-white dark:bg-[#121A2B] border rounded-[14px] p-4 transition-all ${
                  isVisible
                    ? "border-[#E6EAF3] dark:border-[#1F2A44] shadow-2xs"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1524] opacity-75"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${
                        isVisible
                          ? "bg-[#EEF3FA] dark:bg-[#162035] text-[#12264F] dark:text-[#F5B82E]"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-[#101828] dark:text-white truncate">
                          {item.label}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider ${
                            isVisible
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-[#059669]"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                          }`}
                        >
                          {isVisible ? "Visible" : "Hidden"}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#667085] dark:text-[#94A3B8] truncate">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isVisible}
                    onClick={() => toggleItem(item.id)}
                    title={isVisible ? "Hide item from navigation" : "Show item in navigation"}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                      isVisible ? "bg-[#059669]" : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                        isVisible ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Live Header Mini Preview (5 cols) */}
        <div className="lg:col-span-5 sticky top-24">
          <div className="bg-white dark:bg-[#121A2B] border border-[#E6EAF3] dark:border-[#1F2A44] rounded-[16px] p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E6EAF3] dark:border-[#1F2A44]">
              <span className="text-xs font-bold text-[#101828] dark:text-white">Live Header Preview</span>
              <span className="text-[10px] font-mono text-slate-400">Desktop View</span>
            </div>

            {/* Simulated Desktop Header */}
            <div className="rounded-[12px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1726] shadow-sm overflow-hidden p-3 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                {/* Brand */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-6 h-6 rounded-md bg-[#12264F] flex items-center justify-center text-[#F5B82E] text-[10px] font-bold">
                    B
                  </div>
                  <span className="text-xs font-bold text-[#101828] dark:text-white">BBA Easy</span>
                </div>

                {/* Visible Nav Items */}
                <div className="flex items-center gap-1 flex-wrap overflow-hidden">
                  {NAV_ITEMS_DEF.filter(
                    (it) => it.id !== "search" && it.id !== "support"
                  ).map((it) => {
                    const isVisible = !hiddenItems.includes(it.id);
                    if (!isVisible) return null;
                    return (
                      <span
                        key={it.id}
                        className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-[#1F2A44] text-[#101828] dark:text-white"
                      >
                        {it.label}
                      </span>
                    );
                  })}
                </div>

                {/* Right Action Icons */}
                <div className="flex items-center gap-1 shrink-0">
                  {!hiddenItems.includes("search") && (
                    <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                      <Search className="w-2.5 h-2.5" />
                    </div>
                  )}
                  {!hiddenItems.includes("support") && (
                    <div className="w-5 h-5 rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-500">
                      <Heart className="w-2.5 h-2.5 fill-current" />
                    </div>
                  )}
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#12264F] text-white">
                    Sign up
                  </span>
                </div>
              </div>

              {/* Status summary */}
              <div className="pt-1 flex items-center justify-between text-[11px] text-[#667085] dark:text-[#94A3B8]">
                <span>Active nav links:</span>
                <span className="font-bold text-[#101828] dark:text-white">
                  {8 - hiddenItems.length} of 8 enabled
                </span>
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
        saveLabel="Save navigation"
        message="Navigation item visibility has changed."
      />
    </div>
  );
}
