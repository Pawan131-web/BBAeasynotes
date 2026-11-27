"use client";

import { useEffect, useState, isValidElement } from "react";
import Link from "next/link";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const CHIP_STYLES = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/40",
  green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40",
  orange: "bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400 border border-orange-200/50 dark:border-orange-800/40",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-200/50 dark:border-rose-800/40",
  violet: "bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400 border border-purple-200/50 dark:border-purple-800/40",
};

export default function StatCard({
  title,
  value,
  subtext,
  change,
  changeType,
  chipColor = "blue",
  icon: Icon,
  sparkline = [],
  href,
  loading = false,
  className = "",
}) {
  const sanitizedValue =
    typeof value === "object" && value !== null && !isValidElement(value)
      ? (value.total ?? value.count ?? value.published ?? 0)
      : value;

  const [displayValue, setDisplayValue] = useState(
    typeof sanitizedValue === "number" ? 0 : sanitizedValue
  );

  // Animated count-up effect
  useEffect(() => {
    if (typeof sanitizedValue !== "number") {
      setDisplayValue(sanitizedValue);
      return;
    }

    // Respect prefers-reduced-motion
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplayValue(sanitizedValue);
      return;
    }

    if (sanitizedValue === 0) {
      setDisplayValue(0);
      return;
    }

    const duration = 750;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * sanitizedValue);
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    const frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [sanitizedValue]);

  // Determine trend
  let trend = changeType;
  if (!trend && typeof change === "string") {
    if (change.startsWith("+")) trend = "increase";
    else if (change.startsWith("-")) trend = "decrease";
    else trend = "neutral";
  }

  // Colored Icon Chip
  const chipClass = CHIP_STYLES[chipColor] || CHIP_STYLES.blue;

  let renderedIcon = null;
  if (Icon) {
    renderedIcon = (
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${chipClass}`}>
        {isValidElement(Icon) ? (
          Icon
        ) : typeof Icon === "function" ? (
          <Icon className="w-5 h-5" aria-hidden="true" />
        ) : null}
      </div>
    );
  }

  // Sparkline SVG: real points or flat line at zero/baseline
  const hasSparkData = Array.isArray(sparkline) && sparkline.length > 1;
  const sparkStroke =
    chipColor === "green"
      ? "#10B981"
      : chipColor === "rose"
      ? "#E11D48"
      : chipColor === "orange"
      ? "#EA580C"
      : chipColor === "violet"
      ? "#8B5CF6"
      : "#2563EB";

  const content = (
    <div
      className={`admin-card-hover relative flex flex-col justify-between rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] p-5 shadow-[var(--admin-shadow-sm)] ${
        href ? "cursor-pointer group hover:border-[var(--admin-accent)]/60" : ""
      } ${className}`}
    >
      {/* Top Header: Label & Icon Chip */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0 pr-1">
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-[var(--admin-text-subtle)] leading-snug break-words">
            {title}
          </p>
          <div className="mt-2.5">
            {loading ? (
              <div className="h-8 w-20 rounded-md bg-[var(--admin-bg-muted)] animate-pulse" />
            ) : (
              <p className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--admin-text-main)] tabular-nums leading-none">
                {typeof displayValue === "number"
                  ? displayValue.toLocaleString()
                  : displayValue ?? "—"}
              </p>
            )}
          </div>
        </div>

        {renderedIcon}
      </div>

      {/* Bottom Subtext / Trend & Sparkline */}
      <div className="mt-4 pt-3 border-t border-[var(--admin-border-subtle)] flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
          {change !== undefined && change !== null && (
            <span
              className={`inline-flex items-center gap-0.5 font-medium shrink-0 ${
                trend === "increase"
                  ? "text-[#0E9F6E] dark:text-emerald-400"
                  : trend === "decrease"
                  ? "text-[#D6336C] dark:text-rose-400"
                  : "text-[var(--admin-text-muted)]"
              }`}
            >
              {trend === "increase" ? (
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : trend === "decrease" ? (
                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{typeof change === "number" && change > 0 ? `+${change}%` : `${change}`}</span>
            </span>
          )}

          {subtext && (
            <span className="text-[11px] font-normal text-[var(--admin-text-muted)] truncate">
              {subtext}
            </span>
          )}
        </div>

        {/* Sparkline Graphic: Smooth points or flat baseline line */}
        <div className="w-16 h-6 shrink-0 opacity-80" aria-hidden="true">
          <svg viewBox="0 0 60 24" className="w-full h-full overflow-visible">
            {hasSparkData ? (
              <path
                d={sparkline
                  .map((val, idx) => {
                    const min = Math.min(...sparkline);
                    const max = Math.max(...sparkline) || 1;
                    const stepX = 60 / (sparkline.length - 1);
                    const x = idx * stepX;
                    const y = 20 - ((val - min) / (max - min || 1)) * 16;
                    return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join(" ")}
                fill="none"
                stroke={sparkStroke}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <line
                x1="0"
                y1="12"
                x2="60"
                y2="12"
                stroke={sparkStroke}
                strokeWidth="1.5"
                strokeDasharray="2 2"
                opacity="0.6"
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-accent)] rounded-[var(--admin-radius-card)]">
        {content}
      </Link>
    );
  }

  return content;
}
