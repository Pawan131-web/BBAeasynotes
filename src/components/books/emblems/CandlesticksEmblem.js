"use client";
import React, { useId } from "react";

export default function CandlesticksEmblem({ accent = "#10B981", className = "" }) {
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
      {/* Candle 1 (Down/Up) */}
      <line x1="45" y1="95" x2="45" y2="155" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <rect x="37" y="110" width="16" height="30" rx="1.5" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2" />
      {/* Candle 2 */}
      <line x1="78" y1="75" x2="78" y2="145" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      <rect x="70" y="90" width="16" height="35" rx="1.5" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2" />
      {/* Candle 3 */}
      <line x1="115" y1="55" x2="115" y2="125" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <rect x="107" y="65" width="16" height="40" rx="1.5" fill={accent} fillOpacity="0.32" stroke={accent} strokeWidth="2" />
      {/* Candle 4 */}
      <line x1="155" y1="40" x2="155" y2="110" stroke={accent} strokeWidth="1.5" strokeOpacity="0.8" />
      <rect x="147" y="48" width="16" height="35" rx="1.5" fill={accent} fillOpacity="0.4" stroke={accent} strokeWidth="2" />
      {/* Rising trend vector line with glow */}
      <path
        d="M32 140 Q 65 115 105 85 T 168 38"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Terminal trend point */}
      <circle cx="168" cy="38" r="4.5" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
      {/* Baseline */}
      <line x1="25" y1="165" x2="175" y2="165" stroke={accent} strokeWidth="1.5" strokeOpacity="0.4" />
    </svg>
  );
}
