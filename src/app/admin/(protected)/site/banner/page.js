import { Suspense } from "react";
import BannerAnnouncementClient from "@/components/admin/site/BannerAnnouncementClient";

export const metadata = {
  title: "Banner & Announcement | Admin | BBA Easy Notes",
  description: "Configure site-wide notification banners and the announcement bar.",
};

export default function AdminBannerPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-10 w-56 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
            <div className="h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
          </div>
        </div>
      }
    >
      <BannerAnnouncementClient />
    </Suspense>
  );
}
