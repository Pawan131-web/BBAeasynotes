// src/lib/adminApi.js
// Single API client for all /api/auth and /api/admin requests.
// Browser calls use fetch with credentials: "include" to NEXT_PUBLIC_API_URL.
// Server calls pass cookieHeader (from next/headers via adminServer.js) to API_URL.
// Never stores tokens in localStorage or JS-readable cookies; never throws.

const DEFAULT_API_URL = "http://localhost:4000/api";
const REQUEST_TIMEOUT_MS = 10000;

function isServer() {
  return typeof window === "undefined";
}

function getBaseUrl() {
  const raw = isServer()
    ? process.env.API_URL || DEFAULT_API_URL
    : process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;
  return String(raw).replace(/\/+$/, "");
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

/**
 * Ensures error strings shown in the UI are friendly and never expose
 * raw payloads, HTML, or stack traces.
 */
function sanitizeErrorMessage(raw, status) {
  const fallbackByStatus = {
    400: "Please check the highlighted fields and try again.",
    401: "Your session has expired. Please sign in again.",
    403: "You do not have permission to perform this action.",
    404: "The requested item was not found.",
    409: "This conflicts with an existing record.",
    429: "Too many attempts. Please wait a few minutes and try again.",
    503: "The service is temporarily unavailable. Please try again shortly.",
  };

  const fallback = fallbackByStatus[status] || "Something went wrong. Please try again.";

  if (status >= 500 || typeof raw !== "string") {
    return fallback;
  }

  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300 || trimmed.includes("\n") || /\bat\s+\S+:\d+/.test(trimmed)) {
    return fallback;
  }

  return trimmed;
}

function sanitizeFields(rawFields) {
  if (!rawFields || typeof rawFields !== "object" || Array.isArray(rawFields)) {
    return null;
  }
  const clean = {};
  for (const [key, val] of Object.entries(rawFields)) {
    if (typeof val === "string" && val.trim() && val.length <= 300 && !val.includes("\n")) {
      clean[key] = val.trim();
    }
  }
  return Object.keys(clean).length > 0 ? clean : null;
}

function errorResult(error, status = 0, fields = null) {
  return { data: null, meta: null, error, fields, status };
}

