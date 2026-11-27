import { Suspense } from "react";
import SubjectsListClient from "@/components/admin/SubjectsListClient";
import Skeleton from "@/components/admin/ui/Skeleton";

export const metadata = {
  title: "Subjects | Admin | BBA Easy Notes",
};

export default function AdminSubjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 animate-pulse">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-96 rounded-[var(--admin-radius-card)]" />
        </div>
      }
    >
      <SubjectsListClient />
    </Suspense>
  );
}
