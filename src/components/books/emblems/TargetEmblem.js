"use client";
import React, { useId } from "react";

export default function TargetEmblem({ accent = "#EC4899", className = "" }) {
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
      {/* Outer target ring */}
      <circle cx="100" cy="100" r="68" stroke={accent} strokeWidth="2" strokeOpacity="0.4" strokeDasharray="6 4" />
      <circle cx="100" cy="100" r="50" fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
      <circle cx="100" cy="100" r="32" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
      <circle cx="100" cy="100" r="15" fill={accent} fillOpacity="0.4" stroke="#FFFFFF" strokeWidth="2" filter={`url(#${filterId})`} />
      <circle cx="100" cy="100" r="4" fill="#FFFFFF" />
      {/* Crosshairs */}
      <line x1="22" y1="100" x2="42" y2="100" stroke={accent} strokeWidth="2" />
      <line x1="158" y1="100" x2="178" y2="100" stroke={accent} strokeWidth="2" />
      <line x1="100" y1="22" x2="100" y2="42" stroke={accent} strokeWidth="2" />
      <line x1="100" y1="158" x2="100" y2="178" stroke={accent} strokeWidth="2" />
    </svg>
  );
}
