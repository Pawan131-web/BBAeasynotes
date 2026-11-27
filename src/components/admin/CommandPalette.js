"use client";

import { useState, useEffect, useRef, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutDashboard,
  BarChart3,
  BookOpen,
  FileText,
  FileQuestion,
  Bell,
  GraduationCap,
  Inbox,
  CheckSquare,
  Settings,
  ShieldCheck,
  HeartPulse,
  Activity,
  Image as ImageIcon,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";
import { getAdminSubjects } from "@/lib/adminApi";

const STATIC_ROUTES = [
  {
    id: "nav-dashboard",
    title: "Dashboard",
    description: "Overview and core statistics",
    href: "/admin",
    icon: LayoutDashboard,
    category: "Navigation",
  },
  {
    id: "nav-analytics",
    title: "Analytics",
    description: "Traffic, visitors, and engagement",
    href: "/admin/analytics",
    icon: BarChart3,
    category: "Navigation",
  },
  {
    id: "nav-subjects",
    title: "Subjects",
    description: "Manage courses, units, and syllabi",
    href: "/admin/subjects",
    icon: BookOpen,
    category: "Navigation",
  },
  {
    id: "nav-papers",
    title: "Question Papers",
    description: "Manage past exam and model papers",
    href: "/admin/papers",
    icon: FileQuestion,
    category: "Navigation",
  },
  {
    id: "nav-resources",
    title: "Resources",
    description: "Notes, past papers, and model questions",
    href: "/admin/resources",
    icon: FileText,
    category: "Navigation",
  },
  {
    id: "nav-notices",
    title: "Notices",
    description: "Broadcast announcements and updates",
    href: "/admin/notices",
    icon: Bell,
    category: "Navigation",
  },
  {
    id: "nav-universities",
    title: "Universities",
    description: "Universities and academic programs",
    href: "/admin/universities",
    icon: GraduationCap,
    category: "Navigation",
  },
  {
    id: "nav-messages",
    title: "Messages",
    description: "Inbox and student inquiries",
    href: "/admin/messages",
    icon: Inbox,
    category: "Navigation",
  },
  {
    id: "nav-review",
    title: "Review Queue",
    description: "Moderate pending user resources",
    href: "/admin/review",
    icon: CheckSquare,
    category: "Navigation",
  },
  {
    id: "nav-covers",
    title: "Subject Covers & Artwork",
    description: "Manage book covers, templates, and scales",
    href: "/admin/covers",
    icon: ImageIcon,
    category: "Navigation",
  },
  {
    id: "nav-content-blocks",
    title: "Content Blocks",
    description: "Edit hero, cards, study resources, and page copy",
    href: "/admin/site/content",
    icon: FileText,
    category: "Navigation",
  },
  {
    id: "nav-health-content",
    title: "Content Integrity Health",
    description: "Audit verify markers, short units, and draft queues",
    href: "/admin/health/content",
    icon: HeartPulse,
    category: "Navigation",
  },
  {
    id: "nav-health-system",
    title: "System Diagnostics",
    description: "Database sizes, server uptime, and security checklist",
    href: "/admin/health/system",
    icon: Activity,
    category: "Navigation",
  },
  {
    id: "nav-settings",
    title: "Settings",
    description: "Platform features and configuration",
    href: "/admin/settings",
    icon: Settings,
    category: "Navigation",
  },
  {
    id: "nav-account",
    title: "Account Security",
    description: "Password and session settings",
    href: "/admin/account",
    icon: ShieldCheck,
    category: "Navigation",
  },
];

export default function CommandPalette({ isOpen, onClose }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [subjectResults, setSubjectResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setSubjectResults([]);
      // Tiny delay to let dialog mount
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Handle global shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open via custom event or parent
          window.dispatchEvent(new CustomEvent("open-command-palette"));
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Debounced search for subjects
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSubjectResults([]);
      setSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await getAdminSubjects(
          { search: trimmed, limit: 5 },
          { redirectOnAuthError: false }
        );
        if (!res.error && Array.isArray(res.data)) {
          setSubjectResults(
            res.data.map((sub) => ({
              id: `subject-${sub.id}`,
              title: sub.name,
              description: `${sub.university?.shortName || sub.university?.name || "University"} • Semester ${sub.semester}${sub.code ? ` • ${sub.code}` : ""}`,
              href: `/admin/subjects/${sub.id}`,
              icon: BookOpen,
              category: "Subjects",
            }))
          );
        } else {
          setSubjectResults([]);
        }
      } catch {
        setSubjectResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  // Filter static navigation items
  const filteredNavItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_ROUTES;
    return STATIC_ROUTES.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [query]);

  // Flattened items for keyboard navigation
  const allItems = useMemo(() => {
    return [...filteredNavItems, ...subjectResults];
  }, [filteredNavItems, subjectResults]);

  // Keep selected index in bounds
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, subjectResults.length]);

  const handleSelect = (item) => {
    if (!item?.href) return;
    onClose();
    router.push(item.href);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (allItems.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (allItems.length || 1)) % (allItems.length || 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (allItems[selectedIndex]) {
        handleSelect(allItems[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 pb-4 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Palette Panel */}
      <div
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-xl rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-[var(--admin-shadow-lg)] overflow-hidden z-10 animate-in zoom-in-95 duration-150"
      >
        {/* Search Input Box */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--admin-border-subtle)]">
          <Search className="w-5 h-5 text-[var(--admin-text-subtle)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search subjects..."
            aria-autocomplete="list"
            className="flex-1 bg-transparent text-sm text-[var(--admin-text-main)] placeholder-[var(--admin-text-subtle)] focus:outline-none"
          />
          {searching && (
            <Loader2 className="w-4 h-4 text-[var(--admin-text-subtle)] animate-spin shrink-0" />
          )}
          {query && !searching && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear query"
              className="text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] p-1 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-[var(--admin-text-subtle)] bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)] rounded">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          role="listbox"
          className="max-h-80 overflow-y-auto p-2 divide-y divide-[var(--admin-border-subtle)]/40"
        >
          {allItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--admin-text-subtle)]">
              No matching pages or subjects found.
            </div>
          ) : (
            <>
              {/* Navigation Items Group */}
              {filteredNavItems.length > 0 && (
                <div className="pb-1.5">
                  <div className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--admin-text-subtle)]">
                    Navigation
                  </div>
                  {filteredNavItems.map((item) => {
                    const idx = allItems.indexOf(item);
                    const isSelected = idx === selectedIndex;
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`group flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--admin-radius-input)] cursor-pointer text-xs transition-colors ${
                          isSelected
                            ? "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] font-medium"
                            : "text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`p-1.5 rounded-[var(--admin-radius-input)] shrink-0 ${
                              isSelected
                                ? "bg-[var(--admin-accent)] text-[var(--admin-primary)] font-bold"
                                : "bg-[var(--admin-bg-page)] text-[var(--admin-text-subtle)]"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold truncate">{item.title}</p>
                            <p className="text-[11px] text-[var(--admin-text-subtle)] truncate">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-3.5 h-3.5 text-[var(--admin-text-subtle)] transition-transform ${
                            isSelected ? "translate-x-0.5 text-[var(--admin-text-main)]" : "opacity-0"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Subject Results Group */}
              {subjectResults.length > 0 && (
                <div className="pt-2">
                  <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--admin-text-subtle)]">
                    Subjects
                  </div>
                  {subjectResults.map((item) => {
                    const idx = allItems.indexOf(item);
                    const isSelected = idx === selectedIndex;
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`group flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--admin-radius-input)] cursor-pointer text-xs transition-colors ${
                          isSelected
                            ? "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] font-medium"
                            : "text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`p-1.5 rounded-[var(--admin-radius-input)] shrink-0 ${
                              isSelected
                                ? "bg-[var(--admin-accent)] text-[var(--admin-primary)] font-bold"
                                : "bg-[var(--admin-bg-page)] text-[var(--admin-text-subtle)]"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold truncate">{item.title}</p>
                            <p className="text-[11px] text-[var(--admin-text-subtle)] truncate">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-3.5 h-3.5 text-[var(--admin-text-subtle)] transition-transform ${
                            isSelected ? "translate-x-0.5 text-[var(--admin-text-main)]" : "opacity-0"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Palette Footer Hints */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--admin-border-subtle)] bg-[var(--admin-bg-page)] text-[11px] text-[var(--admin-text-subtle)]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] rounded text-[10px]">
                ↑
              </kbd>
              <kbd className="px-1 py-0.5 bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] rounded text-[10px]">
                ↓
              </kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] rounded text-[10px]">
                ↵
              </kbd>
              Select
            </span>
          </div>
          <span>BBA Easy Notes Admin</span>
        </div>
      </div>
    </div>
  );
}
