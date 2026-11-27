"use client";

import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";

export default function FilterBar({
  search = "",
  onSearchChange,
  searchPlaceholder = "Search records…",
  chips = [],
  actions,
  children,
  className = "",
}) {
  const [localSearch, setLocalSearch] = useState(search);

  // Sync external search changes
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  // Debounced search trigger (300ms)
  useEffect(() => {
    if (!onSearchChange) return;
    const timer = setTimeout(() => {
      if (localSearch !== search) {
        onSearchChange(localSearch);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, search, onSearchChange]);

  const handleClear = () => {
    setLocalSearch("");
    if (onSearchChange) onSearchChange("");
  };

  return (
    <div className={`space-y-3 mb-5 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-subtle)] pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-8 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] placeholder-[var(--admin-text-subtle)] shadow-[var(--admin-shadow-sm)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] transition-all"
          />
          {localSearch && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Custom Actions / Extra Filters */}
        {(actions || children) && (
          <div className="flex items-center gap-2 flex-wrap">
            {children}
            {actions}
          </div>
        )}
      </div>

      {/* Filter Chips */}
      {chips && chips.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {chips.map((chip) => {
            const isActive = chip.active;
            return (
              <button
                key={chip.id || chip.label}
                type="button"
                onClick={chip.onToggle}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[var(--admin-primary)] text-white shadow-xs"
                    : "border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg-subtle)]"
                }`}
              >
                <span>{chip.label}</span>
                {chip.count !== undefined && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)]"
                    }`}
                  >
                    {chip.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
