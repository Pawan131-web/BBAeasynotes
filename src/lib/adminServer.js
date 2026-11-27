// src/lib/adminServer.js
// Server-only helper to forward cookies from next/headers into src/lib/adminApi.js
// and enforce session authentication on protected /admin pages.

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminMe } from "@/lib/adminApi";

/**
 * Serializes incoming request cookies into a Cookie header string for server-side
 * calls to src/lib/adminApi.js.
 */
export async function getAdminCookieHeader() {
  const cookieStore = await cookies();
  const all = cookieStore.getAll();
  if (!all || all.length === 0) return "";
  return all.map((c) => `${c.name}=${c.value}`).join("; ");
}

/**
 * Verifies the current admin session through GET /api/auth/me on the server.
 * Redirects to /admin/login on 401 or 403.
 * Returns { user, cookieHeader, error } where error is only set for unexpected backend failures.
 */
export async function requireAdminSession() {
  const cookieHeader = await getAdminCookieHeader();
  const res = await getAdminMe({ cookieHeader, redirectOnAuthError: false });

  if (res.status === 401 || res.status === 403 || (!cookieHeader && !res.data)) {
    redirect("/admin/login");
  }

  if (res.error || !res.data) {
    return {
      user: null,
      cookieHeader,
      error: res.error || "Could not verify your session right now.",
    };
  }

  return {
    user: res.data,
    cookieHeader,
    error: null,
  };
}
