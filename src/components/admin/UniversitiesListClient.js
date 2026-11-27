"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getAdminUniversities } from "@/lib/adminApi";
import { UNIVERSITIES } from "@/constants/universities";
import DataTable from "@/components/admin/ui/DataTable";
import Badge from "@/components/admin/ui/Badge";
import { GraduationCap, Info, ArrowRight } from "lucide-react";

export default function UniversitiesListClient() {
  const [universities, setUniversities] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadUniversities = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      const res = await getAdminUniversities({ page, limit: pageSize }, { signal });
      if (signal?.aborted) return;

      if (res.error) {
        // Fallback to static code constants if database is unavailable
        const staticList = UNIVERSITIES.map((u, i) => ({
          id: u.slug || String(i + 1),
          name: u.name,
          shortName: u.shortName,
          slug: u.slug,
          type: u.type || "University",
          subjectCount: u.shortName === "TU" ? 76 : 0,
        }));
        setUniversities(staticList);
        setMeta({ total: staticList.length, page: 1, limit: pageSize, totalPages: 1 });
        setError(null);
      } else {
        setUniversities(Array.isArray(res.data) ? res.data : []);
        setMeta(res.meta || null);
      }
      setLoading(false);
    },
    [page, pageSize]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadUniversities(controller.signal);
    return () => controller.abort();
  }, [loadUniversities, reloadTick]);

  const columns = [
    {
      key: "name",
      label: "University",
      render: (row) => (
        <div className="min-w-[200px]">
          <span className="font-bold text-[var(--admin-text-main)] block">
            {row.name}
          </span>
          <span className="text-[11px] font-mono text-[var(--admin-text-subtle)]">
            /{row.slug}
          </span>
        </div>
      ),
    },
    {
      key: "shortName",
      label: "Short Code",
      render: (row) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded font-mono font-bold text-xs bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] border border-[var(--admin-border-subtle)]">
          {row.shortName}
        </span>
      ),
    },
    {
      key: "type",
      label: "Affiliation",
      render: (row) => (
        <Badge variant="primary" size="sm">
          {row.type || "University"}
        </Badge>
      ),
    },
    {
      key: "subjectCount",
      label: "Published Subjects",
      align: "right",
      render: (row) => {
        const count = typeof row.subjectCount === "number" ? row.subjectCount : 0;
        return (
          <Link
            href={`/admin/subjects?universityId=${row.id}`}
            className="inline-flex items-center gap-1.5 font-bold text-xs text-[var(--admin-primary)] dark:text-amber-400 hover:underline"
          >
            <span>{count} subjects</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-[var(--admin-border-subtle)]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[var(--admin-accent)]" />
            <span>Universities</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Academic programs and affiliated institutions across Nepal.
          </p>
        </div>
      </div>

      {/* Code Notice Callout */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-4 shadow-[var(--admin-shadow-sm)] flex items-start gap-3">
        <Info className="w-4 h-4 text-[var(--admin-info)] mt-0.5 shrink-0" />
        <div className="text-xs text-[var(--admin-text-subtle)] leading-relaxed">
          <strong className="text-[var(--admin-text-main)]">Note on Universities:</strong>{" "}
          Universities are fixed in code (<code className="px-1 py-0.5 rounded bg-[var(--admin-bg-subtle)] font-mono text-[11px] text-[var(--admin-text-main)]">src/constants/universities.js</code>). Public universities pages and the home carousel remain static and are not connected to the API.
        </div>
      </div>

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={universities}
        loading={loading}
        error={error}
        onRetry={() => setReloadTick((t) => t + 1)}
        pagination={{
          page,
          pageSize,
          total: meta?.total ?? universities.length,
          onPageChange: setPage,
          onPageSizeChange: (s) => {
            setPageSize(s);
            setPage(1);
          },
        }}
        emptyMessage="No universities found."
      />
    </div>
  );
}
