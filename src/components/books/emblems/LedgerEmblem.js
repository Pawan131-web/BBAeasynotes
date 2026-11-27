"use client";
import React, { useId } from "react";

export default function LedgerEmblem({ accent = "#94A3B8", className = "" }) {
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
      {/* Ledger book body */}
      <rect x="38" y="42" width="75" height="116" rx="4" fill={accent} fillOpacity="0.15" stroke={accent} strokeWidth="2" />
      {/* Ledger spine & bookmark */}
      <line x1="48" y1="42" x2="48" y2="158" stroke={accent} strokeWidth="2" strokeOpacity="0.6" />
      {/* Ledger ruled lines (abstract without text/numbers) */}
      <line x1="56" y1="62" x2="104" y2="62" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <line x1="56" y1="80" x2="104" y2="80" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <line x1="56" y1="98" x2="104" y2="98" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <line x1="56" y1="116" x2="104" y2="116" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      <line x1="56" y1="134" x2="104" y2="134" stroke={accent} strokeWidth="1.5" strokeOpacity="0.5" />
      {/* Calculator frame (overlapping) */}
      <rect x="92" y="65" width="70" height="95" rx="6" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2" filter={`url(#${filterId})`} />
      {/* Calculator screen (blank bar) */}
      <rect x="102" y="75" width="50" height="18" rx="2" fill="#FFFFFF" fillOpacity="0.15" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.7" />
      {/* Calculator keypad dots (without numbers) */}
      <circle cx="108" cy="106" r="3.5" fill={accent} />
      <circle cx="127" cy="106" r="3.5" fill={accent} />
      <circle cx="146" cy="106" r="3.5" fill={accent} />
      <circle cx="108" cy="122" r="3.5" fill={accent} />
      <circle cx="127" cy="122" r="3.5" fill={accent} />
      <circle cx="146" cy="122" r="3.5" fill={accent} />
      <circle cx="108" cy="138" r="3.5" fill={accent} />
      <circle cx="127" cy="138" r="3.5" fill={accent} />
      <circle cx="146" cy="138" r="3.5" fill="#FFFFFF" />
    </svg>
  );
}