function buildQuery(params = {}) {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    sp.set(key, String(value));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

async function adminRequest(
  path,
  {
    method = "GET",
    body,
    cookieHeader,
    signal: externalSignal,
    redirectOnAuthError = true,
    timeoutMs,
  } = {}
) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs || REQUEST_TIMEOUT_MS);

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
    const headers = {
      Accept: "application/json",
      ...(body !== undefined && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...(isServer() && cookieHeader ? { Cookie: cookieHeader } : {}),
    };

    const options = {
      method,
      headers,
      cache: "no-store",
      ...(body !== undefined ? { body: isFormData ? body : JSON.stringify(body) } : {}),
      ...(!isServer() ? { credentials: "include" } : {}),
      signal: controller.signal,
    };

    const res = await fetch(url, options);

    let json = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }

    if (!res.ok) {
      if (
        !isServer() &&
        redirectOnAuthError &&
        (res.status === 401 || res.status === 403) &&
        window.location.pathname !== "/admin/login"
      ) {
        window.location.assign("/admin/login");
      }

      return {
        data: null,
        meta: null,
        error: sanitizeErrorMessage(json?.error, res.status),
        fields: sanitizeFields(json?.fields),
        status: res.status,
      };
    }

    return {
      data: json?.data ?? null,
      meta: json?.meta ?? null,
      error: null,
      fields: null,
      status: res.status,
    };
  } catch (err) {
    if (err?.name === "AbortError") {
      return errorResult(
        timedOut ? "The request timed out. Please try again." : "Request cancelled.",
        0
      );
    }
    return errorResult(
      "Could not reach the server. Please check your connection and try again.",
      0
    );
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

// ============================================================================
// Auth
// ============================================================================

export async function adminLogin({ email, password }) {
  const res = await adminRequest("/auth/login", {
    method: "POST",
    body: {
      email: typeof email === "string" ? email.trim() : "",
      password: typeof password === "string" ? password : "",
    },
    redirectOnAuthError: false,
  });

  if (res.status === 401) {
    return { ...res, error: "Invalid email or password." };
  }
  if (res.status === 429) {
    return {
      ...res,
      error: "Too many failed login attempts. Please wait a few minutes and try again.",
    };
  }
  return res;
}

export async function adminVerify2fa({ challengeToken, code }) {
  const res = await adminRequest("/auth/verify-2fa", {
    method: "POST",
    body: {
      challengeToken: typeof challengeToken === "string" ? challengeToken.trim() : "",
      code: typeof code === "string" ? code.trim() : "",
    },
    redirectOnAuthError: false,
  });

  if (res.status === 401) {
    return { ...res, error: res.error || "Invalid or expired verification code." };
  }
  return res;
}

export async function adminResend2fa({ challengeToken }) {
  return adminRequest("/auth/resend-2fa", {
    method: "POST",
    body: {
      challengeToken: typeof challengeToken === "string" ? challengeToken.trim() : "",
    },
    redirectOnAuthError: false,
  });
}



export async function adminLogout() {
  return adminRequest("/auth/logout", {
    method: "POST",
    redirectOnAuthError: false,
  });
}

export async function getAdminMe({ cookieHeader, signal, redirectOnAuthError = false } = {}) {
  return adminRequest("/auth/me", {
    method: "GET",
    cookieHeader,
    signal,
    redirectOnAuthError,
  });
}

// ============================================================================
// Dashboard Stats
// ============================================================================

export async function getAdminStats({ cookieHeader, signal } = {}) {
  return adminRequest("/admin/stats", {
    method: "GET",
    cookieHeader,
    signal,
  });
}

// ============================================================================
// Admin Universities
// ============================================================================

export async function getAdminUniversities({ page, limit } = {}, opts = {}) {
  const qs = buildQuery({
    page: parsePositiveInt(page) ?? undefined,
    limit: parsePositiveInt(limit) ?? undefined,
  });
  return adminRequest(`/admin/universities${qs}`, { method: "GET", ...opts });
}

export async function getAdminUniversity(id, opts = {}) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid university ID.", 400);
  return adminRequest(`/admin/universities/${validId}`, { method: "GET", ...opts });
}

export async function createAdminUniversity(body) {
  return adminRequest("/admin/universities", { method: "POST", body });
}

export async function updateAdminUniversity(id, body) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid university ID.", 400);
  return adminRequest(`/admin/universities/${validId}`, { method: "PATCH", body });
}

export async function deleteAdminUniversity(id) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid university ID.", 400);
  return adminRequest(`/admin/universities/${validId}`, { method: "DELETE" });
}

// ============================================================================
// Admin Subjects
// ============================================================================

export async function getAdminSubjects(
  { universityId, semester, isPublished, search, page, limit } = {},
  opts = {}
) {
  const qs = buildQuery({
    universityId: parsePositiveInt(universityId) ?? undefined,
    semester:
      parsePositiveInt(semester) !== null && Number(semester) <= 8
        ? Number(semester)
        : undefined,
    isPublished:
      isPublished === true || isPublished === "true"
        ? "true"
        : isPublished === false || isPublished === "false"
        ? "false"
        : undefined,
    search: typeof search === "string" && search.trim() ? search.trim() : undefined,
    page: parsePositiveInt(page) ?? undefined,
    limit: parsePositiveInt(limit) ?? undefined,
  });
  return adminRequest(`/admin/subjects${qs}`, { method: "GET", ...opts });
}

export async function getAdminSubject(id, opts = {}) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid subject ID.", 400);
  return adminRequest(`/admin/subjects/${validId}`, { method: "GET", ...opts });
}

export async function createAdminSubject(body) {
  return adminRequest("/admin/subjects", { method: "POST", body });
}

