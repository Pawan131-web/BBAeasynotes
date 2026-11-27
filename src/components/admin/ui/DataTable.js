"use client";

import { MoreHorizontal, ChevronLeft, ChevronRight, Check } from "lucide-react";
import Dropdown from "./Dropdown";

export default function DataTable({
  columns = [],
  data = [],
  rows,
  loading = false,
  rowKey = "id",
  onRowClick,
  actions,
  selectedIds,
  onSelectionChange,
  pagination,
  emptyState,
  emptyMessage,
  stickyHeader = true,
  className = "",
}) {
  const items = rows || data || [];

  const getRowId = (row, index) => {
    if (typeof rowKey === "function") return rowKey(row);
    return row[rowKey] ?? index;
  };

  const isSelected = (id) => {
    if (!selectedIds) return false;
    return selectedIds instanceof Set ? selectedIds.has(id) : selectedIds.includes(id);
  };

  const handleSelectAll = (e) => {
    if (!onSelectionChange) return;
    const isSet = selectedIds instanceof Set;
    if (e.target.checked) {
      const allIds = items.map(getRowId);
      onSelectionChange(isSet ? new Set(allIds) : allIds);
    } else {
      onSelectionChange(isSet ? new Set() : []);
    }
  };

  const handleSelectRow = (id, e) => {
    e.stopPropagation();
    if (!onSelectionChange) return;
    const isSet = selectedIds instanceof Set;
    const currentList = Array.from(selectedIds || []);
    const exists = currentList.includes(id);
    const nextList = exists ? currentList.filter((x) => x !== id) : [...currentList, id];
    onSelectionChange(isSet ? new Set(nextList) : nextList);
  };

  const allSelected =
    items.length > 0 && selectedIds && items.every((row) => isSelected(getRowId(row)));
  const someSelected =
    items.length > 0 && selectedIds && items.some((row) => isSelected(getRowId(row))) && !allSelected;

  return (
    <div
      className={`rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] overflow-hidden ${className}`}
    >
      {/* Desktop Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs text-[var(--admin-text-main)]">
          <thead
            className={`border-b border-[var(--admin-border)] bg-[var(--admin-bg-subtle)] text-[11px] font-semibold uppercase tracking-wider text-[var(--admin-text-muted)] ${
              stickyHeader ? "sticky top-0 z-10 backdrop-blur-xs" : ""
            }`}
          >
            <tr>
              {onSelectionChange && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected;
                    }}
                    onChange={handleSelectAll}
                    aria-label="Select all rows"
                    className="w-4 h-4 rounded border-[var(--admin-border)] text-[var(--admin-primary)] focus:ring-[var(--admin-accent)] cursor-pointer"
                  />
                </th>
              )}
              {columns.map((col, idx) => (
                <th
                  key={col.key || col.header || col.label || idx}
                  style={col.width ? { width: col.width } : undefined}
                  className={`px-4 py-3 ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"}`}
                >
                  {col.header || col.label}
                </th>
              ))}
              {actions && (
                <th className="w-12 px-4 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--admin-border-subtle)]">
            {loading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx} className="animate-pulse">
                  {onSelectionChange && (
                    <td className="px-4 py-3.5">
                      <div className="w-4 h-4 rounded bg-[var(--admin-bg-muted)]" />
                    </td>
                  )}
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="px-4 py-3.5">
                      <div
                        className="h-4 rounded bg-[var(--admin-bg-muted)]"
                        style={{ width: `${60 + ((rIdx + cIdx) % 4) * 10}%` }}
                      />
                    </td>
                  ))}
                  {actions && <td className="px-4 py-3.5" />}
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (onSelectionChange ? 1 : 0) + (actions ? 1 : 0)}
                  className="px-6 py-12 text-center text-sm text-[var(--admin-text-muted)]"
                >
                  {emptyState || emptyMessage || "No records found."}
                </td>
              </tr>
            ) : (
              items.map((row, idx) => {
                const id = getRowId(row, idx);
                const selected = isSelected(id);
                const rowActions = actions ? actions(row) : null;

                return (
                  <tr
                    key={id}
                    onClick={() => onRowClick && onRowClick(row)}
                    className={`transition-colors ${
                      selected
                        ? "bg-[var(--admin-primary-subtle)]"
                        : "hover:bg-[var(--admin-bg-surface-hover)]"
                    } ${onRowClick ? "cursor-pointer" : ""}`}
                  >
                    {onSelectionChange && (
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => handleSelectRow(id, e)}
                          aria-label={`Select row ${id}`}
                          className="w-4 h-4 rounded border-[var(--admin-border)] text-[var(--admin-primary)] focus:ring-[var(--admin-accent)] cursor-pointer"
                        />
                      </td>
                    )}
                    {columns.map((col, cIdx) => (
                      <td
                        key={col.key || col.header || col.label || cIdx}
                        className={`px-4 py-3.5 ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"}`}
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                    {actions && (
                      <td
                        className="px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {rowActions && rowActions.length > 0 && (
                          <Dropdown
                            align="right"
                            trigger={
                              <button
                                type="button"
                                aria-label="Row actions"
                                className="p-1 rounded-lg text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                            }
                            items={rowActions}
                          />
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card View */}
      <div className="sm:hidden divide-y divide-[var(--admin-border-subtle)]">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-4 space-y-2 animate-pulse">
              <div className="h-5 w-3/4 rounded bg-[var(--admin-bg-muted)]" />
              <div className="h-4 w-1/2 rounded bg-[var(--admin-bg-muted)]" />
              <div className="h-4 w-1/3 rounded bg-[var(--admin-bg-muted)]" />
            </div>
          ))
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--admin-text-muted)]">
            {emptyState || emptyMessage || "No records found."}
          </div>
        ) : (
          items.map((row, idx) => {
            const id = getRowId(row, idx);
            const rowActions = actions ? actions(row) : null;

            return (
              <div
                key={id}
                onClick={() => onRowClick && onRowClick(row)}
                className={`p-4 space-y-2 transition-colors ${
                  onRowClick ? "cursor-pointer active:bg-[var(--admin-bg-subtle)]" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold text-sm text-[var(--admin-text-main)]">
                    {columns[0]?.render ? columns[0].render(row) : row[columns[0]?.key]}
                  </div>
                  {rowActions && rowActions.length > 0 && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <Dropdown
                        align="right"
                        trigger={
                          <button
                            type="button"
                            aria-label="Row actions"
                            className="p-1 rounded text-[var(--admin-text-subtle)]"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        }
                        items={rowActions}
                      />
                    </div>
                  )}
                </div>

                {columns.slice(1).map((col, cIdx) => (
                  <div key={col.key || col.header || col.label || cIdx} className="flex items-baseline justify-between text-xs">
                    <span className="text-[var(--admin-text-muted)] font-medium">
                      {col.header || col.label}:
                    </span>
                    <span className="text-[var(--admin-text-main)] text-right">
                      {col.render ? col.render(row) : row[col.key]}
                    </span>
                  </div>
                ))}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      {pagination && (() => {
        const pageSize = pagination.limit || pagination.pageSize || 20;
        const total = pagination.total !== undefined ? pagination.total : (pagination.count !== undefined ? pagination.count : 0);
        const totalPages = pagination.totalPages !== undefined
          ? pagination.totalPages
          : (total > 0 ? Math.ceil(total / pageSize) : 1);
        const currentPage = pagination.page || 1;

        const handlePageSizeChange = (newSize) => {
          if (typeof pagination.onPageSizeChange === "function") {
            pagination.onPageSizeChange(newSize);
          } else if (typeof pagination.onLimitChange === "function") {
            pagination.onLimitChange(newSize);
          }
        };

        const handlePageChange = (newPage) => {
          if (typeof pagination.onPageChange === "function") {
            pagination.onPageChange(newPage);
          }
        };

        const fromEntry = total > 0 ? (currentPage - 1) * pageSize + 1 : 0;
        const toEntry = total > 0 ? Math.min(currentPage * pageSize, total) : 0;

        return (
          <div className="border-t border-[var(--admin-border)] bg-[var(--admin-bg-subtle)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--admin-text-muted)] select-none">
            <div className="flex items-center gap-2">
              <span>Show</span>
              <select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                aria-label="Items per page"
                className="rounded-[var(--admin-radius-sm)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--admin-text-main)] focus:ring-2 focus:ring-[var(--admin-accent)] focus:outline-none cursor-pointer"
              >
                {[10, 20, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <span>
                {total > 0
                  ? `Showing ${fromEntry}–${toEntry} of ${total} entries`
                  : "entries per page"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 ml-auto">
              <span className="mr-2 font-medium">
                Page <strong className="text-[var(--admin-text-main)]">{currentPage}</strong> of <strong className="text-[var(--admin-text-main)]">{totalPages}</strong>
              </span>

              {/* First Page button */}
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(1)}
                title="First page"
                aria-label="First page"
                className="px-2 py-1 rounded-[var(--admin-radius-sm)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium text-[11px] cursor-pointer"
              >
                First
              </button>

              {/* Prev Page button */}
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
                title="Previous page"
                aria-label="Previous page"
                className="p-1.5 rounded-[var(--admin-radius-sm)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Next Page button */}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                title="Next page"
                aria-label="Next page"
                className="p-1.5 rounded-[var(--admin-radius-sm)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Last Page button */}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(totalPages)}
                title="Last page"
                aria-label="Last page"
                className="px-2 py-1 rounded-[var(--admin-radius-sm)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium text-[11px] cursor-pointer"
              >
                Last
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
