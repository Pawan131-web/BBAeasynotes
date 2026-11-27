import { Suspense } from "react";
import { getContent } from "@/lib/api";
import ContentManagerClient from "@/components/admin/site/ContentManagerClient";

export const instant = false;

export const metadata = {
  title: "Content Blocks Manager",
};

async function ContentPageInner() {
  const initialBlocks = await getContent();
  return <ContentManagerClient initialBlocks={initialBlocks || {}} />;
}

export default function AdminContentPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-20 rounded-[16px] bg-[var(--admin-bg-muted)]" />
          <div className="h-96 rounded-[16px] bg-[var(--admin-bg-muted)]" />
        </div>
      }
    >
      <ContentPageInner />
    </Suspense>
  );
}
