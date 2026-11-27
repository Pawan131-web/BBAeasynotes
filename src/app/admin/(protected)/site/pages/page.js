import { Suspense } from "react";
import SeoPagesClient from "@/components/admin/site/SeoPagesClient";

export const metadata = {
  title: "Pages and SEO | Admin | BBA Easy Notes",
  description: "Configure search engine titles, descriptions, and indexing flags.",
};

export default function AdminSeoPagesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-10 w-56 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
            <div className="lg:col-span-5 h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
          </div>
        </div>
      }
    >
      <SeoPagesClient />
    </Suspense>
  );
}
