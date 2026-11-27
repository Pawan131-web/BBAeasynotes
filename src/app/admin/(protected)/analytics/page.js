import { Suspense } from "react";
import AdminAnalyticsClient from "@/components/admin/AdminAnalyticsClient";

export const metadata = {
  title: "Analytics | Admin | BBA Easy Notes",
};

export default function AnalyticsPage() {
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
          <div className="h-72 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
        </div>
      }
    >
      <AdminAnalyticsClient />
    </Suspense>
  );
}
