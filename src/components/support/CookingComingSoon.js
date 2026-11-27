"use client";

import React from "react";

/**
 * CookingComingSoon
 * Pixel-accurate, art-directed dark-aesthetic adaptation of "This site is cooking":
 * - Deep midnight slate backdrop (#0A0F1D / #0B132B) with luminous aurora glow (rose & cyan).
 * - Animated chips mascot "cooking" above the headline.
 * - Floating blurred 3D glowing teal star on the bottom-left.
 * - Floating blurred 3D glowing coral pointer on the bottom-right.
 * - Elegant serif typography "This site is cooking." (luminous white + coral) with hand-drawn coral doodle underline.
 * - "Because let's be honest: your project can't sit on 'coming soon'."
 * - "Meanwhile, let's connect:" with social media icons.
 */
export default function CookingComingSoon() {
  return (
    <section className="relative w-full min-h-[calc(100vh-80px)] flex flex-col justify-center items-center overflow-hidden font-sans select-none px-4 py-12 sm:py-16 bg-[#0A0F1D] text-slate-100">
      {/* 1. Deep Atmospheric Dark Aurora Canvas */}
      <div className="absolute inset-0 -z-20 bg-gradient-to-b from-[#080D1A] via-[#0A0F1D] to-[#0D1527]" />

      {/* Top-Left Glowing Rose / Coral Aurora */}
      <div className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-[#FB7185]/20 via-[#F43F5E]/12 to-transparent blur-3xl -z-10 pointer-events-none" />

      {/* Top-Right Glowing Sky Cyan / Teal Aurora */}
      <div className="absolute -top-20 -right-20 w-[540px] h-[540px] rounded-full bg-gradient-to-bl from-[#38BDF8]/20 via-[#0EA5E9]/12 to-transparent blur-3xl -z-10 pointer-events-none" />

      {/* Bottom-Left Glowing Deep Cyan / Teal Aurora */}
      <div className="absolute -bottom-24 -left-20 w-[560px] h-[560px] rounded-full bg-gradient-to-tr from-[#14B8A6]/25 via-[#0D9488]/15 to-transparent blur-3xl -z-10 pointer-events-none" />

      {/* Bottom-Right Glowing Warm Coral Aurora */}
      <div className="absolute -bottom-24 -right-24 w-[560px] h-[560px] rounded-full bg-gradient-to-tl from-[#FA7268]/25 via-[#E11D48]/15 to-transparent blur-3xl -z-10 pointer-events-none" />

      {/* Subtle Central Ambient Glow */}
      <div className="absolute inset-0 [background:radial-gradient(circle_at_center,rgba(56,189,248,0.06)_0%,rgba(244,63,94,0.04)_40%,transparent_75%)] -z-10 pointer-events-none" />

      {/* 2. Floating Blurred 3D Foreground Elements */}
      {/* Bottom-Left Blurred 3D Spiked Star in Glowing Deep Teal */}
      <div className="absolute bottom-6 sm:bottom-10 left-2 sm:left-10 -z-10 pointer-events-none">
        <svg
          viewBox="0 0 100 100"
          className="w-44 h-44 sm:w-60 sm:h-60 text-[#14B8A6] fill-current transform -rotate-12 transition-transform duration-1000 ease-in-out hover:rotate-0"
          style={{
            filter: "blur(22px) drop-shadow(0 0 35px rgba(20,184,166,0.45))",
          }}
          aria-hidden="true"
        >
          {/* 12-point spiked star */}
          <polygon points="50,2 62,34 96,22 74,48 98,72 64,64 50,98 36,64 2,72 26,48 4,22 38,34" />
        </svg>
      </div>

      {/* Bottom-Right Blurred 3D Pointer Cursor in Glowing Coral Red */}
      <div className="absolute bottom-8 sm:bottom-12 right-2 sm:right-12 -z-10 pointer-events-none">
        <svg
          viewBox="0 0 100 100"
          className="w-40 h-40 sm:w-56 sm:h-56 text-[#FA7268] fill-current transform -rotate-12 transition-transform duration-1000 ease-in-out hover:rotate-0"
          style={{
            filter: "blur(20px) drop-shadow(0 0 35px rgba(250,114,104,0.45))",
          }}
          aria-hidden="true"
        >
          {/* 3D Pointer Cursor Arrow */}
          <path d="M15,10 L82,56 L50,60 L64,92 L46,98 L32,66 L16,80 Z" />
        </svg>
      </div>

      {/* 3. Main Center Content Container */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center text-center px-4">
        {/* Playful Animated Chips Mascot "Cooking" */}
        <div className="mb-4 sm:mb-6 flex items-center justify-center relative">
          {/* Soft warm underglow beneath chips mascot */}
          <div className="absolute inset-0 w-28 h-28 bg-amber-500/20 rounded-full blur-xl -z-10 pointer-events-none" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/support/loading-fries-transparent.webp"
            alt="Cooking fries mascot"
            width={190}
            height={310}
            className="w-24 sm:w-28 md:w-32 h-auto drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)] select-none pointer-events-none"
          />
        </div>

        {/* Main Title: "This site is cooking." */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight text-white font-['Playfair_Display',serif] leading-tight sm:leading-none">
          <span>This site is </span>
          <span className="relative inline-block text-[#FA7268] font-['Playfair_Display',serif]">
            cooking.
            {/* Hand-drawn curved doodle underline beneath "cooking." */}
            <svg
              className="absolute -bottom-2 sm:-bottom-3 left-0 w-full h-3 sm:h-4 text-[#FA7268] overflow-visible pointer-events-none"
              viewBox="0 0 160 16"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 4 8 C 45 16, 115 16, 156 8"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>

        {/* Subhead Paragraphs */}
        <div className="mt-6 sm:mt-8 space-y-1 text-xs sm:text-sm md:text-base text-slate-300/85 font-medium leading-relaxed max-w-lg">
          <p>I&apos;m working behind the scenes to bring this website to life.</p>
          <p>But hey - why wait for the curtain to rise?</p>
        </div>

        {/* 4. Supporting Quote */}
        <div className="mt-10 sm:mt-14 text-center text-xs sm:text-sm text-slate-300/85 font-medium leading-relaxed">
          <p>Because let&apos;s be honest:</p>
          <p className="font-semibold text-white mt-0.5">
            your project can&apos;t sit on &ldquo;coming soon&rdquo;.
          </p>

          {/* Small Coral Accent Dash */}
          <div className="w-8 h-0.5 bg-[#FA7268] rounded-full mx-auto mt-4 mb-5 shadow-[0_0_8px_rgba(250,114,104,0.6)]" />
        </div>

        {/* 5. Social Connect Footer */}
        <div className="flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-slate-300">
          <span className="text-slate-400">Meanwhile, let&apos;s connect:</span>

          <div className="flex items-center gap-2 text-slate-200">
            {/* LinkedIn */}
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="p-1.5 rounded-lg hover:text-[#FA7268] hover:bg-white/10 transition-all hover:scale-110 active:scale-95"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>

            {/* Instagram */}
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="p-1.5 rounded-lg hover:text-[#FA7268] hover:bg-white/10 transition-all hover:scale-110 active:scale-95"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>

            {/* Dribbble / Portfolio */}
            <a
              href="https://dribbble.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Dribbble"
              className="p-1.5 rounded-lg hover:text-[#FA7268] hover:bg-white/10 transition-all hover:scale-110 active:scale-95"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm7.93 9.07a8.07 8.07 0 0 1-3.69 6.84 15.93 15.93 0 0 1-2-4.43 14.54 14.54 0 0 0 5.69-2.41zM12 4a8 8 0 0 1 5.6 2.27 15.17 15.17 0 0 0-5.38 3.09 30.64 30.64 0 0 0-3.63-3.64A7.94 7.94 0 0 1 12 4zm-7.9 6.81a17.47 17.47 0 0 1 4.54-1.25 33.37 33.37 0 0 1 3.51 3.56 16.71 16.71 0 0 1-6.73 3.82 8 8 0 0 1-1.32-6.13zm2.59 7.64a14.7 14.7 0 0 0 5.86-3.47 14 14 0 0 0 1.83 4.21A8 8 0 0 1 6.69 18.45zm11.75-2.06A16.48 16.48 0 0 0 13.06 12a14.46 14.46 0 0 1 5.38-2.61 8.08 8.08 0 0 1 0 7z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
