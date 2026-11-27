"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Zap, Heart, RotateCcw, ArrowRight, Sparkles } from "lucide-react";
import StudioButton from "@/components/ui/StudioButton";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

/**
 * FeedDeveloperScene
 * An art-directed, tactile miniature studio scene where students interactively
 * feed the exhausted developer with real 3D clay tokens.
 */
export default function FeedDeveloperScene({ onSponsorClick, className = "" }) {
  const prefersReducedMotion = usePrefersReducedMotion();

  const [energy, setEnergy] = useState(28);
  const [currentMessage, setCurrentMessage] = useState(
    "Developer status: 4 hours of sleep, running on pure academic anxiety. Feed me!"
  );
  const [activeItem, setActiveItem] = useState(null);
  const [isFeeding, setIsFeeding] = useState(false);
  const [feedCount, setFeedCount] = useState(0);

  const SNACK_ITEMS = [
    {
      id: "coffee",
      name: "Hot Chiya",
      action: "System Reboot",
      image: "/support/clay-coffee-token.jpg",
      energyBoost: 25,
      response: "System reboot successful. Coffee injected directly into bloodstream! ☕",
      tierId: "coffee",
      tagline: "+25% Caffeine Surge",
      accent: "amber",
    },
    {
      id: "noodles",
      name: "Wai-Wai Ramen",
      action: "Survival Protocol",
      image: "/support/clay-noodle-token.jpg",
      energyBoost: 35,
      response: "Emergency survival protocol activated! Raw noodles crushed, seasoning poured. 🍜",
      tierId: "noodles",
      tagline: "+35% Brainpower Surge",
      accent: "emerald",
    },
    {
      id: "pizza",
      name: "Crispy Pizza",
      action: "+200% Dopamine",
      image: "/support/clay-pizza-token.jpg",
      energyBoost: 40,
      response: "Developer happiness increased by 200%! Dopamine optimal, bugs obliterated! 🍕",
      tierId: "pizza",
      tagline: "+40% Bug Squashing Power",
      accent: "rose",
    },
  ];

  const handleFeed = (snack) => {
    if (isFeeding) return;

    setIsFeeding(true);
    setActiveItem(snack);
    setCurrentMessage(snack.response);
    setFeedCount((prev) => prev + 1);

    setEnergy((prev) => Math.min(100, prev + snack.energyBoost));

    setTimeout(() => {
      setIsFeeding(false);
    }, 1100);
  };

  const handleReset = () => {
    setEnergy(25);
    setCurrentMessage("Developer status: Low battery. Needs another dose of hot chiya.");
    setActiveItem(null);
  };

  const getMascotExpression = () => {
    if (energy >= 100) {
      return {
        face: "⚡🤩⚡",
        title: "OVERCLOCKED SPEED!",
        halo: "ring-8 ring-amber-400 shadow-[0_0_50px_rgba(245,158,11,0.6)] animate-pulse",
        bg: "bg-gradient-to-tr from-amber-400 via-orange-500 to-yellow-300",
        textColor: "text-amber-500",
      };
    }
    if (energy >= 65) {
      return {
        face: "😃✨",
        title: "High Productivity Flow",
        halo: "ring-4 ring-emerald-400/50 shadow-emerald-400/30",
        bg: "bg-gradient-to-tr from-emerald-500 to-teal-400",
        textColor: "text-emerald-500",
      };
    }
    if (energy >= 45) {
      return {
        face: "🙂☕",
        title: "Awake & Compiling",
        halo: "ring-2 ring-blue-400/40",
        bg: "bg-gradient-to-tr from-blue-500 to-sky-400",
        textColor: "text-blue-500",
      };
    }
    return {
      face: "🥱😴",
      title: "Critically Exhausted",
      halo: "ring-1 ring-slate-400/30",
      bg: "bg-gradient-to-tr from-slate-600 to-slate-800",
      textColor: "text-slate-400",
    };
  };

  const mascot = getMascotExpression();

  return (
    <div className={`relative w-full ${className}`}>
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
              SCENE 02 • INTERACTIVE STUDIO LAB
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Feed Our Developer
          </h2>
        </div>
        <p className="max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          Behind every late-night note summary and verified question solver is an exhausted student developer. Tap the snacks below to revive him!
        </p>
      </div>

      {/* Main Studio Counter Stage */}
      <div className="relative rounded-[2.5rem] bg-gradient-to-b from-[#F5F2EA] to-[#EAE5D9] dark:from-slate-900 dark:to-slate-950 border-2 border-slate-300/80 dark:border-slate-800 shadow-2xl p-6 sm:p-10 md:p-12 overflow-hidden">
        {/* Architectural Grid & Ambient Atmosphere */}
        <div className="absolute inset-0 bg-[radial-gradient(#CBD5E1_1px,transparent_1px)] dark:bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: The Mascot & Energy Gauge Display */}
          <div className="lg:col-span-5 flex flex-col items-center text-center">
            {/* Flying Projectile Animation */}
            {isFeeding && activeItem && activeItem.image && (
              <div
                className={`absolute z-30 w-24 h-24 pointer-events-none transition-all duration-700 ease-out ${
                  prefersReducedMotion ? "opacity-100 scale-125" : "animate-bounce"
                }`}
              >
                <Image
                  src={activeItem.image}
                  alt="Feeding snack"
                  width={96}
                  height={96}
                  className="rounded-2xl shadow-2xl object-cover"
                />
              </div>
            )}

            {/* Mascot Character Avatar */}
            <div className="relative my-4">
              <div
                className={`w-36 h-36 sm:w-44 sm:h-44 rounded-[2.2rem] ${mascot.bg} ${mascot.halo} flex items-center justify-center transition-all duration-500 shadow-2xl`}
              >
                <span className="text-6xl sm:text-7xl select-none filter drop-shadow-md">
                  {mascot.face}
                </span>
              </div>

              {/* Character ID tag */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-900 text-amber-300 border border-slate-700 font-mono text-[11px] font-black px-4 py-1 rounded-full shadow-lg whitespace-nowrap">
                Pawan • Dev Mascot
              </div>
            </div>

            {/* Retro Analog Liquid Voltage Tube Gauge */}
            <div className="w-full max-w-xs mt-6 bg-white/80 dark:bg-slate-800/90 backdrop-blur-md rounded-2xl p-4 border border-slate-300 dark:border-slate-700 shadow-md">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                  Dev Voltage:
                </span>
                <span className="font-mono text-sm text-slate-900 dark:text-white">
                  {energy}%
                </span>
              </div>

              {/* Glass Tube Container */}
              <div className="relative w-full h-4 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5 border border-slate-300 dark:border-slate-600 shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    energy >= 80
                      ? "bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 shadow-[0_0_12px_#F59E0B]"
                      : energy >= 50
                      ? "bg-gradient-to-r from-emerald-400 to-teal-500 shadow-[0_0_10px_#10B981]"
                      : "bg-slate-400"
                  }`}
                  style={{ width: `${energy}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                <span>0V (Sleep)</span>
                <span className={mascot.textColor}>{mascot.title}</span>
                <span>100V (Peak)</span>
              </div>
            </div>
          </div>

          {/* Right: The Studio Food Selection Bar & Speech Output */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full">
            {/* Witty Mascot Speech Bubble */}
            <div className="relative bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-7 border-2 border-slate-300 dark:border-slate-700 shadow-xl mb-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
                MASCOT SPEECH SYNTHESIS
              </span>
              <p className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                “{currentMessage}”
              </p>
            </div>

            {/* 3 Physical 3D Snack Trays (With Real Generated 3D Clay Assets) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {SNACK_ITEMS.map((snack) => (
                <button
                  key={snack.id}
                  type="button"
                  onClick={() => handleFeed(snack)}
                  className="group relative flex flex-col items-center text-center p-4 rounded-3xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 shadow-md hover:shadow-xl transition-all duration-200 cursor-pointer active:scale-95"
                >
                  {/* Generated 3D Clay Image Thumbnail */}
                  <div className="w-20 h-20 rounded-2xl overflow-hidden mb-3 shadow-inner bg-slate-100 dark:bg-slate-900 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {snack.image ? (
                      <Image
                        src={snack.image}
                        alt={snack.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl">☕</span>
                    )}
                  </div>

                  <span className="font-black text-base text-slate-900 dark:text-white">
                    {snack.name}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    +{snack.energyBoost}% Boost
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                    {snack.action}
                  </span>
                </button>
              ))}
            </div>

            {/* Footer Action Bar */}
            <div className="mt-8 pt-6 border-t border-slate-300/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Energy Tube</span>
              </button>

              {onSponsorClick && (
                <StudioButton
                  variant="clay-accent"
                  size="md"
                  onClick={() =>
                    onSponsorClick(activeItem ? activeItem.tierId : "coffee")
                  }
                  icon={Heart}
                >
                  Send Real Chiya to Dev
                </StudioButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
