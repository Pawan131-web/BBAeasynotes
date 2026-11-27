"use client";

import React, { useState } from "react";
import Image from "next/image";
import { SUPPORT_TIERS } from "@/constants/support";
import { Sparkles, ArrowRight, Check, Crown } from "lucide-react";
import StudioButton from "@/components/ui/StudioButton";

/**
 * ContributionSelector
 * Distinctive, tactile sculpted contribution tokens with creative silhouettes,
 * real 3D clay asset artwork, bold typography, and interactive selection states.
 */
export default function ContributionSelector({ onProceedToPayment, className = "" }) {
  const [selectedTierId, setSelectedTierId] = useState("coffee");
  const [customAmount, setCustomAmount] = useState("");
  const [isCustomMode, setIsCustomMode] = useState(false);

  const selectedTier =
    SUPPORT_TIERS.find((t) => t.id === selectedTierId) || SUPPORT_TIERS[0];
  const activeAmount =
    isCustomMode && customAmount
      ? parseInt(customAmount, 10) || 0
      : selectedTier.amountNpr;

  const handleSelectTier = (tierId) => {
    setIsCustomMode(false);
    setSelectedTierId(tierId);
  };

  const handleCustomChange = (e) => {
    const val = e.target.value.replace(/\D/g, "");
    setCustomAmount(val);
    setIsCustomMode(true);
  };

  const handleQuickPreset = (amt) => {
    setCustomAmount(amt.toString());
    setIsCustomMode(true);
  };

  const handleContinue = () => {
    if (onProceedToPayment) {
      onProceedToPayment({
        tier: isCustomMode ? null : selectedTier,
        amountNpr: activeAmount,
        isCustom: isCustomMode,
      });
    }
  };

  return (
    <div id="contribution-section" className={`relative w-full ${className}`}>
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
              SCENE 04 • SCULPTED CONTRIBUTION TOKENS
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Choose Your Fuel
          </h2>
        </div>
        <p className="max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          Choose a fuel tier to power our cloud servers and physical textbook transcriptions. Each tier sponsors a real development milestone.
        </p>
      </div>

      {/* 4 Distinctly Sculpted Token Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {SUPPORT_TIERS.map((tier) => {
          const isSelected = !isCustomMode && selectedTierId === tier.id;

          // Bespoke silhouette and accent per tier
          const cardShapeStyles = {
            coffee: "rounded-3xl",
            noodles: "rounded-t-[3rem] rounded-b-3xl",
            pizza: "rounded-3xl",
            legendary: "rounded-3xl border-indigo-500/40",
          }[tier.id];

          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => handleSelectTier(tier.id)}
              className={`group relative flex flex-col p-6 text-left transition-all duration-300 cursor-pointer ${cardShapeStyles} border-2 ${
                isSelected
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-slate-950 dark:border-white shadow-2xl scale-[1.03]"
                  : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:border-slate-400 shadow-lg hover:shadow-xl"
              }`}
            >
              {/* Top Badge & Checkmark */}
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                    isSelected
                      ? "bg-amber-400 text-slate-950"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {tier.badge}
                </span>

                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors ${
                    isSelected
                      ? "bg-emerald-500 border-emerald-400 text-white"
                      : "border-slate-300 dark:border-slate-700 text-transparent"
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>

              {/* 3D Visual Token Image Container */}
              <div className="my-3 flex items-center justify-center">
                <div
                  className={`w-28 h-28 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 ${
                    isSelected
                      ? "bg-white/10"
                      : "bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {tier.clayImage ? (
                    <Image
                      src={tier.clayImage}
                      alt={tier.name}
                      width={112}
                      height={112}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-amber-400">
                      <Crown className="w-12 h-12 stroke-[1.8]" />
                      <span className="text-[10px] font-black uppercase tracking-widest mt-1">
                        Legendary
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Price & Name */}
              <div className="mt-4 text-center">
                <div className="font-mono text-3xl font-black tracking-tight leading-none">
                  NPR {tier.amountNpr}
                </div>
                <h3 className="font-extrabold text-base sm:text-lg mt-1.5">
                  {tier.name}
                </h3>
                <p
                  className={`text-xs mt-0.5 ${
                    isSelected
                      ? "text-slate-300 dark:text-slate-700"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {tier.subtitle}
                </p>
              </div>

              {/* Impact Statement */}
              <div
                className={`mt-5 pt-4 border-t text-xs font-medium leading-relaxed ${
                  isSelected
                    ? "border-white/20 text-slate-300 dark:text-slate-700"
                    : "border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                {tier.impact}
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Amount Studio Bar */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-base font-black text-slate-900 dark:text-white">
            Custom Amount Contribution
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose any amount to sponsor physical board syllabus books from Kathmandu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {[300, 1000, 2500].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleQuickPreset(preset)}
              className={`px-4 py-2 rounded-xl text-xs font-black font-mono transition-all cursor-pointer border-2 ${
                isCustomMode && parseInt(customAmount, 10) === preset
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-transparent shadow-md"
                  : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400"
              }`}
            >
              NPR {preset}
            </button>
          ))}

          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-xs font-mono font-black text-slate-400">
              NPR
            </span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Other"
              value={customAmount}
              onChange={handleCustomChange}
              className="w-32 pl-13 pr-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-sm font-mono font-black text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Selected Action Bar with Studio Tactile Button */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-amber-400 font-bold block mb-1">
            SELECTED CONTRIBUTION
          </span>
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-3xl sm:text-4xl font-black text-white">
              NPR {activeAmount}
            </span>
            <span className="text-xs text-slate-400 font-semibold">
              • {isCustomMode ? "Custom Package" : selectedTier.name}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1 max-w-md">
            {isCustomMode
              ? "Your direct contribution keeps our servers humming and notes 100% free."
              : selectedTier.humor}
          </p>
        </div>

        <StudioButton
          variant="clay-primary"
          size="lg"
          onClick={handleContinue}
          icon={ArrowRight}
          iconPosition="right"
          className="w-full sm:w-auto"
        >
          Continue to Payment
        </StudioButton>
      </div>
    </div>
  );
}
