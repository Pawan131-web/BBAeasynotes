import { Suspense } from "react";
import ContentHealthClient from "@/components/admin/ContentHealthClient";

export const metadata = {
  title: "Content Integrity Health | Admin",
  description: "Automated audit of published units, unverified markers, and student content queues.",
};

export default function ContentHealthPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-10 w-48 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
            ))}
          </div>
          <div className="h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
        </div>
      }
    >
      <ContentHealthClient />
    </Suspense>
  );
}
