"use client";

import React from "react";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

/**
 * BuildingAnimation (Hardworking Construction & Endless Building Illusion)
 * Features:
 * - Scaled up, highly active construction site.
 * - An Engineer with blueprints directing construction and pointing to the rafters.
 * - Two hardworking carriers marching with timber beams.
 * - A roofer on the rafters actively hammering with striking sparks and sawdust.
 * - A carpenter at a sawhorse with an active handsaw and flying sawdust particles.
 * - The "Perpetual Building" illusion: timber beams continuously being hoisted by pulley,
 *   lowered into the frame, slotted into position, and nailed into the growing structure.
 * - Stylized swaying trees and floating clouds in the background.
 * - GPU-accelerated CSS transform keyframes for buttery smooth 60fps.
 */
export default function BuildingAnimation({ className = "" }) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div
      className={`relative w-full max-w-[680px] lg:max-w-[760px] xl:max-w-[820px] aspect-[660/420] mx-auto select-none overflow-visible ${className}`.trim()}
    >
      <svg
        viewBox="0 0 660 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible drop-shadow-[0_16px_40px_rgba(109,99,255,0.1)]"
        aria-label="Illustration of a busy crew constructing a house with an endless building illusion"
      >
        <defs>
          <style>{`
            /* Walking leg swing */
            @keyframes crewWalkLeft {
              0%, 100% { transform: rotate(-22deg); }
              50% { transform: rotate(24deg); }
            }
            @keyframes crewWalkRight {
              0%, 100% { transform: rotate(24deg); }
              50% { transform: rotate(-22deg); }
            }

            /* Hard-working bobbing motion */
            @keyframes crewBob {
              0%, 100% { transform: translateY(0px); }
              25% { transform: translateY(-4px); }
              50% { transform: translateY(0px); }
              75% { transform: translateY(-4px); }
            }

            /* Marching across the site */
            @keyframes crewMarch {
              0% { transform: translateX(-35px); }
              50% { transform: translateX(25px); }
              100% { transform: translateX(-35px); }
            }

            /* Engineer checking and pointing */
            @keyframes engineerPoint {
              0%, 100% { transform: rotate(0deg); }
              30% { transform: rotate(-14deg); }
              60% { transform: rotate(4deg); }
              80% { transform: rotate(-10deg); }
            }
            @keyframes engineerNod {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              35% { transform: translateY(2px) rotate(2deg); }
              70% { transform: translateY(-1px) rotate(-1deg); }
            }

            /* Roofer vigorous hammering */
            @keyframes rooferHammer {
              0%, 100% { transform: rotate(0deg); }
              12% { transform: rotate(-65deg); }
              20% { transform: rotate(12deg); }
              28% { transform: rotate(-55deg); }
              36% { transform: rotate(12deg); }
              44% { transform: rotate(-55deg); }
              52% { transform: rotate(12deg); }
              65% { transform: rotate(0deg); }
            }

            /* Sparks from hammer strikes */
            @keyframes strikeSparks {
              0%, 18% { opacity: 0; transform: scale(0.2) translate(0, 0); }
              21% { opacity: 1; transform: scale(1.3) translate(-8px, -10px); }
              26% { opacity: 0; transform: scale(0.4) translate(-14px, -16px); }
              34% { opacity: 0; }
              37% { opacity: 1; transform: scale(1.3) translate(8px, -8px); }
              42% { opacity: 0; transform: scale(0.4) translate(14px, -14px); }
              50% { opacity: 0; }
              53% { opacity: 1; transform: scale(1.4) translate(-4px, -12px); }
              59% { opacity: 0; transform: scale(0.3) translate(-8px, -18px); }
              100% { opacity: 0; }
            }

            /* Carpenter sawing back and forth */
            @keyframes sawStroke {
              0%, 100% { transform: translateX(0px) translateY(0px); }
              25% { transform: translateX(-16px) translateY(4px); }
              50% { transform: translateX(0px) translateY(0px); }
              75% { transform: translateX(-16px) translateY(4px); }
            }

            /* Sawdust spray animation */
            @keyframes sawdustSpray {
              0%, 100% { opacity: 0.3; transform: scale(0.8) translate(0, 0); }
              25% { opacity: 1; transform: scale(1.3) translate(-6px, 8px); }
              50% { opacity: 0.4; transform: scale(0.9) translate(-3px, 4px); }
              75% { opacity: 1; transform: scale(1.3) translate(-6px, 8px); }
            }

            /* ============================================================= */
            /* CONTINUOUS BUILDING ILLUSION (Beams endlessly arriving & slotting) */
            /* ============================================================= */
            @keyframes hoistingBeam {
              0% {
                opacity: 0;
                transform: translateY(-40px) rotate(8deg);
              }
              15% {
                opacity: 1;
                transform: translateY(-20px) rotate(4deg);
              }
              50% {
                opacity: 1;
                transform: translateY(0px) rotate(0deg);
              }
              80% {
                opacity: 1;
                transform: translateY(0px) scale(1.02);
              }
              92% {
                opacity: 1;
                transform: translateY(0px) scale(1);
              }
              100% {
                opacity: 0.85;
                transform: translateY(0px);
              }
            }

            @keyframes pulleystroke {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-12px); }
            }

            @keyframes continuousWallStud {
              0% { opacity: 0.3; transform: scaleY(0.4); transform-origin: bottom; }
              40% { opacity: 1; transform: scaleY(1.04); transform-origin: bottom; }
              55% { opacity: 1; transform: scaleY(1); transform-origin: bottom; }
              90% { opacity: 1; }
              100% { opacity: 0.3; }
            }

            @keyframes treeSwaySoft {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(2.4deg); }
            }

            @keyframes cloudDrift {
              0%, 100% { transform: translateX(0px) scale(1); }
              50% { transform: translateX(6px) scale(1.015); }
            }

            ${
              !prefersReducedMotion
                ? `
              .anim-walk-left { animation: crewWalkLeft 0.95s ease-in-out infinite; transform-origin: 50% 0%; }
              .anim-walk-right { animation: crewWalkRight 0.95s ease-in-out infinite; transform-origin: 50% 0%; }
              .anim-bob { animation: crewBob 0.95s ease-in-out infinite; }
              .anim-march { animation: crewMarch 7.5s ease-in-out infinite; }
              .anim-engineer-point { animation: engineerPoint 3.8s ease-in-out infinite; transform-origin: 0% 50%; }
              .anim-engineer-nod { animation: engineerNod 2.6s ease-in-out infinite; transform-origin: center; }
              .anim-hammer { animation: rooferHammer 2.4s cubic-bezier(0.2, 0.9, 0.4, 1) infinite; transform-origin: 15% 25%; }
              .anim-sparks { animation: strikeSparks 2.4s ease-out infinite; }
              .anim-saw { animation: sawStroke 1.2s ease-in-out infinite; }
              .anim-sawdust { animation: sawdustSpray 1.2s ease-out infinite; }
              .anim-hoist { animation: hoistingBeam 5.5s cubic-bezier(0.34, 1.2, 0.64, 1) infinite; }
              .anim-pulley { animation: pulleystroke 5.5s ease-in-out infinite; }
              .anim-stud-cycle { animation: continuousWallStud 6s ease-in-out infinite; }
              .anim-tree-1 { animation: treeSwaySoft 4.5s ease-in-out infinite; transform-origin: bottom center; }
              .anim-tree-2 { animation: treeSwaySoft 5.5s ease-in-out 1s infinite; transform-origin: bottom center; }
              .anim-tree-3 { animation: treeSwaySoft 4.8s ease-in-out 2s infinite; transform-origin: bottom center; }
              .anim-cloud { animation: cloudDrift 7s ease-in-out infinite; transform-origin: center; }
            `
                : ""
            }
          `}</style>
        </defs>

        {/* ================================================================= */}
        {/* 1. LAYER 1: SOFT LAVENDER CLOUD BACKDROP                          */}
        {/* ================================================================= */}
        <g className="anim-cloud">
          <path
            d="M60 270 C40 190 90 130 160 120 C190 60 280 40 360 60 C440 35 520 70 550 130 C610 150 640 220 610 290 C590 330 530 350 480 340 L120 340 C80 340 55 310 60 270 Z"
            fill="#F3F0FF"
            opacity="0.85"
          />
          <path
            d="M100 280 C90 220 135 165 200 160 C240 105 320 85 390 105 C460 85 530 125 550 175 C590 200 605 255 580 300 Z"
            fill="#EBE4FF"
            opacity="0.55"
          />
        </g>

        {/* ================================================================= */}
        {/* 2. LAYER 2: BACKGROUND TREES                                      */}
        {/* ================================================================= */}
        {/* Left Tree */}
        <g className="anim-tree-1" transform="translate(200, 160)">
          <rect x="20" y="85" width="7" height="60" rx="3.5" fill="#C4B5FD" />
          <ellipse cx="23.5" cy="72" rx="28" ry="24" fill="#DDD6FE" />
          <ellipse cx="23.5" cy="46" rx="24" ry="20" fill="#E4DCFE" />
          <circle cx="23.5" cy="24" r="18" fill="#EDE9FE" />
        </g>

        {/* Center Tall Tree */}
        <g className="anim-tree-2" transform="translate(370, 95)">
          <rect x="25" y="140" width="9" height="85" rx="4.5" fill="#C4B5FD" />
          <ellipse cx="29.5" cy="130" rx="36" ry="30" fill="#D8CCFD" />
          <ellipse cx="29.5" cy="94" rx="32" ry="27" fill="#DDD6FE" />
          <ellipse cx="29.5" cy="62" rx="28" ry="24" fill="#E4DCFE" />
          <circle cx="29.5" cy="30" r="22" fill="#EDE9FE" />
        </g>

        {/* Right Tree */}
        <g className="anim-tree-3" transform="translate(460, 140)">
          <rect x="18" y="105" width="7" height="70" rx="3.5" fill="#C4B5FD" />
          <ellipse cx="21.5" cy="90" rx="28" ry="25" fill="#DDD6FE" />
          <ellipse cx="21.5" cy="62" rx="25" ry="22" fill="#E4DCFE" />
          <circle cx="21.5" cy="34" r="19" fill="#EDE9FE" />
        </g>

        {/* Construction Pulley Cable & Mast (Right Side) */}
        <g id="pulley-crane" transform="translate(495, 70)">
          {/* Vertical Timber Mast */}
          <rect x="0" y="0" width="6" height="240" fill="#C48E77" opacity="0.9" />
          {/* Cross Support Angle */}
          <line x1="0" y1="50" x2="40" y2="0" stroke="#B07B65" strokeWidth="3" />
          <line x1="0" y1="0" x2="42" y2="0" stroke="#C48E77" strokeWidth="4" />
          {/* Pulley Wheel */}
          <circle cx="40" cy="4" r="7" fill="#64748B" />
          <circle cx="40" cy="4" r="2.5" fill="#CBD5E1" />
          {/* Hoist Cable Line */}
          <line x1="40" y1="11" x2="40" y2="70" stroke="#64748B" strokeWidth="1.8" strokeDasharray="3 2" className="anim-pulley" />
        </g>

        {/* ================================================================= */}
        {/* 3. LAYER 3: THE TIMBER HOUSE FRAME (ACTIVE BUILDING ILLUSION)     */}
        {/* ================================================================= */}
        <g id="house-framework">
          {/* Foundation Base Deck */}
          {/* Deck Floor Surface */}
          <polygon points="120,315 255,290 560,296 430,323" fill="#EAD2C5" />
          {/* Deck Front Edge */}
          <polygon points="120,315 430,323 430,333 120,325" fill="#D5A995" />
          {/* Deck Right Edge */}
          <polygon points="430,323 560,296 560,305 430,333" fill="#BD8B74" />

          {/* REAR TIMBER POSTS */}
          <rect x="250" y="175" width="7" height="116" fill="#CE9C87" />
          <rect x="305" y="115" width="7" height="176" fill="#C48E77" opacity="0.8" />
          <polygon points="252,180 500,185 500,192 252,187" fill="#C9947E" opacity="0.75" />

          {/* FRONT GABLE ROOF FRAME */}
          {/* Left Rafter */}
          <polygon points="160,200 168,195 220,105 212,110" fill="#E2B7A2" />
          <polygon points="160,200 212,110 208,113 156,203" fill="#CE9C87" />

          {/* Right Rafter */}
          <polygon points="212,110 220,105 282,198 274,203" fill="#E8BEAA" />
          <polygon points="212,110 274,203 270,206 208,113" fill="#D5A591" />

          {/* Ridge Beam stretching to Rear Peak */}
          <polygon points="216,108 340,120 340,128 216,116" fill="#D5A591" />

          {/* Front Left Vertical Post */}
          <rect x="158" y="198" width="9" height="118" fill="#E2B7A2" />
          <rect x="164" y="198" width="4" height="118" fill="#CE9C87" />

          {/* Front Right Vertical Post */}
          <rect x="274" y="200" width="9" height="116" fill="#E2B7A2" />
          <rect x="280" y="200" width="4" height="116" fill="#CE9C87" />

          {/* Doorway Sill */}
          <rect x="165" y="312" width="112" height="5" fill="#C48E77" />

          {/* SIDE WALL STRUCTURE (Right Wing) */}
          {/* Top Wall Plate / Eaves Beam */}
          <polygon points="278,200 528,206 528,214 278,208" fill="#E5BCA8" />

          {/* Mid-height Rail */}
          <polygon points="278,250 530,256 530,263 278,257" fill="#DFB39E" />

          {/* Vertical Stud 1 (Center) */}
          <rect x="395" y="204" width="8" height="106" fill="#E2B7A2" />
          <rect x="400" y="204" width="3.5" height="106" fill="#CE9C87" />

          {/* Vertical Stud 2 (ENDLESS PIECE ADDITION: Pulsing stud being erected) */}
          <g className="anim-stud-cycle">
            <rect x="460" y="205" width="8" height="102" fill="#E8C3B0" />
            <rect x="465" y="205" width="3.5" height="102" fill="#D5A08C" />
          </g>

          {/* Far Right Corner Post */}
          <rect x="525" y="206" width="9" height="98" fill="#E2B7A2" />
          <rect x="530" y="206" width="4" height="98" fill="#BD8B74" />

          {/* THE ENDLESS HOISTED BEAM (Being lowered & slotted into roof rafters!) */}
          <g className="anim-hoist" transform="translate(340, 150)">
            {/* Suspended Beam */}
            <polygon points="-50,0 70,6 70,14 -50,8" fill="#F0C9B6" stroke="#D59E87" strokeWidth="1" />
            <polygon points="-50,8 70,14 70,20 -50,14" fill="#C9947E" />
            {/* Hoist Rope sling */}
            <line x1="-15" y1="0" x2="10" y2="-45" stroke="#64748B" strokeWidth="1.6" />
            <line x1="35" y1="4" x2="10" y2="-45" stroke="#64748B" strokeWidth="1.6" />
            {/* Snap impact burst when it reaches target */}
            <circle cx="10" cy="10" r="4" fill="#FBBF24" opacity="0.8" className="anim-sparks" />
          </g>
        </g>

        {/* ================================================================= */}
        {/* 4. ROOFER ON THE RAFTERS (HAMMERING WITH GOLDEN SPARKS)            */}
        {/* ================================================================= */}
        <g id="roofer" transform="translate(245, 138)">
          {/* Wooden Ladder leaning against the wall */}
          <g transform="translate(-18, 50) rotate(-14)">
            <rect x="0" y="0" width="3.5" height="130" fill="#BA836C" />
            <rect x="18" y="0" width="3.5" height="130" fill="#BA836C" />
            {/* Rungs */}
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x="0" y={15 + i * 14} width="21" height="2.5" fill="#D8A58F" />
            ))}
          </g>

          {/* Roofer Body */}
          {/* Legs astride the rafter */}
          <path d="M-4 35 L-8 55" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M10 35 L14 53" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
          {/* Blue Shoes */}
          <ellipse cx="-9" cy="57" rx="4.5" ry="2.5" fill="#3B82F6" />
          <ellipse cx="15" cy="55" rx="4.5" ry="2.5" fill="#2563EB" />

          {/* Torso & Safety Vest */}
          <rect x="-6" y="14" width="18" height="24" rx="4" fill="#1E293B" />
          <rect x="-4" y="16" width="14" height="22" rx="3" fill="#4F46E5" />
          {/* Reflective vest stripes */}
          <line x1="-3" y1="26" x2="9" y2="26" stroke="#E0E7FF" strokeWidth="1.5" opacity="0.8" />

          {/* Left hand holding nail */}
          <path d="M-4 22 L-8 30" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="-8" cy="30" r="2.5" fill="#F0BCA2" />

          {/* Head & Yellow Hardhat */}
          <ellipse cx="3" cy="8" rx="7" ry="7.5" fill="#F0BCA2" />
          <path d="M-4 6 C-4 -3 10 -3 10 6 Z" fill="#FBBF24" />
          <rect x="-5" y="5" width="16" height="2.5" rx="1" fill="#F59E0B" />

          {/* Hammering Arm & Hammer */}
          <g className="anim-hammer" style={{ transformOrigin: "8px 18px" }}>
            {/* Arm */}
            <path d="M8 18 L19 10" stroke="#4F46E5" strokeWidth="4.5" strokeLinecap="round" />
            {/* Glove */}
            <circle cx="20" cy="9" r="3" fill="#F0BCA2" />
            {/* Wooden Hammer Handle */}
            <line x1="16" y1="16" x2="26" y2="-3" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
            {/* Metal Hammer Head */}
            <rect x="23" y="-7" width="8" height="5" rx="1" fill="#64748B" transform="rotate(-38 27 -5)" />
          </g>

          {/* Striking Sparks at Nail Point */}
          <g className="anim-sparks" transform="translate(26, -5)">
            <path d="M0 0 L-6 -8 M0 0 L4 -9 M0 0 L9 -3 M0 0 L-4 5 M0 0 L6 6" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
            <circle cx="0" cy="0" r="2" fill="#FDE68A" />
          </g>
        </g>

        {/* ================================================================= */}
        {/* 5. CARPENTER SAWING WOOD ON SAWHORSE (RIGHT DECK)                 */}
        {/* ================================================================= */}
        <g id="carpenter-sawing" transform="translate(470, 245)">
          {/* Sawhorse Stand */}
          <g stroke="#92400E" strokeWidth="3" strokeLinecap="round">
            <line x1="0" y1="35" x2="8" y2="65" />
            <line x1="16" y1="35" x2="8" y2="65" />
            <line x1="28" y1="35" x2="20" y2="65" />
            <line x1="12" y1="35" x2="20" y2="65" />
            <line x1="4" y1="35" x2="24" y2="35" strokeWidth="4" />
          </g>

          {/* Timber Beam Being Cut */}
          <polygon points="-15,31 38,31 38,38 -15,38" fill="#E2B7A2" stroke="#BD8B74" strokeWidth="1" />

          {/* Carpenter Figure */}
          {/* Legs in stance */}
          <path d="M-8 42 L-14 68" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
          <path d="M-1 42 L4 67" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="-16" cy="70" rx="4.5" ry="2.5" fill="#3B82F6" />
          <ellipse cx="6" cy="69" rx="4.5" ry="2.5" fill="#2563EB" />

          {/* Torso bent forward */}
          <g transform="rotate(15 -4 28)">
            <rect x="-10" y="16" width="15" height="24" rx="4" fill="#1E293B" />
            <rect x="-8" y="18" width="12" height="22" rx="3" fill="#6366F1" />
            {/* Head */}
            <circle cx="-2" cy="10" rx="6" ry="6.5" fill="#F0BCA2" />
            <path d="M-8 8 C-8 0 4 0 4 8 Z" fill="#FBBF24" />
            <rect x="-9" y="7" width="14" height="2" rx="1" fill="#F59E0B" />
          </g>

          {/* Active Handsaw (moving rapidly back and forth) */}
          <g className="anim-saw" transform="translate(6, 28)">
            {/* Saw Blade */}
            <polygon points="0,0 26,-6 26,0 0,6" fill="#94A3B8" />
            {/* Saw Handle */}
            <rect x="-6" y="-2" width="7" height="9" rx="2" fill="#B45309" />
            {/* Arm driving the saw */}
            <path d="M-12 -6 L-4 3" stroke="#6366F1" strokeWidth="4.5" strokeLinecap="round" />
          </g>

          {/* Flying Sawdust Particles */}
          <g className="anim-sawdust" transform="translate(18, 38)">
            <circle cx="0" cy="0" r="1.5" fill="#F59E0B" />
            <circle cx="-4" cy="5" r="1.2" fill="#FDE68A" />
            <circle cx="2" cy="7" r="1.5" fill="#E2B7A2" />
            <circle cx="-6" cy="11" r="1" fill="#F59E0B" />
          </g>
        </g>

        {/* ================================================================= */}
        {/* 6. THE TWO HEAVY-TIMBER CARRIER WORKERS (MARCHING CENTER)          */}
        {/* ================================================================= */}
        <g id="marching-crew" className="anim-march">
          {/* Worker 1 (Front Carrier) */}
          <g id="worker-lead" className="anim-bob" transform="translate(210, 240)">
            {/* Legs with vigorous walk stride */}
            <g className="anim-walk-left" style={{ transformOrigin: "10px 42px" }}>
              <path d="M10 42 L6 64" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
              <ellipse cx="5" cy="66" rx="5" ry="3" fill="#3B82F6" />
            </g>
            <g className="anim-walk-right" style={{ transformOrigin: "18px 42px" }}>
              <path d="M18 42 L24 63" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
              <ellipse cx="26" cy="65" rx="5" ry="3" fill="#2563EB" />
            </g>

            {/* Torso & Vest */}
            <rect x="6" y="16" width="17" height="28" rx="4" fill="#1E293B" />
            <rect x="8" y="18" width="14" height="26" rx="3" fill="#4F46E5" />
            <line x1="9" y1="28" x2="21" y2="28" stroke="#E0E7FF" strokeWidth="1.6" opacity="0.8" />
            <line x1="9" y1="36" x2="21" y2="36" stroke="#E0E7FF" strokeWidth="1.6" opacity="0.8" />

            {/* Arm holding timber */}
            <path d="M8 22 Q-2 28 6 36" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="6" cy="36" r="3.2" fill="#60A5FA" />

            {/* Head & Hardhat */}
            <rect x="12" y="10" width="4.5" height="7" fill="#F0BCA2" />
            <ellipse cx="15" cy="10" rx="7" ry="7.5" fill="#F0BCA2" />
            <path d="M8 8 C8 3 20 3 21 8" stroke="#1E293B" strokeWidth="2.5" fill="#1E293B" />
            <path d="M7 8 C7 -2 23 -2 23 8 Z" fill="#FBBF24" />
            <rect x="5" y="7" width="20" height="2.5" rx="1" fill="#F59E0B" />
          </g>

          {/* Worker 2 (Rear Carrier - Tall) */}
          <g id="worker-rear" className="anim-bob" transform="translate(246, 234)">
            <g className="anim-walk-left" style={{ transformOrigin: "9px 46px" }}>
              <path d="M9 46 L5 69" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
              <ellipse cx="4" cy="71" rx="5" ry="3" fill="#3B82F6" />
            </g>
            <g className="anim-walk-right" style={{ transformOrigin: "17px 46px" }}>
              <path d="M17 46 L23 68" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
              <ellipse cx="25" cy="70" rx="5" ry="3" fill="#2563EB" />
            </g>

            {/* Torso & Vest */}
            <rect x="5" y="18" width="18" height="30" rx="4" fill="#1E293B" />
            <rect x="7" y="20" width="15" height="28" rx="3" fill="#4338CA" />
            <line x1="8" y1="32" x2="21" y2="32" stroke="#E0E7FF" strokeWidth="1.6" opacity="0.8" />
            <line x1="8" y1="40" x2="21" y2="40" stroke="#E0E7FF" strokeWidth="1.6" opacity="0.8" />

            {/* Arm */}
            <path d="M8 25 Q1 33 8 39" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="9" cy="39" r="3.2" fill="#60A5FA" />

            {/* Head & Hardhat */}
            <rect x="12" y="11" width="5" height="8" fill="#C88E72" />
            <ellipse cx="15" cy="10" rx="7" ry="7.5" fill="#C88E72" />
            <path d="M8 8 C8 3 20 3 21 8" stroke="#0F172A" strokeWidth="2.5" fill="#0F172A" />
            <path d="M7 7 C7 -3 23 -3 23 7 Z" fill="#FBBF24" />
            <rect x="5" y="6" width="20" height="2.5" rx="1" fill="#F59E0B" />
          </g>

          {/* Heavy Timber Plank across their shoulders */}
          <g id="carrier-timber" className="anim-bob" transform="translate(198, 248)">
            <polygon points="0,18 104,-2 106,6 2,26" fill="#E5B7A0" />
            <polygon points="2,26 106,6 106,16 2,36" fill="#C48E77" />
            <polygon points="0,18 2,26 2,36 0,28" fill="#A8735C" />
            <line x1="15" y1="24" x2="95" y2="9" stroke="#B87B64" strokeWidth="1" opacity="0.6" />
          </g>
        </g>

        {/* ================================================================= */}
        {/* 7. THE ENGINEER / ARCHITECT WITH BLUEPRINT (FOREGROUND LEFT)      */}
        {/* ================================================================= */}
        <g id="engineer-architect" transform="translate(118, 255)">
          {/* Drafting Tripod Stand with Blueprint Map */}
          <g transform="translate(-30, 20)">
            {/* Tripod Legs */}
            <line x1="14" y1="15" x2="0" y2="65" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="14" y1="15" x2="28" y2="65" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="14" y1="15" x2="14" y2="62" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
            {/* Drafting Board */}
            <polygon points="-8,8 36,-2 34,28 -10,38" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
            {/* Blue Schematic Grid Lines */}
            <line x1="-3" y1="16" x2="29" y2="7" stroke="#60A5FA" strokeWidth="1.2" strokeDasharray="3 2" />
            <line x1="-1" y1="24" x2="31" y2="15" stroke="#60A5FA" strokeWidth="1.2" strokeDasharray="3 2" />
            <line x1="1" y1="32" x2="33" y2="23" stroke="#60A5FA" strokeWidth="1.2" strokeDasharray="3 2" />
            {/* House Elevation Outline on Blueprint */}
            <polygon points="6,24 16,16 26,20 26,28 6,32" fill="none" stroke="#2563EB" strokeWidth="1.6" />
          </g>

          {/* Engineer Body */}
          {/* Stance Legs */}
          <path d="M4 35 L0 65" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
          <path d="M12 35 L16 64" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="-1" cy="67" rx="4.5" ry="2.5" fill="#334155" />
          <ellipse cx="18" cy="66" rx="4.5" ry="2.5" fill="#334155" />

          {/* Coat / Shirt */}
          <rect x="-2" y="14" width="18" height="24" rx="4" fill="#3B82F6" />
          {/* Tie or collar */}
          <polygon points="6,15 8,24 10,15" fill="#1E293B" />

          {/* Head with Nodding Animation */}
          <g className="anim-engineer-nod" style={{ transformOrigin: "7px 8px" }}>
            <circle cx="7" cy="7" r="7" fill="#FCD34D" opacity="0.3" />
            <ellipse cx="7" cy="7" rx="6.5" ry="7.5" fill="#F0BCA2" />
            {/* Spectacles */}
            <circle cx="5" cy="7" r="2.2" stroke="#1E293B" strokeWidth="1" fill="none" />
            <circle cx="10" cy="7" r="2.2" stroke="#1E293B" strokeWidth="1" fill="none" />
            <line x1="7.2" y1="7" x2="7.8" y2="7" stroke="#1E293B" strokeWidth="1" />
            {/* White Engineer Hardhat */}
            <path d="M0 5 C0 -4 14 -4 14 5 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <rect x="-1" y="4.5" width="16" height="2" rx="1" fill="#E2E8F0" />
          </g>

          {/* Arm Pointing Towards the House Frame */}
          <g className="anim-engineer-point" transform="translate(14, 18)">
            <path d="M0 0 L22 -14" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
            {/* Pointing Hand with Pencil */}
            <circle cx="23" cy="-15" r="2.5" fill="#F0BCA2" />
            <line x1="22" y1="-14" x2="30" y2="-20" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </g>

        {/* Ambient Site Dust Particles */}
        {!prefersReducedMotion && (
          <g id="site-particles" opacity="0.8">
            <circle cx="180" cy="275" r="1.5" fill="#F59E0B" className="anim-sparks" />
            <circle cx="290" cy="240" r="1.8" fill="#FBBF24" className="anim-sparks" />
            <circle cx="410" cy="220" r="2.2" fill="#E0A98B" className="anim-sparks" />
            <circle cx="490" cy="180" r="1.5" fill="#F59E0B" className="anim-sparks" />
          </g>
        )}
      </svg>
    </div>
  );
}
