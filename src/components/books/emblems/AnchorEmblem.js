"use client";
import React, { useId } from "react";

export default function AnchorEmblem({ accent = "#1E3A8A", className = "" }) {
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
      {/* Top ring */}
      <circle cx="100" cy="46" r="14" stroke={accent} strokeWidth="3" />
      <circle cx="100" cy="46" r="6" fill="#FFFFFF" />
      {/* Central shank */}
      <line x1="100" y1="60" x2="100" y2="152" stroke={accent} strokeWidth="4" filter={`url(#${filterId})`} />
      {/* Cross stock bar */}
      <line x1="64" y1="78" x2="136" y2="78" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
      {/* Curved arms with flukes */}
      <path
        d="M44 124 C44 162 156 162 156 124"
        stroke={accent}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="44,124 36,134 54,134" fill={accent} />
      <polygon points="156,124 146,134 164,134" fill={accent} />
    </svg>
  );
}
