"use client";
import React, { useId } from "react";

export default function LightbulbEmblem({ accent = "#F59E0B", className = "" }) {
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
      {/* Radial aura rays */}
      <line x1="100" y1="24" x2="100" y2="34" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
      <line x1="46" y1="46" x2="54" y2="54" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
      <line x1="154" y1="46" x2="146" y2="54" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
      <line x1="24" y1="100" x2="34" y2="100" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
      <line x1="176" y1="100" x2="166" y2="100" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
      {/* Bulb glass silhouette */}
      <path
        d="M68 116 C54 100 52 75 64 56 C76 38 100 34 118 42 C136 50 146 72 140 92 C136 104 126 112 120 118 L120 134 L80 134 Z"
        fill={accent}
        fillOpacity="0.2"
        stroke={accent}
        strokeWidth="2.5"
        filter={`url(#${filterId})`}
      />
      {/* Internal glowing filament */}
      <path d="M88 105 L96 72 L104 105 L112 72" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.9" />
      {/* Screw base */}
      <line x1="82" y1="142" x2="118" y2="142" stroke={accent} strokeWidth="2.5" />
      <line x1="86" y1="150" x2="114" y2="150" stroke={accent} strokeWidth="2.5" />
      <path d="M92 158 Q 100 164 108 158" stroke={accent} strokeWidth="2.5" fill={accent} fillOpacity="0.4" />
    </svg>
  );
}