export async function updateAdminSubject(id, body) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid subject ID.", 400);
  return adminRequest(`/admin/subjects/${validId}`, { method: "PATCH", body });
}

export async function deleteAdminSubject(id) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid subject ID.", 400);
  return adminRequest(`/admin/subjects/${validId}`, { method: "DELETE" });
}

// ============================================================================
// Admin Units
// ============================================================================

export async function getAdminUnits(subjectId, { page, limit } = {}, opts = {}) {
  const validId = parsePositiveInt(subjectId);
  if (!validId) return errorResult("Invalid subject ID.", 400);
  const qs = buildQuery({
    page: parsePositiveInt(page) ?? undefined,
    limit: parsePositiveInt(limit) ?? undefined,
  });
  return adminRequest(`/admin/subjects/${validId}/units${qs}`, { method: "GET", ...opts });
}

export async function getAdminUnit(id, opts = {}) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid unit ID.", 400);
  return adminRequest(`/admin/units/${validId}`, { method: "GET", ...opts });
}

export async function createAdminUnit(subjectId, body) {
  const validId = parsePositiveInt(subjectId);
  if (!validId) return errorResult("Invalid subject ID.", 400);
  return adminRequest(`/admin/subjects/${validId}/units`, { method: "POST", body });
}

export async function updateAdminUnit(id, body) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid unit ID.", 400);
  return adminRequest(`/admin/units/${validId}`, { method: "PATCH", body });
}

export async function deleteAdminUnit(id) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid unit ID.", 400);
  return adminRequest(`/admin/units/${validId}`, { method: "DELETE" });
}

export async function publishAdminUnits(subjectId, body) {
  const validId = parsePositiveInt(subjectId);
  if (!validId) return errorResult("Invalid subject ID.", 400);
  return adminRequest(`/admin/subjects/${validId}/units/publish`, { method: "POST", body });
}

export async function getAdminUnitRevisions(unitId, opts = {}) {
  const validId = parsePositiveInt(unitId);
  if (!validId) return errorResult("Invalid unit ID.", 400);
  return adminRequest(`/admin/units/${validId}/revisions`, { method: "GET", ...opts });
}

export async function getAdminUnitRevision(unitId, revId, opts = {}) {
  const validUnitId = parsePositiveInt(unitId);
  const validRevId = parsePositiveInt(revId);
  if (!validUnitId) return errorResult("Invalid unit ID.", 400);
  if (!validRevId) return errorResult("Invalid revision ID.", 400);
  return adminRequest(`/admin/units/${validUnitId}/revisions/${validRevId}`, { method: "GET", ...opts });
}

export async function restoreAdminUnitRevision(unitId, revId, opts = {}) {
  const validUnitId = parsePositiveInt(unitId);
  const validRevId = parsePositiveInt(revId);
  if (!validUnitId) return errorResult("Invalid unit ID.", 400);
  if (!validRevId) return errorResult("Invalid revision ID.", 400);
  return adminRequest(`/admin/units/${validUnitId}/revisions/${validRevId}/restore`, { method: "POST", ...opts });
}

// ============================================================================
// Admin Resources
// ============================================================================

export async function getAdminResources(subjectId, { page, limit } = {}, opts = {}) {
  const validId = parsePositiveInt(subjectId);
  if (!validId) return errorResult("Invalid subject ID.", 400);
  const qs = buildQuery({
    page: parsePositiveInt(page) ?? undefined,
    limit: parsePositiveInt(limit) ?? undefined,
  });
  return adminRequest(`/admin/subjects/${validId}/resources${qs}`, { method: "GET", ...opts });
}

export async function createAdminResource(subjectId, body) {
  const validId = parsePositiveInt(subjectId);
  if (!validId) return errorResult("Invalid subject ID.", 400);
  return adminRequest(`/admin/subjects/${validId}/resources`, { method: "POST", body });
}

export async function updateAdminResource(id, body) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid resource ID.", 400);
  return adminRequest(`/admin/resources/${validId}`, { method: "PATCH", body });
}

