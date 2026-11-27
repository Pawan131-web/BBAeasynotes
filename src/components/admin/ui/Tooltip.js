"use client";

import { useState } from "react";

export default function Tooltip({
  content,
  children,
  position = "top",
  className = "",
}) {
  const [isVisible, setIsVisible] = useState(false);

  if (!content) return children;

  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  }[position] || "bottom-full left-1/2 -translate-x-1/2 mb-2";

  return (
    <div
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={`absolute ${positionClasses} z-50 px-2.5 py-1 text-[11px] font-semibold text-white bg-[var(--admin-primary)] dark:bg-slate-800 border border-white/10 rounded-[var(--admin-radius-sm)] shadow-[var(--admin-shadow-md)] pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 duration-100`}
        >
          {content}
        </div>
      )}
    </div>
  );
}
