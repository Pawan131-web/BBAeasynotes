import { Suspense } from "react";
import { getAdminSettings } from "@/lib/adminApi";
import { getAdminCookieHeader } from "@/lib/adminServer";
import NavigationManagerClient from "@/components/admin/site/NavigationManagerClient";

export const instant = false;

export const metadata = {
  title: "Navigation & Menus",
};

async function NavigationContent() {
  const cookieHeader = await getAdminCookieHeader();
  const settingsRes = await getAdminSettings({ cookieHeader, redirectOnAuthError: false });

  return (
    <NavigationManagerClient
      initialNavigation={settingsRes?.data?.navigation || null}
    />
  );
}

export default function AdminNavigationPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 max-w-6xl mx-auto pb-24 animate-pulse">
          <div className="h-20 rounded-[16px] bg-[var(--admin-bg-muted)]" />
          <div className="h-96 rounded-[16px] bg-[var(--admin-bg-muted)]" />
        </div>
      }
    >
      <NavigationContent />
    </Suspense>
  );
}
