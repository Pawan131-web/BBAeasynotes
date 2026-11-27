"use client";

import Link from "next/link";

/**
 * Left Hardcover Spine & Hinge Groove
 * Rendered as ONE unified element with a gradient instead of several stacked borders.
 * Eliminates subpixel border-stacking artifacts and edge tearing.
 */
export function BookSpine({ spineColor = "default" }) {
  let bgStyle;
  let borderClasses;
  let shadowClass;

  if (spineColor === "amber") {
    borderClasses = "border-y border-l border-amber-600/80";
    shadowClass = "shadow-[inset_-2px_0_5px_rgba(0,0,0,0.25)]";
    // Cylinder: from #D97706 via #FACC15 to #EAB308, with horizontal rib bands at top and bottom
    bgStyle = {
      backgroundImage: `
        linear-gradient(to bottom, transparent 24px, rgba(120,53,15,0.4) 24px, rgba(120,53,15,0.4) 25px, transparent 25px, transparent 43px, rgba(120,53,15,0.4) 43px, rgba(120,53,15,0.4) 44px, transparent 44px),
        linear-gradient(to top, transparent 24px, rgba(120,53,15,0.4) 24px, rgba(120,53,15,0.4) 25px, transparent 25px, transparent 43px, rgba(120,53,15,0.4) 43px, rgba(120,53,15,0.4) 44px, transparent 44px),
        linear-gradient(to right, #D97706, #FACC15 50%, #EAB308)
      `,
    };
  } else if (spineColor === "black") {
    borderClasses = "border-y border-l border-neutral-800";
    shadowClass = "shadow-[inset_-2px_0_5px_rgba(0,0,0,0.85)]";
    bgStyle = {
      backgroundImage: `
        linear-gradient(to bottom, transparent 24px, rgba(64,64,64,0.6) 24px, rgba(64,64,64,0.6) 25px, transparent 25px, transparent 43px, rgba(64,64,64,0.6) 43px, rgba(64,64,64,0.6) 44px, transparent 44px),
        linear-gradient(to top, transparent 24px, rgba(64,64,64,0.6) 24px, rgba(64,64,64,0.6) 25px, transparent 25px, transparent 43px, rgba(64,64,64,0.6) 43px, rgba(64,64,64,0.6) 44px, transparent 44px),
        linear-gradient(to right, #030304, #111115 50%, #070709)
      `,
    };
  } else if (spineColor === "navy") {
    borderClasses = "border-y border-l border-blue-900/80";
    shadowClass = "shadow-[inset_-2px_0_5px_rgba(0,0,0,0.5)]";
    bgStyle = {
      backgroundImage: `
        linear-gradient(to bottom, transparent 24px, rgba(245,158,11,0.4) 24px, rgba(245,158,11,0.4) 25px, transparent 25px, transparent 43px, rgba(245,158,11,0.4) 43px, rgba(245,158,11,0.4) 44px, transparent 44px),
        linear-gradient(to top, transparent 24px, rgba(245,158,11,0.4) 24px, rgba(245,158,11,0.4) 25px, transparent 25px, transparent 43px, rgba(245,158,11,0.4) 43px, rgba(245,158,11,0.4) 44px, transparent 44px),
        linear-gradient(to right, #0A162D, #162A56 50%, #0F1E3D)
      `,
    };
  } else {
    borderClasses = "border-y border-l border-slate-700/80";
    shadowClass = "shadow-[inset_-2px_0_5px_rgba(0,0,0,0.5)]";
    bgStyle = {
      backgroundImage: `
        linear-gradient(to bottom, transparent 24px, rgba(245,158,11,0.4) 24px, rgba(245,158,11,0.4) 25px, transparent 25px, transparent 43px, rgba(245,158,11,0.4) 43px, rgba(245,158,11,0.4) 44px, transparent 44px),
        linear-gradient(to top, transparent 24px, rgba(245,158,11,0.4) 24px, rgba(245,158,11,0.4) 25px, transparent 25px, transparent 43px, rgba(245,158,11,0.4) 43px, rgba(245,158,11,0.4) 44px, transparent 44px),
        linear-gradient(to right, #1A1C23, #2D313E 50%, #1E212B)
      `,
    };
  }

  return (
    <div
      style={{ transform: "translateZ(3px)", ...bgStyle }}
      className={`absolute left-0 top-0 bottom-0 w-3.5 sm:w-4 ${borderClasses} rounded-l-[5px] z-30 ${shadowClass} [backface-visibility:hidden]`}
    />
  );
}

/**
 * Back Cover Foundation & Right-Side Page Edge Stack
 * Tucks 2px under the spine (left-[12px] sm:left-[14px]) to prevent hairline gaps.
 * Base color matches cover theme (amber, black, navy, default).
 */
