"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

/**
 * LiveNepalClock
 * Renders an analog SVG clock with smooth (or ticking) hands and digital readout.
 * Computed strictly in Asia/Kathmandu (Nepal Time: UTC+5:45) using Intl.DateTimeFormat.
 * Hydration safe: face renders on server, time activates after client mount.
 * Under prefers-reduced-motion: second hand ticks once per second without sweeping.
 *
 * Variants:
 * - "bar" (default): Modern, sleek horizontal banner that fits naturally into the page.
 * - "executive": Classic dark observatory desk card.
 */
export default function LiveNepalClock({ className = "", variant = "bar" }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [digitalTime, setDigitalTime] = useState({
    timeStr: "--:--:--",
    period: "NPT",
    dateStr: "Nepal Standard Time",
  });

  // Angles in degrees
  const [angles, setAngles] = useState({
    hour: 0,
    minute: 0,
    second: 0,
  });

  const rafRef = useRef(null);
  const lastSecRef = useRef(-1);

  useEffect(() => {
    setMounted(true);

    const updateClock = () => {
      const now = new Date();

      // Formatter strictly in Asia/Kathmandu
      const timeFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kathmandu",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hour12: false,
      });

      const parts = timeFormatter.formatToParts(now);
      let h = 0;
      let m = 0;
      let s = 0;

      for (const p of parts) {
        if (p.type === "hour") h = parseInt(p.value, 10);
        if (p.type === "minute") m = parseInt(p.value, 10);
        if (p.type === "second") s = parseInt(p.value, 10);
      }

      // Milliseconds are identical globally (offset from UTC epoch)
      const ms = now.getMilliseconds();

      // Second hand logic
      const secDegree = prefersReducedMotion ? s * 6 : (s + ms / 1000) * 6;
      const minDegree = (m + s / 60) * 6;
      const hourDegree = ((h % 12) + m / 60 + s / 3600) * 30;

      setAngles({
        hour: hourDegree,
        minute: minDegree,
        second: secDegree,
      });

      // Digital display update only when second ticks
      if (s !== lastSecRef.current) {
        lastSecRef.current = s;

        const dateFormatter = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kathmandu",
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        });

        const period = h >= 12 ? "PM" : "AM";
        const displayH = h % 12 === 0 ? 12 : h % 12;
        const pad = (n) => String(n).padStart(2, "0");

        setDigitalTime({
          timeStr: `${pad(displayH)}:${pad(m)}:${pad(s)}`,
          period,
          dateStr: dateFormatter.format(now),
        });
      }
    };

    updateClock();

    if (prefersReducedMotion) {
      // 1-second interval under reduced motion
      const interval = setInterval(updateClock, 1000);
      return () => clearInterval(interval);
    } else {
      // 60fps RAF for smooth sweeping second hand
      const loop = () => {
        updateClock();
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }
  }, [prefersReducedMotion]);

  // Generate 60 tick marks for analog face
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const isHour = i % 5 === 0;
    const isCardinal = i % 15 === 0;
    const angle = i * 6;
    return {
      index: i,
      angle,
      isHour,
      isCardinal,
    };
  });

  // Modern horizontal observatory bar that seamlessly integrates on the page
  if (variant === "bar") {
    return (
      <div
        className={`bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 text-slate-900 ${className}`.trim()}
      >
        {/* Left: Compact Analog Face + Digital Clock */}
        <div className="flex items-center gap-4 sm:gap-5 w-full md:w-auto">
          {/* Compact Analog SVG Clock */}
          <div className="relative w-16 h-16 sm:w-18 sm:h-18 shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full select-none overflow-visible drop-shadow-xs"
              aria-hidden="true"
            >
              <circle
                cx="100"
                cy="100"
                r="94"
                fill="#0F172A"
                stroke="#1E293B"
                strokeWidth="4"
              />
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="#F5B82E"
                strokeWidth="1.5"
                opacity="0.35"
              />
              {ticks.map(({ index, angle, isHour, isCardinal }) => (
                <line
                  key={index}
                  x1="100"
                  y1={isCardinal ? "14" : isHour ? "18" : "22"}
                  x2="100"
                  y2={isCardinal ? "28" : isHour ? "26" : "24"}
                  stroke={isCardinal ? "#F5B82E" : isHour ? "#E2E8F0" : "rgba(255,255,255,0.3)"}
                  strokeWidth={isCardinal ? "3" : isHour ? "2" : "1"}
                  strokeLinecap="round"
                  transform={`rotate(${angle} 100 100)`}
                />
              ))}
              <text x="100" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#E2E8F0" fontFamily="sans-serif">12</text>
              <text x="164" y="105" textAnchor="middle" fontSize="13" fontWeight="800" fill="#E2E8F0" fontFamily="sans-serif">3</text>
              <text x="100" y="168" textAnchor="middle" fontSize="13" fontWeight="800" fill="#E2E8F0" fontFamily="sans-serif">6</text>
              <text x="36" y="105" textAnchor="middle" fontSize="13" fontWeight="800" fill="#E2E8F0" fontFamily="sans-serif">9</text>
              {mounted && (
                <g>
                  <line
                    x1="100"
                    y1="100"
                    x2="100"
                    y2="58"
                    stroke="#F8FAFC"
                    strokeWidth="5"
                    strokeLinecap="round"
                    transform={`rotate(${angles.hour} 100 100)`}
                  />
                  <line
                    x1="100"
                    y1="100"
                    x2="100"
                    y2="38"
                    stroke="#CBD5E1"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    transform={`rotate(${angles.minute} 100 100)`}
                  />
                  <line
                    x1="100"
                    y1="116"
                    x2="100"
                    y2="28"
                    stroke="#F5B82E"
                    strokeWidth="2"
                    strokeLinecap="round"
                    transform={`rotate(${angles.second} 100 100)`}
                  />
                  <circle cx="100" cy="116" r="3.5" fill="#F5B82E" transform={`rotate(${angles.second} 100 100)`} />
                </g>
              )}
              <circle cx="100" cy="100" r="5" fill="#F5B82E" stroke="#0F172A" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Digital Time & Date */}
          <div className="space-y-0.5">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
                {digitalTime.timeStr}
              </span>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md uppercase">
                {digitalTime.period}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {digitalTime.dateStr}
            </p>
          </div>
        </div>

        {/* Right: Board Hours Advisory */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
          <div className="text-left md:text-right">
            <div className="flex items-center gap-1.5 md:justify-end text-xs font-semibold text-slate-900">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Nepal Standard Time (UTC+05:45)</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Official University Board Announcement Hours: 10:00 AM – 5:00 PM NPT
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Classic executive card variant
  return (
    <div
      className={`relative bg-[#0E1E45] border border-amber-400/20 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col items-center justify-between text-white ${className}`.trim()}
    >
      <div className="w-full flex items-center justify-between pb-4 border-b border-white/10 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold tracking-wider uppercase text-amber-300 text-[11px]">
            Nepal standard time
          </span>
        </div>
        <span className="text-[11px] font-mono text-slate-300 bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
          NPT · UTC+05:45
        </span>
      </div>

      <div className="relative my-6 w-52 h-52 sm:w-60 sm:h-60 flex items-center justify-center">
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full select-none overflow-visible drop-shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
          aria-hidden="true"
        >
          <circle cx="100" cy="100" r="94" fill="#0F172A" stroke="rgba(255, 255, 255, 0.16)" strokeWidth="3" />
          {ticks.map(({ index, angle, isHour, isCardinal }) => (
            <line
              key={index}
              x1="100"
              y1={isCardinal ? "12" : isHour ? "16" : "20"}
              x2="100"
              y2={isCardinal ? "26" : isHour ? "24" : "22"}
              stroke={isCardinal ? "#F5B82E" : isHour ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.2)"}
              strokeWidth={isCardinal ? "2.5" : isHour ? "1.8" : "0.8"}
              strokeLinecap="round"
              transform={`rotate(${angle} 100 100)`}
            />
          ))}
          <text x="100" y="38" textAnchor="middle" fontSize="11" fontWeight="700" fill="#E2E8F0" fontFamily="sans-serif">12</text>
          <text x="168" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#E2E8F0" fontFamily="sans-serif">3</text>
          <text x="100" y="172" textAnchor="middle" fontSize="11" fontWeight="700" fill="#E2E8F0" fontFamily="sans-serif">6</text>
          <text x="32" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#E2E8F0" fontFamily="sans-serif">9</text>
          <text x="100" y="74" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#F5B82E" letterSpacing="1.5">
            BBA EASY NOTES
          </text>
          {mounted && (
            <g>
              <line x1="100" y1="100" x2="100" y2="56" stroke="#F1F5F9" strokeWidth="4" strokeLinecap="round" transform={`rotate(${angles.hour} 100 100)`} />
              <line x1="100" y1="100" x2="100" y2="38" stroke="#CBD5E1" strokeWidth="2.8" strokeLinecap="round" transform={`rotate(${angles.minute} 100 100)`} />
              <line x1="100" y1="116" x2="100" y2="28" stroke="#F5B82E" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${angles.second} 100 100)`} />
              <circle cx="100" cy="116" r="3" fill="#F5B82E" transform={`rotate(${angles.second} 100 100)`} />
            </g>
          )}
          <circle cx="100" cy="100" r="4.5" fill="#F5B82E" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="w-full text-center space-y-1">
        <div className="flex items-baseline justify-center gap-2">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-white drop-shadow-md">
            {digitalTime.timeStr}
          </span>
          <span className="text-xs sm:text-sm font-bold text-amber-400 tracking-wider">
            {digitalTime.period}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 font-medium">
          {digitalTime.dateStr}
        </p>
      </div>
    </div>
  );
}
