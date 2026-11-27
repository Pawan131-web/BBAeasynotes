"use client";
import React, { useId } from "react";

export default function BookEmblem({ accent = "#F59E0B", className = "" }) {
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
      {/* Open book spine center */}
      <line x1="100" y1="62" x2="100" y2="152" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Left pages curve */}
      <path
        d="M100 64 C76 52 46 56 36 60 L36 148 C46 144 76 140 100 152 Z"
        fill={accent}
        fillOpacity="0.22"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Right pages curve */}
      <path
        d="M100 64 C124 52 154 56 164 60 L164 148 C154 144 124 140 100 152 Z"
        fill={accent}
        fillOpacity="0.22"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Page ribs */}
      <path d="M46 80 C65 76 85 76 96 84" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      <path d="M46 100 C65 96 85 96 96 104" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      <path d="M154 80 C135 76 115 76 104 84" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      <path d="M154 100 C135 96 115 96 104 104" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      {/* Golden star above book */}
      <path
        d="M100 34 L103 42 L111 44 L105 49 L107 57 L100 52 L93 57 L95 49 L89 44 L97 42 Z"
        fill="#FFFFFF"
        stroke={accent}
        strokeWidth="1"
      />
    </svg>
  );
}
