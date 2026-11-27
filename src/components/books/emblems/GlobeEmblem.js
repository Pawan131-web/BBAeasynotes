"use client";
import React, { useId } from "react";

export default function GlobeEmblem({ accent = "#0D9488", className = "" }) {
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
      {/* Main globe boundary */}
      <circle cx="100" cy="100" r="62" fill={accent} fillOpacity="0.15" stroke={accent} strokeWidth="2.5" filter={`url(#${filterId})`} />
      {/* Equator & Latitudes */}
      <line x1="38" y1="100" x2="162" y2="100" stroke={accent} strokeWidth="2" />
      <ellipse cx="100" cy="68" rx="52" ry="16" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      <ellipse cx="100" cy="132" rx="52" ry="16" stroke={accent} strokeWidth="1.5" strokeOpacity="0.6" />
      {/* Longitude meridians */}
      <line x1="100" y1="38" x2="100" y2="162" stroke={accent} strokeWidth="2" />
      <ellipse cx="100" cy="100" rx="34" ry="62" stroke={accent} strokeWidth="1.8" strokeOpacity="0.8" />
      {/* Orbit ring highlight */}
      <path d="M26 118 C40 148 160 148 174 118" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.75" />
    </svg>
  );
}
