"use client";

import React from "react";
import { useReveal } from "./useReveal";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Reveal
 * Scroll-triggered one-time fade-and-rise wrapper.
 * Strictly operates on transform & opacity (never animates layout).
 * Under prefers-reduced-motion, renders directly in the final visible state.
 */
export function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.5,
  distance = 16,
  className = "",
  as = "div",
  threshold = 0.15,
  ...props
}) {
  const { ref, isRevealed } = useReveal({ threshold });
  const prefersReducedMotion = usePrefersReducedMotion();
  const Component = as;

  if (prefersReducedMotion) {
    return (
      <Component ref={ref} className={className} {...props}>
        {children}
      </Component>
    );
  }

  const getInitialTransform = () => {
    if (direction === "up") return `translateY(${distance}px)`;
    if (direction === "down") return `translateY(-${distance}px)`;
    return "none";
  };

  const style = {
    opacity: isRevealed ? 1 : 0,
    transform: isRevealed ? "translateY(0)" : getInitialTransform(),
    transition: `opacity ${duration}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, transform ${duration}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s`,
    willChange: isRevealed ? "auto" : "transform, opacity",
    ...props.style,
  };

  return (
    <Component ref={ref} className={className} style={style} {...props}>
      {children}
    </Component>
  );
}

export default Reveal;
