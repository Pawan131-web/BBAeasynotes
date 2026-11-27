"use client";
import React, { useId } from "react";

export default function ShieldEmblem({ accent = "#0F766E", className = "" }) {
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
      {/* Outer shield contour */}
      <path
        d="M100 38 L154 56 C154 108 132 146 100 166 C68 146 46 108 46 56 Z"
        fill={accent}
        fillOpacity="0.18"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Inner inset shield */}
      <path
        d="M100 52 L140 66 C140 102 122 134 100 150 C78 134 60 102 60 66 Z"
        fill={accent}
        fillOpacity="0.25"
        stroke={accent}
        strokeWidth="1.8"
      />
      {/* Central heraldic star cross */}
      <line x1="100" y1="72" x2="100" y2="132" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.85" />
      <line x1="78" y1="96" x2="122" y2="96" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.85" />
    </svg>
  );
}
