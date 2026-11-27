"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getAdminSubject } from "@/lib/adminApi";
import SubjectForm from "@/components/admin/SubjectForm";
import Skeleton from "@/components/admin/ui/Skeleton";
import ErrorState from "@/components/admin/ui/ErrorState";

export default function SubjectEditClient({ subjectId }) {
  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSubject = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      const res = await getAdminSubject(subjectId, { signal });
      if (signal?.aborted) return;

      if (res.error || !res.data) {
        setSubject(null);
        setError(res.error || "Subject not found.");
      } else {
        setSubject(res.data);
      }
      setLoading(false);
    },
    [subjectId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadSubject(controller.signal);
    return () => controller.abort();
  }, [loadSubject]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-96 rounded-[var(--admin-radius-card)]" />
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-8">
        <ErrorState
          title="Could not load subject"
          message={error || "Subject not found."}
          retryHref="/admin/subjects"
          retryLabel="Back to Subjects"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-[var(--admin-border-subtle)]">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
          Edit {subject.name}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
          Update subject details, syllabus placement, and public publication status.
        </p>
      </div>

      <SubjectForm mode="edit" initialSubject={subject} />
    </div>
  );
}
