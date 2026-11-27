"use client";
import React, { useId } from "react";

export default function PenPageEmblem({ accent = "#3B82F6", className = "" }) {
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
      {/* Document parchment */}
      <path
        d="M52 42 L116 42 L138 64 L138 158 L52 158 Z"
        fill={accent}
        fillOpacity="0.14"
        stroke={accent}
        strokeWidth="2"
      />
      {/* Folded corner */}
      <path d="M116 42 L116 64 L138 64 Z" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="2" />
      {/* Ruling lines (textless) */}
      <line x1="66" y1="80" x2="122" y2="80" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <line x1="66" y1="100" x2="122" y2="100" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <line x1="66" y1="120" x2="105" y2="120" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      {/* Fountain pen nib diagonal */}
      <g transform="translate(108, 92) rotate(45)">
        <polygon points="0,-48 10,-24 8,16 -8,16 -10,-24" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="2" filter={`url(#${filterId})`} />
        <line x1="0" y1="-48" x2="0" y2="-12" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="0" cy="-12" r="2.5" fill="#FFFFFF" />
      </g>
    </svg>
  );
}
