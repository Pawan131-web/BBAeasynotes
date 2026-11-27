"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  FileText,
  Bell,
  Inbox,
  CheckSquare,
  ChevronRight,
  TrendingUp,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  Plus,
  ExternalLink,
  Users,
  Heart,
  Award,
  Mail,
  BarChart3,
  Megaphone,
  Pin,
  Shield,
  HelpCircle,
  X,
  MoreVertical,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  getAdminAnalyticsSummary,
  getAdminHealthContent,
  getAdminAudit,
  updateAdminSetting,
} from "@/lib/adminApi";
import { useAdminRange } from "@/components/admin/RangeContext";
import { useAdminTheme } from "@/components/admin/ThemeContext";
import { useToast } from "@/components/admin/Toast";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  AnnouncementPreviewIllustration,
  NoticeBoardPreviewIllustration,
  CommunityPreviewIllustration,
  SupportPreviewIllustration,
  ResultsPortalPreviewIllustration,
  ContactFormsPreviewIllustration,
  AnalyticsPreviewIllustration,
  MaintenancePreviewIllustration,
} from "@/components/admin/AdminIllustrations";

// ─────────────────────────────────────────────────────────────────────────────
// Sample Mock Data for Dev-Only ?demo=1 Mode (matches sketch exactly)
// ─────────────────────────────────────────────────────────────────────────────
const DEMO_KPI = {
  visitors: 1284,
  visitorsTrend: "+18% vs last week",
  pageviews: 4906,
  pageviewsTrend: "+9% vs last week",
  publishedUnits: 212,
  totalUnits: 236,
  newMessages: 2,
};

const DEMO_TRAFFIC_SERIES = [
  { date: "Mon", pageviews: 420, visitors: 140 },
  { date: "Tue", pageviews: 560, visitors: 180 },
  { date: "Wed", pageviews: 480, visitors: 160 },
  { date: "Thu", pageviews: 710, visitors: 220 },
  { date: "Fri", pageviews: 890, visitors: 270 },
  { date: "Sat", pageviews: 1100, visitors: 310 },
  { date: "Sun", pageviews: 1350, visitors: 390 },
];

const DEMO_LIVE_NOW = {
  count: 37,
  pages: [
    { path: "/notes", label: "/notes", count: 14, max: 20 },
    { path: "/notes/tu-microeconomics/read", label: "Reader", count: 10, max: 20 },
    { path: "/resources", label: "Past questions", count: 7, max: 20 },
    { path: "/", label: "Home", count: 4, max: 20 },
  ],
};

const DEMO_NEEDS_ATTENTION = [
  { id: "msg", label: "2 unread messages", action: "Open", href: "/admin/messages?status=new", tone: "rose" },
  { id: "verify", label: "3 units contain [VERIFY]", action: "Review", href: "/admin/review", tone: "amber" },
  { id: "files", label: "2 files waiting for approval", action: "Approve", href: "/admin/review", tone: "blue" },
];

const CONTROL_ICON_TONES = {
  amber: "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200/70 dark:border-amber-800/40",
  orange: "bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 border-orange-200/70 dark:border-orange-800/40",
  violet: "bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 border-violet-200/70 dark:border-violet-800/40",
  emerald: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-800/40",
  blue: "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border-blue-200/70 dark:border-blue-800/40",
  muted: "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200/80 dark:border-slate-700/70",
  dangerOff: "bg-slate-100 dark:bg-slate-800 text-rose-500/80 dark:text-rose-400/80 border-slate-200/80 dark:border-slate-700/70",
  dangerOn: "bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800",
};

