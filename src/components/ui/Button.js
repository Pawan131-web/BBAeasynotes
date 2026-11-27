"use client";

import React, { forwardRef, useRef, useState, useEffect } from "react";
import Link from "next/link";
import "./ui-buttons.css";
export { SegmentedTabs } from "./SegmentedTabs";

/**
 * Standard Arrow SVG for Button styles
 */
function DefaultArrow({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}

/**
 * Loading Spinner SVG
 */
function Spinner({ className = "w-4 h-4 animate-spin text-current" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v8H4z"
      />
    </svg>
  );
}

/**
 * Checkmark SVG for Submit Success State
 */
function CheckmarkIcon({ className = "w-4 h-4 text-white" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path className="ui-submit-check" d="M20 6L9 17l-5-5" />
    </svg>
  );
}

/**
 * Arcade Button with Heart Burst Effect (Style I)
 */
export const ArcadeButton = forwardRef(function ArcadeButton(props, ref) {
  return <Button ref={ref} variant="arcade" {...props} />;
});

/**
 * Unified Button Component (Styles A to I + Legacy Variants)
 */
export const Button = forwardRef(function Button(
  {
    children,
    as,
    href,
    variant = "push",
    color = "yellow", // for Style B push ("yellow" | "navy")
    size = "md",      // "sm" | "md" | "lg"
    disabled = false,
    loading = false,
    status = "idle",  // for Style D submit: "idle" | "loading" | "success" | "error"
    successText = "Done",
    errorText = "Failed",
    onReset,          // optional reset callback after submit success
    leftIcon = null,
    icon = null,      // alias for leftIcon
    rightIcon = null,
    arrow = null,     // boolean | ReactNode
    fullWidth = false,
    ariaLabel = "",
    simulatedState = null, // "hover" | "focus" | "active" for testing labs
    className = "",
    type = "button",
    target,
    rel,
    onClick,
    ...props
  },
  forwardedRef
) {
  const localRef = useRef(null);
  const buttonRef = forwardedRef || localRef;

  // Track off-screen visibility for Style A glow (pause animation when off-screen)
  const [isIntersecting, setIsIntersecting] = useState(true);
  useEffect(() => {
    if (variant !== "glow") return;
    const el = buttonRef?.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [variant, buttonRef]);

  // Style I: Arcade Heart Burst State
  const [hearts, setHearts] = useState([]);
  const triggerHeartBurst = (e) => {
    const newHearts = [];
    const count = 8;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 2 * Math.PI + (Math.random() * 0.4 - 0.2);
      const distance = 42 + Math.random() * 32;
      newHearts.push({
        id: Math.random(),
        x: Math.round(Math.cos(angle) * distance),
        y: Math.round(Math.sin(angle) * distance),
      });
    }
    setHearts(newHearts);
    setTimeout(() => {
      setHearts([]);
    }, 750);
  };

  // Style D: Submit Auto-Reset Timer (2 seconds after success)
  useEffect(() => {
    if (status === "success" && onReset) {
      const timer = setTimeout(() => {
        onReset();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status, onReset]);

  // Click Handler
  const handleClick = (e) => {
    if (disabled || loading || status === "loading") {
      e.preventDefault();
      return;
    }
    if (variant === "arcade") {
      triggerHeartBurst(e);
    }
    onClick?.(e);
  };

  const effectiveLeftIcon = leftIcon || icon;
  const showArrow = arrow === true || (arrow === null && (variant === "glow" || variant === "arrow"));
  const isDisabled = disabled || loading;
  const simulatedStateClass = simulatedState ? `ui-state-${simulatedState}` : "";

  // ---------------------------------------------------------------------------
  // RENDER PER VARIANT
  // ---------------------------------------------------------------------------

  // STYLE A: GLOW (Dark backgrounds only)
  if (variant === "glow") {
    const content = (
      <>
        {/* Blurred copy behind for glowing halo */}
        <div className="ui-glow-blur" aria-hidden="true" />
        {/* Animated conic border */}
        <div className="ui-glow-border" aria-hidden="true" />
        {/* Inner navy pill with text & arrow */}
        <div className="ui-glow-content">
          {loading ? (
            <Spinner />
          ) : (
            effectiveLeftIcon && <span className="shrink-0">{effectiveLeftIcon}</span>
          )}
          <span>{children}</span>
          {showArrow && (
            <span className="ui-glow-arrow shrink-0" aria-hidden="true">
              {React.isValidElement(arrow) ? arrow : <DefaultArrow className="w-4 h-4" />}
            </span>
          )}
        </div>
      </>
    );

    const commonProps = {
      ref: buttonRef,
      className: `ui-btn ui-btn-glow ${fullWidth ? "w-full" : ""} ${isDisabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim(),
      "data-paused": !isIntersecting ? "true" : undefined,
      "aria-label": ariaLabel || undefined,
      "aria-disabled": isDisabled || undefined,
      onClick: handleClick,
      ...props,
    };

    if (href && !isDisabled) {
      const isExternal = href.startsWith("http") || href.startsWith("//");
      return (
        <Link
          href={href}
          target={isExternal ? target || "_blank" : target}
          rel={isExternal ? rel || "noopener noreferrer" : rel}
          {...commonProps}
        >
          {content}
        </Link>
      );
    }

    return (
      <button type={type} disabled={isDisabled} {...commonProps}>
        {content}
      </button>
    );
  }

  // STYLE B: PUSH (3 layers: shadow, edge, front)
  if (variant === "push") {
    const isYellow = color !== "navy";
    const content = (
      <>
        {/* Layer 1: Shadow */}
        <div className="ui-push-shadow" aria-hidden="true" />
        {/* Layer 2: 3D Extruded Edge */}
        <div className="ui-push-edge" aria-hidden="true" />
        {/* Layer 3: Interactive Front */}
        <div className="ui-push-front">
          {loading ? (
            <Spinner />
          ) : (
            effectiveLeftIcon && <span className="shrink-0">{effectiveLeftIcon}</span>
          )}
          <span>{children}</span>
          {showArrow && (
            <span className="shrink-0" aria-hidden="true">
              {React.isValidElement(arrow) ? arrow : <DefaultArrow className="w-4 h-4" />}
            </span>
          )}
        </div>
      </>
    );

    const commonProps = {
      ref: buttonRef,
      className: `ui-btn ui-btn-push ${isYellow ? "ui-push-yellow" : "ui-push-navy"} ${fullWidth ? "w-full" : ""} ${isDisabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim(),
      "aria-label": ariaLabel || undefined,
      "aria-disabled": isDisabled || undefined,
      onClick: handleClick,
      ...props,
    };

    if (href && !isDisabled) {
      const isExternal = href.startsWith("http") || href.startsWith("//");
      return (
        <Link
          href={href}
          target={isExternal ? target || "_blank" : target}
          rel={isExternal ? rel || "noopener noreferrer" : rel}
          {...commonProps}
        >
          {content}
        </Link>
      );
    }

    return (
      <button type={type} disabled={isDisabled} {...commonProps}>
        {content}
      </button>
    );
  }

  // STYLE C: ARROW (Navy pill with yellow circle holding arrow)
  if (variant === "arrow") {
    const isSm = size === "sm";
    const content = (
      <>
        <span className="flex items-center gap-2">
          {loading ? (
            <Spinner />
          ) : (
            effectiveLeftIcon && <span className="shrink-0">{effectiveLeftIcon}</span>
          )}
          <span className="font-bold">{children}</span>
        </span>
        <span className="ui-arrow-circle" aria-hidden="true">
          <span className="ui-arrow-glyph">
            {React.isValidElement(arrow) ? (
              arrow
            ) : (
              <DefaultArrow className={isSm ? "w-3 h-3" : "w-3.5 h-3.5"} />
            )}
          </span>
        </span>
      </>
    );

    const commonProps = {
      ref: buttonRef,
      className: `ui-btn ui-btn-arrow ${isSm ? "ui-size-sm" : "ui-size-md"} ${fullWidth ? "w-full" : ""} ${isDisabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim(),
      "aria-label": ariaLabel || undefined,
      "aria-disabled": isDisabled || undefined,
      onClick: handleClick,
      ...props,
    };

    if (href && !isDisabled) {
      const isExternal = href.startsWith("http") || href.startsWith("//");
      return (
        <Link
          href={href}
          target={isExternal ? target || "_blank" : target}
          rel={isExternal ? rel || "noopener noreferrer" : rel}
          {...commonProps}
        >
          {content}
        </Link>
      );
    }

    return (
      <button type={type} disabled={isDisabled} {...commonProps}>
        {content}
      </button>
    );
  }

  // STYLE D: SUBMIT (Morphing states: idle, loading, success, error)
  if (variant === "submit") {
    const isBusy = status === "loading" || loading;
    const isSuccess = status === "success";
    const isError = status === "error";

    const commonProps = {
      ref: buttonRef,
      type: type || "submit",
      disabled: disabled || isBusy,
      "aria-busy": isBusy,
      "aria-live": "polite",
      className: `ui-btn ui-btn-submit ui-status-${status} ${fullWidth ? "w-full" : ""} ${disabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim(),
      onClick: handleClick,
      ...props,
    };

    return (
      <button {...commonProps}>
        {/* Screen Reader Live Region Announcement */}
        <span className="sr-only">
          {isBusy
            ? "Submitting..."
            : isSuccess
            ? `${successText} - Completed successfully`
            : isError
            ? `${errorText} - Submission failed`
            : ""}
        </span>

        {/* Visual Content Transition */}
        {isBusy ? (
          <span className="flex items-center gap-2">
            <Spinner className="w-5 h-5 text-white" />
            <span>Please wait...</span>
          </span>
        ) : isSuccess ? (
          <span className="flex items-center gap-2 font-bold animate-fadeIn">
            <CheckmarkIcon className="w-5 h-5 text-white" />
            <span>{successText}</span>
          </span>
        ) : isError ? (
          <span className="flex items-center gap-2 font-bold animate-fadeIn">
            <span aria-hidden="true">✕</span>
            <span>{errorText}</span>
          </span>
        ) : (
          <span className="flex items-center gap-2">
            {effectiveLeftIcon && <span className="shrink-0">{effectiveLeftIcon}</span>}
            <span>{children}</span>
            {showArrow && (
              <span className="shrink-0" aria-hidden="true">
                {React.isValidElement(arrow) ? arrow : <DefaultArrow className="w-4 h-4" />}
              </span>
            )}
          </span>
        )}
      </button>
    );
  }

  // STYLE E: OUTLINE (White pill, 1.5px navy border, wiping navy fill on hover)
  if (variant === "outline") {
    const content = (
      <>
        {loading ? (
          <Spinner />
        ) : (
          effectiveLeftIcon && <span className="shrink-0">{effectiveLeftIcon}</span>
        )}
        <span>{children}</span>
        {showArrow && (
          <span className="shrink-0" aria-hidden="true">
            {React.isValidElement(arrow) ? arrow : <DefaultArrow className="w-4 h-4" />}
          </span>
        )}
      </>
    );

    const commonProps = {
      ref: buttonRef,
      className: `ui-btn ui-btn-outline ${fullWidth ? "w-full" : ""} ${isDisabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim(),
      "aria-label": ariaLabel || undefined,
      "aria-disabled": isDisabled || undefined,
      onClick: handleClick,
      ...props,
    };

    if (href && !isDisabled) {
      const isExternal = href.startsWith("http") || href.startsWith("//");
      return (
        <Link
          href={href}
          target={isExternal ? target || "_blank" : target}
          rel={isExternal ? rel || "noopener noreferrer" : rel}
          {...commonProps}
        >
          {content}
        </Link>
      );
    }

    return (
      <button type={type} disabled={isDisabled} {...commonProps}>
        {content}
      </button>
    );
  }

  // STYLE F: GHOST (Text button with underline growing from left on hover)
  if (variant === "ghost") {
    const content = (
      <>
        {loading ? (
          <Spinner />
        ) : (
          effectiveLeftIcon && <span className="shrink-0">{effectiveLeftIcon}</span>
        )}
        <span>{children}</span>
        {showArrow && (
          <span className="shrink-0" aria-hidden="true">
            {React.isValidElement(arrow) ? arrow : <DefaultArrow className="w-4 h-4" />}
          </span>
        )}
        <span className="ui-ghost-line" aria-hidden="true" />
      </>
    );

    const commonProps = {
      ref: buttonRef,
      className: `ui-btn ui-btn-ghost ${fullWidth ? "w-full" : ""} ${isDisabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim(),
      "aria-label": ariaLabel || undefined,
      "aria-disabled": isDisabled || undefined,
      onClick: handleClick,
      ...props,
    };

    if (href && !isDisabled) {
      const isExternal = href.startsWith("http") || href.startsWith("//");
      return (
        <Link
          href={href}
          target={isExternal ? target || "_blank" : target}
          rel={isExternal ? rel || "noopener noreferrer" : rel}
          {...commonProps}
        >
          {content}
        </Link>
      );
    }

    return (
      <button type={type} disabled={isDisabled} {...commonProps}>
        {content}
      </button>
    );
  }

  // STYLE H: ICON (44px circle with hairline border, hover lift + border deepen + 1.15 scale & 6deg tilt)
  if (variant === "icon") {
    const content = (
      <span className="ui-icon-glyph">
        {loading ? <Spinner /> : children || effectiveLeftIcon}
      </span>
    );

    const commonProps = {
      ref: buttonRef,
      className: `ui-btn ui-btn-icon ${isDisabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim(),
      "aria-label": ariaLabel || (typeof children === "string" ? children : "Action"),
      "aria-disabled": isDisabled || undefined,
      onClick: handleClick,
      ...props,
    };

    if (href && !isDisabled) {
      const isExternal = href.startsWith("http") || href.startsWith("//");
      return (
        <Link
          href={href}
          target={isExternal ? target || "_blank" : target}
          rel={isExternal ? rel || "noopener noreferrer" : rel}
          {...commonProps}
        >
          {content}
        </Link>
      );
    }

    return (
      <button type={type} disabled={isDisabled} {...commonProps}>
        {content}
      </button>
    );
  }

  // STYLE I: ARCADE (Big round red 3D button emitting heart burst on active)
  if (variant === "arcade") {
    const content = (
      <>
        <span>{children || "PLAY"}</span>
        {/* Heart Particles Burst Container */}
        {hearts.length > 0 && (
          <div className="ui-arcade-burst-container" aria-hidden="true">
            {hearts.map((h) => (
              <span
                key={h.id}
                className="ui-heart-particle"
                style={{
                  "--burst-x": `${h.x}px`,
                  "--burst-y": `${h.y}px`,
                }}
              >
                ❤️
              </span>
            ))}
          </div>
        )}
      </>
    );

    const commonProps = {
      ref: buttonRef,
      className: `ui-btn ui-btn-arcade ${isDisabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim(),
      "aria-label": ariaLabel || (typeof children === "string" ? children : "Arcade button"),
      "aria-disabled": isDisabled || undefined,
      onClick: handleClick,
      ...props,
    };

    if (href && !isDisabled) {
      const isExternal = href.startsWith("http") || href.startsWith("//");
      return (
        <Link
          href={href}
          target={isExternal ? target || "_blank" : target}
          rel={isExternal ? rel || "noopener noreferrer" : rel}
          {...commonProps}
        >
          {content}
        </Link>
      );
    }

    return (
      <button type={type} disabled={isDisabled} {...commonProps}>
        {content}
      </button>
    );
  }

  // ---------------------------------------------------------------------------
  // LEGACY VARIANTS (primary, secondary, glass, danger) FOR BACKWARD COMPATIBILITY
  // ---------------------------------------------------------------------------
  const legacyVariantStyles = {
    primary: "bg-[#12264F] hover:bg-[#1D3C80] text-white shadow-sm hover:shadow-md border border-[#1D3C80]/40 rounded-xl",
    secondary: "bg-[#F5B82E] hover:bg-[#E0A422] text-[#12264F] font-bold shadow-sm hover:shadow-md border border-amber-400/50 rounded-xl",
    glass: "bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white shadow-sm hover:shadow-md rounded-xl",
    danger: "bg-rose-600 hover:bg-rose-700 text-white shadow-sm hover:shadow-md border border-rose-500/40 rounded-xl",
  };

  const legacySizeStyles = {
    sm: "px-3 py-1.5 text-xs min-h-[36px]",
    md: "px-4 py-2 text-sm min-h-[44px]",
    lg: "px-5 py-2.5 text-base min-h-[48px]",
  };

  const legacyContent = (
    <>
      {loading && <Spinner className="w-4 h-4 mr-2" />}
      {!loading && effectiveLeftIcon && <span className="mr-2 shrink-0">{effectiveLeftIcon}</span>}
      <span>{children}</span>
      {!loading && rightIcon && <span className="ml-2 shrink-0">{rightIcon}</span>}
    </>
  );

  const legacyClasses = `ui-btn ${legacyVariantStyles[variant] || legacyVariantStyles.primary} ${legacySizeStyles[size] || legacySizeStyles.md} ${fullWidth ? "w-full" : ""} ${isDisabled ? "ui-disabled" : ""} ${simulatedStateClass} ${className}`.trim();

  if (href && !isDisabled) {
    const isExternal = href.startsWith("http") || href.startsWith("//");
    return (
      <Link
        ref={buttonRef}
        href={href}
        target={isExternal ? target || "_blank" : target}
        rel={isExternal ? rel || "noopener noreferrer" : rel}
        className={legacyClasses}
        aria-label={ariaLabel || undefined}
        onClick={handleClick}
        {...props}
      >
        {legacyContent}
      </Link>
    );
  }

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={isDisabled}
      className={legacyClasses}
      aria-label={ariaLabel || undefined}
      onClick={handleClick}
      {...props}
    >
      {legacyContent}
    </button>
  );
});

export default Button;
