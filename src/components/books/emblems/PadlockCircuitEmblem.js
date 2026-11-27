"use client";
import React, { useId } from "react";

export default function PadlockCircuitEmblem({ accent = "#6366F1", className = "" }) {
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
      {/* Circuit lines flanking */}
      <path d="M32 90 L56 90 L70 105" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
      <circle cx="32" cy="90" r="3" fill={accent} />
      <path d="M168 90 L144 90 L130 105" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
      <circle cx="168" cy="90" r="3" fill={accent} />
      <path d="M100 168 L100 152" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
      <circle cx="100" cy="168" r="3" fill={accent} />
      {/* Shackle */}
      <path
        d="M74 95 L74 65 C74 50 126 50 126 65 L126 95"
        stroke={accent}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Padlock body */}
      <rect
        x="60"
        y="95"
        width="80"
        height="56"
        rx="8"
        fill={accent}
        fillOpacity="0.22"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Keyhole */}
      <circle cx="100" cy="118" r="5" fill="#FFFFFF" />
      <polygon points="98,121 102,121 104,132 96,132" fill="#FFFFFF" />
    </svg>
  );
}
