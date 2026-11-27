"use client";

/**
 * Reusable admin DataTable supporting loading skeletons, empty state, error state,
 * and server-driven pagination using the backend API's { page, limit, total, totalPages }.
 */
export default function DataTable({
  columns = [],
  rows = [],
  rowKey = "id",
  loading = false,
  error = null,
  onRetry,
  emptyTitle = "No records found",
  emptyMessage = "There are no items to display yet.",
  emptyAction = null,
  meta = null,
  onPageChange,
  onLimitChange,
  limitOptions = [10, 20, 50],
}) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const page = meta?.page ?? 1;
  const limit = meta?.limit ?? 20;
  const total = meta?.total ?? safeRows.length;
  const totalPages = meta?.totalPages ?? Math.max(1, Math.ceil(total / Math.max(1, limit)));

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center"
      >
        <p className="text-sm font-semibold text-rose-800">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-colors"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E4E8F1] bg-white overflow-hidden shadow-2xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#E4E8F1] text-sm">
          <thead className="bg-[#F5F7FB]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#55607A] whitespace-nowrap ${
                    col.align === "right"
                      ? "text-right"
                      : col.align === "center"
                      ? "text-center"
                      : "text-left"
                  } ${col.headerClassName || ""}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E4E8F1] bg-white">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`skeleton-${idx}`} aria-hidden="true">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5">
                      <div className="h-4 w-3/4 rounded bg-slate-200/80 animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : safeRows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(1, columns.length)} className="px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-[#1B2440]">{emptyTitle}</p>
                  <p className="mt-1 text-xs text-[#55607A]">{emptyMessage}</p>
                  {emptyAction && <div className="mt-4">{emptyAction}</div>}
                </td>
              </tr>
            ) : (
              safeRows.map((row, idx) => {
                const key =
                  typeof rowKey === "function"
                    ? rowKey(row, idx)
                    : row?.[rowKey] ?? idx;
                return (
                  <tr key={key} className="hover:bg-[#F5F7FB]/70 transition-colors">
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-3.5 text-[#1B2440] align-middle ${
                          col.align === "right"
                            ? "text-right"
                            : col.align === "center"
                            ? "text-center"
                            : "text-left"
                        } ${col.className || ""}`}
                      >
                        {col.render ? col.render(row) : row?.[col.key] ?? "—"}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {meta && !loading && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-[#E4E8F1] bg-[#F5F7FB]/60 text-xs text-[#55607A]">
          <div>
            Showing{" "}
            <span className="font-semibold text-[#1B2440]">{startItem}</span>
            {"–"}
            <span className="font-semibold text-[#1B2440]">{endItem}</span> of{" "}
            <span className="font-semibold text-[#1B2440]">{total}</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {onLimitChange && (
              <label className="inline-flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={limit}
                  onChange={(e) => onLimitChange(Number(e.target.value))}
                  className="rounded-md border border-[#E4E8F1] bg-white px-2 py-1 text-xs font-semibold text-[#1B2440] focus:outline-none focus:border-[#12264F]"
                >
                  {limitOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1 || !onPageChange}
                onClick={() => onPageChange?.(page - 1)}
                className="px-2.5 py-1.5 rounded-md border border-[#E4E8F1] bg-white font-semibold text-[#1B2440] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="px-2 font-semibold text-[#1B2440]">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages || !onPageChange}
                onClick={() => onPageChange?.(page + 1)}
                className="px-2.5 py-1.5 rounded-md border border-[#E4E8F1] bg-white font-semibold text-[#1B2440] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
