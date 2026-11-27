"use client";
import React, { useId } from "react";

export default function CompassEmblem({ accent = "#F59E0B", className = "" }) {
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
      {/* Outer casing */}
      <circle cx="100" cy="100" r="64" fill={accent} fillOpacity="0.14" stroke={accent} strokeWidth="2.5" filter={`url(#${filterId})`} />
      <circle cx="100" cy="100" r="54" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" strokeDasharray="3 3" />
      {/* Azimuth tick marks */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="100"
          y1="38"
          x2="100"
          y2="46"
          stroke={accent}
          strokeWidth="2"
          transform={`rotate(${deg} 100 100)`}
        />
      ))}
      {/* 4-point star needle */}
      <polygon points="100,48 108,94 100,100 92,94" fill="#FFFFFF" stroke={accent} strokeWidth="1" />
      <polygon points="100,152 108,106 100,100 92,106" fill={accent} fillOpacity="0.6" stroke={accent} strokeWidth="1" />
      <polygon points="48,100 94,92 100,100 94,108" fill={accent} fillOpacity="0.4" stroke={accent} strokeWidth="1" />
      <polygon points="152,100 106,92 100,100 106,108" fill={accent} fillOpacity="0.4" stroke={accent} strokeWidth="1" />
      <circle cx="100" cy="100" r="4" fill="#FFFFFF" />
    </svg>
  );
}
