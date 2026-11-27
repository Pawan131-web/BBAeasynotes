"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function ErrorState({
  title = "Something went wrong",
  message = "Failed to load data from the server. Please try again.",
  onRetry,
  retryHref,
  retryLabel = "Retry",
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`rounded-[var(--admin-radius-card)] border border-[var(--admin-danger)]/30 bg-[var(--admin-danger-subtle)] p-6 text-center flex flex-col items-center justify-center max-w-lg mx-auto ${className}`}
    >
      <div className="w-10 h-10 rounded-full bg-[var(--admin-danger)]/15 text-[var(--admin-danger)] flex items-center justify-center mb-3">
        <AlertCircle className="w-5 h-5" aria-hidden="true" />
      </div>

      <h3 className="text-sm font-bold text-[var(--admin-danger-text)]">
        {title}
      </h3>

      <p className="mt-1 text-xs text-[var(--admin-danger-text)]/90 leading-relaxed max-w-sm">
        {message}
      </p>

      {retryHref ? (
        <Link
          href={retryHref}
          className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white text-xs font-semibold transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{retryLabel}</span>
        </Link>
      ) : onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{retryLabel}</span>
        </button>
      ) : null}
    </div>
  );
}
