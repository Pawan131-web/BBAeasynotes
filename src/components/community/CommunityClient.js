"use client";

import React from "react";
import Link from "next/link";
import BuildingAnimation from "./BuildingAnimation";

/**
 * CommunityClient
 * Clean information page with dynamic construction action animation:
 * - Left: BBA Community title, short description of the page purpose,
 *         clean status badge, and quick link to notes.
 * - Right: Action animation of hardworking construction crew building the house.
 */
export default function CommunityClient() {
  return (
    <div className="w-full bg-white text-slate-800 flex flex-col justify-center min-h-[calc(100vh-160px)] py-10 sm:py-16 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto select-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center my-auto">
        {/* Left Column: Information About the Page (5 cols) */}
        <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
          {/* Tag */}
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase bg-[#F3F0FF] text-[#6D63FF] border border-[#E9E4FC]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6D63FF]" />
              BBA Community
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#12264F] tracking-tight leading-[1.15]">
            A space built for BBA students.
          </h1>

          {/* Short Description */}
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-lg mx-auto lg:mx-0">
            A dedicated place for BBA students across Nepal to ask questions, discuss semester coursework, share helpful notes, and learn together.
          </p>

          {/* Subtle status & notes link */}
          <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/60">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6D63FF] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6D63FF]" />
              </span>
              Under active construction
            </span>

            <Link
              href="/notes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#12264F] hover:text-[#1D3C80] hover:underline transition-colors"
            >
              Browse study notes &rarr;
            </Link>
          </div>
        </div>

        {/* Right Column: Dynamic Action Building Animation (7 cols) */}
        <div className="lg:col-span-7 flex justify-center lg:justify-end w-full">
          <BuildingAnimation className="w-full" />
        </div>
      </div>
    </div>
  );
}
