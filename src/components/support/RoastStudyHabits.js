"use client";

import React, { useState } from "react";
import { STUDENT_ROASTS } from "@/constants/support";
import { Flame, Copy, Check, Heart, Sparkles } from "lucide-react";
import StudioButton from "@/components/ui/StudioButton";

/**
 * RoastStudyHabits
 * Bold editorial broadsheet roast presentation with expressive typography
 * and an open poster composition.
 */
export default function RoastStudyHabits({ onSponsorClick, className = "" }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [roastNumber, setRoastNumber] = useState(1);

  const currentRoast = STUDENT_ROASTS[currentIndex] || STUDENT_ROASTS[0];

  const handleNextRoast = () => {
    let nextIdx;
    do {
      nextIdx = Math.floor(Math.random() * STUDENT_ROASTS.length);
    } while (nextIdx === currentIndex && STUDENT_ROASTS.length > 1);

    setCurrentIndex(nextIdx);
    setRoastNumber((n) => n + 1);
  };

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`🔥 "${currentRoast}" — from bbaeasynotes.com/support`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
              SCENE 06 • CAMPUS REALITY CHECK
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Roast My Study Habits 🌶️
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-black bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 px-3 py-1.5 rounded-full border border-rose-300 dark:border-rose-800">
            ROAST #{roastNumber} SERVED
          </span>
        </div>
      </div>

      {/* Massive Open Editorial Poster Presentation */}
      <div className="relative rounded-[2.5rem] bg-gradient-to-br from-rose-50 via-amber-50 to-orange-50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-900 border-2 border-rose-200 dark:border-rose-900/60 p-8 sm:p-14 md:p-16 shadow-2xl text-center overflow-hidden">
        {/* Massive Decorative Quote Glyph in Background */}
        <span className="absolute -top-12 -left-6 text-[180px] font-serif font-black text-rose-500/10 dark:text-rose-400/5 select-none pointer-events-none">
          “
        </span>

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Spicy Status Badge */}
          <div className="inline-flex items-center gap-2 bg-rose-500 text-white font-mono text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-md mb-8">
            <Flame className="w-4 h-4 fill-white" />
            <span>DIAGNOSIS: MAXIMUM EMOTIONAL DAMAGE</span>
          </div>

          {/* Monumental Roast Typography */}
          <p className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-[1.2] tracking-tight mb-10">
            “{currentRoast}”
          </p>

          {/* Action Button Row */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-rose-200/60 dark:border-rose-900/40">
            <StudioButton
              variant="clay-primary"
              size="lg"
              onClick={handleNextRoast}
              icon={Flame}
            >
              Roast Me Again!
            </StudioButton>

            <StudioButton
              variant="brutalist-soft"
              size="lg"
              onClick={handleCopy}
              icon={copied ? Check : Copy}
            >
              {copied ? "Copied! 📋" : "Copy Roast"}
            </StudioButton>

            {onSponsorClick && (
              <StudioButton
                variant="clay-accent"
                size="lg"
                onClick={() => onSponsorClick("coffee")}
                icon={Heart}
              >
                I Feel Attacked (Buy Chiya)
              </StudioButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
