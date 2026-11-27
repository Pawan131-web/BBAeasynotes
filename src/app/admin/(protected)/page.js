import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  getAdminStats,
  getAdminAnalyticsSummary,
  getAdminSubjects,
  getAdminMessages,
  getAdminNotices,
  getAdminSettings,
  getAdminMe,
  getAdminHealthContent,
  getAdminAudit,
} from "@/lib/adminApi";
import { getAdminCookieHeader } from "@/lib/adminServer";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";
import Skeleton from "@/components/admin/ui/Skeleton";
import ErrorState from "@/components/admin/ui/ErrorState";

export const metadata = {
  title: "Control Center",
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex justify-between items-center pb-2">
        <div className="space-y-2">
          <Skeleton className="h-7 w-60" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-[16px]" />
        ))}
      </div>

      <Skeleton className="h-80 rounded-[16px]" />
      <Skeleton className="h-52 rounded-[16px]" />
      <Skeleton className="h-80 rounded-[16px]" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-56 rounded-[16px]" />
        <Skeleton className="h-56 rounded-[16px]" />
      </div>
    </div>
  );
}

async function DashboardContent() {
  const cookieHeader = await getAdminCookieHeader();

  const [
    meRes,
    statsRes,
    analyticsSummaryRes,
    healthRes,
    auditRes,
    settingsRes,
    allSubjectsRes,
  ] = await Promise.all([
    getAdminMe({ cookieHeader, redirectOnAuthError: false }),
    getAdminStats({ cookieHeader }),
    getAdminAnalyticsSummary(
      { range: "7d" },
      { cookieHeader, redirectOnAuthError: false }
    ),
    getAdminHealthContent({ cookieHeader, redirectOnAuthError: false }),
    getAdminAudit(
      { page: 1, limit: 10 },
      { cookieHeader, redirectOnAuthError: false }
    ),
    getAdminSettings({ cookieHeader, redirectOnAuthError: false }),
    getAdminSubjects(
      { limit: 100 },
      { cookieHeader, redirectOnAuthError: false }
    ),
  ]);

  if (statsRes.status === 401 || statsRes.status === 403 || meRes.status === 401) {
    redirect("/admin/login");
  }

  if (statsRes.error || !statsRes.data) {
    return (
      <div className="rounded-[16px] bg-white dark:bg-[#121A2B] border border-[#E6EAF3] dark:border-[#1F2A44] p-8">
        <ErrorState
          title="Could not load Control Center metrics"
          message={statsRes.error || "Please check your network connection and try again."}
          retryHref="/admin"
        />
      </div>
    );
  }

  return (
    <AdminDashboardClient
      admin={meRes.data || { name: "Admin" }}
      stats={statsRes.data}
      initialAnalytics={analyticsSummaryRes?.data || null}
      initialHealth={healthRes?.data || null}
      initialAudit={auditRes?.data || []}
      initialSettings={settingsRes?.data || {}}
      subjects={Array.isArray(allSubjectsRes.data) ? allSubjectsRes.data : []}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
