"use client";

import React, { useState } from "react";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

/**
 * StudyEngineVisualizer
 * A retro-modern, playful, interactive "Study Engine" machine for BBA Easy Notes:
 * - Animated rotating gears, pulsing energy tubes, and bouncing engine pistons.
 * - Interactive controls: "Pour Chiya ☕", "Shield Server 🛡️", "Squash Typo 🔨".
 * - Visual indicator of engine RPM / Power based on selected fuel tier.
 * - GPU-accelerated CSS keyframe animations, gracefully disabled under reduced motion.
 */
export default function StudyEngineVisualizer({
  powerLevel = 65,
  activeTierName = "Hot Chiya & Biscuit",
  className = "",
}) {
  const prefersReducedMotion = usePrefersReducedMotion();

  // Interactive mini-states for student clicks
  const [chiyaCount, setChiyaCount] = useState(128);
  const [shieldActive, setShieldActive] = useState(false);
  const [bugSquashes, setBugSquashes] = useState(42);
  const [actionNotice, setActionNotice] = useState(null);

  const showNotice = (text) => {
    setActionNotice(text);
    setTimeout(() => {
      setActionNotice(null);
    }, 2800);
  };

  const handleFeedChiya = () => {
    setChiyaCount((c) => c + 1);
    showNotice("☕ +50 Caffeine added! Note transcription speed doubled!");
  };

  const handleActivateShield = () => {
    setShieldActive(true);
    showNotice("🛡️ Exam Night Shield Active! 10,000 TU downloads protected!");
    setTimeout(() => setShieldActive(false), 3000);
  };

  const handleSquashBug = () => {
    setBugSquashes((b) => b + 1);
    showNotice("🔨 Whacked! Accounting formula typo sent to oblivion!");
  };

  // Clamped power percentage (40% to 100%)
  const displayPower = Math.min(100, Math.max(40, powerLevel));

  return (
    <div
      className={`relative w-full max-w-3xl mx-auto rounded-3xl bg-[#0F172A] border-2 border-slate-700/80 shadow-2xl p-5 sm:p-7 text-white select-none overflow-hidden ${className}`.trim()}
    >
      {/* Background ambient engine glow */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

      {/* =================================================================== */}
      {/* 1. TOP STATUS CONSOLE                                               */}
      {/* =================================================================== */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                BBA Study Engine Mk-IV
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono font-semibold">
                ONLINE • 99.9% UPTIME
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Fuel Source:{" "}
              <span className="text-amber-400 font-semibold">{activeTierName}</span>
            </p>
          </div>
        </div>

        {/* Live Power Bar */}
        <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-700/80 px-3.5 py-1.5 rounded-xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Engine RPM:
          </span>
          <div className="w-24 sm:w-32 h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 rounded-full transition-all duration-700"
              style={{ width: `${displayPower}%` }}
            />
          </div>
          <span className="font-mono text-xs font-bold text-amber-300">
            {displayPower * 28} RPM
          </span>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. THE ANIMATED MACHINE (SVG DASHBOARD)                              */}
      {/* =================================================================== */}
      <div className="relative my-6 flex items-center justify-center">
        <svg
          viewBox="0 0 600 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full max-w-[560px] h-auto overflow-visible drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
          aria-label="Illustration of the animated BBA study engine with spinning gears, pressure valves, and vacuum tubes"
        >
          <defs>
            <style>{`
              @keyframes gearRotateClockwise {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
              @keyframes gearRotateCounter {
                from { transform: rotate(0deg); }
                to { transform: rotate(-360deg); }
              }
              @keyframes pistonPump {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-16px); }
              }
              @keyframes needleOscillate {
                0%, 100% { transform: rotate(-18deg); }
                50% { transform: rotate(26deg); }
              }
              @keyframes tubePulse {
                0%, 100% { opacity: 0.7; transform: scaleY(1); }
                50% { opacity: 1; transform: scaleY(1.08); }
              }
              @keyframes steamPuff {
                0% { opacity: 0; transform: translateY(0) scale(0.6); }
                40% { opacity: 0.8; transform: translateY(-12px) scale(1.1); }
                100% { opacity: 0; transform: translateY(-26px) scale(1.4); }
              }

              ${
                !prefersReducedMotion
                  ? `
                .anim-gear-cw { animation: gearRotateClockwise 6s linear infinite; transform-origin: 300px 120px; }
                .anim-gear-sm-ccw { animation: gearRotateCounter 3.5s linear infinite; transform-origin: 375px 120px; }
                .anim-gear-tiny-cw { animation: gearRotateClockwise 2.4s linear infinite; transform-origin: 232px 120px; }
                .anim-piston-1 { animation: pistonPump 0.9s ease-in-out infinite; }
                .anim-piston-2 { animation: pistonPump 0.9s ease-in-out 0.45s infinite; }
                .anim-gauge-needle { animation: needleOscillate 2.8s ease-in-out infinite; transform-origin: 100px 135px; }
                .anim-tube-glow { animation: tubePulse 2s ease-in-out infinite; transform-origin: bottom; }
                .anim-steam { animation: steamPuff 2.2s ease-out infinite; }
              `
                  : ""
              }
            `}</style>

            {/* Linear Gradients */}
            <linearGradient id="metalBody" x1="0" y1="0" x2="600" y2="240" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1E293B" />
              <stop offset="0.5" stopColor="#334155" />
              <stop offset="1" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id="brassGlow" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#F59E0B" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="tubeEnergy" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#60A5FA" />
              <stop offset="0.5" stopColor="#3B82F6" />
              <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>

          {/* Engine Foundation Chassis */}
          <rect x="40" y="45" width="520" height="150" rx="20" fill="url(#metalBody)" stroke="#475569" strokeWidth="3" />
          <rect x="48" y="53" width="504" height="134" rx="14" fill="#0B1329" stroke="#1E293B" strokeWidth="2" />

          {/* Chassis Bolt Rivets */}
          {[60, 180, 300, 420, 540].map((rx) => (
            <g key={rx}>
              <circle cx={rx} cy="50" r="3.5" fill="#64748B" />
              <circle cx={rx} cy="190" r="3.5" fill="#64748B" />
            </g>
          ))}

          {/* =============================================================== */}
          {/* LEFT SECTION: ANALOG PRESSURE & STEAM TANK                      */}
          {/* =============================================================== */}
          {/* Pressure Gauge Bezel */}
          <circle cx="100" cy="120" r="44" fill="#1E293B" stroke="#64748B" strokeWidth="4" />
          <circle cx="100" cy="120" r="38" fill="#F8FAFC" />
          {/* Gauge Ticks */}
          <path d="M72 120 A28 28 0 0 1 128 120" stroke="#94A3B8" strokeWidth="3" strokeDasharray="3 4" fill="none" />
          {/* Danger Zone Arc */}
          <path d="M120 100 A28 28 0 0 1 128 120" stroke="#EF4444" strokeWidth="3" fill="none" />
          <text x="100" y="112" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#64748B" letterSpacing="0.5">
            CRAM PSI
          </text>
          <text x="100" y="138" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0F172A">
            {Math.floor(displayPower * 1.8)}
          </text>
          {/* Gauge Needle */}
          <g className="anim-gauge-needle">
            <line x1="100" y1="135" x2="100" y2="92" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="100" cy="135" r="4.5" fill="#1E293B" />
          </g>

          {/* Exhaust Chimney & Steam Puffs */}
          <rect x="88" y="22" width="24" height="26" rx="4" fill="#334155" stroke="#475569" strokeWidth="2" />
          <rect x="84" y="18" width="32" height="6" rx="2" fill="#64748B" />
          {/* Steam Cloud Puffs */}
          <g className="anim-steam" transform="translate(100, 10)">
            <ellipse cx="0" cy="0" rx="10" ry="7" fill="#E2E8F0" opacity="0.6" />
            <ellipse cx="-4" cy="-5" rx="8" ry="6" fill="#CBD5E1" opacity="0.5" />
            <ellipse cx="6" cy="-4" rx="7" ry="5" fill="#F1F5F9" opacity="0.5" />
          </g>

          {/* =============================================================== */}
          {/* CENTER SECTION: INTERLOCKING GEAR DRIVE TRAIN                   */}
          {/* =============================================================== */}
          {/* Background Core Chamber Grid */}
          <rect x="175" y="65" width="250" height="110" rx="12" fill="#020617" stroke="#334155" strokeWidth="1.5" />
          <path d="M175 92 H425 M175 120 H425 M175 148 H425" stroke="#1E293B" strokeWidth="1" strokeDasharray="4 4" />

          {/* Center Main Brass Gear */}
          <g className="anim-gear-cw">
            <circle cx="300" cy="120" r="40" fill="url(#brassGlow)" stroke="#78350F" strokeWidth="2" />
            <circle cx="300" cy="120" r="26" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
            {/* Gear Teeth (12 cogs) */}
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x="294"
                y="74"
                width="12"
                height="10"
                rx="2"
                fill="#D97706"
                stroke="#78350F"
                strokeWidth="1"
                transform={`rotate(${i * 30} 300 120)`}
              />
            ))}
            {/* Center Hub */}
            <circle cx="300" cy="120" r="9" fill="#F59E0B" />
            <circle cx="300" cy="120" r="4" fill="#1E293B" />
          </g>

          {/* Right Sub-Gear (Counter-clockwise) */}
          <g className="anim-gear-sm-ccw">
            <circle cx="375" cy="120" r="24" fill="#475569" stroke="#1E293B" strokeWidth="2" />
            <circle cx="375" cy="120" r="14" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
            {Array.from({ length: 8 }).map((_, i) => (
              <rect
                key={i}
                x="371"
                y="91"
                width="8"
                height="8"
                rx="1.5"
                fill="#64748B"
                transform={`rotate(${i * 45} 375 120)`}
              />
            ))}
            <circle cx="375" cy="120" r="5" fill="#94A3B8" />
          </g>

          {/* Left Sub-Gear (Clockwise) */}
          <g className="anim-gear-tiny-cw">
            <circle cx="232" cy="120" r="18" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.5" />
            <circle cx="232" cy="120" r="9" fill="#0F172A" />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect
                key={i}
                x="229"
                y="98"
                width="6"
                height="6"
                rx="1"
                fill="#60A5FA"
                transform={`rotate(${i * 60} 232 120)`}
              />
            ))}
            <circle cx="232" cy="120" r="4" fill="#93C5FD" />
          </g>

          {/* =============================================================== */}
          {/* RIGHT SECTION: DUAL VACUUM ENERGY TUBES (GLOWING BLUE/AMBER)    */}
          {/* =============================================================== */}
          {/* Tube 1: Knowledge Filament (Blue) */}
          <g transform="translate(450, 70)">
            {/* Glass Vacuum Tube */}
            <rect x="0" y="0" width="26" height="85" rx="13" fill="#1E293B" stroke="#60A5FA" strokeWidth="2" opacity="0.9" />
            {/* Glowing Core Filament */}
            <g className="anim-tube-glow">
              <line x1="13" y1="18" x2="13" y2="72" stroke="url(#tubeEnergy)" strokeWidth="6" strokeLinecap="round" />
              <line x1="13" y1="22" x2="13" y2="68" stroke="#DBEAFE" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* Tube Base */}
            <rect x="-3" y="75" width="32" height="15" rx="3" fill="#334155" stroke="#475569" strokeWidth="1.5" />
          </g>

          {/* Tube 2: Caffeine & Server Endurance (Amber) */}
          <g transform="translate(495, 70)">
            <rect x="0" y="0" width="26" height="85" rx="13" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" opacity="0.9" />
            <g className="anim-tube-glow" style={{ animationDelay: "0.8s" }}>
              <line x1="13" y1="18" x2="13" y2="72" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
              <line x1="13" y1="22" x2="13" y2="68" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" />
            </g>
            <rect x="-3" y="75" width="32" height="15" rx="3" fill="#334155" stroke="#475569" strokeWidth="1.5" />
          </g>

          {/* Connecting Conduit Copper Pipe */}
          <path
            d="M144 120 H175 M425 120 H450 M476 120 H495"
            stroke="#B45309"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Shield Arc overlay (when activated) */}
          {shieldActive && (
            <g>
              <ellipse cx="300" cy="120" rx="240" ry="85" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 6" fill="#38BDF8" fillOpacity="0.08" />
              <circle cx="210" cy="90" r="4" fill="#38BDF8" />
              <circle cx="390" cy="150" r="4" fill="#38BDF8" />
            </g>
          )}
        </svg>
      </div>

      {/* Floating feedback alert for interactive clicks */}
      {actionNotice && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 bg-slate-900/95 border border-amber-400 text-amber-200 text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl shadow-xl transition-all duration-300 animate-bounce text-center">
          {actionNotice}
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. INTERACTIVE STUDENT CLICKER WORKBENCH                             */}
      {/* =================================================================== */}
      <div className="relative z-10 pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
        {/* Interactive Button 1: Feed Chiya */}
        <button
          type="button"
          onClick={handleFeedChiya}
          className="group flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400/60 transition-all active:scale-95 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl group-hover:scale-125 transition-transform">☕</span>
            <span className="text-xs font-bold text-slate-200">Pour Free Chiya</span>
          </div>
          <span className="text-[11px] text-amber-400/90 font-mono mt-1">
            {chiyaCount} Cups Poured
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5">
            +50 dev caffeine per tap
          </span>
        </button>

        {/* Interactive Button 2: Exam Night Shield */}
        <button
          type="button"
          onClick={handleActivateShield}
          className="group flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-sky-400/60 transition-all active:scale-95 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl group-hover:scale-125 transition-transform">🛡️</span>
            <span className="text-xs font-bold text-slate-200">Test Exam Shield</span>
          </div>
          <span className="text-[11px] text-sky-400/90 font-mono mt-1">
            {shieldActive ? "SHIELD ENGAGED!" : "Standby Ready"}
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5">
            Survives midnight traffic
          </span>
        </button>

        {/* Interactive Button 3: Squash Typo */}
        <button
          type="button"
          onClick={handleSquashBug}
          className="group flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-400/60 transition-all active:scale-95 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl group-hover:scale-125 transition-transform">🔨</span>
            <span className="text-xs font-bold text-slate-200">Squash a Typo</span>
          </div>
          <span className="text-[11px] text-emerald-400/90 font-mono mt-1">
            {bugSquashes} Typos Squashed
          </span>
          <span className="text-[10px] text-slate-500 mt-0.5">
            Keeps formulas 100% accurate
          </span>
        </button>
      </div>
    </div>
  );
}
