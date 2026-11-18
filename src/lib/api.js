// src/lib/api.js
// Single API client for the BBA Easy Notes backend.
// Every function returns { data, meta, error, status } and never throws.

const DEFAULT_API_URL = "http://localhost:4000/api";
const REQUEST_TIMEOUT_MS = 8000;

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_SORTS = new Set(["recommended", "files", "title"]);
const ALLOWED_NOTICE_TYPES = new Set(["notice", "story"]);
const ALLOWED_MESSAGE_TYPES = new Set(["contact", "request"]);

function isServer() {
  return typeof window === "undefined";
}

function getBaseUrl() {
  const raw = isServer()
    ? process.env.API_URL || DEFAULT_API_URL
    : process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;
  return String(raw).replace(/\/+$/, "");
}

/**
 * Validates that a URL is a safe http:// or https:// URL.
 * Rejects javascript:, data:, relative paths, or malformed strings.
 */
export function isSafeHttpUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidSlug(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.length >= 1 && trimmed.length <= 80 && SLUG_REGEX.test(trimmed);
}

function parsePositiveInt(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 1 ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^[1-9]\d*$/.test(trimmed)) return null;
    const num = Number(trimmed);
    return Number.isSafeInteger(num) && num >= 1 ? num : null;
  }
  return null;
}

function parseSemester(value) {
  const num = parsePositiveInt(value);
  return num !== null && num >= 1 && num <= 8 ? num : null;
}

function errorResult(error, status = 0) {
  return { data: null, meta: null, error, status };
}

