import Link from "next/link";
import SubjectForm from "@/components/admin/SubjectForm";

export const metadata = {
  title: "New Subject | Admin | BBA Easy Notes",
};

export default function AdminNewSubjectPage() {
  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-[var(--admin-border-subtle)]">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
          New Subject
        </h1>
        <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
          Add a new BBA subject. Subjects start as drafts unless published explicitly.
        </p>
      </div>

      <SubjectForm mode="create" />
    </div>
  );
}
