"use client";

const VARIANT_STYLES = {
  neutral: "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-muted)] border-[var(--admin-border)]",
  brand: "bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)] border-[var(--admin-border)]",
  success: "bg-[var(--admin-success-subtle)] text-[var(--admin-success-text)] border-[var(--admin-success)]/30",
  published: "bg-[var(--admin-success-subtle)] text-[var(--admin-success-text)] border-[var(--admin-success)]/30",
  active: "bg-[var(--admin-success-subtle)] text-[var(--admin-success-text)] border-[var(--admin-success)]/30",
  warning: "bg-[var(--admin-warning-subtle)] text-[var(--admin-warning-text)] border-[var(--admin-warning)]/30",
  pending: "bg-[var(--admin-warning-subtle)] text-[var(--admin-warning-text)] border-[var(--admin-warning)]/30",
  danger: "bg-[var(--admin-danger-subtle)] text-[var(--admin-danger-text)] border-[var(--admin-danger)]/30",
  info: "bg-[var(--admin-info-subtle)] text-[var(--admin-info-text)] border-[var(--admin-info)]/30",
  new: "bg-[#F5B82E]/20 text-[#12264F] dark:text-[#F5B82E] border-[#F5B82E]/40 font-bold",
  draft: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
};

const DOT_COLORS = {
  neutral: "bg-[var(--admin-text-subtle)]",
  brand: "bg-[var(--admin-primary)]",
  success: "bg-[var(--admin-success)]",
  published: "bg-[var(--admin-success)]",
  active: "bg-[var(--admin-success)]",
  warning: "bg-[var(--admin-warning)]",
  pending: "bg-[var(--admin-warning)]",
  danger: "bg-[var(--admin-danger)]",
  info: "bg-[var(--admin-info)]",
  new: "bg-[#F5B82E]",
  draft: "bg-slate-400",
};

export default function Badge({
  children,
  variant = "neutral",
  size = "md",
  dot = false,
  className = "",
  ...props
}) {
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";
  const variantClass = VARIANT_STYLES[variant] || VARIANT_STYLES.neutral;
  const dotColor = DOT_COLORS[variant] || DOT_COLORS.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${sizeClasses} ${variantClass} ${className}`}
      {...props}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} aria-hidden="true" />}
      {children}
    </span>
  );
}
