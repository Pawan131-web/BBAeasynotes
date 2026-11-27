import { Suspense } from "react";
import CoversManagerClient from "@/components/admin/CoversManagerClient";

export const metadata = {
  title: "Subject Covers & Graphics | Admin",
  description: "Manage book covers, artwork templates, and visual previews across the curriculum.",
};

export default function CoversPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-10 w-48 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
            ))}
          </div>
        </div>
      }
    >
      <CoversManagerClient />
    </Suspense>
  );
}
