"use client";

/**
 * Custom inline SVG illustrations drawn as React components using the brand palette
 * (navy #12264F, deep navy #0E1E45, yellow #F5B82E, soft tints).
 * Strictly NO stock photos, NO external image URLs, and NO emoji.
 */

export function EmptyChartIllustration({ className = "w-32 h-32" }) {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Background soft glow */}
      <rect x="20" y="20" width="120" height="80" rx="10" fill="#F4F6FB" opacity="0.6" />
      {/* Grid axes */}
      <line x1="30" y1="90" x2="135" y2="90" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
      <line x1="30" y1="30" x2="30" y2="90" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
      {/* Horizontal grid lines */}
      <line x1="30" y1="70" x2="130" y2="70" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="30" y1="50" x2="130" y2="50" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
      {/* Zero line wave */}
      <path
        d="M32 90 C 50 88, 65 90, 85 89 C 105 88, 115 90, 133 90"
        stroke="#F5B82E"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Data point dots at baseline */}
      <circle cx="50" cy="89" r="3.5" fill="#12264F" />
      <circle cx="85" cy="89" r="3.5" fill="#12264F" />
      <circle cx="120" cy="90" r="3.5" fill="#12264F" />
      {/* Little search / pulse mark */}
      <circle cx="85" cy="46" r="14" fill="#EAF1FF" stroke="#2563EB" strokeWidth="1.5" />
      <path d="M85 41 V51 M80 46 H90" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function NoMessagesIllustration({ className = "w-28 h-28" }) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Envelope shadow */}
      <rect x="25" y="38" width="90" height="60" rx="8" fill="#E6EAF3" />
      {/* Envelope body */}
      <rect x="22" y="34" width="96" height="62" rx="8" fill="#FFFFFF" stroke="#12264F" strokeWidth="2" />
      {/* Envelope flap back */}
      <path d="M24 36 L70 68 L116 36" stroke="#12264F" strokeWidth="2" strokeLinejoin="round" />
      {/* Letter sheet sliding inside */}
      <rect x="36" y="22" width="68" height="34" rx="4" fill="#FEF9EE" stroke="#F5B82E" strokeWidth="1.5" />
      <line x1="44" y1="30" x2="90" y2="30" stroke="#12264F" strokeWidth="2" strokeLinecap="round" />
      <line x1="44" y1="38" x2="80" y2="38" stroke="#667085" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="44" y1="46" x2="70" y2="46" stroke="#667085" strokeWidth="1.5" strokeLinecap="round" />
      {/* Sparkle badge */}
      <circle cx="106" cy="30" r="10" fill="#F5B82E" />
      <path d="M106 25 V35 M101 30 H111" stroke="#12264F" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function AllCaughtUpIllustration({ className = "w-28 h-28" }) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Circular glow background */}
      <circle cx="70" cy="58" r="42" fill="#E3F5EE" opacity="0.8" />
      {/* Shield/badge */}
      <circle cx="70" cy="58" r="32" fill="#0E9F6E" stroke="#FFFFFF" strokeWidth="3" />
      {/* Large checkmark */}
      <path
        d="M58 58 L66 66 L82 50"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Accent sparkles */}
      <path d="M28 40 L31 43 L28 46 L25 43 Z" fill="#F5B82E" />
      <path d="M112 36 L115 39 L112 42 L109 39 Z" fill="#F5B82E" />
      <circle cx="36" cy="78" r="3" fill="#2563EB" />
      <circle cx="106" cy="74" r="3" fill="#6D4AFF" />
      <circle cx="70" cy="104" r="2.5" fill="#F5B82E" />
    </svg>
  );
}

