"use client";

import React from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import "./fx.css";

export const MASCOT_NAME = "Bookie";

/**
 * Mascot (Bookie)
 * A friendly book character wearing a graduation cap.
 * Inline SVG with brand colors (navy #12264F & #1D3C80 body, yellow #F5B82E trim).
 * Supports moods, props, size variants, speech bubbles, and first-appearance line drawing.
 */
export function Mascot({
  mood = "happy", // "happy" | "thinking" | "waving" | "celebrating" | "sleepy"
  prop = "none",  // "none" | "clock" | "heart" | "speech" | "magnifier"
  size = "md",    // "sm" | "md" | "lg" | number
  bubbles = [],   // Array of strings
  label,          // Accessibility label; if omitted, marked aria-hidden="true"
  className = "",
  animated = true,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const shouldAnimate = animated && !prefersReducedMotion;

  // Resolve numerical dimensions
  const dimensionMap = { sm: 64, md: 96, lg: 140 };
  const pxSize = typeof size === "number" ? size : dimensionMap[size] || 96;

  // Eye expression rendering based on mood
  const renderEyes = () => {
    switch (mood) {
      case "sleepy":
        return (
          <g stroke="#12264F" strokeWidth="2.5" strokeLinecap="round" fill="none">
            {/* Droopy sleepy curved lines */}
            <path d="M38 65 Q45 68 52 65" />
            <path d="M68 65 Q75 68 82 65" />
            {/* Sleeping Zzz floating above */}
            {shouldAnimate && (
              <g className="fx-bob" opacity="0.85">
                <text x="86" y="44" fontSize="11" fontWeight="800" fill="#F5B82E">Z</text>
                <text x="94" y="36" fontSize="9" fontWeight="800" fill="#F5B82E">z</text>
                <text x="100" y="30" fontSize="7" fontWeight="800" fill="#F5B82E">z</text>
              </g>
            )}
          </g>
        );

      case "thinking":
        return (
          <g>
            {/* One raised eyebrow, one flat */}
            <path d="M37 56 Q45 52 53 55" stroke="#12264F" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M67 53 Q75 46 83 51" stroke="#12264F" strokeWidth="2" strokeLinecap="round" fill="none" />
            {/* Eyes looking up and to the right */}
            <circle cx="47" cy="64" r="5" fill="#12264F" />
            <circle cx="49" cy="62" r="1.8" fill="#FFFFFF" />
            <circle cx="77" cy="64" r="5" fill="#12264F" />
            <circle cx="79" cy="62" r="1.8" fill="#FFFFFF" />
          </g>
        );

      case "celebrating":
        return (
          <g stroke="#12264F" strokeWidth="2.8" strokeLinecap="round" fill="none">
            {/* Delighted closed happy crescents */}
            <path d="M38 66 Q45 58 52 66" />
            <path d="M68 66 Q75 58 82 66" />
            {/* Star sparkle accents */}
            <path d="M30 52 L32 55 L35 55 L33 57 L34 60 L31 58 L28 60 L29 57 L27 55 L30 55 Z" fill="#F5B82E" stroke="none" />
            <path d="M90 52 L92 55 L95 55 L93 57 L94 60 L91 58 L88 60 L89 57 L87 55 L90 55 Z" fill="#F5B82E" stroke="none" />
          </g>
        );

      case "waving":
      case "happy":
      default:
        return (
          <g className={shouldAnimate ? "fx-blink" : ""}>
            {/* Happy, bright friendly pupils with highlights */}
            <circle cx="45" cy="64" r="5.5" fill="#12264F" />
            <circle cx="43.5" cy="62" r="2" fill="#FFFFFF" />
            <circle cx="75" cy="64" r="5.5" fill="#12264F" />
            <circle cx="73.5" cy="62" r="2" fill="#FFFFFF" />
          </g>
        );
    }
  };

  // Mouth rendering based on mood
  const renderMouth = () => {
    switch (mood) {
      case "celebrating":
        return (
          <path
            d="M51 73 Q60 83 69 73 Z"
            fill="#F43F5E"
            stroke="#12264F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      case "thinking":
        return (
          <path
            d="M54 75 Q62 73 68 76"
            stroke="#12264F"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        );
      case "sleepy":
        return (
          <path
            d="M56 75 Q60 77 64 75"
            stroke="#12264F"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        );
      case "waving":
      case "happy":
      default:
        return (
          <path
            d="M51 72 Q60 81 69 72"
            stroke="#12264F"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        );
    }
  };

  // Prop accessory rendering
  const renderProp = () => {
    switch (prop) {
      case "clock":
        return (
          <g transform="translate(86, 70)" className={shouldAnimate ? "fx-bob" : ""}>
            <circle cx="10" cy="10" r="9" fill="#FFFFFF" stroke="#F5B82E" strokeWidth="2.2" />
            <circle cx="10" cy="10" r="1.5" fill="#12264F" />
            <path d="M10 5 V10 H13" stroke="#12264F" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M9 1 H11" stroke="#F5B82E" strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case "heart":
        return (
          <g transform="translate(86, 68)" className={shouldAnimate ? "fx-heartbeat" : ""}>
            <path
              d="M10 4 C7 0 1 2 1 7 C1 12 10 17 10 17 C10 17 19 12 19 7 C19 2 13 0 10 4 Z"
              fill="#F43F5E"
              stroke="#BE123C"
              strokeWidth="1.5"
            />
          </g>
        );

      case "magnifier":
        return (
          <g transform="translate(86, 66)">
            <circle cx="8" cy="8" r="7" fill="rgba(255,255,255,0.7)" stroke="#12264F" strokeWidth="2.2" />
            <path d="M13 13 L20 20" stroke="#F5B82E" strokeWidth="3" strokeLinecap="round" />
            <path d="M4 6 A4 4 0 0 1 8 4" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );

      case "speech":
        return (
          <g transform="translate(86, 68)" className={shouldAnimate ? "fx-pop" : ""}>
            <rect x="0" y="0" width="18" height="13" rx="3" fill="#FFFFFF" stroke="#12264F" strokeWidth="1.8" />
            <path d="M4 4 H14 M4 7 H11 M4 10 H13" stroke="#1D3C80" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );

      case "none":
      default:
        return null;
    }
  };

  // Waving or holding arm
  const isWavingArm = mood === "waving";

  return (
    <div
      className={`inline-flex flex-col items-center select-none ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" })}
    >
      {/* Speech bubbles popping in one by one */}
      {bubbles && bubbles.length > 0 && (
        <div className="flex flex-col items-center gap-1.5 mb-1.5">
          {bubbles.map((text, idx) => (
            <div
              key={idx}
              className={`relative bg-white text-slate-900 border border-slate-200/90 text-xs font-bold px-3 py-1 rounded-full shadow-md text-center max-w-[200px] leading-snug ${
                shouldAnimate ? "fx-pop" : ""
              }`}
              style={{
                animationDelay: shouldAnimate ? `${idx * 150}ms` : "0ms",
              }}
            >
              <span>{text}</span>
              {/* Caret pointing down toward Bookie */}
              {idx === bubbles.length - 1 && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border-r border-b border-slate-200/90 transform rotate-45" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Mascot SVG Vector Body */}
      <svg
        width={pxSize}
        height={pxSize}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="bookieBodyGrad" x1="20" y1="35" x2="100" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D3C80" />
            <stop offset="100%" stopColor="#12264F" />
          </linearGradient>
          <linearGradient id="bookiePageGrad" x1="30" y1="45" x2="90" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
          <filter id="bookieShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.15" />
          </filter>
        </defs>

        {/* --- BOOK BODY (Hardcover volume with open pages) --- */}
        <g filter="url(#bookieShadow)">
          {/* Back Hardcover Shell (Navy) */}
          <path
            d="M22 46 C22 41 26 38 31 38 L89 38 C94 38 98 41 98 46 L98 94 C98 99 94 102 89 102 L31 102 C26 102 22 99 22 94 Z"
            fill="url(#bookieBodyGrad)"
            stroke="#0E1E45"
            strokeWidth="2.5"
          />

          {/* Book Spine Highlight on Left Edge */}
          <path
            d="M22 46 C22 41 25 38 29 38 L32 38 L32 102 L29 102 C25 102 22 99 22 94 Z"
            fill="#12264F"
            opacity="0.65"
          />

          {/* Golden Bookmark Ribbon Hanging at Bottom (#F5B82E) */}
          <path
            d="M55 98 L55 114 L60 110 L65 114 L65 98 Z"
            fill="#F5B82E"
            stroke="#D9780A"
            strokeWidth="1.2"
          />

          {/* Inner Pages Panel (White Face Canvas) */}
          <rect
            x="28"
            y="43"
            width="64"
            height="54"
            rx="5"
            fill="url(#bookiePageGrad)"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />

          {/* Subtle page lines on top edge */}
          <path d="M31 43 L89 43" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M31 46 L89 46" stroke="#E2E8F0" strokeWidth="1" />
        </g>

        {/* --- FACE DETAILS --- */}
        {/* Blush Cheeks */}
        <circle cx="34" cy="72" r="4" fill="#F5B82E" fillOpacity="0.45" />
        <circle cx="86" cy="72" r="4" fill="#F5B82E" fillOpacity="0.45" />

        {/* Eyes & Eyebrows */}
        {renderEyes()}

        {/* Smile */}
        {renderMouth()}

        {/* --- GRADUATION CAP (Mortarboard on Top) --- */}
        <g id="grad-cap" transform="translate(60, 26)">
          {/* Skull cap base */}
          <ellipse cx="0" cy="8" rx="16" ry="6" fill="#0E1E45" stroke="#12264F" strokeWidth="2" />
          
          {/* Diamond Mortarboard Top (#12264F) */}
          <polygon
            points="0,-8 34,0 0,8 -34,0"
            fill="#12264F"
            stroke="#0E1E45"
            strokeWidth="2.2"
          />

          {/* Center Gold Button */}
          <circle cx="0" cy="0" r="3" fill="#F5B82E" stroke="#D9780A" strokeWidth="1" />

          {/* Swinging Tassel (#F5B82E) */}
          <g className={shouldAnimate ? "fx-swing" : ""}>
            {/* Tassel cord flowing to right */}
            <path d="M0 0 Q14 4 20 14" stroke="#F5B82E" strokeWidth="2" fill="none" strokeLinecap="round" />
            {/* Tassel fringe */}
            <polygon points="18,14 24,14 22,25 16,25" fill="#F5B82E" stroke="#D9780A" strokeWidth="0.8" />
          </g>
        </g>

        {/* --- HANDS & ARMS --- */}
        {/* Left Hand holding book side */}
        <ellipse cx="23" cy="74" rx="4" ry="5" fill="#FFFFFF" stroke="#12264F" strokeWidth="1.8" />

        {/* Right Hand / Arm */}
        {isWavingArm ? (
          <g className={shouldAnimate ? "fx-wave" : ""}>
            {/* Waving Arm & Glove */}
            <path d="M92 70 Q104 60 102 48" stroke="#1D3C80" strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="102" cy="46" r="5" fill="#FFFFFF" stroke="#12264F" strokeWidth="1.8" />
            {/* Wave sparkles */}
            <path d="M108 42 L112 40" stroke="#F5B82E" strokeWidth="2" strokeLinecap="round" />
            <path d="M110 48 L114 48" stroke="#F5B82E" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : (
          <ellipse cx="97" cy="74" rx="4" ry="5" fill="#FFFFFF" stroke="#12264F" strokeWidth="1.8" />
        )}

        {/* Accessory Prop (Clock, Heart, Magnifier, Speech) */}
        {renderProp()}
      </svg>
    </div>
  );
}

export default Mascot;
