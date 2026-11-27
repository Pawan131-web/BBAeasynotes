"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function PageHeader({
  title,
  description,
  breadcrumbs = [],
  actions,
  badge,
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumbs" className="mb-1.5 flex items-center gap-1.5 text-xs text-[var(--admin-text-muted)]">
            <Link
              href="/admin"
              className="hover:text-[var(--admin-primary)] transition-colors"
            >
              Admin
            </Link>
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <span key={crumb.label || idx} className="flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-[var(--admin-text-subtle)]" aria-hidden="true" />
                  {isLast || !crumb.href ? (
                    <span className="font-medium text-[var(--admin-text-main)]" aria-current="page">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="hover:text-[var(--admin-primary)] transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </span>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--admin-text-main)]">
            {title}
          </h1>
          {badge}
        </div>

        {description && (
          <p className="mt-1 text-sm text-[var(--admin-text-muted)] max-w-3xl">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
}
