import { Suspense } from "react";
import SystemHealthClient from "@/components/admin/SystemHealthClient";

export const metadata = {
  title: "System Diagnostics & Runtime Health | Admin",
  description: "Monitor database size, table relation footprints, server uptime, and security posture.",
};

export default function SystemHealthPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-10 w-48 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-80 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
            <div className="h-80 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
          </div>
        </div>
      }
    >
      <SystemHealthClient />
    </Suspense>
  );
}
