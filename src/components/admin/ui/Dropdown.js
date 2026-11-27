"use client";

import { useState, useRef, useEffect, isValidElement } from "react";
import Link from "next/link";

export default function Dropdown({
  trigger,
  items = [],
  align = "right",
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const alignClasses = align === "left" ? "left-0" : "right-0";

  return (
    <div ref={containerRef} className={`relative inline-block text-left ${className}`}>
      <div onClick={() => setIsOpen((prev) => !prev)}>
        {trigger}
      </div>

      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className={`absolute ${alignClasses} mt-2 w-56 origin-top-right rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] py-1.5 shadow-[var(--admin-shadow-lg)] z-50 focus:outline-none`}
        >
          {items.map((item, idx) => {
            if (item.divider) {
              return <div key={idx} className="my-1 border-t border-[var(--admin-border-subtle)]" />;
            }

            const itemContent = (
              <>
                {item.icon && (
                  <span className={`w-4 h-4 shrink-0 flex items-center justify-center ${item.danger ? "text-[var(--admin-danger)]" : "text-[var(--admin-text-subtle)]"}`}>
                    {isValidElement(item.icon) ? (
                      item.icon
                    ) : typeof item.icon === "function" ? (
                      <item.icon className="w-4 h-4" />
                    ) : null}
                  </span>
                )}
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && <span className="ml-auto">{item.badge}</span>}
              </>
            );

            const baseItemClasses = `w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors text-left ${
              item.disabled
                ? "opacity-40 cursor-not-allowed"
                : item.danger
                ? "text-[var(--admin-danger)] hover:bg-[var(--admin-danger-subtle)]"
                : "text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] hover:text-[var(--admin-primary)]"
            }`;

            if (item.href && !item.disabled) {
              return (
                <Link
                  key={idx}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                  className={baseItemClasses}
                >
                  {itemContent}
                </Link>
              );
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={item.disabled}
                onClick={(e) => {
                  if (item.disabled) return;
                  setIsOpen(false);
                  if (item.onClick) item.onClick(e);
                }}
                role="menuitem"
                className={baseItemClasses}
              >
                {itemContent}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
