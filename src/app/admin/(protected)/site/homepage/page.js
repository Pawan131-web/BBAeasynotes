import { Suspense } from "react";
import { getAdminSettings } from "@/lib/adminApi";
import { getAdminCookieHeader } from "@/lib/adminServer";
import HomepageSectionsClient from "@/components/admin/site/HomepageSectionsClient";

export const instant = false;

export const metadata = {
  title: "Homepage Layout Manager",
};

async function HomepageContent() {
  const cookieHeader = await getAdminCookieHeader();
  const settingsRes = await getAdminSettings({ cookieHeader, redirectOnAuthError: false });

  return (
    <HomepageSectionsClient
      initialSections={settingsRes?.data?.homeSections || null}
    />
  );
}

export default function AdminHomepagePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 max-w-6xl mx-auto pb-24 animate-pulse">
          <div className="h-20 rounded-[16px] bg-[var(--admin-bg-muted)]" />
          <div className="h-96 rounded-[16px] bg-[var(--admin-bg-muted)]" />
        </div>
      }
    >
      <HomepageContent />
    </Suspense>
  );
}
