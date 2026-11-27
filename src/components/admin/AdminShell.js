"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  BookOpen,
  FileText,
  FileQuestion,
  Bell,
  Image as ImageIcon,
  Home,
  Compass,
  Globe,
  Inbox,
  CheckSquare,
  History,
  Settings,
  ShieldCheck,
  Search,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  AlertTriangle,
  GraduationCap,
  HeartPulse,
  Activity,
} from "lucide-react";
import { adminLogout, getAdminStats, getAdminHealthContent } from "@/lib/adminApi";
import { ToastProvider, useToast } from "@/components/admin/Toast";
import { RangeProvider, useAdminRange } from "@/components/admin/RangeContext";
import { useAdminTheme } from "@/components/admin/ThemeContext";
import CommandPalette from "@/components/admin/CommandPalette";
import Dropdown from "@/components/admin/ui/Dropdown";
import Tooltip from "@/components/admin/ui/Tooltip";

const NAV_GROUPS = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Control Center", href: "/admin", icon: LayoutDashboard, exact: true },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "CONTENT",
    items: [
      { label: "Subjects and Notes", href: "/admin/subjects", icon: BookOpen },
      { label: "Question papers", href: "/admin/papers", icon: FileQuestion },
      { label: "Resources", href: "/admin/resources", icon: FileText },
      { label: "Notices", href: "/admin/notices", icon: Bell },
      { label: "Covers", href: "/admin/covers", icon: ImageIcon },
      { label: "Universities", href: "/admin/universities", icon: GraduationCap },
    ],
  },
  {
    title: "SITE",
    items: [
      { label: "Homepage", href: "/admin/site/homepage", icon: Home },
      { label: "Content Blocks", href: "/admin/site/content", icon: FileText },
      { label: "Navigation", href: "/admin/site/navigation", icon: Compass },
      { label: "Pages and SEO", href: "/admin/site/pages", icon: Globe },
      { label: "Banner & Alerts", href: "/admin/site/banner", icon: Bell },
      { label: "Footer & Contact", href: "/admin/site/footer", icon: Settings },
    ],
  },
  {
    title: "INBOX",
    items: [
      { label: "Messages", href: "/admin/messages", icon: Inbox, badgeKey: "messages" },
      { label: "Review queue", href: "/admin/review", icon: CheckSquare, badgeKey: "review" },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Activity log", href: "/admin/activity", icon: History },
      { label: "Content Health", href: "/admin/health/content", icon: HeartPulse },
      { label: "System Health", href: "/admin/health/system", icon: Activity },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

function getPageTitle(pathname) {
  if (!pathname || pathname === "/admin") return "Control Center";
  const parts = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
  const first = parts[0];
  if (first === "analytics") return "Analytics & Reports";
  if (first === "papers") {
    if (parts.includes("new")) return "Add Question Paper";
    return "Question Papers";
  }
  if (first === "subjects") {
    if (parts.includes("new")) return "Create Subject";
    if (parts.includes("edit")) return "Edit Subject";
    if (parts.includes("units")) return "Units & Chapters";
    return "Subjects and Notes";
  }
  if (first === "resources") return "Study Resources";
  if (first === "notices") return "Notices";
  if (first === "covers") return "Covers & Graphics";
  if (first === "universities") return "Universities";
  if (first === "health") {
    const second = parts[1];
    if (second === "system") return "System Diagnostics";
    return "Content Integrity Health";
  }
  if (first === "site") {
    const second = parts[1];
    if (second === "homepage") return "Homepage Layout";
    if (second === "content") return "Content Blocks";
    if (second === "navigation") return "Navigation & Menus";
    if (second === "pages") return "Pages and SEO";
    if (second === "banner") return "Banner & Announcement";
    if (second === "footer") return "Footer & Contact Links";
    return "Site Settings";
  }
  if (first === "homepage") return "Homepage Layout";
  if (first === "navigation") return "Navigation & Menus";
  if (first === "seo") return "Pages and SEO";
  if (first === "messages") return "Messages & Inquiries";
  if (first === "review" || first === "review-queue") return "Review Queue";
  if (first === "activity") return "Activity Log";
  if (first === "settings") return "Site Settings";
  if (first === "account") return "Account & Security";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function AdminShellInner({ admin, children }) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const toast = useToast();
  const { resolvedTheme, setTheme } = useAdminTheme();
  const { range, setRange } = useAdminRange();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Badge counts
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [pendingReview, setPendingReview] = useState(0);
  const [unitsWithVerify, setUnitsWithVerify] = useState(0);

  const notifRef = useRef(null);

  // Load collapsed state from storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("admin-sidebar-collapsed");
      if (stored === "true") setCollapsed(true);
    } catch {}
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("admin-sidebar-collapsed", String(next));
      } catch {}
      return next;
    });
  };

  // Close notifications on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
    }
    if (notificationsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [notificationsOpen]);

  // Load badge data from stats & health
  const loadAlerts = useCallback(async (signal) => {
    try {
      const [statsRes, healthRes] = await Promise.all([
        getAdminStats({ signal }),
        getAdminHealthContent({ signal }),
      ]);
      if (signal?.aborted) return;

      if (statsRes?.data?.messages?.new !== undefined) {
        setUnreadMessages(statsRes.data.messages.new);
      }
      if (statsRes?.data?.resources?.pending !== undefined) {
        setPendingReview(statsRes.data.resources.pending);
      }
      if (healthRes?.data?.unitsWithVerify !== undefined) {
        setUnitsWithVerify(healthRes.data.unitsWithVerify);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAlerts(controller.signal);

    const handleUpdated = () => loadAlerts();
    const handleOpenPalette = () => setPaletteOpen(true);

    window.addEventListener("admin-messages-updated", handleUpdated);
    window.addEventListener("admin-stats-updated", handleUpdated);
    window.addEventListener("open-command-palette", handleOpenPalette);

    return () => {
      controller.abort();
      window.removeEventListener("admin-messages-updated", handleUpdated);
      window.removeEventListener("admin-stats-updated", handleUpdated);
      window.removeEventListener("open-command-palette", handleOpenPalette);
    };
  }, [pathname, loadAlerts]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileDrawerOpen(false);
    setNotificationsOpen(false);
  }, [pathname]);

  // Tab/Browser Session Enforcement:
  // When the admin closes the tab or browser, sessionStorage is destroyed.
  // Upon reopening, they must re-authenticate with their credentials and 2FA code.
  useEffect(() => {
    if (typeof window !== "undefined") {
      const active = sessionStorage.getItem("admin_tab_session");
      if (!active) {
        adminLogout().finally(() => {
          router.replace("/admin/login");
        });
      }
    }
  }, [router]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("admin_tab_session");
    }
    const res = await adminLogout();
    if (res.error) {
      toast.error(res.error);
      setLoggingOut(false);
      return;
    }
    router.replace("/admin/login");
    router.refresh();
  };

  const adminName = admin?.name || "Admin";
  const initials =
    adminName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "AD";

  const pageTitle = getPageTitle(pathname);
  const totalNotifications = unreadMessages + pendingReview + unitsWithVerify;

  const userMenuItems = [
    {
      label: (
        <div className="py-1">
          <p className="font-bold text-slate-900 dark:text-white truncate text-xs">{adminName}</p>
          {admin?.email && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-normal">
              {admin.email}
            </p>
          )}
        </div>
      ),
      disabled: true,
    },
    { divider: true },
    {
      label: "Account & Security",
      href: "/admin/account",
      icon: <ShieldCheck className="w-4 h-4 text-orange-600 dark:text-orange-400" />,
    },
    {
      label: "View public site",
      onClick: () => window.open("/", "_blank", "noopener,noreferrer"),
      icon: <ExternalLink className="w-4 h-4 text-slate-400" />,
    },
    { divider: true },
    {
      label: loggingOut ? "Logging out..." : "Logout",
      onClick: handleLogout,
      disabled: loggingOut,
      danger: true,
      icon: <LogOut className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B0F19] text-[#0F172A] dark:text-[#F8FAFC]">
      {/* Command Palette */}
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {/* ============================================================== */}
      {/* DESKTOP SIDEBAR (Clean White / Light Gray Modern SaaS)         */}
      {/* ============================================================== */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 z-30 bg-white dark:bg-[#111827] border-r border-slate-200/80 dark:border-slate-800 transition-all duration-200 select-none ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800/80">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 group focus:outline-hidden min-w-0"
            title="BBA Easy Notes Control Center"
          >
            {collapsed ? (
              <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/60 p-1.5 flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
                <Image
                  src="/bbaeasynoteslogo.png"
                  alt="BBA Easy Notes Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain dark:hidden"
                  priority
                />
                <Image
                  src="/bbaeasynoteslogo-white.png"
                  alt="BBA Easy Notes Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain hidden dark:block"
                  priority
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <Image
                  src="/bbaeasynoteslogo.png"
                  alt="BBA Easy Notes"
                  width={130}
                  height={36}
                  className="h-8 w-auto object-contain dark:hidden"
                  priority
                />
                <Image
                  src="/bbaeasynoteslogo-white.png"
                  alt="BBA Easy Notes"
                  width={130}
                  height={36}
                  className="h-8 w-auto object-contain hidden dark:block"
                  priority
                />
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/60 tracking-wider uppercase shrink-0">
                  Admin
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Sidebar Search Pill (Matches reference screenshot) */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-1">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 transition-colors shadow-2xs cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="flex-1 text-left font-normal">Search</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 text-[10px] font-medium text-slate-400 border border-slate-200 dark:border-slate-600">
                ⌘K
              </kbd>
            </button>
          </div>
        )}

        {/* Scrollable Navigation Groups */}
        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1">
              {!collapsed ? (
                <div className="px-3 pb-1 text-[10px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                  {group.title}
                </div>
              ) : (
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              )}

              {group.items.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;

                let badgeCount = 0;
                if (item.badgeKey === "messages") badgeCount = unreadMessages;
                if (item.badgeKey === "review") badgeCount = pendingReview;

                const linkContent = (
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex items-center gap-3 rounded-xl text-xs transition-all cursor-pointer ${
                      collapsed ? "w-10 h-10 mx-auto justify-center" : "px-3 py-2.5"
                    } ${
                      isActive
                        ? "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-semibold shadow-2xs"
                        : "text-slate-600 dark:text-slate-400 font-normal hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-slate-400 dark:text-slate-500 group-hover:text-slate-700"
                      }`}
                    />
                    {!collapsed && <span className="flex-1 truncate">{item.label}</span>}

                    {/* Numeric badge (expanded) */}
                    {!collapsed && badgeCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#E11D48] text-white">
                        {badgeCount}
                      </span>
                    )}

                    {/* Notification dot (collapsed) */}
                    {collapsed && badgeCount > 0 && (
                      <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#E11D48] ring-2 ring-white dark:ring-[#111827]" />
                    )}
                  </Link>
                );

                if (collapsed) {
                  return (
                    <Tooltip key={item.href} content={item.label} position="right">
                      {linkContent}
                    </Tooltip>
                  );
                }

                return <div key={item.href}>{linkContent}</div>;
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer: User Card Profile (Matches reference screenshot) */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                {initials}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate leading-tight">
                    {adminName}
                  </p>
                  <p className="text-[11px] font-normal text-slate-400 truncate leading-tight mt-0.5">
                    {admin?.email || "Administrator"}
                  </p>
                </div>
              )}
            </div>

            {!collapsed && (
              <div className="flex items-center gap-1 shrink-0">
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="View public site"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  title="Logout"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* MOBILE DRAWER (For small screens)                              */}
      {/* ============================================================== */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white dark:bg-[#111827] border-r border-slate-200 dark:border-slate-800 p-5 shadow-2xl h-full justify-between select-none">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Image
                    src="/bbaeasynoteslogo.png"
                    alt="BBA Easy Notes"
                    width={130}
                    height={36}
                    className="h-8 w-auto object-contain dark:hidden"
                    priority
                  />
                  <Image
                    src="/bbaeasynoteslogo-white.png"
                    alt="BBA Easy Notes"
                    width={130}
                    height={36}
                    className="h-8 w-auto object-contain hidden dark:block"
                    priority
                  />
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/60 tracking-wider uppercase shrink-0">
                    Admin
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-5 overflow-y-auto max-h-[calc(100vh-200px)] pr-1">
                {NAV_GROUPS.map((group) => (
                  <div key={group.title} className="space-y-1">
                    <div className="px-3 pb-1 text-[10px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                      {group.title}
                    </div>
                    {group.items.map((item) => {
                      const isActive = item.exact
                        ? pathname === item.href
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
                      const Icon = item.icon;
                      let badgeCount = 0;
                      if (item.badgeKey === "messages") badgeCount = unreadMessages;
                      if (item.badgeKey === "review") badgeCount = pendingReview;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all ${
                            isActive
                              ? "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-semibold shadow-2xs"
                              : "text-slate-600 dark:text-slate-400 font-normal hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? "text-orange-600 dark:text-orange-400"
                                : "text-slate-400 dark:text-slate-500"
                            }`}
                          />
                          <span className="flex-1 truncate">{item.label}</span>
                          {badgeCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#E11D48] text-white">
                              {badgeCount}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white font-bold text-xs flex items-center justify-center">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{adminName}</p>
                  <p className="text-[11px] font-normal text-slate-400 truncate">{admin?.email || "Admin"}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ============================================================== */}
      {/* MAIN CONTENT CANVAS & STICKY TOP BAR                           */}
      {/* ============================================================== */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? "lg:pl-[76px]" : "lg:pl-64"
        }`}
      >
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3 select-none border-b border-slate-200 dark:border-slate-800">
          {/* Left: Mobile hamburger & Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs text-slate-700 dark:text-white"
            >
              <Menu className="w-4 h-4" />
            </button>

            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {pageTitle}
            </h1>
          </div>

          {/* Center / Right: Range Pills, Search Ctrl+K, Notifications, Theme, Avatar */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Range Pills (Today / 7D / 30D) */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-0.5 shadow-2xs">
              {[
                { id: "today", label: "Today" },
                { id: "7d", label: "7D" },
                { id: "30d", label: "30D" },
              ].map((p) => {
                const isActive = range === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setRange(p.id)}
                    className={`px-2.5 py-1 text-xs rounded-lg transition-all cursor-pointer ${
                      isActive
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-2xs"
                        : "text-slate-500 dark:text-slate-400 font-normal hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Search and Ctrl+K button */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden md:flex items-center gap-2.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 shadow-2xs transition-all cursor-pointer w-48 lg:w-56 font-normal"
            >
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="flex-1 text-left truncate font-normal">Search or Ctrl K</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-[10px] font-medium text-slate-400 border border-slate-200 dark:border-slate-600">
                ⌘K
              </kbd>
            </button>

            {/* Notification Bell with Badge */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="Notifications"
                className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer relative"
              >
                <Bell className="w-4 h-4" />
                {totalNotifications > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E11D48] ring-2 ring-white dark:ring-slate-800" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">Notifications</span>
                    {totalNotifications > 0 && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-[#D9780A] border border-amber-200 dark:border-amber-800">
                        {totalNotifications} alert{totalNotifications > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {unreadMessages > 0 && (
                      <Link
                        href="/admin/messages?status=new"
                        onClick={() => setNotificationsOpen(false)}
                        className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-[#E11D48] flex items-center justify-center shrink-0">
                          <Inbox className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {unreadMessages} new message{unreadMessages > 1 ? "s" : ""}
                          </p>
                          <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400 truncate">
                            Student messages awaiting reply
                          </p>
                        </div>
                      </Link>
                    )}

                    {pendingReview > 0 && (
                      <Link
                        href="/admin/review"
                        onClick={() => setNotificationsOpen(false)}
                        className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center shrink-0">
                          <CheckSquare className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {pendingReview} pending file{pendingReview > 1 ? "s" : ""}
                          </p>
                          <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400 truncate">
                            Uploaded materials for approval
                          </p>
                        </div>
                      </Link>
                    )}

                    {unitsWithVerify > 0 && (
                      <Link
                        href="/admin/subjects"
                        onClick={() => setNotificationsOpen(false)}
                        className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center shrink-0">
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {unitsWithVerify} unit{unitsWithVerify > 1 ? "s" : ""} to verify
                          </p>
                          <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400 truncate">
                            Contains [VERIFY] tags in content
                          </p>
                        </div>
                      </Link>
                    )}

                    {totalNotifications === 0 && (
                      <div className="py-6 text-center">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">All caught up!</p>
                        <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                          No alerts require attention right now.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle Button */}
            <Tooltip
              content={resolvedTheme === "dark" ? "Switch to Light mode" : "Switch to Dark mode"}
              position="bottom"
            >
              <button
                type="button"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-600" />
                )}
              </button>
            </Tooltip>

            {/* Avatar Dropdown */}
            <Dropdown
              trigger={
                <button
                  type="button"
                  aria-label="User profile menu"
                  className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white font-bold text-xs flex items-center justify-center shadow-xs ring-2 ring-orange-200 dark:ring-orange-950 hover:scale-105 transition-transform cursor-pointer"
                >
                  {initials}
                </button>
              }
              items={userMenuItems}
              align="right"
            />
          </div>
        </header>

        {/* Page Canvas Container */}
        <main className="flex-1 px-4 sm:px-6 py-6 w-full animate-in fade-in duration-150">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminShell({ admin, children }) {
  return (
    <ToastProvider>
      <RangeProvider>
        <AdminShellInner admin={admin}>{children}</AdminShellInner>
      </RangeProvider>
    </ToastProvider>
  );
}
