"use client";
import React, { useId } from "react";

export default function BellCurveEmblem({ accent = "#F59E0B", className = "" }) {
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
      {/* Histogram bars */}
      <rect x="42" y="135" width="16" height="25" fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="1.5" strokeOpacity="0.4" />
      <rect x="62" y="110" width="16" height="50" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <rect x="82" y="70" width="16" height="90" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <rect x="102" y="70" width="16" height="90" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <rect x="122" y="110" width="16" height="50" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <rect x="142" y="135" width="16" height="25" fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="1.5" strokeOpacity="0.4" />
      {/* Base baseline */}
      <line x1="28" y1="160" x2="172" y2="160" stroke={accent} strokeWidth="2" strokeOpacity="0.6" />
      {/* Bell curve contour */}
      <path
        d="M28 158 C55 158 68 145 80 110 C92 75 96 48 100 48 C104 48 108 75 120 110 C132 145 145 158 172 158"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Center mean vertical line */}
      <line x1="100" y1="48" x2="100" y2="160" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 3" strokeOpacity="0.85" />
      <circle cx="100" cy="48" r="3.5" fill="#FFFFFF" />
    </svg>
  );
}
