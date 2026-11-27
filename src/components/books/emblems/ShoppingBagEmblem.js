"use client";
import React, { useId } from "react";

export default function ShoppingBagEmblem({ accent = "#BE185D", className = "" }) {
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
      {/* Handles */}
      <path
        d="M78 80 L78 52 C78 40 122 40 122 52 L122 80"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {/* Bag trapezoidal body */}
      <polygon
        points="56,80 144,80 154,162 46,162"
        fill={accent}
        fillOpacity="0.22"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Geometric fold lines */}
      <line x1="56" y1="80" x2="68" y2="162" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      <line x1="144" y1="80" x2="132" y2="162" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      {/* Center diamond seal */}
      <polygon points="100,105 114,119 100,133 86,119" fill="#FFFFFF" fillOpacity="0.25" stroke="#FFFFFF" strokeWidth="1.8" />
    </svg>
  );
}
