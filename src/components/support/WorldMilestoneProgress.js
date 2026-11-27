"use client";

import React, { useState } from "react";
import { WORLD_MILESTONES } from "@/constants/support";
import { CheckCircle2, Clock, Sparkles, Server, BookOpen, Layers, Rocket, ArrowRight } from "lucide-react";

/**
 * WorldMilestoneProgress
 * An expansive, architectural progression journey showing how each development
 * phase physically expands the BBA Easy Notes miniature study universe.
 */
export default function WorldMilestoneProgress({ className = "" }) {
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  const activeMilestone = WORLD_MILESTONES[activeStageIndex] || WORLD_MILESTONES[0];

  const getStageIcon = (level) => {
    switch (level) {
      case 1:
        return <Server className="w-5 h-5" />;
      case 2:
        return <BookOpen className="w-5 h-5" />;
      case 3:
        return <Layers className="w-5 h-5" />;
      case 4:
        return <Rocket className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
              SCENE 03 • DEVELOPMENT HORIZON
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Build Our Little World
          </h2>
        </div>
        <p className="max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          Every note digitized, server hour maintained, and feature deployed physically expands the BBA Easy Notes study universe.
        </p>
      </div>

      {/* Connected Horizon Stage Conduit Track */}
      <div className="relative mb-8">
        {/* Horizontal Connecting Rail */}
        <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-slate-300 dark:bg-slate-700 -translate-y-1/2 z-0" />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
          {WORLD_MILESTONES.map((m, idx) => {
            const isCurrent = idx === activeStageIndex;
            const isCompleted = idx === 0;

            return (
              <button
                key={m.level}
                type="button"
                onClick={() => setActiveStageIndex(idx)}
                className={`group relative flex flex-col p-6 rounded-3xl text-left transition-all duration-300 cursor-pointer border-2 ${
                  isCurrent
                    ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-slate-950 dark:border-white shadow-2xl scale-[1.03]"
                    : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-400 shadow-md"
                }`}
              >
                {/* Stage Tag */}
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`font-mono text-[11px] font-black tracking-widest px-2.5 py-1 rounded-lg ${
                      isCurrent
                        ? "bg-amber-400 text-slate-950 font-black"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {m.stageCode}
                  </span>

                  {isCompleted ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-500">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Live
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      Active
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={`p-2.5 rounded-xl ${
                      isCurrent
                        ? "bg-white/10 dark:bg-slate-900/10 text-amber-300"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {getStageIcon(m.level)}
                  </div>
                  <h3 className="font-extrabold text-base leading-snug">
                    {m.title}
                  </h3>
                </div>

                <p
                  className={`text-xs mt-1 line-clamp-2 ${
                    isCurrent
                      ? "text-slate-300 dark:text-slate-700"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {m.tag}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expanded Blueprint Horizon Stage Display */}
      <div className="relative rounded-[2.5rem] bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white border-2 border-slate-800 p-8 sm:p-12 shadow-2xl overflow-hidden">
        {/* Subtle Architectural Grid Lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:32px_32px] opacity-25 pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-mono text-xs font-black bg-amber-400 text-slate-950 px-3 py-1 rounded-md">
                {activeMilestone.stageCode} FOCUS
              </span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-3 py-1 rounded-md">
                {activeMilestone.status}
              </span>
            </div>

            <h3 className="text-2xl sm:text-4xl font-black tracking-tight mb-4">
              {activeMilestone.title}
            </h3>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium mb-6">
              {activeMilestone.description}
            </p>

            {/* Verified Project Metric Callout */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 text-sm font-bold text-amber-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Verified Reality: {activeMilestone.metrics}</span>
            </div>
          </div>

          {/* Right: Diorama Architectural Mapping */}
          <div className="lg:col-span-5 bg-white/5 rounded-3xl p-6 border border-white/10">
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400 block mb-2">
              DIORAMA SECTOR ARCHITECTURE
            </span>
            <div className="flex items-start gap-4">
              <span className="text-4xl">🏝️</span>
              <div>
                <h4 className="font-bold text-base text-white">
                  3D Miniature Representation
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed mt-1">
                  {activeMilestone.dioramaFocus}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Sector Status:</span>
              <span className="text-emerald-400 font-bold">ONLINE & SYNCED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
