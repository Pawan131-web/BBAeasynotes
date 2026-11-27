"use client";
import React, { useId } from "react";

export default function PieBarChartEmblem({ accent = "#8B5CF6", className = "" }) {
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
      {/* Pie chart slice 1 */}
      <path
        d="M100 80 L100 36 A44 44 0 0 1 144 80 Z"
        fill={accent}
        fillOpacity="0.4"
        stroke="#FFFFFF"
        strokeWidth="2"
        filter={`url(#${filterId})`}
      />
      {/* Pie chart remainder */}
      <path
        d="M100 80 L144 80 A44 44 0 1 1 100 36 Z"
        fill={accent}
        fillOpacity="0.18"
        stroke={accent}
        strokeWidth="2"
      />
      {/* Bar chart foundation below */}
      <line x1="42" y1="162" x2="158" y2="162" stroke={accent} strokeWidth="2" strokeOpacity="0.6" />
      <rect x="52" y="132" width="16" height="30" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.5" />
      <rect x="76" y="112" width="16" height="50" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="1.5" />
      <rect x="100" y="124" width="16" height="38" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="1.5" />
      <rect x="124" y="98" width="16" height="64" fill={accent} fillOpacity="0.4" stroke={accent} strokeWidth="1.5" />
    </svg>
  );
}
