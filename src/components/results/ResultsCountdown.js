"use client";

import React, { useState, useEffect } from "react";
import { RESULTS_LAUNCH_DATE } from "@/constants/results";

/**
 * ResultsCountdown
 * Conditionally displays a launch countdown only when RESULTS_LAUNCH_DATE is set to a future date.
 * If RESULTS_LAUNCH_DATE is null or in the past, renders null (no countdown at all).
 */
export default function ResultsCountdown({ className = "" }) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    setMounted(true);

    if (!RESULTS_LAUNCH_DATE) {
      return;
    }

    const targetTime = new Date(RESULTS_LAUNCH_DATE).getTime();
    if (isNaN(targetTime)) {
      return;
    }

    const calculateRemaining = () => {
      const now = Date.now();
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft(null);
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / (1000 * 60)) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateRemaining();
    const timer = setInterval(calculateRemaining, 1000);
    return () => clearInterval(timer);
  }, []);

  // Do not render anything if no valid future launch date exists
  if (!RESULTS_LAUNCH_DATE || !mounted || !timeLeft) {
    return null;
  }

  const pad = (n) => String(n).padStart(2, "0");

  const units = [
    { label: "Days", value: pad(timeLeft.days) },
    { label: "Hours", value: pad(timeLeft.hours) },
    { label: "Minutes", value: pad(timeLeft.minutes) },
    { label: "Seconds", value: pad(timeLeft.seconds) },
  ];

  return (
    <div
      className={`bg-slate-900/60 backdrop-blur-xl border border-amber-400/30 rounded-3xl p-6 sm:p-8 shadow-2xl text-white ${className}`.trim()}
    >
      <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Target Launch Window
          </span>
        </div>
        <span className="text-xs text-slate-400 font-mono">Nepal Time</span>
      </div>

      <div className="grid grid-cols-4 gap-3 sm:gap-4 text-center">
        {units.map(({ label, value }) => (
          <div
            key={label}
            className="bg-white/5 rounded-2xl p-3 sm:p-4 border border-white/10 flex flex-col items-center justify-center"
          >
            <span className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums drop-shadow-sm">
              {value}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-300 uppercase tracking-wider mt-1">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