export async function deleteAdminResource(id) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid resource ID.", 400);
  return adminRequest(`/admin/resources/${validId}`, { method: "DELETE" });
}

// ============================================================================
// Admin Notices
// ============================================================================

export async function getAdminNotices({ page, limit } = {}, opts = {}) {
  const qs = buildQuery({
    page: parsePositiveInt(page) ?? undefined,
    limit: parsePositiveInt(limit) ?? undefined,
  });
  return adminRequest(`/admin/notices${qs}`, { method: "GET", ...opts });
}

export async function createAdminNotice(body) {
  return adminRequest("/admin/notices", { method: "POST", body });
}

export async function updateAdminNotice(id, body) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid notice ID.", 400);
  return adminRequest(`/admin/notices/${validId}`, { method: "PATCH", body });
}

export async function deleteAdminNotice(id) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid notice ID.", 400);
  return adminRequest(`/admin/notices/${validId}`, { method: "DELETE" });
}

// ============================================================================
// Admin Messages
// ============================================================================

export async function getAdminMessages({ status, type, page, limit } = {}, opts = {}) {
  const qs = buildQuery({
    status: ["new", "read", "done"].includes(status) ? status : undefined,
    type: ["contact", "request"].includes(type) ? type : undefined,
    page: parsePositiveInt(page) ?? undefined,
    limit: parsePositiveInt(limit) ?? undefined,
  });
  return adminRequest(`/admin/messages${qs}`, { method: "GET", ...opts });
}

export async function updateAdminMessageStatus(id, status) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid message ID.", 400);
  return adminRequest(`/admin/messages/${validId}`, {
    method: "PATCH",
    body: { status },
  });
}

export async function deleteAdminMessage(id) {
  const validId = parsePositiveInt(id);
  if (!validId) return errorResult("Invalid message ID.", 400);
  return adminRequest(`/admin/messages/${validId}`, { method: "DELETE" });
}

// ============================================================================
// Global Admin Resources
// ============================================================================

export async function getAllAdminResources(
  { type, isApproved, subjectId, search, page, limit } = {},
  opts = {}
) {
  const qs = buildQuery({
    type: ["syllabus", "past_paper", "model_paper", "student_note"].includes(type)
      ? type
      : undefined,
    isApproved:
      isApproved === true || isApproved === "true"
        ? "true"
        : isApproved === false || isApproved === "false"
        ? "false"
        : undefined,
    subjectId: parsePositiveInt(subjectId) ?? undefined,
    search: typeof search === "string" && search.trim() ? search.trim() : undefined,
    page: parsePositiveInt(page) ?? undefined,
    limit: parsePositiveInt(limit) ?? undefined,
  });
  return adminRequest(`/admin/resources${qs}`, { method: "GET", ...opts });
}

// ============================================================================
// Admin Analytics
// ============================================================================

export async function getAdminAnalyticsSummary({ range = "7d" } = {}, opts = {}) {
  const qs = buildQuery({
    range: ["today", "7d", "30d", "90d"].includes(range) ? range : "7d",
  });
  return adminRequest(`/admin/analytics/summary${qs}`, { method: "GET", ...opts });
}

export async function getAdminAnalyticsFunnel({ range = "7d" } = {}, opts = {}) {
  const qs = buildQuery({
    range: ["today", "7d", "30d", "90d"].includes(range) ? range : "7d",
  });
  return adminRequest(`/admin/analytics/funnel${qs}`, { method: "GET", ...opts });
}

export async function getAdminAnalyticsHeatmap({ range = "7d" } = {}, opts = {}) {
  const qs = buildQuery({
    range: ["today", "7d", "30d", "90d"].includes(range) ? range : "7d",
  });
  return adminRequest(`/admin/analytics/heatmap${qs}`, { method: "GET", ...opts });
}

export async function getAdminAnalyticsSearches({ range = "7d" } = {}, opts = {}) {
  const qs = buildQuery({
    range: ["today", "7d", "30d", "90d"].includes(range) ? range : "7d",
  });
  return adminRequest(`/admin/analytics/searches${qs}`, { method: "GET", ...opts });
}

