"use client";

import React from "react";
import Image from "next/image";
import { UNIVERSITIES } from "@/constants/universities";
import { OFFICIAL_RESULT_LINKS } from "@/constants/officialResultLinks";
import { Button } from "@/components/ui/Button";

/**
 * OfficialSourcesList
 * Lists Nepal's 4 major university boards with their official result destination.
 * URLs are strictly sourced from OFFICIAL_RESULT_LINKS. If url is null, renders
 * a disabled "Link coming soon" button. Real links open in a new tab with noopener noreferrer.
 */
export default function OfficialSourcesList({ className = "" }) {
  // Create a map from slug to official result URL
  const linkMap = new Map(
    OFFICIAL_RESULT_LINKS.map((item) => [item.slug, item.url])
  );

  return (
    <div
      className={`bg-slate-900/60 backdrop-blur-xl border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl text-white ${className}`.trim()}
    >
      <div className="border-b border-white/10 pb-4 mb-6">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
          <span>Check the official sources meanwhile</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          While we integrate automated grade and semester result feeds, access each board&apos;s published notices directly:
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {UNIVERSITIES.map((uni) => {
          const officialUrl = linkMap.get(uni.slug) || null;
          const hasLink = Boolean(officialUrl);

          return (
            <div
              key={uni.slug}
              className="bg-white/5 hover:bg-white/[0.08] transition-colors rounded-2xl p-4 border border-white/10 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                {/* University Logo / Badge */}
                <div className="relative w-12 h-12 rounded-xl bg-white/10 p-1.5 shrink-0 flex items-center justify-center border border-white/10 overflow-hidden">
                  {uni.logo ? (
                    <Image
                      src={uni.logo}
                      alt={uni.name}
                      width={40}
                      height={40}
                      className={`max-w-full max-h-full object-contain ${
                        uni.isRoundLogo ? "rounded-full" : ""
                      }`}
                    />
                  ) : (
                    <span className="text-xs font-black text-amber-400">
                      {uni.shortName}
                    </span>
                  )}
                </div>

                {/* Name & Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      {uni.shortName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {uni.est}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white truncate" title={uni.name}>
                    {uni.name}
                  </h3>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-1">
                {hasLink ? (
                  <Button
                    href={officialUrl}
                    variant="glass"
                    size="sm"
                    className="w-full justify-center"
                    icon={
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    }
                    iconPosition="right"
                  >
                    Official results
                  </Button>
                ) : (
                  <Button
                    disabled
                    variant="outline"
                    size="sm"
                    className="w-full justify-center opacity-60 bg-white/[0.02] border-dashed text-slate-400 cursor-not-allowed"
                  >
                    Link coming soon
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
