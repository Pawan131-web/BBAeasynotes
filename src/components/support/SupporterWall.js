"use client";

import React from "react";
import { COMMUNITY_SUPPORTERS, TRANSPARENT_METRICS } from "@/constants/support";
import { Heart, ShieldCheck, CheckCircle2, MessageSquareHeart } from "lucide-react";

/**
 * SupporterWall
 * High-impact transparent financial metrics and an authentic community sticky-note
 * wall of student appreciation from colleges across Nepal.
 */
export default function SupporterWall({ className = "" }) {
  return (
    <div className={`relative w-full space-y-20 ${className}`}>
      {/* 1. Transparent Financial Metrics & Founder's Letter */}
      <div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
                SCENE 07 • TRANSPARENCY & ALLOCATION
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              Where Does Your Support Go?
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            We are student-first and self-funded. Zero corporate venture capital, zero tracking pixels, zero paywalls.
          </p>
        </div>

        {/* 4 Massive Display Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {TRANSPARENT_METRICS.map((item, idx) => (
            <div
              key={idx}
              className="p-8 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-xl flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-4xl sm:text-5xl font-black text-slate-950 dark:text-white tracking-tight block mb-2">
                  {item.value}
                </span>
                <h3 className="font-black text-base text-slate-900 dark:text-slate-100">
                  {item.label}
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Founder's Personal Studio Letter */}
        <div className="rounded-[2.5rem] bg-[#F7F4EE] dark:bg-slate-900 border-2 border-slate-300/80 dark:border-slate-800 p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center gap-8">
          <div className="w-20 h-20 rounded-3xl bg-amber-500 text-slate-950 font-black text-3xl flex items-center justify-center shadow-xl shrink-0">
            PR
          </div>
          <div className="flex-1 text-center md:text-left">
            <span className="font-mono text-xs uppercase tracking-widest text-amber-600 dark:text-amber-400 font-black block mb-1">
              FOUNDER'S NOTE
            </span>
            <h4 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white mb-2">
              A Personal Promise from Pawan Rimal
            </h4>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              “I started BBA Easy Notes because I experienced firsthand how chaotic exam weeks are when study materials are scattered across 20 Telegram channels, blurry photos, and confusing syllabi. Every single rupee you send directly helps us pay high-speed NVMe hosting bills, purchase physical TU curriculum textbooks in Kathmandu, and keep this entire library free forever for every Nepali student.”
            </p>
            <div className="mt-4 font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
              Founder & Creator • BBA Easy Notes Nepal
            </div>
          </div>
        </div>
      </div>

      {/* 2. Community Sticky-Note Showcase */}
      <div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
                SCENE 08 • COMMUNITY APPRECIATION
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              Supporter Wall of Fame
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Real shoutouts from university students across Kathmandu, Pokhara, and all over Nepal.
          </p>
        </div>

        {/* Scattered Sticky Notes Wall */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {COMMUNITY_SUPPORTERS.map((s, idx) => {
            const rotations = ["-rotate-1", "rotate-2", "-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
            const colors = [
              "bg-amber-50 dark:bg-slate-900 border-amber-200 dark:border-amber-800",
              "bg-rose-50 dark:bg-slate-900 border-rose-200 dark:border-rose-800",
              "bg-emerald-50 dark:bg-slate-900 border-emerald-200 dark:border-emerald-800",
              "bg-blue-50 dark:bg-slate-900 border-blue-200 dark:border-blue-800",
              "bg-purple-50 dark:bg-slate-900 border-purple-200 dark:border-purple-800",
              "bg-orange-50 dark:bg-slate-900 border-orange-200 dark:border-orange-800",
            ];

            return (
              <div
                key={idx}
                className={`p-6 rounded-3xl border-2 ${colors[idx % colors.length]} ${rotations[idx % rotations.length]} shadow-md hover:shadow-xl hover:rotate-0 transition-all duration-300 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {s.tag}
                    </span>
                    <span className="text-sm">📌</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 font-semibold italic leading-relaxed">
                    “{s.note}”
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <h5 className="font-black text-sm text-slate-950 dark:text-white">
                      {s.name}
                    </h5>
                    <span className="text-xs text-slate-500 font-medium">
                      {s.college}
                    </span>
                  </div>
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
