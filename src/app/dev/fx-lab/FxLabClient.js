"use client";

import { useState, useEffect } from "react";
import { Mascot, MASCOT_NAME } from "@/components/fx/Mascot";
import { SelfDraw } from "@/components/fx/SelfDraw";
import { Reveal } from "@/components/fx/Reveal";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

const MOODS = ["happy", "thinking", "waving", "celebrating", "sleepy"];
const PROPS = ["none", "clock", "heart", "speech", "magnifier"];
const SIZES = ["sm", "md", "lg"];

export default function FxLabClient() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [simulatedReduced, setSimulatedReduced] = useState(false);
  const [activeMood, setActiveMood] = useState("happy");
  const [activeProp, setActiveProp] = useState("heart");
  const [activeSize, setActiveSize] = useState("md");
  const [drawKey, setDrawKey] = useState(0);
  const [bursts, setBursts] = useState([]);

  // Sync simulated reduced motion to documentElement attribute
  useEffect(() => {
    if (simulatedReduced) {
      document.documentElement.setAttribute("data-reduced-motion", "true");
    } else {
      document.documentElement.removeAttribute("data-reduced-motion");
    }
  }, [simulatedReduced]);

  const triggerBurst = (type = "heart") => {
    const id = Date.now();
    const particles = Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const distance = 40 + Math.random() * 50;
      return {
        id: `${id}-${i}`,
        x: `${Math.cos(angle) * distance}px`,
        y: `${Math.sin(angle) * distance}px`,
        color:
          type === "heart"
            ? ["#F43F5E", "#FB7185", "#FDA4AF", "#F5B82E"][i % 4]
            : ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"][i % 5],
        symbol: type === "heart" ? "♥" : "✦",
        delay: `${(i % 3) * 0.04}s`,
      };
    });

    setBursts((prev) => [...prev, { id, particles }]);

    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 900);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 sm:p-10 font-sans">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header & Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                DEVELOPMENT ONLY
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                FX Animation Lab
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Test Mascot ({MASCOT_NAME}), SelfDraw, Reveal scroll animations, and CSS particle bursts.
            </p>
          </div>

          {/* Reduced Motion Toggle Button */}
          <div className="flex items-center gap-3 bg-slate-800/80 p-2 rounded-2xl border border-slate-700">
            <span className="text-xs font-semibold text-slate-300 pl-2">
              Reduced Motion: {simulatedReduced || prefersReducedMotion ? "ON" : "OFF"}
            </span>
            <button
              type="button"
              onClick={() => setSimulatedReduced((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                simulatedReduced
                  ? "bg-rose-500 text-white shadow-md"
                  : "bg-slate-700 hover:bg-slate-600 text-slate-200"
              }`}
            >
              {simulatedReduced ? "Simulating Reduce" : "Simulate Reduce"}
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 1. INTERACTIVE MASCOT EXPLORER                                 */}
        {/* ============================================================== */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>1. Mascot ({MASCOT_NAME}) Interactive Playground</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Interactive Preview Canvas */}
            <div className="lg:col-span-1 bg-slate-800/60 rounded-3xl p-8 border border-slate-700/80 flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
              <Mascot
                mood={activeMood}
                prop={activeProp}
                size={activeSize}
                bubbles={[`Hi, I'm ${MASCOT_NAME}!`, "Ready for semester exams?"]}
                label={`BBA Mascot ${MASCOT_NAME} looking ${activeMood}`}
              />
              <span className="text-xs text-slate-400 font-mono mt-4">
                mood=&quot;{activeMood}&quot; prop=&quot;{activeProp}&quot; size=&quot;{activeSize}&quot;
              </span>
            </div>

            {/* Controls Palette */}
            <div className="lg:col-span-2 bg-slate-800/40 rounded-3xl p-6 border border-slate-700/60 space-y-5">
              {/* Mood Selector */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Mood
                </label>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setActiveMood(m)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                        activeMood === m
                          ? "bg-blue-600 text-white shadow-md scale-105"
                          : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prop Selector */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Accessory Prop
                </label>
                <div className="flex flex-wrap gap-2">
                  {PROPS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setActiveProp(p)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                        activeProp === p
                          ? "bg-amber-500 text-slate-950 shadow-md scale-105"
                          : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setActiveSize(s)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                        activeSize === s
                          ? "bg-emerald-500 text-white shadow-md scale-105"
                          : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                      }`}
                    >
                      {s} ({s === "sm" ? "64px" : s === "md" ? "96px" : "140px"})
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* All Moods Matrix Display */}
          <div className="bg-slate-800/30 rounded-3xl p-6 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-slate-300">All 5 Mood States</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {MOODS.map((m) => (
                <div
                  key={m}
                  className="bg-slate-800/50 p-4 rounded-2xl flex flex-col items-center justify-center border border-slate-700/50"
                >
                  <Mascot mood={m} size="sm" />
                  <span className="text-xs font-bold text-slate-300 capitalize mt-2">{m}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 2. SELFDRAW DEMO                                               */}
        {/* ============================================================== */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>2. SelfDraw (Normalized pathLength=&quot;1&quot; Stroke Draw + Fill Fade)</span>
            </h2>
            <button
              type="button"
              onClick={() => setDrawKey((k) => k + 1)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-400 border border-slate-700 cursor-pointer"
            >
              Replay Draw
            </button>
          </div>

          <div className="bg-slate-800/50 rounded-3xl p-8 border border-slate-700/60 flex flex-wrap items-center justify-around gap-8">
            {/* Academic Cap Icon SelfDraw */}
            <div className="flex flex-col items-center gap-2">
              <svg width="90" height="90" viewBox="0 0 24 24" fill="none" className="overflow-visible">
                <SelfDraw key={`draw-cap-${drawKey}`} duration={1.2} strokeColor="#F5B82E" strokeWidth={1.8}>
                  <path d="M12 3L1 9L12 15L21 10.09V17H23V9M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" fill="#F5B82E" />
                </SelfDraw>
              </svg>
              <span className="text-xs font-mono text-slate-400">Academy Cap</span>
            </div>

            {/* Book Spine Icon SelfDraw */}
            <div className="flex flex-col items-center gap-2">
              <svg width="90" height="90" viewBox="0 0 24 24" fill="none" className="overflow-visible">
                <SelfDraw key={`draw-book-${drawKey}`} duration={1.2} strokeColor="#60A5FA" strokeWidth={1.8}>
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" fill="#1D4ED8" />
                  <path d="M6 6h10 M6 10h8" stroke="#93C5FD" strokeWidth="1.5" />
                </SelfDraw>
              </svg>
              <span className="text-xs font-mono text-slate-400">Open Volume</span>
            </div>

            {/* Award Medal SelfDraw */}
            <div className="flex flex-col items-center gap-2">
              <svg width="90" height="90" viewBox="0 0 24 24" fill="none" className="overflow-visible">
                <SelfDraw key={`draw-medal-${drawKey}`} duration={1.2} strokeColor="#34D399" strokeWidth={1.8}>
                  <circle cx="12" cy="8" r="7" fill="#059669" />
                  <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" fill="#10B981" />
                </SelfDraw>
              </svg>
              <span className="text-xs font-mono text-slate-400">Honor Medal</span>
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 3. REVEAL WRAPPER (Scroll IntersectionObserver)               */}
        {/* ============================================================== */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
            <span>3. Reveal Wrapper (One-Time Viewport Scroll Reveal)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Reveal direction="up" delay={0.05} className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50">
              <span className="text-xs font-bold text-purple-400">CARD 01</span>
              <h4 className="font-bold text-white mt-1">Syllabus Outlines</h4>
              <p className="text-xs text-slate-400 mt-1">Fades and rises smoothly when scrolled into view.</p>
            </Reveal>

            <Reveal direction="up" delay={0.15} className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50">
              <span className="text-xs font-bold text-purple-400">CARD 02</span>
              <h4 className="font-bold text-white mt-1">Model Question Sets</h4>
              <p className="text-xs text-slate-400 mt-1">Zero layout shift: strictly transform &amp; opacity.</p>
            </Reveal>

            <Reveal direction="up" delay={0.25} className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50">
              <span className="text-xs font-bold text-purple-400">CARD 03</span>
              <h4 className="font-bold text-white mt-1">Chapter Lecture Notes</h4>
              <p className="text-xs text-slate-400 mt-1">Disconnects observer after initial entry.</p>
            </Reveal>
          </div>
        </section>

        {/* ============================================================== */}
        {/* 4. BURST EFFECT (Hearts & Confetti Particles)                  */}
        {/* ============================================================== */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>4. Particle Burst Effect (CSS-Only fx-burst)</span>
          </h2>

          <div className="bg-slate-800/50 rounded-3xl p-8 border border-slate-700/60 flex flex-col items-center justify-center min-h-[220px] relative overflow-hidden">
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => triggerBurst("heart")}
                className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-lg flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
              >
                <span>♥</span>
                <span>Burst Hearts</span>
              </button>

              <button
                type="button"
                onClick={() => triggerBurst("confetti")}
                className="px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
              >
                <span>✦</span>
                <span>Burst Confetti</span>
              </button>
            </div>

            {/* Particle Container */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {bursts.map((b) => (
                <div key={b.id} className="relative">
                  {b.particles.map((p) => (
                    <span
                      key={p.id}
                      className="absolute fx-burst text-lg select-none"
                      style={{
                        color: p.color,
                        animationDelay: p.delay,
                        "--burst-x": p.x,
                        "--burst-y": p.y,
                      }}
                    >
                      {p.symbol}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
