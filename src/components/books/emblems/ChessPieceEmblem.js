"use client";
import React, { useId } from "react";

export default function ChessPieceEmblem({ accent = "#F97316", className = "" }) {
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
      {/* King cross finial */}
      <line x1="100" y1="36" x2="100" y2="52" stroke="#FFFFFF" strokeWidth="2.5" />
      <line x1="93" y1="42" x2="107" y2="42" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Crown head */}
      <path d="M82 58 L118 58 L124 72 L76 72 Z" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="2" />
      {/* Neck ring */}
      <rect x="80" y="72" width="40" height="6" rx="2" fill={accent} fillOpacity="0.5" />
      {/* Body waist */}
      <path
        d="M84 78 Q 74 110 70 142 L130 142 Q 126 110 116 78 Z"
        fill={accent}
        fillOpacity="0.2"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Collar accent */}
      <line x1="76" y1="124" x2="124" y2="124" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      {/* Plinth base */}
      <rect x="62" y="142" width="76" height="12" rx="3" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="2" />
      <rect x="54" y="154" width="92" height="10" rx="3" fill={accent} fillOpacity="0.4" stroke={accent} strokeWidth="2" />
    </svg>
  );
}
