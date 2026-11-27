import { Suspense } from "react";
import FooterContactClient from "@/components/admin/site/FooterContactClient";

export const metadata = {
  title: "Footer & Contact Links | Admin | BBA Easy Notes",
  description: "Configure helpdesk email and student community social media links.",
};

export default function AdminFooterPage() {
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
      <FooterContactClient />
    </Suspense>
  );
}
