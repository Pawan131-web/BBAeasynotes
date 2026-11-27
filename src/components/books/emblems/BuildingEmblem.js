"use client";
import React, { useId } from "react";

export default function BuildingEmblem({ accent = "#475569", className = "" }) {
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
      {/* Pediment triangle */}
      <polygon points="100,42 42,72 158,72" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2.5" filter={`url(#${filterId})`} />
      {/* Entablature horizontal bar */}
      <rect x="38" y="72" width="124" height="12" fill={accent} fillOpacity="0.4" stroke={accent} strokeWidth="2" />
      {/* 4 Classical fluted columns */}
      <rect x="52" y="84" width="14" height="66" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
      <rect x="78" y="84" width="14" height="66" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
      <rect x="108" y="84" width="14" height="66" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
      <rect x="134" y="84" width="14" height="66" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
      {/* Steps base plinth */}
      <rect x="34" y="150" width="132" height="10" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="2" />
      <rect x="24" y="160" width="152" height="8" fill={accent} fillOpacity="0.4" stroke={accent} strokeWidth="2" />
    </svg>
  );
}
