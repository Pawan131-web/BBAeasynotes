"use client";

import React from "react";

/**
 * Chip component for tags, badges, and status pills.
 */
export function Chip({
  children,
  variant = "neutral",
  size = "md",
  icon = null,
  removable = false,
  onRemove,
  className = "",
  ...props
}) {
  const variantStyles = {
    neutral: "bg-slate-800/70 text-slate-300 border-slate-700/60",
    primary: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    purple: "bg-purple-500/10 text-purple-400 border-purple-500/30",
    glass: "bg-white/10 text-white border-white/20 backdrop-blur-md",
  };

  const sizeStyles = {
    sm: "px-2.5 py-0.5 text-[11px] gap-1 rounded-full",
    md: "px-3 py-1 text-xs gap-1.5 rounded-full",
  };

  return (
    <span
      className={`inline-flex items-center font-medium border transition-colors select-none ${
        variantStyles[variant] || variantStyles.neutral
      } ${sizeStyles[size] || sizeStyles.md} ${className}`.trim()}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {removable && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          className="ml-1 -mr-0.5 w-3.5 h-3.5 rounded-full inline-flex items-center justify-center hover:bg-white/20 transition-colors"
          aria-label="Remove"
        >
          ×
        </button>
      )}
    </span>
  );
}

export default Chip;
