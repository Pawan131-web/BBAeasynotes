"use client";
import React, { useId } from "react";

export default function SeedlingEmblem({ accent = "#10B981", className = "" }) {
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
      {/* Earthen mound curve */}
      <path d="M42 162 Q 100 148 158 162" stroke={accent} strokeWidth="2.5" strokeOpacity="0.6" />
      {/* Sprout central stem */}
      <path
        d="M100 156 Q 96 112 100 80"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="round"
        filter={`url(#${filterId})`}
      />
      {/* Left leaf */}
      <path
        d="M98 108 C75 106 62 82 78 68 C96 68 98 94 98 108 Z"
        fill={accent}
        fillOpacity="0.32"
        stroke={accent}
        strokeWidth="2"
      />
      {/* Right leaf */}
      <path
        d="M100 88 C122 84 136 62 122 48 C104 50 100 74 100 88 Z"
        fill={accent}
        fillOpacity="0.4"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
    </svg>
  );
}
