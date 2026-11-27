"use client";
import React, { useId } from "react";

export default function BrainEmblem({ accent = "#8B5CF6", className = "" }) {
  const filterId = useId().replace(/:/g, "_") + "glow";
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Central vertical divider */}
      <line x1="100" y1="42" x2="100" y2="158" stroke={accent} strokeWidth="1.5" strokeDasharray="3 3" strokeOpacity="0.7" />
      {/* Left hemisphere lobes */}
      <path
        d="M98 46 C76 44 60 56 60 74 C50 78 44 92 46 106 C42 118 48 132 58 138 C60 148 72 156 86 154 C92 154 96 150 98 144"
        fill={accent}
        fillOpacity="0.18"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Right hemisphere lobes */}
      <path
        d="M102 46 C124 44 140 56 140 74 C150 78 156 92 154 106 C158 118 152 132 142 138 C140 148 128 156 114 154 C108 154 104 150 102 144"
        fill={accent}
        fillOpacity="0.18"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Synaptic folds internal */}
      <path d="M68 84 C76 88 84 84 94 88" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.8" />
      <path d="M132 84 C124 88 116 84 106 88" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.8" />
      <path d="M62 114 C74 116 82 110 94 118" stroke={accent} strokeWidth="1.8" />
      <path d="M138 114 C126 116 118 110 106 118" stroke={accent} strokeWidth="1.8" />
    </svg>
  );
}
