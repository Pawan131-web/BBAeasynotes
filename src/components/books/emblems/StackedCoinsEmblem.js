"use client";
import React, { useId } from "react";

export default function StackedCoinsEmblem({ accent = "#10B981", className = "" }) {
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
      {/* Left coin stack (shorter) */}
      {[138, 122, 106].map((y) => (
        <g key={y}>
          <ellipse cx="68" cy={y} rx="26" ry="9" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.8" />
        </g>
      ))}
      {/* Right coin stack (tallest) */}
      {[144, 128, 112, 96, 80, 64].map((y, idx) => (
        <g key={y}>
          <ellipse
            cx="128"
            cy={y}
            rx="30"
            ry="10"
            fill={accent}
            fillOpacity={0.15 + idx * 0.05}
            stroke={idx === 5 ? "#FFFFFF" : accent}
            strokeWidth={idx === 5 ? "2" : "1.8"}
            filter={idx === 5 ? `url(#${filterId})` : undefined}
          />
        </g>
      ))}
      {/* Base shadow ellipse */}
      <ellipse cx="100" cy="162" rx="68" ry="12" fill={accent} fillOpacity="0.08" />
    </svg>
  );
}