export async function getAdminAnalyticsTopUnits({ range = "7d" } = {}, opts = {}) {
  const qs = buildQuery({
    range: ["today", "7d", "30d", "90d"].includes(range) ? range : "7d",
  });
  return adminRequest(`/admin/analytics/top-units${qs}`, { method: "GET", ...opts });
}

export async function getAdminAnalyticsResourceClicks({ range = "7d" } = {}, opts = {}) {
  const qs = buildQuery({
    range: ["today", "7d", "30d", "90d"].includes(range) ? range : "7d",
  });
  return adminRequest(`/admin/analytics/resource-clicks${qs}`, { method: "GET", ...opts });
}

// ============================================================================
// Admin Audit Log
// ============================================================================

export async function getAdminAudit({ page = 1, limit = 20, entity, action } = {}, opts = {}) {
  const qs = buildQuery({
    page: parsePositiveInt(page) ?? 1,
    limit: parsePositiveInt(limit) ?? 20,
    entity: typeof entity === "string" && entity.trim() ? entity.trim() : undefined,
    action: typeof action === "string" && action.trim() ? action.trim() : undefined,
  });
  return adminRequest(`/admin/audit${qs}`, { method: "GET", ...opts });
}

// ============================================================================
// Admin Health & Export
// ============================================================================

export async function getAdminHealthContent(opts = {}) {
  return adminRequest("/admin/health/content", { method: "GET", ...opts });
}

export async function getAdminHealthSystem(opts = {}) {
  return adminRequest("/admin/health/system", { method: "GET", ...opts });
}

export async function getAdminExportContentUrl() {
  return `${getBaseUrl()}/admin/export/content`;
}

export async function downloadAdminContentExport() {
  if (isServer()) return { error: "Export download is client-only" };
  try {
    const url = `${getBaseUrl()}/admin/export/content`;
    const res = await fetch(url, {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      if (res.status === 429) {
        return { error: "Export rate limit reached (max 5/hour). Please try again later." };
      }
      return { error: `Export failed with status ${res.status}` };
    }

    const blob = await res.blob();
    const disposition = res.headers.get("content-disposition");
    let filename = `bbaeasynotes-content-${new Date().toISOString().slice(0, 10)}.json`;
    if (disposition && disposition.includes("filename=")) {
      const match = disposition.match(/filename="?([^"]+)"?/);
      if (match && match[1]) filename = match[1];
    }

    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(downloadUrl);
    document.body.removeChild(a);
    return { data: { filename } };
  } catch (err) {
    return { error: err.message || "Failed to download backup." };
  }
}

// ============================================================================
// Admin Settings
// ============================================================================

const SETTINGS_KEYS = [
  "announcement",
  "contact",
  "featureFlags",
  "pageFlags",
  "maintenance",
  "homeSections",
  "navigation",
  "seoPages",
  "banner",
];

export async function getAdminSettings(opts = {}) {
  return adminRequest("/admin/settings", { method: "GET", ...opts });
}

export async function updateAdminSetting(key, body, opts = {}) {
  if (!SETTINGS_KEYS.includes(key)) {
    return errorResult("Invalid setting key.", 400);
  }
  return adminRequest(`/admin/settings/${key}`, { method: "PUT", body, ...opts });
}

// ============================================================================
// Admin Content Blocks
// ============================================================================

export const ADMIN_CONTENT_KEYS = [
  "hero",
  "studyResources",
  "bbaGlance",
  "beforeYouStart",
  "about",
  "cta",
  "practiceTests",
  "footer",
  "bbaInfo",
];

export async function getAdminContentBlock(key, opts = {}) {
  return adminRequest(`/admin/content/${key}`, { method: "GET", ...opts });
}

export async function updateAdminContentBlock(key, body, opts = {}) {
  return adminRequest(`/admin/content/${key}`, { method: "PUT", body, ...opts });
}

