"use client";
import React, { useId } from "react";

export default function NetworkEmblem({ accent = "#EA580C", className = "" }) {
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
      {/* Connecting web lines */}
      <line x1="100" y1="50" x2="48" y2="92" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
      <line x1="100" y1="50" x2="152" y2="92" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
      <line x1="48" y1="92" x2="68" y2="152" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
      <line x1="152" y1="92" x2="132" y2="152" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
      <line x1="68" y1="152" x2="132" y2="152" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
      <line x1="100" y1="50" x2="100" y2="108" stroke={accent} strokeWidth="1.8" strokeOpacity="0.7" />
      <line x1="100" y1="108" x2="48" y2="92" stroke={accent} strokeWidth="1.8" strokeOpacity="0.5" />
      <line x1="100" y1="108" x2="152" y2="92" stroke={accent} strokeWidth="1.8" strokeOpacity="0.5" />
      <line x1="100" y1="108" x2="68" y2="152" stroke={accent} strokeWidth="1.8" strokeOpacity="0.5" />
      <line x1="100" y1="108" x2="132" y2="152" stroke={accent} strokeWidth="1.8" strokeOpacity="0.5" />
      {/* Outer nodes */}
      <circle cx="100" cy="50" r="14" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2.2" />
      <circle cx="48" cy="92" r="13" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2.2" />
      <circle cx="152" cy="92" r="13" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2.2" />
      <circle cx="68" cy="152" r="13" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2.2" />
      <circle cx="132" cy="152" r="13" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2.2" />
      {/* Central hub node with glow */}
      <circle cx="100" cy="108" r="18" fill={accent} fillOpacity="0.35" stroke="#FFFFFF" strokeWidth="2" filter={`url(#${filterId})`} />
      <circle cx="100" cy="108" r="7" fill="#FFFFFF" />
    </svg>
  );
}
