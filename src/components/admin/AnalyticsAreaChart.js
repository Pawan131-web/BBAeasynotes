"use client";

import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useAdminTheme } from "@/components/admin/ThemeContext";
import { EmptyChartIllustration } from "@/components/admin/AdminIllustrations";
import { Copy, Check } from "lucide-react";

function formatDateLabel(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return "";
  try {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      const monthNames = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
      ];
      const mIdx = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      if (mIdx >= 0 && mIdx < 12 && !isNaN(day)) {
        return `${monthNames[mIdx]} ${day}`;
      }
    }
    const d = new Date(dateStr);
    return isNaN(d.getTime())
      ? dateStr
      : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
}

function CustomChartTooltip({ active, payload, label, isDark }) {
  if (!active || !payload || !payload.length) return null;

  const formattedDate = formatDateLabel(label);

  return (
    <div
      className={`rounded-2xl border p-3 shadow-xl text-xs min-w-[150px] ${
        isDark
          ? "bg-[#111827] border-slate-800 text-white"
          : "bg-white border-slate-200 text-slate-900"
      }`}
    >
      <p className="font-medium text-slate-400 mb-2 border-b border-slate-200/50 dark:border-slate-800 pb-1">
        {formattedDate}
      </p>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 font-normal">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <span className="capitalize text-slate-600 dark:text-slate-300">
                {entry.name === "pageviews" ? "Page Views" : "Visitors"}
              </span>
            </span>
            <span className="font-semibold tabular-nums">
              {Number(entry.value).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsAreaChart({
  data = [],
  loading = false,
  showVisitors = true,
  showPageviews = true,
  onCopySiteLink,
}) {
  const { resolvedTheme } = useAdminTheme();
  const isDark = resolvedTheme === "dark";
  const [copied, setCopied] = useState(false);

  const chartData = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) {
      // Default 7 days of zeroes so the axes draw cleanly
      const dummy = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().split("T")[0];
        dummy.push({
          date: iso,
          displayDate: formatDateLabel(iso),
          pageviews: 0,
          visitors: 0,
        });
      }
      return dummy;
    }

    return data.map((d) => ({
      date: d.date,
      displayDate: formatDateLabel(d.date),
      pageviews: Number(d.pageviews || 0),
      visitors: Number(d.visitors || 0),
    }));
  }, [data]);

  const hasVisits = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return false;
    return data.some((d) => Number(d.pageviews || 0) > 0 || Number(d.visitors || 0) > 0);
  }, [data]);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      const siteUrl = window.location.origin;
      navigator.clipboard.writeText(siteUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        if (onCopySiteLink) onCopySiteLink();
      });
    }
  };

  if (loading) {
    return (
      <div className="w-full h-[280px] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[var(--admin-primary)] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-[280px] select-none">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            {/* Visitors Gradient (Emerald) */}
            <linearGradient id="visitorsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={isDark ? 0.35 : 0.16} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
            </linearGradient>

            {/* Pageviews Gradient (Blue) */}
            <linearGradient id="pageviewsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={isDark ? 0.35 : 0.16} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isDark ? "#1E293B" : "#F1F5F9"}
            vertical={false}
          />

          <XAxis
            dataKey="displayDate"
            stroke={isDark ? "#CBD5E1" : "#334155"}
            fontSize={11}
            fontWeight={400}
            tickLine={false}
            axisLine={false}
            dy={8}
          />

          <YAxis
            stroke={isDark ? "#CBD5E1" : "#334155"}
            fontSize={11}
            fontWeight={400}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            dx={-4}
          />

          <Tooltip
            content={<CustomChartTooltip isDark={isDark} />}
            cursor={{ stroke: isDark ? "#334155" : "#CBD5E1", strokeWidth: 1 }}
          />

          {showPageviews && (
            <Area
              type="monotone"
              dataKey="pageviews"
              stroke="#2563EB"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#pageviewsGrad)"
              activeDot={{
                r: 5,
                stroke: "#FFFFFF",
                strokeWidth: 2,
                fill: "#2563EB",
              }}
            />
          )}

          {showVisitors && (
            <Area
              type="monotone"
              dataKey="visitors"
              stroke="#10B981"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#visitorsGrad)"
              activeDot={{
                r: 5,
                stroke: "#FFFFFF",
                strokeWidth: 2,
                fill: "#10B981",
              }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>

      {/* Overlay when there are no visits yet */}
      {!hasVisits && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 dark:bg-[#111827]/75 backdrop-blur-[2px] rounded-xl p-4 text-center z-10">
          <EmptyChartIllustration className="w-24 h-24 mb-2" />
          <p className="text-sm font-bold text-[var(--admin-text-main)]">
            No visits yet
          </p>
          <p className="text-xs text-[var(--admin-text-muted)] max-w-xs mt-0.5">
            Share the website link with students to begin collecting traffic insights.
          </p>
          <button
            type="button"
            onClick={handleCopyLink}
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--admin-primary)] text-white hover:opacity-90 text-xs font-semibold shadow-xs transition-opacity cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Link copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
                <span>Copy site link</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
