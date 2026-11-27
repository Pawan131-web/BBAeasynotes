"use client";

import React, { useState } from "react";
import { QUIZ_QUESTIONS, STUDENT_ARCHETYPES } from "@/constants/support";
import { Share2, RotateCcw, Heart, ArrowRight, Sparkles, Award, QrCode } from "lucide-react";
import StudioButton from "@/components/ui/StudioButton";

/**
 * StudentPersonalityQuiz
 * Standalone playful quiz experience with visually expressive answer choices
 * and a collectible holographic student ID pass diagnosis.
 */
export default function StudentPersonalityQuiz({ onSponsorClick, className = "" }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [scores, setScores] = useState({
    pdf_hoarder: 0,
    archaeologist: 0,
    highlighter: 0,
    philosopher: 0,
    last_minute: 0,
  });
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const totalQuestions = QUIZ_QUESTIONS.length;
  const currentQ = QUIZ_QUESTIONS[currentStep];

  const handleSelectOption = (index, option) => {
    setSelectedIdx(index);

    const next = { ...scores };
    if (option.points) {
      Object.entries(option.points).forEach(([k, pts]) => {
        next[k] = (next[k] || 0) + pts;
      });
    }
    setScores(next);

    setTimeout(() => {
      setSelectedIdx(null);
      if (currentStep + 1 < totalQuestions) {
        setCurrentStep(currentStep + 1);
      } else {
        setIsCompleted(true);
      }
    }, 400);
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setSelectedIdx(null);
    setScores({
      pdf_hoarder: 0,
      archaeologist: 0,
      highlighter: 0,
      philosopher: 0,
      last_minute: 0,
    });
    setIsCompleted(false);
  };

  const getWinner = () => {
    let bestKey = "pdf_hoarder";
    let highest = -1;
    Object.entries(scores).forEach(([k, v]) => {
      if (v > highest) {
        highest = v;
        bestKey = k;
      }
    });
    return STUDENT_ARCHETYPES[bestKey] || STUDENT_ARCHETYPES.pdf_hoarder;
  };

  const archetype = getWinner();

  const handleShare = () => {
    const text = `🎓 BBA Easy Notes Diagnosis: "${archetype.title}" (${archetype.badge})!\n${archetype.quote}\nFind your study archetype at bbaeasynotes.com/support`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
            <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">
              SCENE 05 • ACADEMIC PSYCHOMETRIC TEST
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            What Kind of Student Are You?
          </h2>
        </div>
        <p className="max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          4 quick questions to discover your certified BBA cramming archetype and unlock your campus superpower.
        </p>
      </div>

      {!isCompleted ? (
        /* Quiz Active Screen */
        <div className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-2xl p-8 sm:p-12">
          {/* Top Progress Track */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800 mb-8">
            <span className="font-mono text-xs font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
              QUESTION 0{currentStep + 1} OF 0{totalQuestions}
            </span>

            {/* Stepped Pill Dots */}
            <div className="flex items-center gap-2">
              {Array.from({ length: totalQuestions }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === currentStep
                      ? "w-8 bg-purple-600"
                      : i < currentStep
                      ? "w-2 bg-emerald-500"
                      : "w-2 bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Question Text */}
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white leading-tight mb-8">
            {currentQ.question}
          </h3>

          {/* 4 Large Tactile Answer Tiles */}
          <div className="grid grid-cols-1 gap-4">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedIdx === idx;
              const letter = String.fromCharCode(65 + idx);

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx, option)}
                  className={`group relative flex items-start gap-5 p-5 sm:p-6 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-purple-600 text-white border-purple-600 shadow-lg scale-[1.01]"
                      : "bg-slate-50 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700/80 hover:border-purple-400 hover:bg-purple-50/40 dark:hover:bg-slate-800 shadow-sm"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-black text-sm shrink-0 border transition-colors ${
                      isSelected
                        ? "bg-white text-purple-600 border-white"
                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 group-hover:border-purple-400"
                    }`}
                  >
                    {letter}
                  </div>

                  <span className="text-base sm:text-lg font-bold leading-relaxed pt-1">
                    {option.text}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* The Holographic Student ID Pass Diagnosis */
        <div className="max-w-2xl mx-auto rounded-[2.5rem] bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white border-2 border-purple-500/40 shadow-2xl p-8 sm:p-12 relative overflow-hidden">
          {/* Hologram Sheen Background */}
          <div className="absolute inset-0 bg-[radial-gradient(#C084FC_1px,transparent_1px)] [background-size:20px_20px] opacity-20 pointer-events-none" />

          {/* Hologram Card Top Header */}
          <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-8 relative z-10">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="font-mono text-xs font-black uppercase tracking-widest text-amber-300">
                OFFICIAL STUDENT ACCREDITATION PASS
              </span>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              TU • PU • PoU • KU
            </span>
          </div>

          {/* Archetype Showcase */}
          <div className="text-center relative z-10">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-6xl shadow-2xl mx-auto mb-5 border-2 border-white/20">
              {archetype.emoji}
            </div>

            <span className="inline-block font-mono text-xs font-black uppercase tracking-widest bg-amber-400 text-slate-950 px-3 py-1 rounded-full mb-3">
              {archetype.badge}
            </span>

            <h3 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-4">
              {archetype.title}
            </h3>

            <div className="p-5 rounded-2xl bg-white/10 border border-white/15 italic font-bold text-base sm:text-lg text-purple-200 mb-6 leading-relaxed">
              {archetype.quote}
            </div>

            <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed mb-8">
              {archetype.description}
            </p>

            {/* Superpower Box */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left flex items-start gap-3 mb-8">
              <span className="text-2xl">⚡</span>
              <div>
                <span className="font-mono text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                  CAMPUS SUPERPOWER
                </span>
                <p className="text-sm font-bold text-white mt-0.5">
                  {archetype.superpower}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-white/10">
              <StudioButton
                variant="brutalist-soft"
                size="md"
                onClick={handleShare}
                icon={Share2}
              >
                {copiedShare ? "Pass Copied! 📋" : "Share Pass"}
              </StudioButton>

              <StudioButton
                variant="ghost-studio"
                size="md"
                onClick={handleRestart}
                icon={RotateCcw}
                className="text-white hover:text-white"
              >
                Retake Quiz
              </StudioButton>

              {onSponsorClick && (
                <StudioButton
                  variant="clay-primary"
                  size="md"
                  onClick={() => onSponsorClick(archetype.fuelTierId)}
                  icon={Heart}
                >
                  Fuel as {archetype.title}
                </StudioButton>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