export function BookBacking({ spineColor = "default" }) {
  const isAmber = spineColor === "amber";
  const isBlack = spineColor === "black";
  return (
    <div
      className={`absolute top-0 bottom-0 left-[12px] sm:left-[14px] right-0 rounded-r-2xl border-y border-r shadow-md overflow-hidden z-0 [backface-visibility:hidden] ${
        isAmber
          ? "bg-[#D97706] border-amber-600/80"
          : isBlack
          ? "bg-[#030304] border-neutral-900"
          : "bg-[#0B0F19] border-slate-800"
      }`}
    >
      {/* Page Block Thickness Stripes on Right Edge */}
      <div className="absolute top-[3px] bottom-[3px] right-[2px] w-4 sm:w-5 bg-[#FAF8F5] border-y border-r border-slate-300 rounded-r-[3px] flex flex-row items-stretch justify-around px-[2px] shadow-[inset_2px_0_4px_rgba(0,0,0,0.1),3px_4px_12px_rgba(0,0,0,0.15)] overflow-hidden">
        <div className="absolute -top-[3px] right-0 w-full h-[3px] bg-[#F0EEE8] border-t border-slate-300" />
        <div className="absolute -bottom-[3px] right-0 w-full h-[3px] bg-[#E8E5DF] border-b border-slate-300" />
        <span className="w-[1px] h-full bg-slate-300/80" />
        <span className="w-[1px] h-full bg-slate-200/90" />
        <span className="w-[1px] h-full bg-slate-300/70" />
        <span className="w-[1px] h-full bg-slate-200/90" />
        <span className="w-[1px] h-full bg-slate-300/80" />
        <span className="w-[1px] h-full bg-slate-200/90" />
        <span className="w-[1px] h-full bg-slate-300/80" />
      </div>
    </div>
  );
}

/**
 * Interior First Page Sheet (Exposed when front cover lifts open ~15%)
 * Gutter matches the spine theme palette so seams are invisible.
 */
export function InsideFirstPage({
  name,
  semesterLabel,
  uniShortName = "TU",
  showSemester = false,
  spineColor = "default",
}) {
  const isAmber = spineColor === "amber";
  const isBlack = spineColor === "black";
  const gutterColor = isAmber
    ? "bg-[#B45309]"
    : isBlack
    ? "bg-[#030304]"
    : "bg-[#0B0F19]";

  return (
    <div className="book-3d-inside-page absolute top-[3px] bottom-[3px] left-[12px] sm:left-[14px] right-[10px] sm:right-[12px] bg-[#FDFBF7] rounded-r-xl border-y border-r border-slate-200/90 overflow-hidden z-10 shadow-xs [backface-visibility:hidden]">
      {/* Left Binding Gutter / Spine Attachment Strip (conceals hinge seam behind spine) */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-8 sm:w-9 ${gutterColor} z-20 pointer-events-none`}
      />
      <div className="absolute left-8 sm:left-9 top-0 bottom-0 w-4 bg-gradient-to-r from-black/40 via-black/15 to-transparent z-20 pointer-events-none" />

      <div className="absolute inset-0 p-3.5 sm:p-4 pl-9 sm:pl-10 flex flex-col justify-between bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:12px_12px]">
        {/* Interior Page Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-slate-200/90 pb-1.5">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
            BBA ACADEMIC CURRICULUM
          </span>
          <span className="text-[9px] font-semibold text-slate-400 tracking-wider">
            PAGE 1
          </span>
        </div>

        {/* Interior Notes Preview Lines */}
        <div className="relative z-10 space-y-2 my-auto max-w-[85%] select-none">
          <div className="h-1.5 w-3/4 bg-slate-200/90 rounded-full" />
          <div className="h-1 w-full bg-slate-200/60 rounded-full" />
          <div className="h-1 w-5/6 bg-slate-200/60 rounded-full" />
          <div className="py-0.5">
            <span className="block font-serif italic text-xs text-slate-600 font-semibold line-clamp-1">
              {name || "Subject Notes"}
            </span>
            <span className="text-[9.5px] text-slate-400 font-medium">
              {showSemester && semesterLabel
                ? `Complete Subject Notes • ${semesterLabel}`
                : "Complete Subject Notes • BBA Academic Curriculum"}
            </span>
          </div>
          <div className="h-1 w-2/3 bg-slate-200/60 rounded-full" />
        </div>

        {/* Interior Page Footer */}
        <div className="relative z-10 border-t border-slate-200/90 pt-2 flex items-center justify-between text-[9px] font-semibold text-slate-400">
          <span>{uniShortName || "BBA"}</span>
          <span>BBA EASY NOTES</span>
        </div>
      </div>

      {/* Dynamic Cast Shadow from Open Cover onto Page */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-black/10 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-within:opacity-100 transition-opacity duration-500" />
    </div>
  );
}

// Corner Badge for subjects with no published units or files
export function ComingSoonCornerBadge() {
  return (
    <span className="absolute top-2.5 right-2.5 z-30 px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-amber-400/95 text-slate-950 shadow-sm tracking-wide">
      Coming soon
    </span>
  );
}

/**
 * Root card shell.
 * - CSS containment: contain: layout paint style;
 * - content-visibility: auto; contain-intrinsic-size: 280px 415px;
 * - Static drop shadow blur radius to eliminate scroll jank (animates only opacity/scale).
 */
export function BookCardRoot({
  href,
  className = "",
  heightClass = "h-[395px] sm:h-[415px]",
  children,
}) {
  const commonClasses = `book-card-container group relative flex flex-col transition-transform duration-500 ease-out [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-4 [@media(hover:hover)_and_(pointer:fine)]:sm:hover:-translate-y-5 cursor-pointer block select-none w-full max-w-[270px] sm:max-w-[280px] mx-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/90 rounded-r-2xl ${className}`;

  const content = (
    <>
      <div
        className={`book-3d-wrapper relative ${heightClass} w-full rounded-r-2xl select-none`}
      >
        {children}
      </div>
      {/* Ground drop shadow: static blur radius, animate ONLY opacity / scale on fine pointer hover */}
      <div className="h-3 w-[86%] mx-auto bg-slate-900/25 rounded-full blur-[8px] mt-2 [@media(hover:hover)_and_(pointer:fine)]:group-hover:w-[94%] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-slate-900/40 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-y-2 transition-all duration-500 ease-out pointer-events-none" />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={commonClasses} prefetch={true}>
        {content}
      </Link>
    );
  }

  return <div className={commonClasses}>{content}</div>;
}
