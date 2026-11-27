"use client";

import React, { Children, cloneElement, isValidElement } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import "./fx.css";

/**
 * SelfDraw
 * Draws SVG stroke lines using normalized pathLength="1" and stroke-dashoffset,
 * then gracefully fades in the solid fill upon stroke completion.
 * Under prefers-reduced-motion, renders directly in the final state.
 */
export function SelfDraw({
  children,
  duration = 1.2,
  delay = 0,
  strokeColor = "currentColor",
  strokeWidth = 2,
  className = "",
  as = "g",
  ...props
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const Component = as;

  if (prefersReducedMotion) {
    return (
      <Component className={className} {...props}>
        {children}
      </Component>
    );
  }

  // Clone direct SVG path/polyline/line/circle children to normalize pathLength="1"
  const enhanceChild = (child, index) => {
    if (!isValidElement(child)) return child;

    const isDrawTarget = ["path", "line", "polyline", "polygon", "rect", "circle", "ellipse"].includes(
      child.type
    );

    if (isDrawTarget) {
      const childDelay = delay + index * 0.08;
      const childStyle = {
        strokeDasharray: "1",
        strokeDashoffset: "1",
        animation: `fxDrawStroke ${duration}s cubic-bezier(0.4, 0, 0.2, 1) ${childDelay}s forwards`,
        stroke: child.props.stroke || strokeColor,
        strokeWidth: child.props.strokeWidth || strokeWidth,
        ...child.props.style,
      };

      return cloneElement(child, {
        pathLength: "1",
        style: childStyle,
      });
    }

    if (child.props && child.props.children) {
      return cloneElement(child, {
        children: Children.map(child.props.children, enhanceChild),
      });
    }

    return child;
  };

  return (
    <Component className={className} {...props}>
      {Children.map(children, enhanceChild)}
    </Component>
  );
}

export default SelfDraw;
