"use client";

import { isValidElement } from "react";
import Link from "next/link";
import { Inbox } from "lucide-react";

export default function EmptyState({
  icon: Icon = Inbox,
  title = "No data found",
  description = "Get started by creating a new record or updating filters.",
  action,
  className = "",
}) {
  let renderedIcon = null;
  if (isValidElement(Icon)) {
    renderedIcon = Icon;
  } else if (typeof Icon === "function" || (typeof Icon === "object" && Icon !== null)) {
    const Component = Icon;
    renderedIcon = <Component className="w-6 h-6" aria-hidden="true" />;
  } else {
    renderedIcon = <Inbox className="w-6 h-6" aria-hidden="true" />;
  }

  let actionIcon = null;
  if (action?.icon) {
    if (isValidElement(action.icon)) {
      actionIcon = action.icon;
    } else if (typeof action.icon === "function") {
      const ActIcon = action.icon;
      actionIcon = <ActIcon className="w-3.5 h-3.5" />;
    }
  }

  return (
    <div
      className={`rounded-[var(--admin-radius-card)] border border-dashed border-[var(--admin-border)] bg-[var(--admin-bg-surface)] p-8 sm:p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)] dark:text-[#F5B82E] flex items-center justify-center mb-4 shadow-2xs">
        {renderedIcon}
      </div>

      <h3 className="text-base font-bold text-[var(--admin-text-main)]">
        {title}
      </h3>

      {description && (
        <p className="mt-1.5 text-xs text-[var(--admin-text-muted)] max-w-sm leading-relaxed">
          {description}
        </p>
      )}

      {action && (
        <div className="mt-5">
          {action.href ? (
            <Link
              href={action.href}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              {actionIcon}
              <span>{action.label}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={action.onClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              {actionIcon}
              <span>{action.label}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