export function NoSubjectsIllustration({ className = "w-28 h-28" }) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft circular background */}
      <circle cx="70" cy="60" r="42" fill="#EAF1FF" opacity="0.8" />
      {/* Book base */}
      <path
        d="M32 78 C 50 72, 70 76, 70 76 C 70 76, 90 72, 108 78 L 108 42 C 90 36, 70 40, 70 40 C 70 40, 50 36, 32 42 Z"
        fill="#FFFFFF"
        stroke="#12264F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Center fold */}
      <line x1="70" y1="40" x2="70" y2="76" stroke="#12264F" strokeWidth="2" />
      {/* Text lines */}
      <line x1="42" y1="48" x2="60" y2="46" stroke="#667085" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="42" y1="56" x2="62" y2="54" stroke="#667085" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="80" y1="46" x2="98" y2="48" stroke="#667085" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="78" y1="54" x2="98" y2="56" stroke="#667085" strokeWidth="1.5" strokeLinecap="round" />
      {/* Bookmark ribbon */}
      <path d="M70 40 V62 L74 58 L78 62 V40" fill="#F5B82E" stroke="#12264F" strokeWidth="1" />
    </svg>
  );
}

export function AdminErrorIllustration({ className = "w-28 h-28" }) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft circular background */}
      <circle cx="70" cy="58" r="42" fill="#FDE9F0" opacity="0.8" />
      {/* Warning shield/octagon */}
      <path
        d="M52 32 H88 L104 48 V84 L88 100 H52 L36 84 V48 Z"
        fill="#FFFFFF"
        stroke="#D6336C"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Exclamation point */}
      <line x1="70" y1="48" x2="70" y2="72" stroke="#D6336C" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="70" cy="84" r="2.5" fill="#D6336C" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE PREVIEW ILLUSTRATIONS (Site Control Center Visual Thumbnails)
// ─────────────────────────────────────────────────────────────────────────────

export function AnnouncementPreviewIllustration({ className = "w-16 h-12" }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Mini browser container */}
      <rect x="6" y="8" width="108" height="64" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <path d="M6 16 H114" stroke="#F1F5F9" strokeWidth="1.5" />
      <circle cx="14" cy="12" r="2" fill="#CBD5E1" />
      <circle cx="20" cy="12" r="2" fill="#CBD5E1" />
      <circle cx="26" cy="12" r="2" fill="#CBD5E1" />
      {/* Yellow top announcement banner */}
      <rect x="10" y="20" width="100" height="14" rx="3" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" />
      <circle cx="18" cy="27" r="3.5" fill="#F59E0B" />
      <path d="M16 27 L20 25.5 V28.5 Z" fill="#FFFFFF" />
      <rect x="25" y="25" width="55" height="4" rx="2" fill="#92400E" />
      <rect x="85" y="25" width="20" height="4" rx="2" fill="#D97706" />
      {/* Mock website header & hero skeleton */}
      <rect x="10" y="38" width="28" height="6" rx="2" fill="#EA580C" opacity="0.8" />
      <rect x="10" y="48" width="60" height="5" rx="2" fill="#E2E8F0" />
      <rect x="10" y="56" width="45" height="4" rx="2" fill="#F1F5F9" />
      <rect x="80" y="42" width="28" height="24" rx="4" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1" />
    </svg>
  );
}

export function NoticeBoardPreviewIllustration({ className = "w-16 h-12" }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {/* Cork / board canvas */}
      <rect x="6" y="8" width="108" height="64" rx="8" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Notice Card 1 (Pinned) */}
      <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.06))">
        <rect x="16" y="16" width="52" height="50" rx="6" fill="#FFFFFF" stroke="#EA580C" strokeWidth="1.5" />
        {/* Pin */}
        <circle cx="42" cy="16" r="3.5" fill="#EA580C" />
        <circle cx="42" cy="16" r="1.5" fill="#FFFFFF" />
        {/* Alert tag */}
        <rect x="22" y="24" width="26" height="5" rx="2.5" fill="#FFEDD5" />
        <rect x="25" y="25.5" width="20" height="2" rx="1" fill="#EA580C" />
        {/* Lines */}
        <rect x="22" y="33" width="40" height="4" rx="2" fill="#1E293B" />
        <rect x="22" y="40" width="34" height="3" rx="1.5" fill="#64748B" />
        <rect x="22" y="46" width="38" height="3" rx="1.5" fill="#94A3B8" />
        <rect x="22" y="54" width="20" height="6" rx="3" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1" />
      </g>
      {/* Notice Card 2 (Background story) */}
      <rect x="74" y="22" width="34" height="42" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 2" />
      <circle cx="91" cy="22" r="2.5" fill="#94A3B8" />
      <rect x="79" y="29" width="24" height="3" rx="1.5" fill="#CBD5E1" />
      <rect x="79" y="35" width="20" height="3" rx="1.5" fill="#E2E8F0" />
      <rect x="79" y="41" width="22" height="3" rx="1.5" fill="#E2E8F0" />
    </svg>
  );
}

