import { Suspense } from "react";
import AdminSettingsClient from "@/components/admin/AdminSettingsClient";

export const metadata = {
  title: "Settings | Admin | BBA Easy Notes",
};

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-10 w-48 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="h-12 w-80 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="h-64 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
        </div>
      }
    >
      <AdminSettingsClient />
    </Suspense>
  );
}