export async function resetAdminContentBlock(key, opts = {}) {
  return adminRequest(`/admin/content/${key}`, { method: "DELETE", ...opts });
}

// ============================================================================
// Admin Account Security
// ============================================================================

export async function updateAdminPassword({ currentPassword, newPassword }, opts = {}) {
  return adminRequest("/admin/account/password", {
    method: "POST",
    body: { currentPassword, newPassword },
    redirectOnAuthError: false,
    ...opts,
  });
}

export async function adminLogoutAll(opts = {}) {
  return adminRequest("/admin/account/logout-all", {
    method: "POST",
    redirectOnAuthError: false,
    ...opts,
  });
}

// ============================================================================
// Admin Question Papers
// ============================================================================

export async function getAdminPapers(
  { university, semester, category, subjectId, isPublished, search, page, limit } = {},
  opts = {}
) {
  const qs = buildQuery({
    university: typeof university === "string" && university.trim() ? university.trim() : undefined,
    semester:
      parsePositiveInt(semester) !== null && Number(semester) <= 8
        ? Number(semester)
        : undefined,
    category: category === "past" || category === "model" ? category : undefined,
    subjectId: parsePositiveInt(subjectId) ?? undefined,
    isPublished:
      isPublished === true || isPublished === "true"
        ? "true"
        : isPublished === false || isPublished === "false"
        ? "false"
        : undefined,
    search: typeof search === "string" && search.trim() ? search.trim() : undefined,
    page: parsePositiveInt(page) ?? undefined,
    limit: parsePositiveInt(limit) ?? undefined,
  });

  return adminRequest(`/admin/papers${qs}`, { method: "GET", ...opts });
}

export async function getAdminPaper(id, opts = {}) {
  const safeId = parsePositiveInt(id);
  if (!safeId) return errorResult("Invalid paper ID", 400);
  return adminRequest(`/admin/papers/${safeId}`, { method: "GET", ...opts });
}

export async function createAdminPaper(body, opts = {}) {
  return adminRequest("/admin/papers", {
    method: "POST",
    body,
    ...opts,
  });
}

export async function updateAdminPaper(id, body, opts = {}) {
  const safeId = parsePositiveInt(id);
  if (!safeId) return errorResult("Invalid paper ID", 400);
  return adminRequest(`/admin/papers/${safeId}`, {
    method: "PATCH",
    body,
    ...opts,
  });
}

export async function deleteAdminPaper(id, opts = {}) {
  const safeId = parsePositiveInt(id);
  if (!safeId) return errorResult("Invalid paper ID", 400);
  return adminRequest(`/admin/papers/${safeId}`, {
    method: "DELETE",
    ...opts,
  });
}

export async function uploadAdminPaperPages(id, formData, opts = {}) {
  const safeId = parsePositiveInt(id);
  if (!safeId) return errorResult("Invalid paper ID", 400);
  return adminRequest(`/admin/papers/${safeId}/pages`, {
    method: "POST",
    body: formData,
    timeoutMs: 120000, // 2 minutes for processing up to 12 files
    ...opts,
  });
}

export async function reorderAdminPaperPages(id, pageIds, opts = {}) {
  const safeId = parsePositiveInt(id);
  if (!safeId) return errorResult("Invalid paper ID", 400);
  return adminRequest(`/admin/papers/${safeId}/pages/order`, {
    method: "PATCH",
    body: { pageIds },
    ...opts,
  });
}

export async function deleteAdminPaperPage(id, pageId, opts = {}) {
  const safeId = parsePositiveInt(id);
  const safePageId = parsePositiveInt(pageId);
  if (!safeId || !safePageId) return errorResult("Invalid paper or page ID", 400);
  return adminRequest(`/admin/papers/${safeId}/pages/${safePageId}`, {
    method: "DELETE",
    ...opts,
  });
}

export async function getAdminPapersStorage(opts = {}) {
  return adminRequest("/admin/papers/storage", { method: "GET", ...opts });
}
