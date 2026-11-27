"use client";

import { useState, useEffect } from "react";

/**
 * usePrefersReducedMotion
 * Detects system prefers-reduced-motion and document-level simulated reduced motion.
 * Renders false on SSR to match server markup, then synchronizes safely on mount.
 */
export function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updatePreference = () => {
      const docReduced =
        document.documentElement.getAttribute("data-reduced-motion") === "true";
      setPrefersReducedMotion(mediaQuery.matches || docReduced);
    };

    updatePreference();

    // Listen to OS media query changes
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", updatePreference);
    } else {
      mediaQuery.addListener(updatePreference);
    }

    // Listen to custom simulation events from fx-lab or data attribute mutations
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" && m.attributeName === "data-reduced-motion") {
          updatePreference();
        }
      }
    });

    observer.observe(document.documentElement, { attributes: true });

    // Pause infinite animations when browser tab is hidden to conserve power and CPU
    const handleVisibilityChange = () => {
      if (document.hidden) {
        document.documentElement.classList.add("fx-tab-hidden");
      } else {
        document.documentElement.classList.remove("fx-tab-hidden");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", updatePreference);
      } else {
        mediaQuery.removeListener(updatePreference);
      }
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return prefersReducedMotion;
}

export default usePrefersReducedMotion;