async function request(path, { method = "GET", body, revalidateSeconds, signal: externalSignal } = {}) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      return errorResult("Request cancelled.", 0);
    }
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const url = `${getBaseUrl()}${path}`;
    const options = {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    };

    // Cache server-side GET requests for 60s using Next.js's extended fetch API
    if (isServer() && method === "GET" && revalidateSeconds) {
      options.next = { revalidate: revalidateSeconds };
    }

    const res = await fetch(url, options);
    let json = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }

    if (!res.ok) {
      const fallbackMessage =
        res.status === 429
          ? "Too many requests. Please wait a moment and try again."
          : res.status === 404
          ? "The requested item was not found."
          : res.status === 503
          ? "Service is temporarily unavailable. Please try again shortly."
          : "Something went wrong. Please try again.";

      return {
        data: null,
        meta: null,
        error: typeof json?.error === "string" && json.error ? json.error : fallbackMessage,
        status: res.status,
      };
    }

    return {
      data: json?.data ?? null,
      meta: json?.meta ?? null,
      error: null,
      status: res.status,
    };
  } catch (err) {
    if (err?.name === "AbortError") {
      return errorResult(
        timedOut ? "The request timed out. Please try again." : "Request cancelled.",
        0,
      );
    }
    return errorResult("Unable to connect to the server right now. Please try again.", 0);
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

// ─── Public API Functions ─────────────────────────────────────────────────────

/**
 * GET /api/universities
 */
export async function getUniversities() {
  return request("/universities", { method: "GET", revalidateSeconds: 60 });
}

/**
 * GET /api/subjects
 * Supported params: university, semester, domain, search, sort, page, limit
 */
export async function getSubjects(params = {}, options = {}) {
  const qs = new URLSearchParams();

  if (params.university !== undefined && params.university !== "") {
    if (!isValidSlug(params.university)) {
      return errorResult("Invalid university filter.", 400);
    }
    qs.set("university", params.university.trim());
  }

  if (params.semester !== undefined && params.semester !== "") {
    const sem = parseSemester(params.semester);
    if (sem === null) {
      return errorResult("Semester must be between 1 and 8.", 400);
    }
    qs.set("semester", String(sem));
  }

  if (params.domain !== undefined && params.domain !== "") {
    if (typeof params.domain !== "string") {
      return errorResult("Invalid domain filter.", 400);
    }
    const domain = params.domain.trim();
    if (domain.length > 100) {
      return errorResult("Domain filter is too long.", 400);
    }
    if (domain) qs.set("domain", domain);
  }

  if (params.search !== undefined && params.search !== "") {
    if (typeof params.search !== "string") {
      return errorResult("Invalid search query.", 400);
    }
    const search = params.search.trim();
    if (search.length > 100) {
      return errorResult("Search query must be 100 characters or fewer.", 400);
    }
    if (search) qs.set("search", search);
  }

  if (params.sort !== undefined && params.sort !== "") {
    if (typeof params.sort !== "string" || !ALLOWED_SORTS.has(params.sort.trim())) {
      return errorResult("Invalid sort option.", 400);
    }
    qs.set("sort", params.sort.trim());
  }

  if (params.page !== undefined && params.page !== "") {
    const page = parsePositiveInt(params.page);
    if (page === null) {
      return errorResult("Page must be a positive integer.", 400);
    }
    qs.set("page", String(page));
  }

  if (params.limit !== undefined && params.limit !== "") {
    const limit = parsePositiveInt(params.limit);
    if (limit === null || limit > 50) {
      return errorResult("Limit must be between 1 and 50.", 400);
    }
    qs.set("limit", String(limit));
  }

  const query = qs.toString();
  return request(query ? `/subjects?${query}` : "/subjects", {
    method: "GET",
    revalidateSeconds: 60,
    signal: options?.signal,
  });
}

/**
 * GET /api/subjects/:slug
 */
export async function getSubject(slug) {
  if (!isValidSlug(slug)) {
    return errorResult("Invalid subject slug.", 400);
  }
  return request(`/subjects/${encodeURIComponent(slug.trim())}`, {
    method: "GET",
    revalidateSeconds: 60,
  });
}

/**
 * GET /api/subjects/:slug/units/:unitNumber
 */
export async function getUnit(slug, unitNumber) {
  if (!isValidSlug(slug)) {
    return errorResult("Invalid subject slug.", 400);
  }
  const num = parsePositiveInt(unitNumber);
  if (num === null) {
    return errorResult("Invalid unit number.", 400);
  }
  return request(
    `/subjects/${encodeURIComponent(slug.trim())}/units/${encodeURIComponent(String(num))}`,
    {
      method: "GET",
      revalidateSeconds: 60,
    },
  );
}

/**
 * GET /api/notices
 * Supported params: type ("notice" | "story"), limit (1..30)
 */
export async function getNotices(params = {}) {
  const qs = new URLSearchParams();

  if (params.type !== undefined && params.type !== "") {
    if (typeof params.type !== "string" || !ALLOWED_NOTICE_TYPES.has(params.type.trim())) {
      return errorResult("Invalid notice type.", 400);
    }
    qs.set("type", params.type.trim());
  }

  if (params.limit !== undefined && params.limit !== "") {
    const limit = parsePositiveInt(params.limit);
    if (limit === null || limit > 30) {
      return errorResult("Limit must be between 1 and 30.", 400);
    }
    qs.set("limit", String(limit));
  }

  const query = qs.toString();
  return request(query ? `/notices?${query}` : "/notices", {
    method: "GET",
    revalidateSeconds: 60,
  });
}

/**
 * POST /api/messages
 * Payload: { type: "contact" | "request", name, email, message, website }
 */
export async function sendMessage(payload) {
  if (!payload || typeof payload !== "object") {
    return errorResult("Invalid message payload.", 400);
  }

  const type = typeof payload.type === "string" ? payload.type.trim() : "";
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const website = typeof payload.website === "string" ? payload.website : "";

  if (!ALLOWED_MESSAGE_TYPES.has(type)) {
    return errorResult("Invalid message type.", 400);
  }
  if (name.length < 2 || name.length > 80) {
    return errorResult("Name must be between 2 and 80 characters.", 400);
  }
  if (!email || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return errorResult("Please provide a valid email address.", 400);
  }
  if (message.length < 10 || message.length > 2000) {
    return errorResult("Message must be between 10 and 2000 characters.", 400);
  }

  return request("/messages", {
    method: "POST",
    body: { type, name, email, message, website },
  });
}
