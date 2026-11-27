import { Suspense } from "react";
import MessagesInboxClient from "@/components/admin/MessagesInboxClient";
import Skeleton from "@/components/admin/ui/Skeleton";

export const metadata = {
  title: "Messages | Admin | BBA Easy Notes",
};

export default function AdminMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 animate-pulse">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-96 rounded-[var(--admin-radius-card)]" />
        </div>
      }
    >
      <MessagesInboxClient />
    </Suspense>
  );
}
