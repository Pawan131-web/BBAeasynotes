"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Checks whether analytics collection should be skipped due to user preference
 * (DNT / GPC) or environment (development without explicit flag).
 */
export function shouldIgnoreTracking() {
  if (typeof window === "undefined") return true;

  // Development check: send nothing unless NEXT_PUBLIC_ANALYTICS_DEV === "1"
  if (
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_ANALYTICS_DEV !== "1"
  ) {
    return true;
  }

  // Do Not Track and Global Privacy Control checks
  if (
    navigator.doNotTrack === "1" ||
    navigator.doNotTrack === "yes" ||
    window.doNotTrack === "1" ||
    navigator.globalPrivacyControl === true
  ) {
    return true;
  }

  return false;
}

/**
 * Dispatches an event to the backend analytics collection endpoint.
 * Always swallows errors silently and never blocks UI execution.
 */
export function sendAnalyticsEvent(payload) {
  if (shouldIgnoreTracking()) return;
  if (!payload || !payload.type || !payload.path) return;

  try {
    const rawBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
    const baseUrl = String(rawBase).replace(/\/+$/, "");
    const endpoint = `${baseUrl}/analytics/collect`;

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      keepalive: true,
      credentials: "omit",
      mode: "cors",
    }).catch(() => {
      // Swallow errors silently
    });
  } catch {
    // Swallow errors silently
  }
}

/**
 * Sends a search event with query and the number of results returned by the API.
 */
export function trackSearchEvent(query, resultCount) {
  if (shouldIgnoreTracking()) return;
  if (!query || typeof query !== "string") return;
  const trimmed = query.trim();
  if (trimmed.length < 3) return;

  const count =
    typeof resultCount === "number"
      ? Math.max(0, Math.min(10000, Math.round(resultCount)))
      : 0;

  sendAnalyticsEvent({
    type: "search",
    path: "/notes",
    label: trimmed,
    resultCount: count,
  });
}

function AnalyticsTrackerInner() {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();

  const lastPageviewRef = useRef({ key: null, time: 0 });
  const hasSentFirstViewRef = useRef(false);

  // 1. Pageview tracking on route and unit changes
  useEffect(() => {
    // Never track admin pages
    if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/")) {
      return;
    }

    // On reader pages (/notes/:slug/read), extract unit number as refId
    let refId = undefined;
    if (/^\/notes\/[^/]+\/read$/.test(pathname)) {
      const rawUnit = searchParams?.get("unit");
      const parsed = rawUnit ? parseInt(rawUnit, 10) : 1;
      refId = !isNaN(parsed) && parsed >= 1 && parsed <= 500 ? parsed : 1;
    }

    const pageviewKey = pathname + (refId !== undefined ? `?unit=${refId}` : "");
    const now = Date.now();

    // Prevent double-sending identical path/unit within 1 second (React strict mode)
    if (
      lastPageviewRef.current.key === pageviewKey &&
      now - lastPageviewRef.current.time < 1000
    ) {
      return;
    }

    lastPageviewRef.current = { key: pageviewKey, time: now };

    // Include document.referrer only on the first view of a visit
    let referrer;
    if (!hasSentFirstViewRef.current) {
      hasSentFirstViewRef.current = true;
      if (typeof document !== "undefined" && document.referrer) {
        referrer = document.referrer;
      }
    }

    sendAnalyticsEvent({
      type: "pageview",
      path: pathname,
      ...(refId !== undefined ? { refId } : {}),
      ...(referrer ? { referrer } : {}),
    });
  }, [pathname, searchParams]);

  // 2. Delegated click listener for resource clicks
  useEffect(() => {
    const handleResourceClick = (e) => {
      try {
        const el = e.target?.closest?.("[data-resource-id]");
        if (!el) return;
        const rawId = el.getAttribute("data-resource-id");
        const refId = parseInt(rawId, 10);
        if (isNaN(refId) || refId <= 0) return;

        const currentPath = window.location.pathname || "/";
        if (currentPath === "/admin" || currentPath.startsWith("/admin/")) return;

        sendAnalyticsEvent({
          type: "resource_click",
          refId,
          path: currentPath,
        });
      } catch {
        // Swallow silently
      }
    };

    document.addEventListener("click", handleResourceClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleResourceClick, { capture: true });
    };
  }, []);

  return null;
}

/**
 * Invisible public analytics tracking component.
 * Wrapped in Suspense boundary for useSearchParams compatibility with Next.js static prerendering.
 */
export default function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <AnalyticsTrackerInner />
    </Suspense>
  );
}