function formatPageRoute(path) {
  if (!path || path === "/") return { label: "Homepage", sub: "/" };
  if (path === "/notes") return { label: "Notes Library", sub: "/notes" };
  if (path === "/resources") return { label: "Resources Hub", sub: "/resources" };
  if (path === "/resources/past-questions") return { label: "Past Questions", sub: path };
  if (path === "/resources/syllabus") return { label: "Course Syllabus", sub: path };
  if (path === "/resources/model-questions") return { label: "Model Questions", sub: path };
  if (path === "/universities") return { label: "Universities & Colleges", sub: path };
  if (path === "/about-bba") return { label: "BBA Curriculum Guide", sub: path };
  if (path === "/community") return { label: "Community Forum", sub: path };
  if (path === "/support") return { label: "Support Us", sub: path };
  if (path === "/results" || path === "/result") return { label: "Results Portal", sub: path };
  if (path.startsWith("/notes/") && path.endsWith("/read")) {
    const slug = path.slice("/notes/".length, -"/read".length);
    const cleanName = slug.replace(/^tu-|^ku-|^pu-|^pou-/, "").replace(/-/g, " ");
    return { label: `Reader: ${cleanName.charAt(0).toUpperCase() + cleanName.slice(1)}`, sub: path };
  }
  if (path.startsWith("/notes/")) {
    const slug = path.slice("/notes/".length);
    const cleanName = slug.replace(/^tu-|^ku-|^pu-|^pou-/, "").replace(/-/g, " ");
    return { label: `Subject: ${cleanName.charAt(0).toUpperCase() + cleanName.slice(1)}`, sub: path };
  }
  if (path === "/test") return { label: "System Health Test", sub: "/test" };
  const clean = path.replace(/^\//, "").replace(/-/g, " ");
  return { label: clean.charAt(0).toUpperCase() + clean.slice(1), sub: path };
}

const DEMO_RECENT_ACTIVITY = [
  { id: "1", text: "Published unit 3, Microeconomics", time: "2h ago", tone: "green" },
  { id: "2", text: "Edited notice \"Exam routine\"", time: "5h ago", tone: "blue" },
  { id: "3", text: "Turned Community page on", time: "Yesterday", tone: "violet" },
];

// Sparkline SVG component
function Sparkline({ data = [20, 25, 22, 30, 28, 38, 45], color = "#1D5FD1", height = 28 }) {
  const min = Math.min(...data);
  const max = Math.max(...data) || 1;
  const range = max - min || 1;
  const width = 110;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} className="overflow-visible shrink-0">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

// Format time ago helper
function formatTimeAgo(iso) {
  if (!iso) return "recently";
  try {
    const diffMs = Date.now() - new Date(iso).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    return `${diffDays}d ago`;
  } catch {
    return "recently";
  }
}

export default function AdminDashboardClient({
  admin,
  stats,
  initialAnalytics,
  initialHealth,
  initialAudit = [],
  initialSettings = {},
  subjects = [],
}) {
  const searchParams = useSearchParams();
  const toast = useToast();
  const { resolvedTheme } = useAdminTheme();
  const { range, setRange } = useAdminRange();

  // Development-only ?demo=1 detection (impossible in production)
  const isDemo = useMemo(() => {
    if (process.env.NODE_ENV === "production") return false;
    return searchParams.get("demo") === "1";
  }, [searchParams]);

  // Analytics State
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [health, setHealth] = useState(initialHealth);
  const [auditLogs, setAuditLogs] = useState(initialAudit);
  const [settings, setSettings] = useState(initialSettings);

  // Maintenance Confirmation Modal state & active toggle lock
  const [confirmMaintenanceOpen, setConfirmMaintenanceOpen] = useState(false);
  const [maintenanceLoading, setMaintenanceLoading] = useState(false);
  const [togglingControl, setTogglingControl] = useState(null);

  // Traffic Chart visibility toggles
  const [showPageviews, setShowPageviews] = useState(true);
  const [showVisitors, setShowVisitors] = useState(true);

  // Checklist dismissal state
  const [checklistDismissed, setChecklistDismissed] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("admin-checklist-dismissed") === "true";
    } catch {
      return false;
    }
  });

  // Fetch updated analytics when range changes
  useEffect(() => {
    if (isDemo) return;
    let cancelled = false;

    async function fetchRangeAnalytics() {
      const res = await getAdminAnalyticsSummary({ range });
      if (!cancelled && res.data) {
        setAnalytics(res.data);
      }
    }

    fetchRangeAnalytics();
    return () => {
      cancelled = true;
    };
  }, [range, isDemo]);

  // "Live now" 30-second interval refresh while tab is visible (preserves active range)
  useEffect(() => {
    if (isDemo) return;

    const interval = setInterval(async () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        const res = await getAdminAnalyticsSummary({ range });
        if (res.data?.liveNow !== undefined) {
          setAnalytics((prev) => ({
            ...prev,
            liveNow: res.data.liveNow,
            topPages: res.data.topPages || prev?.topPages,
          }));
        }
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [range, isDemo]);

  // ─────────────────────────────────────────────────────────────────────────
  // Site Control Center Switches: Optimistic Updates with Rollback
  // ─────────────────────────────────────────────────────────────────────────
  const handleToggleSetting = async (key, payload, settingLabel, controlId = key) => {
    if (togglingControl === controlId) return;
    const previous = { ...settings };
    setTogglingControl(controlId);

    // Optimistically update local state
    setSettings((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || {}),
        ...payload,
      },
    }));

    try {
      const res = await updateAdminSetting(key, payload);

      if (res.error) {
        // Rollback on error
        setSettings(previous);
        toast.error(`Could not update ${settingLabel}: ${res.error}`);
      } else {
        toast.success(`${settingLabel} updated successfully.`);
        if (res.data) {
          setSettings((prev) => ({ ...prev, [key]: res.data }));
        }
        // Re-fetch audit logs to show recent action
        getAdminAudit({ page: 1, limit: 5 }).then((auditRes) => {
          if (auditRes.data) setAuditLogs(auditRes.data);
        });
      }
    } finally {
      setTogglingControl(null);
    }
  };

  const confirmEnableMaintenance = async () => {
    setMaintenanceLoading(true);
    await handleToggleSetting(
      "maintenance",
      { enabled: true, message: settings.maintenance?.message || "We are performing scheduled maintenance. Please check back shortly." },
      "Maintenance mode",
      "maintenance"
    );
    setMaintenanceLoading(false);
    setConfirmMaintenanceOpen(false);
  };

  const rangeLabel =
    range === "today" ? "Today" : range === "30d" ? "Last 30 days" : "Last 7 days";

  // ─────────────────────────────────────────────────────────────────────────
  // Derived KPIs
  // ─────────────────────────────────────────────────────────────────────────
  const publishedUnits = stats?.units?.published ?? (isDemo ? DEMO_KPI.publishedUnits : 0);
  const totalUnits =
    stats?.units?.total ??
    (((stats?.units?.published ?? 0) + (stats?.units?.draft ?? 0)) ||
      (isDemo ? DEMO_KPI.totalUnits : 0));
  const newMessages = stats?.messages?.new ?? (isDemo ? DEMO_KPI.newMessages : 0);

  const visitorsCount = isDemo
    ? DEMO_KPI.visitors
    : analytics?.totals?.visitors ?? 0;
  const pageviewsCount = isDemo
    ? DEMO_KPI.pageviews
    : analytics?.totals?.pageviews ?? 0;

  const prevVisitors = analytics?.previous?.visitors ?? 0;
  const prevPageviews = analytics?.previous?.pageviews ?? 0;

  const visitorTrend = isDemo
    ? DEMO_KPI.visitorsTrend
    : prevVisitors > 0
      ? `${((visitorsCount - prevVisitors) / prevVisitors * 100).toFixed(0)}% vs last period`
      : "+0% vs last period";

  const pageviewTrend = isDemo
    ? DEMO_KPI.pageviewsTrend
    : prevPageviews > 0
      ? `${((pageviewsCount - prevPageviews) / prevPageviews * 100).toFixed(0)}% vs last period`
      : "+0% vs last period";

  // Traffic series for Recharts
  const trafficSeries = useMemo(() => {
    if (isDemo) return DEMO_TRAFFIC_SERIES;
    if (Array.isArray(analytics?.series) && analytics.series.length > 0) {
      return analytics.series.map((item) => {
        const d = new Date(item.date);
        const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
        return {
          date: dayLabel,
          fullDate: item.date,
          pageviews: item.pageviews || 0,
          visitors: item.visitors || 0,
        };
      });
    }
    return [];
  }, [analytics, isDemo]);

  // Live Now visitors & top pages
  const liveCount = isDemo ? DEMO_LIVE_NOW.count : analytics?.liveNow ?? 0;
  const liveTopPages = useMemo(() => {
    const sourcePages = isDemo ? DEMO_LIVE_NOW.pages : analytics?.topPages || [];
    const sliced = sourcePages.slice(0, 5);
    const maxCount = Math.max(...sliced.map((p) => (isDemo ? p.count : p.views) || 0), 1);
    const totalCount =
      sliced.reduce((sum, p) => sum + ((isDemo ? p.count : p.views) || 0), 0) || 1;

    return sliced.map((p) => {
      const count = (isDemo ? p.count : p.views) || 0;
      const formatted = formatPageRoute(p.path);
      return {
        path: p.path,
        label: isDemo && p.label ? p.label : formatted.label,
        sub: formatted.sub && formatted.sub !== formatted.label ? formatted.sub : null,
        count,
        max: maxCount,
        sharePct: Math.max(1, Math.round((count / totalCount) * 100)),
      };
    });
  }, [analytics, isDemo]);

  // Needs Attention items
  const needsAttentionItems = useMemo(() => {
    if (isDemo) return DEMO_NEEDS_ATTENTION;
    const items = [];
    if (health?.unreadMessages > 0) {
      items.push({
        id: "msg",
        label: `${health.unreadMessages} unread message${health.unreadMessages > 1 ? "s" : ""}`,
        action: "Open",
        href: "/admin/messages?status=new",
        tone: "rose",
      });
    }
    if (health?.unitsWithVerify > 0) {
      items.push({
        id: "verify",
        label: `${health.unitsWithVerify} unit${health.unitsWithVerify > 1 ? "s" : ""} contain [VERIFY]`,
        action: "Review",
        href: "/admin/review",
        tone: "amber",
      });
    }
    if (health?.pendingResources > 0) {
      items.push({
        id: "files",
        label: `${health.pendingResources} file${health.pendingResources > 1 ? "s" : ""} waiting for approval`,
        action: "Approve",
        href: "/admin/review",
        tone: "blue",
      });
    }
    if (health?.publishedSubjectsWithZeroUnits > 0) {
      items.push({
        id: "emptySub",
        label: `${health.publishedSubjectsWithZeroUnits} published subject${health.publishedSubjectsWithZeroUnits > 1 ? "s" : ""} with 0 units`,
        action: "View",
        href: "/admin/subjects",
        tone: "rose",
      });
    }
    return items;
  }, [health, isDemo]);

  // Recent activity items
  const recentActivities = useMemo(() => {
    if (isDemo) return DEMO_RECENT_ACTIVITY;
    return (auditLogs || []).slice(0, 5).map((log) => ({
      id: log.id,
      text: log.summary,
      time: formatTimeAgo(log.createdAt),
      tone: log.action.includes("publish") || log.action.includes("create")
        ? "green"
        : log.action.includes("delete")
          ? "rose"
          : log.action.includes("auth") || log.action.includes("login")
            ? "violet"
            : "blue",
    }));
  }, [auditLogs, isDemo]);

  // Site Control Center unified definitions (8 balanced items with visual preview illustrations)
  const controlItems = [
    {
      id: "announcement",
      title: "Announcement bar",
      description: "Top strip for latest news & alerts",
      icon: Megaphone,
      illustration: AnnouncementPreviewIllustration,
      checked: Boolean(settings.announcement?.enabled),
      onLabel: "Live",
      offLabel: "Off",
      tone: "amber",
      href: "/admin/site/banner",
      onToggle: () =>
        handleToggleSetting(
          "announcement",
          { enabled: !settings.announcement?.enabled },
          "Announcement bar",
          "announcement"
        ),
    },
    {
      id: "noticeBoard",
      title: "Floating notice board (bottom-right)",
      description: "Floating campus posts and updates in bottom-right dock",
      icon: Pin,
      illustration: NoticeBoardPreviewIllustration,
      checked: Boolean(settings.pageFlags?.noticeBoard ?? true),
      onLabel: "Live",
      offLabel: "Hidden",
      tone: "orange",
      href: "/admin/notices",
      onToggle: () =>
        handleToggleSetting(
          "pageFlags",
          { noticeBoard: !(settings.pageFlags?.noticeBoard ?? true) },
          "Floating notice board (bottom-right)",
          "noticeBoard"
        ),
    },
    {
      id: "community",
      title: "Community page",
      description: "Student preview and waitlist",
      icon: Users,
      illustration: CommunityPreviewIllustration,
      checked: Boolean(settings.pageFlags?.community ?? true),
      onLabel: "Visible",
      offLabel: "Hidden",
      tone: "violet",
      href: "/admin/site/pages",
      onToggle: () =>
        handleToggleSetting(
          "pageFlags",
          { community: !(settings.pageFlags?.community ?? true) },
          "Community page",
          "community"
        ),
    },
    {
      id: "support",
      title: "Support page",
      description: "Buy us a book contribution page",
      icon: Heart,
      illustration: SupportPreviewIllustration,
      checked: Boolean(settings.pageFlags?.support ?? false),
      onLabel: "Visible",
      offLabel: "Hidden",
      tone: "emerald",
      href: "/admin/site/pages",
      onToggle: () =>
        handleToggleSetting(
          "pageFlags",
          { support: !(settings.pageFlags?.support ?? false) },
          "Support page",
          "support"
        ),
    },
    {
      id: "results",
      title: "Results portal",
      description: "University results & coming soon",
      icon: Award,
      illustration: ResultsPortalPreviewIllustration,
      checked: Boolean(settings.pageFlags?.results ?? true),
      onLabel: "Visible",
      offLabel: "Hidden",
      tone: "blue",
      href: "/admin/site/pages",
      onToggle: () =>
        handleToggleSetting(
          "pageFlags",
          { results: !(settings.pageFlags?.results ?? true) },
          "Results portal",
          "results"
        ),
    },
    {
      id: "contactForms",
      title: "Contact forms",
      description: "Student messages and note requests",
      icon: Mail,
      illustration: ContactFormsPreviewIllustration,
      checked: Boolean(settings.featureFlags?.contactFormEnabled ?? true),
      onLabel: "Open",
      offLabel: "Closed",
      tone: "blue",
      href: "/admin/messages",
      onToggle: () =>
        handleToggleSetting(
          "featureFlags",
          {
            contactFormEnabled: !(settings.featureFlags?.contactFormEnabled ?? true),
            requestFormEnabled: !(settings.featureFlags?.contactFormEnabled ?? true),
          },
          "Contact forms",
          "contactForms"
        ),
    },
    {
      id: "analytics",
      title: "Analytics",
      description: "Cookie-free student visit counting",
      icon: BarChart3,
      illustration: AnalyticsPreviewIllustration,
      checked: Boolean(settings.featureFlags?.analyticsEnabled ?? true),
      onLabel: "On",
      offLabel: "Off",
      tone: "emerald",
      href: "/admin/analytics",
      onToggle: () =>
        handleToggleSetting(
          "featureFlags",
          { analyticsEnabled: !(settings.featureFlags?.analyticsEnabled ?? true) },
          "Analytics collection",
          "analytics"
        ),
    },
    {
      id: "maintenance",
      title: "Maintenance mode",
      description: "Shows a \"be right back\" screen",
      icon: AlertTriangle,
      illustration: MaintenancePreviewIllustration,
      checked: Boolean(settings.maintenance?.enabled),
      onLabel: "ACTIVE",
      offLabel: "Off",
      isDanger: true,
      href: "/admin/settings",
      onToggle: () => {
        if (!settings.maintenance?.enabled) {
          setConfirmMaintenanceOpen(true);
        } else {
          handleToggleSetting("maintenance", { enabled: false }, "Maintenance mode", "maintenance");
        }
      },
    },
  ];

  const activeModulesCount = controlItems.filter((c) => !c.isDanger && c.checked).length;
  const maintenanceActive = Boolean(settings.maintenance?.enabled);

  // Checklist completion
  const checklistSteps = [
    { label: "Publish curriculum subjects", done: (stats?.subjects?.published || 0) > 0 },
    { label: "Review units for [VERIFY] tags", done: (health?.unitsWithVerify || 0) === 0 },
    { label: "Moderate pending study resources", done: (health?.pendingResources || 0) === 0 },
    { label: "Enable site announcement or notice board", done: Boolean(settings.announcement?.enabled || settings.pageFlags?.noticeBoard) },
  ];
  const completedSteps = checklistSteps.filter((s) => s.done).length;
  const isChecklistComplete = completedSteps === checklistSteps.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Maintenance Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmMaintenanceOpen}
        onClose={() => setConfirmMaintenanceOpen(false)}
        onConfirm={confirmEnableMaintenance}
        title="Enable Maintenance Mode?"
        message="When maintenance mode is active, public visitors will receive a friendly 503 'Be right back' page. The Admin Control Center and API remain accessible."
        confirmLabel="Enable Maintenance"
        danger={true}
        loading={maintenanceLoading}
      />

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 1. GREETING BAND & QUICK ACTIONS                                    */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Good day, {admin?.name || "Admin"}
            </h2>
            {isDemo && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                Design preview with sample data
              </span>
            )}
          </div>
          <p className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
            Overview of student engagement, platform health, and live site controls.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin/subjects/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600 text-white dark:text-slate-950 text-xs font-semibold transition-colors shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New subject</span>
          </Link>
          <Link
            href="/admin/resources"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-2xs"
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>Upload resource</span>
          </Link>
          <Link
            href="/admin/notices"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-2xs"
          >
            <Bell className="w-3.5 h-3.5 text-amber-600" />
            <span>New notice</span>
          </Link>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 2. KPI CARDS (Visitors, Page views, Published units, New messages)  */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Visitors */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs admin-card-hover flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center shrink-0">
                <Users className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Visitors</span>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-300 dark:text-slate-600" />
          </div>
          <div className="my-2.5">
            <div className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
              {visitorsCount.toLocaleString()}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <span>↑</span>
              <span>{visitorTrend}</span>
            </p>
            <Sparkline data={[120, 140, 135, 170, 160, 210, 240]} color="#2563EB" />
          </div>
        </div>

        {/* Page views */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs admin-card-hover flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center shrink-0">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Page views</span>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-300 dark:text-slate-600" />
          </div>
          <div className="my-2.5">
            <div className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
              {pageviewsCount.toLocaleString()}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <span>↑</span>
              <span>{pageviewTrend}</span>
            </p>
            <Sparkline data={[380, 420, 390, 510, 620, 780, 920]} color="#D97706" />
          </div>
        </div>

        {/* Published units */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs admin-card-hover flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-600 flex items-center justify-center shrink-0">
                <CheckSquare className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Published units</span>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-300 dark:text-slate-600" />
          </div>
          <div className="my-2.5">
            <div className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
              {publishedUnits}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-normal text-slate-500 dark:text-slate-400">
              of {totalUnits} total
            </p>
            <Sparkline data={[140, 160, 180, 195, 205, 210, 212]} color="#EA580C" />
          </div>
        </div>

        {/* New messages */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs admin-card-hover flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center shrink-0">
                <Mail className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">New messages</span>
            </div>
            <MoreVertical className="w-4 h-4 text-slate-300 dark:text-slate-600" />
          </div>
          <div className="my-2.5">
            <div className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
              {newMessages}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className={`text-xs font-medium ${newMessages > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
              {newMessages > 0 ? "Unread" : "All answered"}
            </p>
            <Sparkline data={[4, 3, 5, 2, 6, 3, newMessages]} color="#059669" />
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 3. OVERVIEW / TRAFFIC AREA CHART WITH LEGEND TOGGLES                */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Overview</h3>
            <p className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
              Daily student page views and unique visitor trends.
            </p>
          </div>

          {/* Legend toggles */}
          <div className="flex items-center gap-4 text-xs select-none">
            <button
              type="button"
              onClick={() => setShowPageviews((v) => !v)}
              className={`flex items-center gap-1.5 transition-opacity cursor-pointer ${
                showPageviews ? "opacity-100 font-semibold" : "opacity-40 font-normal"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
              <span className="text-slate-800 dark:text-white">Page views</span>
            </button>
            <button
              type="button"
              onClick={() => setShowVisitors((v) => !v)}
              className={`flex items-center gap-1.5 transition-opacity cursor-pointer ${
                showVisitors ? "opacity-100 font-semibold" : "opacity-40 font-normal"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
              <span className="text-slate-800 dark:text-white">Visitors</span>
            </button>
          </div>
        </div>

        {trafficSeries.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            <BarChart3 className="w-8 h-8 text-slate-400 mb-2" />
            <p className="text-xs font-bold text-slate-900 dark:text-white">No traffic data recorded</p>
            <p className="text-xs font-normal text-slate-500 dark:text-slate-400 max-w-sm mt-0.5">
              Page views and reader metrics will populate here automatically as students browse curriculum notes.
            </p>
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPageviews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fontWeight: 400, fill: resolvedTheme === "dark" ? "#94A3B8" : "#64748B" }}
                  axisLine={{ stroke: resolvedTheme === "dark" ? "#1E293B" : "#F1F5F9" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fontWeight: 400, fill: resolvedTheme === "dark" ? "#94A3B8" : "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xl text-xs space-y-1.5">
                          <p className="font-medium text-slate-500 dark:text-slate-400">{label}</p>
                          {payload.map((item) => (
                            <div key={item.name} className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: item.color }}
                              />
                              <span className="text-slate-500 dark:text-slate-400 capitalize">
                                {item.name}:
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {item.value.toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                {showPageviews && (
                  <Area
                    type="monotone"
                    dataKey="pageviews"
                    name="page views"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorPageviews)"
                  />
                )}
                {showVisitors && (
                  <Area
                    type="monotone"
                    dataKey="visitors"
                    name="visitors"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorVisitors)"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 4. LIVE PULSE & TOP PAGES (Split 4 / 8 Bento Card)                  */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Real-time 5-Minute Visitor Pulse */}
          <div className="lg:col-span-4 p-5 sm:p-6 bg-slate-50/70 dark:bg-slate-900/40 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  {liveCount > 0 ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </>
                  ) : (
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500/70" />
                  )}
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                  Live now
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                <Clock className="w-3 h-3" aria-hidden="true" />
                Last 5 min
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">
                  {liveCount}
                </span>
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  {liveCount === 1 ? "active visitor" : "active visitors"}
                </span>
              </div>
              <p className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {liveCount > 0
                  ? "Students actively reading notes or browsing resources."
                  : "Quiet window right now. Live counter refreshes automatically every 30s."}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-slate-800 text-[11px]">
              <span className="text-slate-500 dark:text-slate-400 font-normal">
                Analytics collector
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  (settings.featureFlags?.analyticsEnabled ?? true)
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    (settings.featureFlags?.analyticsEnabled ?? true)
                      ? "bg-emerald-500"
                      : "bg-slate-400"
                  }`}
                />
                {(settings.featureFlags?.analyticsEnabled ?? true) ? "Active" : "Paused"}
              </span>
            </div>
          </div>

          {/* Right Panel: Top Pages for Selected Period */}
          <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Top pages
                </h3>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {rangeLabel}
                </span>
              </div>
              <Link
                href="/admin/analytics"
                className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 transition-colors"
              >
                <span>Full report</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            {liveTopPages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-6 text-center rounded-xl bg-slate-50/70 dark:bg-slate-800/30 border border-dashed border-slate-200 dark:border-slate-700/70">
                <Activity className="w-6 h-6 text-slate-400 mb-1.5" aria-hidden="true" />
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  No page views recorded in this period
                </p>
                <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                  Popular routes will rank here as traffic comes in.
                </p>
              </div>
            ) : (
              <div className="space-y-3 my-auto">
                {liveTopPages.map((page, idx) => {
                  const barColors = [
                    "bg-blue-500",
                    "bg-emerald-500",
                    "bg-orange-500",
                    "bg-violet-500",
                    "bg-amber-500",
                  ];
                  const barColor = barColors[idx % barColors.length];
                  const pct = Math.min(100, Math.round((page.count / page.max) * 100));

                  return (
                    <div
                      key={page.path}
                      className="flex items-center gap-3 sm:gap-4 text-xs"
                    >
                      <span className="w-5 text-[11px] font-mono text-slate-400 dark:text-slate-500 shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      <div className="w-32 sm:w-48 min-w-0 shrink-0">
                        <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {page.label}
                        </p>
                        {page.sub && (
                          <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500 truncate">
                            {page.sub}
                          </p>
                        )}
                      </div>

                      <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden min-w-[60px]">
                        <div
                          className={`h-full rounded-full ${barColor} transition-all duration-500`}
                          style={{
                            width: `${pct}%`,
                            minWidth: page.count > 0 ? "6px" : "0px",
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 w-20 shrink-0 tabular-nums">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {page.count.toLocaleString()}
                        </span>
                        <span className="text-[11px] font-normal text-slate-400 dark:text-slate-500 w-8 text-right">
                          {page.sharePct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 5. SITE CONTROL CENTER (Feature Visual Cards Grid)                  */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        {/* Card Header */}
        <div className="px-5 py-4 sm:px-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Site Control Center
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {activeModulesCount} of 7 active
              </span>
              {maintenanceActive && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  Maintenance mode ON
                </span>
              )}
            </div>
            <p className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
              Switch parts of your site on or off. Each card previews how the feature appears to students.
            </p>
          </div>

          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors shrink-0 self-start sm:self-center"
          >
            <span>All settings</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* 2-Column Responsive Feature Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/30">
          {controlItems.map((item) => {
            const Icon = item.icon;
            const Illustration = item.illustration;
            const isSaving = togglingControl === item.id;

            const cardBorder =
              item.isDanger && item.checked
                ? "border-rose-300 dark:border-rose-800/80 bg-rose-50/50 dark:bg-rose-950/20"
                : item.checked
                  ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]"
                  : "border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40 opacity-85 hover:opacity-100";

            return (
              <div
                key={item.id}
                className={`p-4 sm:p-4.5 rounded-2xl border flex flex-col justify-between gap-4 transition-all duration-200 shadow-2xs hover:shadow-xs hover:border-slate-300 dark:hover:border-slate-700 ${cardBorder}`}
              >
                {/* Top: Feature Thumbnail Preview + Title & Status */}
                <div className="flex items-start gap-3.5 min-w-0">
                  {/* Visual Preview Illustration */}
                  <div className="w-16 h-12 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                    {Illustration ? (
                      <Illustration className="w-full h-full object-contain" />
                    ) : (
                      <Icon className="w-6 h-6 text-slate-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
                        {item.title}
                      </h4>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                          item.isDanger && item.checked
                            ? "bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300"
                            : item.checked
                              ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40"
                              : "bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/60"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.isDanger && item.checked
                              ? "bg-rose-500 animate-pulse"
                              : item.checked
                                ? "bg-emerald-500"
                                : "bg-slate-400 dark:bg-slate-500"
                          }`}
                        />
                        {item.checked ? item.onLabel : item.offLabel}
                      </span>
                    </div>
                    <p className="text-xs font-normal text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Bottom: Manage deep link + Accessible Switch */}
                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-orange-600 dark:text-slate-400 dark:hover:text-orange-400 transition-colors"
                    title={`Configure ${item.title}`}
                  >
                    <span>Manage page</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {item.checked ? "Enabled" : "Disabled"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.checked}
                      aria-label={`Toggle ${item.title}`}
                      disabled={isSaving}
                      onClick={item.onToggle}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827] disabled:opacity-60 disabled:cursor-wait ${
                        item.isDanger
                          ? item.checked
                            ? "bg-rose-600"
                            : "bg-slate-200 dark:bg-slate-700"
                          : item.checked
                            ? "bg-emerald-500"
                            : "bg-slate-200 dark:bg-slate-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                          item.checked ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 6. NEEDS ATTENTION & RECENT ACTIVITY                                */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Needs attention */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Needs attention
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                  needsAttentionItems.length === 0
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400"
                    : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
                }`}
              >
                {needsAttentionItems.length === 0
                  ? "Healthy"
                  : `${needsAttentionItems.length} ${needsAttentionItems.length === 1 ? "item" : "items"}`}
              </span>
            </div>

            <div className="space-y-2">
              {needsAttentionItems.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 rounded-xl bg-slate-50/70 dark:bg-slate-800/30 border border-dashed border-slate-200 dark:border-slate-700/70">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-1.5" />
                  <p className="font-semibold text-slate-900 dark:text-white">
                    All systems healthy
                  </p>
                  <p className="mt-0.5 font-normal">
                    No unread alerts, pending files, or [VERIFY] flags detected.
                  </p>
                </div>
              ) : (
                needsAttentionItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          item.tone === "rose"
                            ? "bg-rose-500"
                            : item.tone === "amber"
                              ? "bg-amber-500"
                              : "bg-blue-600"
                        }`}
                      />
                      <span className="text-xs font-normal text-slate-700 dark:text-slate-300 truncate">
                        {item.label}
                      </span>
                    </div>
                    <Link
                      href={item.href}
                      className="px-3 py-1 text-xs font-medium rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-2xs transition-colors shrink-0"
                    >
                      {item.action}
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent activity */}
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recent activity
              </h3>
              <Link
                href="/admin/activity"
                className="text-xs font-medium text-orange-600 dark:text-orange-400 hover:text-orange-700"
              >
                View all →
              </Link>
            </div>

            <div className="space-y-1">
              {recentActivities.length === 0 ? (
                <p className="text-xs font-normal text-slate-500 dark:text-slate-400 py-6 text-center rounded-xl bg-slate-50/70 dark:bg-slate-800/30 border border-dashed border-slate-200 dark:border-slate-700/70">
                  No recent admin actions recorded.
                </p>
              ) : (
                recentActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-3 text-xs py-2.5 border-b border-slate-100 dark:border-slate-800/80 last:border-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          act.tone === "green"
                            ? "bg-emerald-500"
                            : act.tone === "rose"
                              ? "bg-rose-500"
                              : act.tone === "violet"
                                ? "bg-purple-500"
                                : "bg-blue-600"
                        }`}
                      />
                      <span className="font-normal text-slate-700 dark:text-slate-300 truncate">
                        {act.text}
                      </span>
                    </div>
                    <span className="text-[11px] font-normal font-mono text-slate-400 dark:text-slate-500 shrink-0">
                      {act.time}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* 7. GETTING STARTED CHECKLIST (Hides when complete or dismissed)     */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {!checklistDismissed && !isChecklistComplete && (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-start justify-between gap-3 mb-3.5">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Getting started checklist</span>
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                  {completedSteps} of {checklistSteps.length} done
                </span>
              </div>
              <p className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                Complete these initial actions to ensure a seamless student experience.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setChecklistDismissed(true);
                try {
                  localStorage.setItem("admin-checklist-dismissed", "true");
                } catch { }
              }}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg cursor-pointer"
              title="Dismiss checklist"
            >
              <X className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3.5 border-t border-slate-100 dark:border-slate-800">
            {checklistSteps.map((step, i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60"
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    step.done
                      ? "bg-emerald-600 text-white"
                      : "border-2 border-slate-300 dark:border-slate-600"
                  }`}
                >
                  {step.done && <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />}
                </div>
                <span
                  className={`text-xs ${
                    step.done
                      ? "line-through text-slate-400 dark:text-slate-500 font-normal"
                      : "font-normal text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
