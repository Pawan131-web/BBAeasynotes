"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";

/**
 * SegmentedTabs (Style G)
 * Accessible pill container (#EEF1F7, 4px padding) with a sliding navy pill thumb.
 * - Measures active button's offsetLeft and offsetWidth
 * - Re-measures on resize and on document.fonts.ready
 * - Supports optional count badge
 * - role="tablist" with arrow-key navigation
 * - Horizontal scrolling on mobile
 */
export function SegmentedTabs({
  tabs = [],
  activeTab,
  onChange,
  className = "",
  size = "md",
  ariaLabel = "Filter tabs",
}) {
  const containerRef = useRef(null);
  const tabButtonRefs = useRef({});
  const [thumbStyle, setThumbStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const updateThumbPosition = useCallback(() => {
    if (!containerRef.current || !activeTab) return;
    const activeButton = tabButtonRefs.current[activeTab];
    if (!activeButton) {
      setThumbStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }

    const { offsetLeft, offsetWidth } = activeButton;
    setThumbStyle({
      left: offsetLeft,
      width: offsetWidth,
      opacity: 1,
    });
  }, [activeTab]);

  // Measure on active tab change
  useEffect(() => {
    updateThumbPosition();
  }, [activeTab, tabs, updateThumbPosition]);

  // Re-measure on resize and font load
  useEffect(() => {
    const handleResize = () => {
      updateThumbPosition();
    };

    window.addEventListener("resize", handleResize);

    if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        updateThumbPosition();
      });
    }

    // Small delay to ensure layout pass completed
    const timer = setTimeout(updateThumbPosition, 50);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer);
    };
  }, [updateThumbPosition]);

  // Keyboard navigation for tablist
  const handleKeyDown = (e, currentIndex) => {
    if (!tabs || tabs.length === 0) return;
    let targetIndex = null;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      targetIndex = (currentIndex + 1) % tabs.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      targetIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (e.key === "Home") {
      targetIndex = 0;
    } else if (e.key === "End") {
      targetIndex = tabs.length - 1;
    }

    if (targetIndex !== null) {
      e.preventDefault();
      const targetTab = tabs[targetIndex];
      onChange?.(targetTab.id);
      const targetBtn = tabButtonRefs.current[targetTab.id];
      if (targetBtn) {
        targetBtn.focus();
        targetBtn.scrollIntoView?.({ behavior: "smooth", block: "nearest", inline: "nearest" });
      }
    }
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`ui-tabs-container ${className}`.trim()}
    >
      {/* Sliding Navy Thumb */}
      <div
        className="ui-tab-thumb"
        style={{
          left: `${thumbStyle.left}px`,
          width: `${thumbStyle.width}px`,
          opacity: thumbStyle.opacity,
        }}
        aria-hidden="true"
      />

      {/* Tab Buttons */}
      {tabs.map((tab, idx) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              if (el) tabButtonRefs.current[tab.id] = el;
            }}
            role="tab"
            type="button"
            id={`tab-${tab.id}`}
            aria-controls={`panel-${tab.id}`}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange?.(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`ui-tab-item ${isActive ? "ui-tab-active" : ""}`}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null && (
              <span className="ui-tab-badge">{tab.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedTabs;
