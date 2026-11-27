"use client";
import React, { useId } from "react";

export default function MagnifierEmblem({ accent = "#D97706", className = "" }) {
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
      {/* Background document sheet */}
      <rect x="42" y="45" width="70" height="96" rx="4" fill={accent} fillOpacity="0.12" stroke={accent} strokeWidth="1.8" />
      <line x1="52" y1="62" x2="98" y2="62" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <line x1="52" y1="78" x2="98" y2="78" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <line x1="52" y1="94" x2="84" y2="94" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      {/* Magnifier lens frame */}
      <circle cx="108" cy="94" r="38" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2.5" filter={`url(#${filterId})`} />
      <circle cx="108" cy="94" r="30" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.8" />
      {/* Topographic curves inside lens */}
      <ellipse cx="108" cy="94" rx="20" ry="12" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
      <circle cx="108" cy="94" r="4" fill="#FFFFFF" />
      {/* Handle */}
      <line x1="135" y1="121" x2="165" y2="151" stroke={accent} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