export function CommunityPreviewIllustration({ className = "w-16 h-12" }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="6" y="8" width="108" height="64" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Top community banner */}
      <rect x="6" y="8" width="108" height="18" rx="8" fill="#F0FDF4" />
      {/* Chat bubble 1 */}
      <rect x="14" y="32" width="56" height="20" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1" />
      <circle cx="23" cy="42" r="4" fill="#16A34A" />
      <rect x="31" y="38" width="32" height="3" rx="1.5" fill="#14532D" />
      <rect x="31" y="44" width="22" height="3" rx="1.5" fill="#15803D" />
      {/* Chat bubble 2 */}
      <rect x="48" y="56" width="58" height="12" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
      <rect x="54" y="60" width="38" height="3" rx="1.5" fill="#64748B" />
      {/* Member avatars */}
      <circle cx="85" cy="22" r="5" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="94" cy="22" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="103" cy="22" r="5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

export function SupportPreviewIllustration({ className = "w-16 h-12" }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="6" y="8" width="108" height="64" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Heart with glow */}
      <circle cx="36" cy="40" r="18" fill="#FFF1F2" />
      <path
        d="M36 48 C36 48 24 41 24 33 C24 29 27 26 31 26 C33.5 26 35 27.5 36 29 C37 27.5 38.5 26 41 26 C45 26 48 29 48 33 C48 41 36 48 36 48 Z"
        fill="#E11D48"
      />
      {/* Floating mini heart */}
      <path
        d="M49 24 C49 24 45 21 45 18 C45 16 46.5 15 48 15 C49 15 49.5 15.5 50 16 C50.5 15.5 51 15 52 15 C53.5 15 55 16 55 18 C55 21 51 24 51 24 Z"
        fill="#FB7185"
      />
      {/* Book / Coffee badge */}
      <rect x="64" y="24" width="44" height="12" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
      <rect x="69" y="28" width="28" height="4" rx="2" fill="#0F172A" />
      <rect x="64" y="42" width="44" height="18" rx="4" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1" />
      <rect x="69" y="47" width="34" height="3" rx="1.5" fill="#EA580C" />
      <rect x="69" y="53" width="20" height="3" rx="1.5" fill="#F97316" />
    </svg>
  );
}

export function ResultsPortalPreviewIllustration({ className = "w-16 h-12" }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="6" y="8" width="108" height="64" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Result Card */}
      <rect x="14" y="16" width="92" height="48" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      {/* TU Seal badge */}
      <circle cx="28" cy="32" r="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
      <path d="M28 27 L33 30 V34 L28 37 L23 34 V30 Z" fill="#D97706" />
      {/* Score and GPA */}
      <rect x="42" y="24" width="36" height="5" rx="2.5" fill="#0F172A" />
      <rect x="42" y="32" width="24" height="3" rx="1.5" fill="#64748B" />
      {/* Grade badge */}
      <rect x="82" y="24" width="16" height="14" rx="3" fill="#ECFDF5" stroke="#10B981" strokeWidth="1" />
      <text x="86" y="35" fill="#059669" fontSize="10" fontWeight="bold">A</text>
      {/* Countdown pill */}
      <rect x="20" y="48" width="80" height="10" rx="5" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1" />
      <circle cx="26" cy="53" r="2.5" fill="#4F46E5" />
      <rect x="33" y="51.5" width="46" height="3" rx="1.5" fill="#4338CA" />
    </svg>
  );
}

