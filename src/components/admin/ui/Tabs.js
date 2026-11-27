"use client";

import { useRef, isValidElement } from "react";

export default function Tabs({
  tabs = [],
  activeTab,
  onChange,
  className = "",
}) {
  const tabListRef = useRef(null);

  const handleKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      onChange && onChange(tabs[nextIndex].id);
      const buttons = tabListRef.current?.querySelectorAll('[role="tab"]');
      if (buttons && buttons[nextIndex]) {
        buttons[nextIndex].focus();
      }
    }
  };

  return (
    <div className={`border-b border-[var(--admin-border)] ${className}`}>
      <div
        ref={tabListRef}
        role="tablist"
        className="flex items-center gap-1 -mb-px overflow-x-auto scrollbar-none"
      >
        {tabs.map((tab, idx) => {
          const isActive = tab.id === activeTab;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange && onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`group flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? "border-[var(--admin-accent)] text-[var(--admin-text-main)] font-bold"
                  : "border-transparent text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)] hover:border-[var(--admin-border)]"
              }`}
            >
              {Icon && (
                isValidElement(Icon) ? (
                  Icon
                ) : typeof Icon === "function" ? (
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-[var(--admin-primary)] dark:text-[#F5B82E]" : "text-[var(--admin-text-subtle)]"
                    }`}
                  />
                ) : null
              )}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive
                      ? "bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)] dark:text-[#F5B82E]"
                      : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-muted)]"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
