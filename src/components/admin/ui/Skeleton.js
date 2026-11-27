"use client";

export default function Skeleton({
  variant = "text",
  width,
  height,
  className = "",
  ...props
}) {
  const variantClasses = {
    text: "h-4 rounded-[var(--admin-radius-sm)]",
    rectangular: "rounded-[var(--admin-radius-card)]",
    circular: "rounded-full",
  }[variant] || "h-4 rounded";

  return (
    <div
      aria-hidden="true"
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
      }}
      className={`bg-[var(--admin-bg-muted)] animate-pulse ${variantClasses} ${className}`}
      {...props}
    />
  );
}
