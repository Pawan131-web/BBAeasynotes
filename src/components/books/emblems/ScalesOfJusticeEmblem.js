"use client";
import React, { useId } from "react";

export default function ScalesOfJusticeEmblem({ accent = "#06B6D4", className = "" }) {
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
      {/* Central pillar & finial */}
      <circle cx="100" cy="42" r="5" fill={accent} />
      <line x1="100" y1="47" x2="100" y2="158" stroke={accent} strokeWidth="2.5" />
      {/* Pedestal base */}
      <path d="M72 158 L128 158 L120 166 L80 166 Z" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="2" />
      {/* Balance beam */}
      <line x1="38" y1="65" x2="162" y2="65" stroke={accent} strokeWidth="2.5" filter={`url(#${filterId})`} />
      <circle cx="100" cy="65" r="4" fill="#FFFFFF" />
      {/* Left pan */}
      <line x1="44" y1="65" x2="30" y2="115" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <line x1="44" y1="65" x2="58" y2="115" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <path d="M26 115 Q 44 135 62 115 Z" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2" />
      {/* Right pan */}
      <line x1="156" y1="65" x2="142" y2="115" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <line x1="156" y1="65" x2="170" y2="115" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <path d="M138 115 Q 156 135 174 115 Z" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2" />
    </svg>
  );
}
