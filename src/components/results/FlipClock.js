"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";
import "./flip-clock.css";

/**
 * SingleDigit
 * Represents a single digit leaf unit (0-9).
 * Uses real split-flap mechanics:
 * 1. Static Top: displays incoming digit (revealed when old top flap folds down)
 * 2. Static Bottom: displays current/old digit (covered when new bottom flap lands)
 * 3. Folding Top Flap: old digit upper half folds downward (-90deg) around bottom hinge
 * 4. Unfolding Bottom Flap: new digit lower half drops downward (90deg -> 0deg) around top hinge
 */
function SingleDigit({ digit }) {
  const [curr, setCurr] = useState(digit);
  const [prev, setPrev] = useState(digit);
  const [flipping, setFlipping] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (digit !== curr) {
      if (prefersReducedMotion) {
        setCurr(digit);
        setPrev(digit);
        setFlipping(false);
        return;
      }

      setPrev(curr);
      setCurr(digit);
      setFlipping(true);

      const timer = setTimeout(() => {
        setFlipping(false);
      }, 350);

      return () => clearTimeout(timer);
    }
  }, [digit, curr, prefersReducedMotion]);

  return (
    <div className="flip-digit-slot">
      {/* Layer 1: Static Top (New digit revealed beneath falling leaf) */}
      <div className="flip-half top z-10">
        <div className="flip-char-wrapper top">
          <span className="flip-char">{curr}</span>
        </div>
        <div className="flip-half-gradient top" />
      </div>

      {/* Layer 2: Static Bottom (Old digit awaiting new leaf landing) */}
      <div className="flip-half bottom z-10">
        <div className="flip-char-wrapper bottom">
          <span className="flip-char">{flipping ? prev : curr}</span>
        </div>
        <div className="flip-half-gradient bottom" />
      </div>

      {/* Layer 3: Flipping Top Flap (Old digit folds forward & down) */}
      {flipping && (
        <div className="flip-half top flip-fold z-20">
          <div className="flip-char-wrapper top">
            <span className="flip-char">{prev}</span>
          </div>
          <div className="flip-fold-shadow" />
          <div className="flip-half-gradient top" />
        </div>
      )}

      {/* Layer 4: Flipping Bottom Flap (New digit unfolds down into place) */}
      {flipping && (
        <div className="flip-half bottom flip-unfold z-30">
          <div className="flip-char-wrapper bottom">
            <span className="flip-char">{curr}</span>
          </div>
          <div className="flip-unfold-shadow" />
          <div className="flip-half-gradient bottom" />
        </div>
      )}
    </div>
  );
}

/**
 * FlipCardUnit
 * A card housing two digits (tens & ones).
 * The horizontal split runs continuously across both digits with axle cutouts at the ends.
 */
function FlipCardUnit({ value, label = "" }) {
  const str = String(value || "00").padStart(2, "0");
  const d1 = str[0];
  const d2 = str[1];

  return (
    <div className="flex flex-col items-center">
      <div className="flip-card-unit" aria-label={`${label} ${value}`}>
        {/* Left Digit Slot */}
        <SingleDigit digit={d1} />

        {/* Right Digit Slot */}
        <SingleDigit digit={d2} />

        {/* Full-width Horizontal Axle Crease across the card */}
        <div className="flip-card-crease" />
      </div>

      {label && (
        <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest text-slate-500 mt-3 select-none">
          {label}
        </span>
      )}
    </div>
  );
}

/**
 * FlipClock
 * Retro mechanical split-flap clock (Hours, Minutes, Seconds) matching Pinterest reference.
 * 12-Hour format synced with Nepal Standard Time (UTC+05:45).
 */
export default function FlipClock({ className = "", showLabels = false }) {
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState({
    hours: "12",
    minutes: "00",
    seconds: "00",
    period: "PM",
  });

  const lastSecRef = useRef(-1);

  useEffect(() => {
    setMounted(true);

    const updateTime = () => {
      const now = new Date();

      // Precise Asia/Kathmandu formatter
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kathmandu",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hour12: false,
      });

      const parts = formatter.formatToParts(now);
      let h = 0;
      let m = 0;
      let s = 0;

      for (const p of parts) {
        if (p.type === "hour") h = parseInt(p.value, 10);
        if (p.type === "minute") m = parseInt(p.value, 10);
        if (p.type === "second") s = parseInt(p.value, 10);
      }

      if (s !== lastSecRef.current) {
        lastSecRef.current = s;
        const pad = (n) => String(n).padStart(2, "0");

        // 12-Hour conversion
        const h12 = h % 12 === 0 ? 12 : h % 12;
        const period = h >= 12 ? "PM" : "AM";

        setTime({
          hours: pad(h12),
          minutes: pad(m),
          seconds: pad(s),
          period,
        });
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center gap-5 sm:gap-6">
      <div className={`flip-clock-container ${className}`.trim()}>
        <FlipCardUnit value={mounted ? time.hours : "--"} label={showLabels ? "Hours" : ""} />
        <FlipCardUnit value={mounted ? time.minutes : "--"} label={showLabels ? "Minutes" : ""} />
        <FlipCardUnit value={mounted ? time.seconds : "--"} label={showLabels ? "Seconds" : ""} />
      </div>

      {/* 12-Hour Period (AM / PM) Pill Indicator */}
      <div className="flex items-center gap-2">
        <span className="text-xs sm:text-sm font-mono font-bold tracking-widest px-4 py-1 rounded-full bg-white/[0.08] text-white border border-white/15 uppercase shadow-inner">
          {mounted ? time.period : "NPT"}
        </span>
      </div>
    </div>
  );
}
