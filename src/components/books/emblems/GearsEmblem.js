"use client";
import React, { useId } from "react";

export default function GearsEmblem({ accent = "#3B82F6", className = "" }) {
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
      {/* Big Gear */}
      <g transform="translate(85, 85)">
        <circle cx="0" cy="0" r="42" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2.5" />
        <circle cx="0" cy="0" r="16" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.8" />
        {/* Teeth */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect
            key={deg}
            x="-4"
            y="-49"
            width="8"
            height="10"
            rx="1.5"
            fill={accent}
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      {/* Small Interlocking Gear */}
      <g transform="translate(138, 132)">
        <circle cx="0" cy="0" r="28" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="2" filter={`url(#${filterId})`} />
        <circle cx="0" cy="0" r="10" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <rect
            key={deg}
            x="-3.5"
            y="-34"
            width="7"
            height="8"
            rx="1"
            fill={accent}
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      {/* Subtle connection process arrow */}
      <path d="M42 145 Q 65 165 95 155" stroke={accent} strokeWidth="1.8" strokeDasharray="3 3" strokeOpacity="0.6" />
    </svg>
  );
}