export function ContactFormsPreviewIllustration({ className = "w-16 h-12" }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="6" y="8" width="108" height="64" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Envelope */}
      <rect x="16" y="22" width="56" height="38" rx="6" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.5" />
      <path d="M18 24 L44 42 L70 24" stroke="#EA580C" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Paper popping out */}
      <rect x="24" y="14" width="40" height="14" rx="3" fill="#FFFFFF" stroke="#FDBA74" strokeWidth="1" />
      <rect x="29" y="18" width="24" height="2" rx="1" fill="#EA580C" />
      <rect x="29" y="22" width="16" height="2" rx="1" fill="#94A3B8" />
      {/* Notification badge */}
      <circle cx="68" cy="22" r="5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M66 22 L67.5 23.5 L70.5 20.5" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
      {/* Inquiries list */}
      <rect x="78" y="24" width="30" height="4" rx="2" fill="#0F172A" />
      <rect x="78" y="32" width="22" height="3" rx="1.5" fill="#64748B" />
      <rect x="78" y="42" width="26" height="4" rx="2" fill="#0F172A" />
      <rect x="78" y="50" width="18" height="3" rx="1.5" fill="#64748B" />
    </svg>
  );
}

export function AnalyticsPreviewIllustration({ className = "w-16 h-12" }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="6" y="8" width="108" height="64" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Mini Area Chart */}
      <path
        d="M16 56 C 30 46, 42 50, 56 36 C 70 22, 84 32, 102 20 L 102 62 L 16 62 Z"
        fill="#EFF6FF"
      />
      <path
        d="M16 56 C 30 46, 42 50, 56 36 C 70 22, 84 32, 102 20"
        stroke="#2563EB"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Peak dot */}
      <circle cx="102" cy="20" r="3.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Secondary visitor wave */}
      <path
        d="M16 60 C 35 55, 60 58, 80 48 C 92 42, 98 40, 102 38"
        stroke="#10B981"
        strokeWidth="1.5"
        strokeDasharray="2 2"
      />
      {/* Top metrics pill */}
      <rect x="14" y="14" width="38" height="10" rx="5" fill="#F1F5F9" />
      <circle cx="19" cy="19" r="2.5" fill="#10B981" />
      <rect x="25" y="17.5" width="20" height="3" rx="1.5" fill="#0F172A" />
    </svg>
  );
}

export function MaintenancePreviewIllustration({ className = "w-16 h-12" }) {
  return (
    <svg viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="6" y="8" width="108" height="64" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Hazard stripes top bar */}
      <rect x="6" y="8" width="108" height="8" rx="8" fill="#FEE2E2" />
      <line x1="16" y1="8" x2="24" y2="16" stroke="#EF4444" strokeWidth="2" />
      <line x1="32" y1="8" x2="40" y2="16" stroke="#EF4444" strokeWidth="2" />
      <line x1="48" y1="8" x2="56" y2="16" stroke="#EF4444" strokeWidth="2" />
      <line x1="64" y1="8" x2="72" y2="16" stroke="#EF4444" strokeWidth="2" />
      <line x1="80" y1="8" x2="88" y2="16" stroke="#EF4444" strokeWidth="2" />
      <line x1="96" y1="8" x2="104" y2="16" stroke="#EF4444" strokeWidth="2" />
      {/* Warning shield */}
      <circle cx="60" cy="38" r="14" fill="#FEF2F2" stroke="#EF4444" strokeWidth="1.5" />
      <path d="M60 30 V39 M60 43 H60.01" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
      {/* "Be right back" subtitle line */}
      <rect x="36" y="58" width="48" height="4" rx="2" fill="#991B1B" />
      <rect x="44" y="65" width="32" height="3" rx="1.5" fill="#EF4444" opacity="0.6" />
    </svg>
  );
}
