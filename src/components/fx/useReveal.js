"use client";

import { useState, useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * useReveal
 * One-time viewport reveal driven by IntersectionObserver.
 * Unobserves immediately upon first intersection so off-screen elements never re-trigger.
 * Respects prefers-reduced-motion by revealing immediately.
 */
export function useReveal({
  threshold = 0.15,
  rootMargin = "0px 0px -40px 0px",
  disabled = false,
} = {}) {
  const [isRevealed, setIsRevealed] = useState(false);
  const ref = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    // If reduced motion is active or reveal is disabled, reveal immediately
    if (prefersReducedMotion || disabled) {
      setIsRevealed(true);
      return;
    }

    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsRevealed(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry && entry.isIntersecting) {
          setIsRevealed(true);
          observer.unobserve(node);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin, disabled, prefersReducedMotion]);

  return { ref, isRevealed };
}

export default useReveal;
