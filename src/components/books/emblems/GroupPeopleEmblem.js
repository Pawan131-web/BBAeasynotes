"use client";
import React, { useId } from "react";

export default function GroupPeopleEmblem({ accent = "#F97316", className = "" }) {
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
      {/* Left person */}
      <circle cx="62" cy="80" r="14" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2" />
      <path d="M38 138 C38 116 86 116 86 138" stroke={accent} strokeWidth="2" strokeOpacity="0.7" fill={accent} fillOpacity="0.1" />
      {/* Right person */}
      <circle cx="138" cy="80" r="14" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2" />
      <path d="M114 138 C114 116 162 116 162 138" stroke={accent} strokeWidth="2" strokeOpacity="0.7" fill={accent} fillOpacity="0.1" />
      {/* Central leader / focal person */}
      <circle cx="100" cy="65" r="18" fill={accent} fillOpacity="0.32" stroke="#FFFFFF" strokeWidth="2" filter={`url(#${filterId})`} />
      <circle cx="100" cy="65" r="7" fill="#FFFFFF" />
      <path d="M68 148 C68 118 132 118 132 148" stroke={accent} strokeWidth="2.5" fill={accent} fillOpacity="0.25" />
      {/* Foundation bar */}
      <line x1="42" y1="156" x2="158" y2="156" stroke={accent} strokeWidth="2" strokeOpacity="0.5" />
    </svg>
  );
}
