"use client";

import React from "react";

/**
 * StudioButton
 * Custom-designed, tactile buttons inspired by high-end UI design galleries (e.g. CollectUI).
 * Provides layered surfaces, 3D physical press states, custom silhouettes, and rich micro-interactions.
 *
 * Variants:
 * - 'clay-primary': Solid physical 3D button with extruded bottom shadow and physical depression on click.
 * - 'clay-accent': Warm amber / terracotta tactile physical button.
 * - 'clay-emerald': Mint / emerald tactile button.
 * - 'brutalist-soft': Clean crisp 2px border with solid 4px offset drop shadow.
 * - 'magnetic-pill': Layered capsule with inset gloss and floating icon accent.
 * - 'ghost-studio': Refined editorial button with subtle hairline border and underline glow.
 */
export default function StudioButton({
  children,
  onClick,
  variant = "clay-primary",
  size = "md",
  className = "",
  type = "button",
  icon: Icon,
  iconPosition = "left",
  disabled = false,
  href,
  ...props
}) {
  // Size styles
  const sizeClasses = {
    sm: "px-4 py-2 text-xs font-bold gap-1.5 rounded-xl",
    md: "px-6 py-3 text-sm font-extrabold gap-2 rounded-2xl",
    lg: "px-8 py-4 text-base font-black gap-2.5 rounded-2xl tracking-wide",
    xl: "px-10 py-5 text-lg font-black gap-3 rounded-3xl tracking-tight",
  }[size] || "px-6 py-3 text-sm font-extrabold gap-2 rounded-2xl";

  // Variant styles
  const variantClasses = {
    // 1. Tactile Clay 3D Button - Crimson / Rose (Primary Hero Action)
    "clay-primary":
      "bg-gradient-to-b from-rose-500 to-rose-600 text-white border-t border-rose-300/40 shadow-[0_6px_0_#9F1239,0_12px_20px_rgba(244,63,94,0.35)] hover:shadow-[0_4px_0_#9F1239,0_8px_16px_rgba(244,63,94,0.4)] hover:translate-y-[2px] active:translate-y-[6px] active:shadow-[0_0_0_#9F1239,0_2px_4px_rgba(244,63,94,0.2)]",

    // 2. Tactile Clay 3D Button - Warm Amber / Chiya Fuel
    "clay-accent":
      "bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 border-t border-amber-200 shadow-[0_6px_0_#B45309,0_12px_20px_rgba(245,158,11,0.35)] hover:shadow-[0_4px_0_#B45309,0_8px_16px_rgba(245,158,11,0.4)] hover:translate-y-[2px] active:translate-y-[6px] active:shadow-[0_0_0_#B45309,0_2px_4px_rgba(245,158,11,0.2)]",

    // 3. Tactile Clay 3D Button - Emerald Mint (Uptime & Success)
    "clay-emerald":
      "bg-gradient-to-b from-emerald-500 to-emerald-600 text-white border-t border-emerald-300/40 shadow-[0_6px_0_#065F46,0_12px_20px_rgba(16,185,129,0.35)] hover:shadow-[0_4px_0_#065F46,0_8px_16px_rgba(16,185,129,0.4)] hover:translate-y-[2px] active:translate-y-[6px] active:shadow-[0_0_0_#065F46,0_2px_4px_rgba(16,185,129,0.2)]",

    // 4. Tactile Slate 3D Button (Dark Studio Base)
    "clay-slate":
      "bg-gradient-to-b from-slate-800 to-slate-900 text-white border-t border-slate-600/50 shadow-[0_6px_0_#0F172A,0_12px_20px_rgba(15,23,42,0.4)] hover:shadow-[0_4px_0_#0F172A,0_8px_16px_rgba(15,23,42,0.45)] hover:translate-y-[2px] active:translate-y-[6px] active:shadow-[0_0_0_#0F172A,0_2px_4px_rgba(15,23,42,0.2)]",

    // 5. Brutalist Soft - Editorial Studio Button
    "brutalist-soft":
      "bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-900 dark:border-white shadow-[4px_4px_0_#0F172A] dark:shadow-[4px_4px_0_#FFFFFF] hover:shadow-[2px_2px_0_#0F172A] dark:hover:shadow-[2px_2px_0_#FFFFFF] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",

    // 6. Magnetic Pill with Inset Sheen
    "magnetic-pill":
      "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-sm hover:shadow active:scale-95",

    // 7. Ghost Studio - Pure Editorial Minimal
    "ghost-studio":
      "bg-transparent text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-800/60 border border-transparent hover:border-slate-300/80 dark:hover:border-slate-700",
  }[variant] || "";

  const baseClasses =
    "inline-flex items-center justify-center font-sans select-none cursor-pointer transition-all duration-150 ease-out disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none";

  const content = (
    <>
      {Icon && iconPosition === "left" && (
        <span className="shrink-0 transition-transform group-hover:scale-110">
          <Icon className={size === "sm" ? "w-3.5 h-3.5" : size === "lg" || size === "xl" ? "w-5 h-5" : "w-4 h-4"} />
        </span>
      )}
      <span>{children}</span>
      {Icon && iconPosition === "right" && (
        <span className="shrink-0 transition-transform group-hover:translate-x-0.5">
          <Icon className={size === "sm" ? "w-3.5 h-3.5" : size === "lg" || size === "xl" ? "w-5 h-5" : "w-4 h-4"} />
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    >
      {content}
    </button>
  );
}
