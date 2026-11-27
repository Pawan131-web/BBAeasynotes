"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
} from "recharts";
import {
  getAdminAnalyticsSummary,
  getAdminAnalyticsFunnel,
  getAdminAnalyticsHeatmap,
  getAdminAnalyticsSearches,
  getAdminAnalyticsTopUnits,
  getAdminAnalyticsResourceClicks,
} from "@/lib/adminApi";
import StatCard from "@/components/admin/ui/StatCard";
import AnalyticsAreaChart from "@/components/admin/AnalyticsAreaChart";
import EmptyState from "@/components/admin/ui/EmptyState";
import ErrorState from "@/components/admin/ui/ErrorState";
import Badge from "@/components/admin/ui/Badge";
import Switch from "@/components/admin/ui/Switch";
import { useToast } from "@/components/admin/Toast";
import { useAdminTheme } from "@/components/admin/ThemeContext";
import {
  Users,
  Eye,
  FileText,
  Search,
  Download,
  RefreshCw,
  Smartphone,
  Laptop,
  Tablet,
  HelpCircle,
  Globe,
  BookOpen,
  ExternalLink,
  Info,
  Calendar,
  Layers,
  Flame,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  PlusCircle,
  Clock,
  Sparkles,
  PieChart as PieIcon,
  CheckCircle2,
} from "lucide-react";

const RANGE_OPTIONS = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
];

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatHourLabel(h) {
  if (h === 0) return "12 AM";
  if (h === 12) return "12 PM";
  return h > 12 ? `${h - 12} PM` : `${h} AM`;
}

function formatPercentChange(current = 0, previous = 0) {
  if (previous === 0) {
    if (current === 0) return { change: "0%", trend: "neutral" };
    return { change: "+100%", trend: "up" };
  }
  const diff = current - previous;
  const pct = Math.round((diff / previous) * 100);
  if (pct > 0) return { change: `+${pct}%`, trend: "up" };
  if (pct < 0) return { change: `${pct}%`, trend: "down" };
  return { change: "0%", trend: "neutral" };
}

/**
 * Universal browser-side CSV exporter.
 */
function exportCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const s = String(val ?? "").replace(/"/g, '""');
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s}"` : s;
  };

  const csvContent = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function AdminAnalyticsClient() {
  const toast = useToast();
  const { resolvedTheme } = useAdminTheme();
  const isDark = resolvedTheme === "dark";

  const [range, setRange] = useState("7d");
  const [comparePrevious, setComparePrevious] = useState(true);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // API datasets
  const [summaryData, setSummaryData] = useState(null);
  const [funnelData, setFunnelData] = useState(null);
  const [heatmapData, setHeatmapData] = useState([]);
  const [searchesData, setSearchesData] = useState([]);
  const [topUnitsData, setTopUnitsData] = useState([]);
  const [resourceClicksData, setResourceClicksData] = useState([]);

  // Active hover tooltip for heatmap cell
  const [hoveredCell, setHoveredCell] = useState(null);

  // Fetch all analytics datasets in parallel
  const fetchAllAnalytics = useCallback(
    async (targetRange, isBackground = false) => {
      if (!isBackground) setLoading(true);
      else setRefreshing(true);
      setError(null);

      try {
        const [
          sumRes,
          funRes,
          heatRes,
          searchRes,
          unitsRes,
          clicksRes,
        ] = await Promise.all([
          getAdminAnalyticsSummary({ range: targetRange }),
          getAdminAnalyticsFunnel({ range: targetRange }),
          getAdminAnalyticsHeatmap({ range: targetRange }),
          getAdminAnalyticsSearches({ range: targetRange }),
          getAdminAnalyticsTopUnits({ range: targetRange }),
          getAdminAnalyticsResourceClicks({ range: targetRange }),
        ]);

        if (sumRes.error) {
          throw new Error(sumRes.error);
        }

        setSummaryData(sumRes.data || null);
        setFunnelData(funRes.data || { home: 0, notes: 0, subject: 0, reader: 0 });
        setHeatmapData(Array.isArray(heatRes.data) ? heatRes.data : []);
        setSearchesData(Array.isArray(searchRes.data) ? searchRes.data : []);
        setTopUnitsData(Array.isArray(unitsRes.data) ? unitsRes.data : []);
        setResourceClicksData(Array.isArray(clicksRes.data) ? clicksRes.data : []);
      } catch (err) {
        setError(err.message || "Failed to load analytics");
        if (isBackground) toast.error(err.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast]
  );

  // Load when range changes
  useEffect(() => {
    fetchAllAnalytics(range);
  }, [range, fetchAllAnalytics]);

  // Derived Summary data
  const totals = summaryData?.totals || { pageviews: 0, visitors: 0, resourceClicks: 0, searches: 0 };
  const previous = summaryData?.previous || { pageviews: 0, visitors: 0, resourceClicks: 0, searches: 0 };
  const series = summaryData?.series || [];
  const topPages = summaryData?.topPages || [];
  const topSubjects = summaryData?.topSubjects || [];
  const topReferrers = summaryData?.topReferrers || [];
  const devices = summaryData?.devices || { mobile: 0, tablet: 0, desktop: 0, unknown: 0 };
  const topResources = summaryData?.topResources || [];
  const liveNow = summaryData?.liveNow ?? 0;

  // Percentage calculations
  const visitorsChange = useMemo(() => formatPercentChange(totals.visitors, previous.visitors), [totals.visitors, previous.visitors]);
  const pageviewsChange = useMemo(() => formatPercentChange(totals.pageviews, previous.pageviews), [totals.pageviews, previous.pageviews]);
  const clicksChange = useMemo(() => formatPercentChange(totals.resourceClicks, previous.resourceClicks), [totals.resourceClicks, previous.resourceClicks]);
  const searchesChange = useMemo(() => formatPercentChange(totals.searches, previous.searches), [totals.searches, previous.searches]);

  const visitorsSpark = useMemo(() => series.map((s) => s.visitors), [series]);
  const pageviewsSpark = useMemo(() => series.map((s) => s.pageviews), [series]);

  // Max bounds for horizontal bars
  const maxPageViews = useMemo(() => Math.max(1, ...topPages.map((p) => p.views || 0)), [topPages]);
  const maxSubjectViews = useMemo(() => Math.max(1, ...topSubjects.map((s) => s.views || 0)), [topSubjects]);
  const maxUnitViews = useMemo(() => Math.max(1, ...topUnitsData.map((u) => u.views || 0)), [topUnitsData]);
  const maxReferrerViews = useMemo(() => Math.max(1, ...topReferrers.map((r) => r.count || 0)), [topReferrers]);
  const maxResourceClicks = useMemo(() => Math.max(1, ...topResources.map((r) => r.clicks || 0)), [topResources]);

  // Zero results searches list
  const zeroResultsSearches = useMemo(() => {
    return searchesData.filter((s) => (s.zeroCount || 0) > 0);
  }, [searchesData]);

  // Device calculations for donut
  const totalDeviceCount = useMemo(() => {
    return (devices.mobile || 0) + (devices.desktop || 0) + (devices.tablet || 0) + (devices.unknown || 0);
  }, [devices]);

  const deviceChartData = useMemo(() => {
    if (totalDeviceCount === 0) return [];
    return [
      { name: "Mobile", value: devices.mobile || 0, color: "#2563EB" },
      { name: "Desktop", value: devices.desktop || 0, color: "#10B981" },
      { name: "Tablet", value: devices.tablet || 0, color: "#F59E0B" },
      { name: "Unknown", value: devices.unknown || 0, color: "#94A3B8" },
    ].filter((d) => d.value > 0);
  }, [devices, totalDeviceCount]);

  // Funnel calculations
  // Student Journey Funnel metrics & plain-English educational context
  const { funnelSteps, funnelInsight, overallCompletion, totalJourneyVisits } = useMemo(() => {
    const homeCount = funnelData?.home || 0;
    const notesCount = funnelData?.notes || 0;
    const subjectCount = funnelData?.subject || 0;
    const readerCount = funnelData?.reader || 0;

    const totalTraffic = homeCount + notesCount + subjectCount + readerCount;
    const maxCount = Math.max(homeCount, notesCount, subjectCount, readerCount, 1);
    const hasAnyTraffic = totalTraffic > 0;

    const stages = [
      {
        id: "home",
        stepNumber: 1,
        label: "Home Discovery",
        subtitle: "Landed on main homepage",
        path: "/",
        visitors: homeCount,
        icon: Globe,
        color: "text-blue-600 dark:text-blue-400",
        badgeBg: "bg-blue-600 text-white",
        tintClass: "bg-blue-50/70 dark:bg-blue-950/20 border-blue-200/70 dark:border-blue-900/50",
        barClass: "bg-blue-500",
      },
      {
        id: "notes",
        stepNumber: 2,
        label: "Curriculum Library",
        subtitle: "Browsed subjects & semesters",
        path: "/notes",
        visitors: notesCount,
        icon: BookOpen,
        badgeBg: "bg-indigo-600 text-white",
        tintClass: "bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-200/70 dark:border-indigo-900/50",
        barClass: "bg-indigo-500",
      },
      {
        id: "subject",
        stepNumber: 3,
        label: "Subject Syllabus",
        subtitle: "Opened units & past questions",
        path: "/notes/:slug",
        visitors: subjectCount,
        icon: FileText,
        badgeBg: "bg-violet-600 text-white",
        tintClass: "bg-violet-50/70 dark:bg-violet-950/20 border-violet-200/70 dark:border-violet-900/50",
        barClass: "bg-violet-500",
      },
      {
        id: "reader",
        stepNumber: 4,
        label: "Chapter Reader",
        subtitle: "Deep study & chapter notes reading",
        path: "/notes/:slug/read",
        visitors: readerCount,
        icon: Sparkles,
        badgeBg: "bg-emerald-600 text-white",
        tintClass: "bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/50",
        barClass: "bg-emerald-500",
      },
    ];

    const computed = stages.map((stage, idx) => {
      const shareOfTotal = totalTraffic > 0 ? Math.round((stage.visitors / totalTraffic) * 100) : 0;
      const barWidth = stage.visitors > 0 ? Math.max(8, Math.round((stage.visitors / maxCount) * 100)) : 0;
      const prev = idx > 0 ? stages[idx - 1] : null;

      let transitionText = null;
      let transitionTone = "neutral";
      if (idx > 0) {
        if (stage.visitors > 0 && prev.visitors === 0) {
          transitionText = "Direct entry via search or bookmark";
          transitionTone = "info";
        } else if (stage.visitors > 0 && prev.visitors > 0) {
          const retention = Math.min(100, Math.round((stage.visitors / prev.visitors) * 100));
          transitionText = `${retention}% progression rate`;
          transitionTone = retention >= 50 ? "good" : "neutral";
        } else if (stage.visitors === 0 && prev.visitors > 0) {
          transitionText = "Students paused before this step";
          transitionTone = "neutral";
        }
      }

      return {
        ...stage,
        barWidth,
        shareText: totalTraffic > 0 ? `${shareOfTotal}% of study sessions` : "No visits yet",
        transitionText,
        transitionTone,
      };
    });

    let insight = "No student journey visits recorded in this period.";
    if (hasAnyTraffic) {
      if (notesCount > homeCount && homeCount === 0) {
        insight = "High direct search intent: BBA students are jumping straight into the Notes Library via Google or direct links rather than the homepage.";
      } else if (readerCount > 0) {
        insight = `${readerCount} student${readerCount === 1 ? "" : "s"} actively opened chapter notes to study in this period.`;
      } else {
        insight = "Students are browsing curriculum catalogs and subject overviews.";
      }
    }

    const completion = totalTraffic > 0 && readerCount > 0
      ? `${Math.round((readerCount / totalTraffic) * 100)}% reader rate`
      : hasAnyTraffic
        ? "Catalog browsing"
        : "No traffic";

    return {
      funnelSteps: computed,
      funnelInsight: insight,
      overallCompletion: completion,
      totalJourneyVisits: totalTraffic,
    };
  }, [funnelData]);

  // Heatmap calculations
  const heatmapMatrix = useMemo(() => {
    const matrix = Array.from({ length: 7 }, () => Array(24).fill(0));
    let maxV = 1;
    heatmapData.forEach((item) => {
      if (item.weekday >= 0 && item.weekday < 7 && item.hour >= 0 && item.hour < 24) {
        matrix[item.weekday][item.hour] = item.views || 0;
        if (item.views > maxV) maxV = item.views;
      }
    });
    return { matrix, maxV };
  }, [heatmapData]);

  // =========================================================================
  // CSV Handlers
  // =========================================================================

  const handleExportSeries = () => {
    exportCSV(
      `traffic-series-${range}.csv`,
      ["Date (NPT)", "Page Views", "Unique Visitors"],
      series.map((s) => [s.date, s.pageviews || 0, s.visitors || 0])
    );
    toast.show({ type: "success", title: "Exported", message: "Traffic series CSV downloaded." });
  };

  const handleExportFunnel = () => {
    exportCSV(
      `funnel-stats-${range}.csv`,
      ["Stage", "Description", "Path", "Visitors", "Share", "Step Transition"],
      funnelSteps.map((s) => [s.label, s.subtitle, s.path, s.visitors, s.shareText, s.transitionText || "Entry"])
    );
    toast.show({ type: "success", title: "Exported", message: "Funnel stages CSV downloaded." });
  };

  const handleExportHeatmap = () => {
    const rows = [];
    for (let w = 0; w < 7; w++) {
      for (let h = 0; h < 24; h++) {
        rows.push([WEEKDAY_NAMES[w], formatHourLabel(h), heatmapMatrix.matrix[w][h]]);
      }
    }
    exportCSV(`peak-hours-heatmap-${range}.csv`, ["Weekday", "Hour (NPT)", "Page Views"], rows);
    toast.show({ type: "success", title: "Exported", message: "Peak-hours heatmap CSV downloaded." });
  };

  const handleExportTopPages = () => {
    exportCSV(
      `top-pages-${range}.csv`,
      ["Path", "Views"],
      topPages.map((p) => [p.path, p.views])
    );
    toast.show({ type: "success", title: "Exported", message: "Top pages CSV downloaded." });
  };

  const handleExportTopSubjects = () => {
    exportCSV(
      `top-subjects-${range}.csv`,
      ["Subject Name", "Slug", "Views"],
      topSubjects.map((s) => [s.name, s.slug, s.views])
    );
    toast.show({ type: "success", title: "Exported", message: "Top subjects CSV downloaded." });
  };

  const handleExportTopUnits = () => {
    exportCSV(
      `top-units-${range}.csv`,
      ["Subject", "Unit Number", "Views", "Slug"],
      topUnitsData.map((u) => [u.subject, u.unitNumber, u.views, u.subjectSlug])
    );
    toast.show({ type: "success", title: "Exported", message: "Top units CSV downloaded." });
  };

  const handleExportReferrers = () => {
    exportCSV(
      `referrers-${range}.csv`,
      ["Host", "Views"],
      topReferrers.map((r) => [r.host, r.count])
    );
    toast.show({ type: "success", title: "Exported", message: "Referrers CSV downloaded." });
  };

  const handleExportResources = () => {
    exportCSV(
      `top-resources-${range}.csv`,
      ["Title", "Subject", "Clicks"],
      topResources.map((r) => [r.title, r.subjectName, r.clicks])
    );
    toast.show({ type: "success", title: "Exported", message: "Resource clicks CSV downloaded." });
  };

  const handleExportZeroSearches = () => {
    exportCSV(
      `unserved-searches-${range}.csv`,
      ["Query", "Zero Results Count", "Total Searches", "Zero Result Rate %"],
      zeroResultsSearches.map((s) => [
        s.label,
        s.zeroCount || 0,
        s.count || 0,
        Math.round(((s.zeroCount || 0) / (s.count || 1)) * 100),
      ])
    );
    toast.show({ type: "success", title: "Exported", message: "Zero searches CSV downloaded." });
  };

  return (
    <div className="space-y-6 pb-24">
      {/* 1. Top Bar: Range Selector, Compare Toggle, Live Now */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
              Analytics & Intelligence
            </h1>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{liveNow} live now</span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[var(--admin-text-muted)] mt-1">
            Privacy-first insights into student traffic, reader funnels, peak hours, and search demand.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Compare toggle */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-card-bg)]">
            <span className="text-xs font-medium text-[var(--admin-text-muted)]">
              Compare previous
            </span>
            <Switch
              checked={comparePrevious}
              onChange={setComparePrevious}
              label="Compare against previous period"
            />
          </div>

          {/* Range pills */}
          <div className="inline-flex rounded-lg bg-[var(--admin-bg-muted)] p-1 border border-[var(--admin-border)]">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition cursor-pointer ${
                  range === opt.id
                    ? "bg-[var(--admin-card-bg)] text-[var(--admin-navy)] dark:text-[var(--admin-yellow)] shadow-xs"
                    : "text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Refresh button */}
          <button
            type="button"
            onClick={() => fetchAllAnalytics(range, true)}
            disabled={loading || refreshing}
            aria-label="Refresh analytics data"
            className="p-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-card-bg)] text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)] transition disabled:opacity-50 cursor-pointer"
            title="Refresh metrics"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]" : ""}`} />
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && !loading && (
        <ErrorState
          title="Failed to load analytics"
          message={error}
          onRetry={() => fetchAllAnalytics(range)}
        />
      )}

      {/* 2. KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Visitors"
          value={loading ? null : totals.visitors.toLocaleString()}
          subtext={comparePrevious ? `vs prev period (${previous.visitors.toLocaleString()})` : "Total visitors"}
          change={comparePrevious ? visitorsChange.change : undefined}
          trend={comparePrevious ? visitorsChange.trend : "neutral"}
          icon={Users}
          sparkline={visitorsSpark}
          loading={loading}
        />
        <StatCard
          title="Page Views"
          value={loading ? null : totals.pageviews.toLocaleString()}
          subtext={comparePrevious ? `vs prev period (${previous.pageviews.toLocaleString()})` : "Total views"}
          change={comparePrevious ? pageviewsChange.change : undefined}
          trend={comparePrevious ? pageviewsChange.trend : "neutral"}
          icon={Eye}
          sparkline={pageviewsSpark}
          loading={loading}
        />
        <StatCard
          title="Resource Clicks"
          value={loading ? null : totals.resourceClicks.toLocaleString()}
          subtext={comparePrevious ? `vs prev period (${previous.resourceClicks.toLocaleString()})` : "Syllabus & question downloads"}
          change={comparePrevious ? clicksChange.change : undefined}
          trend={comparePrevious ? clicksChange.trend : "neutral"}
          icon={FileText}
          loading={loading}
        />
        <StatCard
          title="Searches"
          value={loading ? null : totals.searches.toLocaleString()}
          subtext={comparePrevious ? `vs prev period (${previous.searches.toLocaleString()})` : "Keywords queries"}
          change={comparePrevious ? searchesChange.change : undefined}
          trend={comparePrevious ? searchesChange.trend : "neutral"}
          icon={Search}
          loading={loading}
        />
      </div>

      {/* 3. Traffic Area Chart */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 sm:p-6 shadow-[var(--admin-shadow-card)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[var(--admin-border)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--admin-text-main)]">
              Daily Traffic Activity
            </h2>
            <p className="text-xs text-[var(--admin-text-muted)]">
              Daily page views and unique visitors in Nepal Standard Time (NPT).
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportSeries}
            disabled={loading || !series.length}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-[var(--admin-border)] hover:bg-[var(--admin-bg-muted)] text-[var(--admin-text-main)] transition cursor-pointer self-start sm:self-auto disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        <AnalyticsAreaChart data={series} loading={loading} />
      </div>

      {/* 4. Funnel Chart & Peak-Hours Heatmap Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Funnel Chart (5 cols) */}
        <div className="lg:col-span-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] p-5 shadow-[var(--admin-shadow-sm)] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 border-b border-[var(--admin-border-subtle)] pb-3.5 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-[var(--admin-text-main)] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                    <span>Student Journey Funnel</span>
                  </h3>
                  {totalJourneyVisits > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200/80 dark:border-orange-800/60">
                      {totalJourneyVisits} visits
                    </span>
                  )}
                </div>
                <p className="text-xs font-normal text-[var(--admin-text-subtle)] mt-0.5">
                  How students navigate from discovery to reading notes (direct search entries tracked)
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportFunnel}
                disabled={loading}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--admin-border)] text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg-subtle)] transition cursor-pointer disabled:opacity-40 shrink-0"
                title="Export funnel metrics as CSV"
              >
                <Download className="w-3 h-3" />
                <span>CSV</span>
              </button>
            </div>

            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-xl bg-[var(--admin-bg-muted)] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {funnelSteps.map((step, idx) => {
                  const isLast = idx === funnelSteps.length - 1;
                  const Icon = step.icon;

                  const transitionToneClass =
                    step.transitionTone === "good"
                      ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/50"
                      : step.transitionTone === "info"
                        ? "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/50"
                        : "bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700";

                  return (
                    <div key={step.id} className="space-y-1.5">
                      <div
                        className={`p-3.5 rounded-xl border transition-colors ${
                          step.visitors > 0
                            ? step.tintClass
                            : "border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/30"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className="flex items-center gap-1.5 mt-0.5 shrink-0">
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                                  step.visitors > 0
                                    ? step.badgeBg
                                    : "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                                }`}
                              >
                                {step.stepNumber}
                              </span>
                              <Icon className={`w-4 h-4 ${step.visitors > 0 ? "text-slate-700 dark:text-slate-200" : "text-slate-400"}`} />
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-[var(--admin-text-main)]">
                                  {step.label}
                                </span>
                                <code className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/90 dark:bg-slate-800/90 text-slate-500 dark:text-slate-400 border border-slate-200/70 dark:border-slate-700/60">
                                  {step.path}
                                </code>
                              </div>
                              <p className="text-[11px] font-normal text-[var(--admin-text-subtle)] mt-0.5">
                                {step.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-bold text-base tabular-nums text-[var(--admin-text-main)] leading-none block">
                              {step.visitors.toLocaleString()}
                            </span>
                            <span className="text-[10px] font-medium text-[var(--admin-text-subtle)] mt-1 block">
                              {step.shareText}
                            </span>
                          </div>
                        </div>

                        {/* Proportional visual bar */}
                        <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/90 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${step.barClass}`}
                            style={{ width: `${step.barWidth}%` }}
                          />
                        </div>
                      </div>

                      {/* Step-to-step transition connector */}
                      {!isLast && funnelSteps[idx + 1]?.transitionText && (
                        <div className="flex items-center justify-center gap-2 py-0.5">
                          <ArrowRight className="w-3 h-3 rotate-90 text-slate-400" aria-hidden="true" />
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border ${transitionToneClass}`}
                          >
                            {funnelSteps[idx + 1].transitionText}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--admin-border-subtle)] space-y-1.5">
            <div className="text-xs flex items-center justify-between">
              <span className="text-[var(--admin-text-subtle)] font-medium">
                Active study status:
              </span>
              <span className="font-bold text-[var(--admin-text-main)] tabular-nums">
                {overallCompletion}
              </span>
            </div>
            <p className="text-[11px] font-normal text-[var(--admin-text-subtle)] flex items-start gap-1.5 leading-snug">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" aria-hidden="true" />
              <span>{funnelInsight}</span>
            </p>
          </div>
        </div>

        {/* Peak-Hours Heatmap (7 cols) */}
        <div className="lg:col-span-7 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 shadow-[var(--admin-shadow-card)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--admin-text-main)] flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Peak Traffic Hours (Nepal Time)</span>
              </h3>
              <p className="text-[11px] text-[var(--admin-text-muted)] mt-0.5">
                Hourly study intensity across days of the week (NPT)
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportHeatmap}
              disabled={loading}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[var(--admin-border)] hover:bg-[var(--admin-bg-muted)] transition cursor-pointer disabled:opacity-40"
              title="Export heatmap matrix as CSV"
            >
              <Download className="w-3 h-3" />
              <span>CSV</span>
            </button>
          </div>

          {loading ? (
            <div className="h-48 rounded-xl bg-[var(--admin-bg-muted)] animate-pulse" />
          ) : (
            <div className="space-y-3">
              {/* Heatmap Grid */}
              <div className="overflow-x-auto pb-1">
                <div className="min-w-[500px] space-y-1.5 font-sans">
                  {/* Hours Header Row */}
                  <div
                    style={{ display: "grid", gridTemplateColumns: "32px repeat(24, minmax(0, 1fr))" }}
                    className="gap-1 text-[9px] font-mono text-[var(--admin-text-muted)] text-center items-center"
                  >
                    <span className="w-8 text-left font-bold">Day</span>
                    {Array.from({ length: 24 }).map((_, h) => (
                      <span key={h} className="truncate">
                        {h % 4 === 0 ? (h === 0 ? "12A" : h === 12 ? "12P" : `${h % 12}${h < 12 ? "A" : "P"}`) : "·"}
                      </span>
                    ))}
                  </div>

                  {/* 7 Weekday Rows */}
                  {WEEKDAY_SHORT.map((dayLabel, w) => (
                    <div
                      key={dayLabel}
                      style={{ display: "grid", gridTemplateColumns: "32px repeat(24, minmax(0, 1fr))" }}
                      className="gap-1 items-center"
                    >
                      <span className="w-8 text-[11px] font-semibold text-[var(--admin-text-muted)] text-left">
                        {dayLabel}
                      </span>
                      {Array.from({ length: 24 }).map((_, h) => {
                        const views = heatmapMatrix.matrix[w][h];
                        const ratio = heatmapMatrix.maxV > 0 ? views / heatmapMatrix.maxV : 0;

                        // Dynamic color class according to density
                        let cellStyle = "bg-[var(--admin-bg-muted)]/40 text-transparent";
                        if (views > 0) {
                          if (ratio <= 0.25) cellStyle = "bg-blue-100 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900";
                          else if (ratio <= 0.5) cellStyle = "bg-blue-300 dark:bg-blue-800/80 border border-blue-400 dark:border-blue-700";
                          else if (ratio <= 0.75) cellStyle = "bg-amber-400 dark:bg-amber-600 border border-amber-500";
                          else cellStyle = "bg-orange-600 dark:bg-orange-500 shadow-sm";
                        }

                        return (
                          <div
                            key={h}
                            onMouseEnter={() =>
                              setHoveredCell({
                                day: WEEKDAY_NAMES[w],
                                hour: formatHourLabel(h),
                                views,
                              })
                            }
                            onMouseLeave={() => setHoveredCell(null)}
                            className={`h-5 rounded-xs transition-transform hover:scale-125 cursor-pointer ${cellStyle}`}
                            title={`${WEEKDAY_NAMES[w]} at ${formatHourLabel(h)} NPT: ${views.toLocaleString()} views`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Heatmap Footer Legend & Hover Tooltip Display */}
              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[var(--admin-border)]">
                <div className="font-medium text-[var(--admin-text-main)] min-h-[18px]">
                  {hoveredCell ? (
                    <span className="text-[var(--admin-navy)] dark:text-[var(--admin-yellow)] font-bold">
                      {hoveredCell.day} at {hoveredCell.hour} NPT: {hoveredCell.views.toLocaleString()} views
                    </span>
                  ) : (
                    <span className="text-[var(--admin-text-muted)]">
                      Hover any cell to inspect peak study times
                    </span>
                  )}
                </div>

                {/* Legend gradient */}
                <div className="flex items-center gap-1.5 text-[10px] text-[var(--admin-text-muted)] shrink-0">
                  <span>Less</span>
                  <div className="flex items-center gap-0.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[var(--admin-bg-muted)]" />
                    <span className="w-2.5 h-2.5 rounded-xs bg-blue-100 dark:bg-blue-950" />
                    <span className="w-2.5 h-2.5 rounded-xs bg-blue-300 dark:bg-blue-800" />
                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 dark:bg-amber-600" />
                    <span className="w-2.5 h-2.5 rounded-xs bg-orange-600 dark:bg-orange-500" />
                  </div>
                  <span>More</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. Devices Donut & Top Searches Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Devices Donut Chart (4 cols) */}
        <div className="lg:col-span-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 shadow-[var(--admin-shadow-card)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--admin-text-main)] flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]" />
                <span>Devices</span>
              </h3>
              <p className="text-[11px] text-[var(--admin-text-muted)] mt-0.5">
                Client screen distribution
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-[var(--admin-text-muted)]">
              {totalDeviceCount.toLocaleString()} events
            </span>
          </div>

          {loading ? (
            <div className="h-44 rounded-xl bg-[var(--admin-bg-muted)] animate-pulse" />
          ) : totalDeviceCount === 0 ? (
            <p className="text-xs text-[var(--admin-text-muted)] py-12 text-center">
              No device events recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {/* Recharts Donut */}
              <div className="h-40 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deviceChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={46}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {deviceChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0];
                        const pct = totalDeviceCount > 0 ? Math.round((d.value / totalDeviceCount) * 100) : 0;
                        return (
                          <div className="p-2 rounded-lg bg-[var(--admin-card-bg)] border border-[var(--admin-border)] shadow-md text-xs">
                            <span className="font-bold text-[var(--admin-text-main)]">{d.name}: </span>
                            <span className="tabular-nums font-mono">{d.value} ({pct}%)</span>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center hole summary */}
                <div className="absolute text-center pointer-events-none">
                  <span className="text-xs font-bold text-[var(--admin-text-main)]">
                    {totalDeviceCount > 0 ? `${Math.round((devices.mobile / totalDeviceCount) * 100)}%` : "0%"}
                  </span>
                  <p className="text-[10px] text-[var(--admin-text-muted)]">Mobile</p>
                </div>
              </div>

              {/* Devices Legend with Counts */}
              <div className="space-y-2 text-xs">
                {[
                  { label: "Mobile", count: devices.mobile || 0, color: "bg-blue-600" },
                  { label: "Desktop", count: devices.desktop || 0, color: "bg-emerald-500" },
                  { label: "Tablet", count: devices.tablet || 0, color: "bg-amber-500" },
                  { label: "Unknown", count: devices.unknown || 0, color: "bg-slate-400" },
                ].map((item) => {
                  const pct = totalDeviceCount > 0 ? Math.round((item.count / totalDeviceCount) * 100) : 0;
                  return (
                    <div key={item.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${item.color}`} />
                        <span className="font-medium text-[var(--admin-text-main)]">{item.label}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-[11px] text-[var(--admin-text-muted)]">{pct}%</span>
                        <span className="font-bold text-[var(--admin-text-main)] tabular-nums">{item.count}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Searches with No Results Table (8 cols) */}
        <div className="lg:col-span-8 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 shadow-[var(--admin-shadow-card)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--admin-border)] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[var(--admin-text-main)] flex items-center gap-2">
                  <Search className="w-4 h-4 text-rose-500" />
                  <span>Searches With No Results</span>
                </h3>
                <Badge variant={zeroResultsSearches.length > 0 ? "warning" : "success"} size="sm">
                  {zeroResultsSearches.length} unserved queries
                </Badge>
              </div>
              <p className="text-[11px] text-[var(--admin-text-muted)] mt-0.5">
                The notes and topics students searched for that returned 0 results. Create subjects to fill these gaps.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportZeroSearches}
              disabled={loading || zeroResultsSearches.length === 0}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-[var(--admin-border)] hover:bg-[var(--admin-bg-muted)] text-[var(--admin-text-main)] transition cursor-pointer self-start sm:self-auto disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
              ))}
            </div>
          ) : zeroResultsSearches.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <h4 className="text-xs font-bold text-[var(--admin-text-main)]">
                Zero search deficits recorded
              </h4>
              <p className="text-[11px] text-[var(--admin-text-muted)] max-w-sm mx-auto">
                All student searches in this range returned matching notes and study resources.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--admin-border)] text-[var(--admin-text-muted)] font-semibold uppercase tracking-wider text-[11px] bg-[var(--admin-bg-muted)]/40">
                    <th className="py-2.5 px-3">Search Query</th>
                    <th className="py-2.5 px-3 text-center">Zero Results</th>
                    <th className="py-2.5 px-3 text-center">Total Searches</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--admin-border)]">
                  {zeroResultsSearches.map((item) => (
                    <tr key={item.label} className="hover:bg-[var(--admin-bg-muted)]/50 transition">
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-[var(--admin-text-main)] font-mono text-[12px]">
                          &ldquo;{item.label}&rdquo;
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                          {item.zeroCount}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-[var(--admin-text-muted)]">
                        {item.count}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Link
                          href={`/admin/subjects/new?title=${encodeURIComponent(item.label)}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-md bg-[var(--admin-navy)] text-white dark:bg-[var(--admin-yellow)] dark:text-[var(--admin-navy)] hover:opacity-90 transition cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Create subject</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 6. Horizontal Bar Lists: Top Pages, Top Subjects, Top Units, Referrers, Top Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. Top Pages */}
        <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 shadow-[var(--admin-shadow-card)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-main)] flex items-center gap-2">
              <Eye className="w-4 h-4 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]" />
              <span>Top Pages</span>
            </h3>
            <button
              type="button"
              onClick={handleExportTopPages}
              disabled={loading || topPages.length === 0}
              className="text-[11px] font-medium text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)] transition cursor-pointer disabled:opacity-40"
            >
              CSV
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-6 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
              ))}
            </div>
          ) : topPages.length === 0 ? (
            <p className="text-xs text-[var(--admin-text-muted)] py-6 text-center">No page views recorded.</p>
          ) : (
            <div className="space-y-3">
              {topPages.map((item, idx) => (
                <div key={item.path} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-mono text-[11px] text-[var(--admin-text-main)] truncate" title={item.path}>
                      {idx + 1}. {item.path}
                    </span>
                    <span className="font-bold tabular-nums text-[var(--admin-text-main)] shrink-0">
                      {item.views.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-[var(--admin-bg-muted)] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-[var(--admin-navy)] dark:bg-[var(--admin-yellow)] h-1.5 rounded-full transition-all"
                      style={{ width: `${Math.max(4, (item.views / maxPageViews) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Top Subjects */}
        <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 shadow-[var(--admin-shadow-card)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-main)] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]" />
              <span>Top Subjects</span>
            </h3>
            <button
              type="button"
              onClick={handleExportTopSubjects}
              disabled={loading || topSubjects.length === 0}
              className="text-[11px] font-medium text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)] transition cursor-pointer disabled:opacity-40"
            >
              CSV
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-6 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
              ))}
            </div>
          ) : topSubjects.length === 0 ? (
            <p className="text-xs text-[var(--admin-text-muted)] py-6 text-center">No subject visits recorded.</p>
          ) : (
            <div className="space-y-3">
              {topSubjects.map((item, idx) => (
                <div key={item.slug} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <Link
                      href={`/notes/${item.slug}`}
                      target="_blank"
                      className="font-semibold text-[var(--admin-text-main)] hover:underline truncate"
                      title={item.name}
                    >
                      {idx + 1}. {item.name}
                    </Link>
                    <span className="font-bold tabular-nums text-[var(--admin-text-main)] shrink-0">
                      {item.views.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-[var(--admin-bg-muted)] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-amber-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${Math.max(4, (item.views / maxSubjectViews) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Top Units */}
        <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 shadow-[var(--admin-shadow-card)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-main)] flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              <span>Top Units Read</span>
            </h3>
            <button
              type="button"
              onClick={handleExportTopUnits}
              disabled={loading || topUnitsData.length === 0}
              className="text-[11px] font-medium text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)] transition cursor-pointer disabled:opacity-40"
            >
              CSV
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-6 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
              ))}
            </div>
          ) : topUnitsData.length === 0 ? (
            <p className="text-xs text-[var(--admin-text-muted)] py-6 text-center">No unit reader views recorded.</p>
          ) : (
            <div className="space-y-3">
              {topUnitsData.slice(0, 10).map((item, idx) => (
                <div key={`${item.subjectSlug}-${item.unitNumber}`} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <Link
                      href={`/notes/${item.subjectSlug}/read?unit=${item.unitNumber}`}
                      target="_blank"
                      className="font-medium text-[var(--admin-text-main)] hover:underline truncate"
                      title={`${item.subject} • Unit ${item.unitNumber}`}
                    >
                      {idx + 1}. {item.subject} • Unit {item.unitNumber}
                    </Link>
                    <span className="font-bold tabular-nums text-[var(--admin-text-main)] shrink-0">
                      {item.views.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-[var(--admin-bg-muted)] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${Math.max(4, (item.views / maxUnitViews) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Top Referrers */}
        <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 shadow-[var(--admin-shadow-card)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-main)] flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-500" />
              <span>External Referrers</span>
            </h3>
            <button
              type="button"
              onClick={handleExportReferrers}
              disabled={loading || topReferrers.length === 0}
              className="text-[11px] font-medium text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)] transition cursor-pointer disabled:opacity-40"
            >
              CSV
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-6 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
              ))}
            </div>
          ) : topReferrers.length === 0 ? (
            <p className="text-xs text-[var(--admin-text-muted)] py-6 text-center">
              No external referrers (direct or bookmarks).
            </p>
          ) : (
            <div className="space-y-3">
              {topReferrers.map((item, idx) => (
                <div key={item.host} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-mono text-[11px] text-[var(--admin-text-main)] truncate" title={item.host}>
                      {idx + 1}. {item.host}
                    </span>
                    <span className="font-bold tabular-nums text-[var(--admin-text-main)] shrink-0">
                      {item.count.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-[var(--admin-bg-muted)] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-blue-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${Math.max(4, (item.count / maxReferrerViews) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 5. Top Clicked Resources (spans 2 cols on lg) */}
        <div className="md:col-span-2 lg:col-span-2 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] p-5 shadow-[var(--admin-shadow-card)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-main)] flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-500" />
                <span>Top Resources Downloaded / Clicked</span>
              </h3>
              <p className="text-[11px] text-[var(--admin-text-muted)] mt-0.5">
                Past papers, syllabuses, and question banks accessed by students
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportResources}
              disabled={loading || topResources.length === 0}
              className="text-[11px] font-medium text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)] transition cursor-pointer disabled:opacity-40"
            >
              CSV
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 rounded-lg bg-[var(--admin-bg-muted)] animate-pulse" />
              ))}
            </div>
          ) : topResources.length === 0 ? (
            <p className="text-xs text-[var(--admin-text-muted)] py-6 text-center">
              No resource interaction recorded in this period.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {topResources.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-muted)]/30 flex items-center justify-between gap-3 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-[var(--admin-text-muted)]">
                        #{idx + 1}
                      </span>
                      <h4 className="text-xs font-bold text-[var(--admin-text-main)] truncate" title={item.title}>
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-[var(--admin-text-muted)] truncate mt-0.5">
                      {item.subjectName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-extrabold text-[var(--admin-navy)] dark:text-[var(--admin-yellow)] tabular-nums">
                      {item.clicks}
                    </span>
                    <p className="text-[10px] text-[var(--admin-text-muted)] font-medium">clicks</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 7. Mandatory Nepal Time & Cookie-Free Accuracy Note */}
      <div className="p-4 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] text-xs text-[var(--admin-text-muted)] flex items-start gap-3 shadow-xs">
        <Info className="w-4 h-4 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Days are in Nepal time. Counts are approximate and cookie-free.
        </p>
      </div>
    </div>
  );
}
