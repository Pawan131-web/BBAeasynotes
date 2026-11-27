"use client";

import { useState, useMemo, useEffect } from "react";
import {
  createAdminResource,
  updateAdminResource,
  deleteAdminResource,
} from "@/lib/adminApi";
import { isSafeHttpUrl } from "@/lib/api";
import {
  RESOURCE_TYPES,
  validateResourceForm,
} from "@/lib/adminValidation";
import FormField from "@/components/admin/ui/FormField";
import Input from "@/components/admin/ui/Input";
import Select from "@/components/admin/ui/Select";
import Switch from "@/components/admin/ui/Switch";
import Badge from "@/components/admin/ui/Badge";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { useToast } from "@/components/admin/Toast";
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
} from "lucide-react";

const EMPTY_FORM = {
  type: "past_paper",
  title: "",
  url: "",
  year: "",
  sharedBy: "",
  isApproved: false,
};

function toFormValues(resource) {
  if (!resource) return { ...EMPTY_FORM };
  return {
    type: resource.type || "past_paper",
    title: resource.title || "",
    url: resource.url || "",
    year:
      resource.year !== null && resource.year !== undefined
        ? String(resource.year)
        : "",
    sharedBy: resource.sharedBy || "",
    isApproved: Boolean(resource.isApproved),
  };
}

export default function SubjectResourcesPanel({
  subjectId,
  resources = [],
  onResourcesChange,
}) {
  const toast = useToast();

  // Quick toggle state
  const [togglingId, setTogglingId] = useState(null);

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [values, setValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Delete dialog state
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    resource: null,
    loading: false,
  });

  // Close modal on Escape
  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, submitting]);

  const safeResources = useMemo(
    () => (Array.isArray(resources) ? resources : []),
    [resources]
  );

  const pendingTotal = useMemo(
    () => safeResources.filter((r) => !r.isApproved).length,
    [safeResources]
  );

  // Group by type; pending items first
  const grouped = useMemo(() => {
    return RESOURCE_TYPES.map((group) => {
      const items = safeResources
        .filter((r) => r.type === group.value)
        .sort((a, b) => {
          if (Boolean(a.isApproved) !== Boolean(b.isApproved)) {
            return a.isApproved ? 1 : -1; // pending first
          }
          const yearA = typeof a.year === "number" ? a.year : -1;
          const yearB = typeof b.year === "number" ? b.year : -1;
          if (yearA !== yearB) return yearB - yearA;
          return (a.id ?? 0) - (b.id ?? 0);
        });
      const pendingCount = items.filter((r) => !r.isApproved).length;
      return {
        ...group,
        items,
        pendingCount,
      };
    });
  }, [safeResources]);

  const openCreateModal = (defaultType = "past_paper") => {
    setEditingResource(null);
    setValues({ ...EMPTY_FORM, type: defaultType });
    setFieldErrors({});
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (resource) => {
    setEditingResource(resource);
    setValues(toFormValues(resource));
    setFieldErrors({});
    setFormError("");
    setModalOpen(true);
  };

  const handleFieldChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError("");
  };

  const handleToggleApprove = async (resource) => {
    if (togglingId) return;
    const nextApproved = !resource.isApproved;
    setTogglingId(resource.id);

    const res = await updateAdminResource(resource.id, {
      isApproved: nextApproved,
    });
    setTogglingId(null);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    const updatedList = safeResources.map((item) =>
      item.id === resource.id ? { ...item, isApproved: nextApproved } : item
    );
    onResourcesChange?.(updatedList);
    toast.success(
      nextApproved
        ? `Approved "${resource.title}".`
        : `Moved "${resource.title}" back to pending.`
    );
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { errors, payload } = validateResourceForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix the highlighted errors before saving.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    if (editingResource) {
      const res = await updateAdminResource(editingResource.id, payload);
      setSubmitting(false);

      if (res.error) {
        if (res.fields) setFieldErrors(res.fields);
        setFormError(res.error);
        toast.error(res.error);
        return;
      }

      const updated = res.data || { ...editingResource, ...payload };
      const nextList = safeResources.map((r) =>
        r.id === editingResource.id ? updated : r
      );
      onResourcesChange?.(nextList);
      toast.success(`Updated "${updated.title}".`);
      setModalOpen(false);
    } else {
      const res = await createAdminResource(subjectId, payload);
      setSubmitting(false);

      if (res.error) {
        if (res.fields) setFieldErrors(res.fields);
        setFormError(res.error);
        toast.error(res.error);
        return;
      }

      const created = res.data;
      if (created) {
        onResourcesChange?.([...safeResources, created]);
      }
      toast.success(`Added "${payload.title}".`);
      setModalOpen(false);
    }
  };

  const handleConfirmDelete = async () => {
    const target = deleteDialog.resource;
    if (!target) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    const res = await deleteAdminResource(target.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    toast.success(`Deleted "${target.title}".`);
    setDeleteDialog({ open: false, resource: null, loading: false });
    onResourcesChange?.(safeResources.filter((r) => r.id !== target.id));
  };

  return (
    <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-5">
      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        title={`Delete "${deleteDialog.resource?.title}"?`}
        message="Are you sure you want to remove this resource link? Students will no longer be able to access it."
        confirmText="Delete Resource"
        danger
        loading={deleteDialog.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ open: false, resource: null, loading: false })}
      />

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[var(--admin-border-subtle)]">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-bold text-[var(--admin-text-main)] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--admin-primary)] dark:text-amber-400" />
              <span>Subject Resources</span>
            </h2>
            <Badge variant="default" size="sm">
              {safeResources.length} total
            </Badge>
            {pendingTotal > 0 && (
              <Badge variant="warning" size="sm">
                {pendingTotal} pending
              </Badge>
            )}
          </div>
          <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5">
            Syllabi, past questions, model papers, and shared notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Resource</span>
        </button>
      </div>

      {/* Grouped Resource Tables */}
      <div className="space-y-6">
        {grouped.map((group) => {
          if (group.items.length === 0) return null;

          return (
            <div key={group.value} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-subtle)]">
                    {group.label}
                  </h3>
                  <span className="text-[11px] font-bold text-[var(--admin-text-subtle)]">
                    ({group.items.length})
                  </span>
                  {group.pendingCount > 0 && (
                    <Badge variant="warning" size="sm">
                      {group.pendingCount} pending
                    </Badge>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openCreateModal(group.value)}
                  className="text-xs font-semibold text-[var(--admin-primary)] dark:text-amber-400 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add {group.label}</span>
                </button>
              </div>

              <div className="rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] overflow-hidden">
                <table className="w-full text-left text-xs divide-y divide-[var(--admin-border-subtle)]">
                  <thead className="bg-[var(--admin-bg-page)] text-[var(--admin-text-subtle)] font-bold">
                    <tr>
                      <th className="px-3.5 py-2.5">Title & Link</th>
                      <th className="px-3.5 py-2.5">Year / Contributor</th>
                      <th className="px-3.5 py-2.5">Status</th>
                      <th className="px-3.5 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)]">
                    {group.items.map((res) => {
                      const isSafeUrl = isSafeHttpUrl(res.url);
                      const isRowToggling = togglingId === res.id;

                      return (
                        <tr key={res.id} className="hover:bg-[var(--admin-bg-page)]/50 transition-colors">
                          <td className="px-3.5 py-3 min-w-[200px]">
                            <p className="font-bold text-[var(--admin-text-main)] leading-snug">
                              {res.title}
                            </p>
                            {isSafeUrl ? (
                              <a
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[var(--admin-primary)] dark:text-amber-400 hover:underline break-all"
                              >
                                <span>{res.url}</span>
                                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                              </a>
                            ) : (
                              <span className="mt-0.5 block text-[11px] text-rose-500 font-medium">
                                Invalid URL
                              </span>
                            )}
                          </td>
                          <td className="px-3.5 py-3 text-[11px] text-[var(--admin-text-subtle)] whitespace-nowrap">
                            {res.year && <span className="font-bold text-[var(--admin-text-main)]">{res.year}</span>}
                            {res.year && res.sharedBy && <span> • </span>}
                            {res.sharedBy && <span>By {res.sharedBy}</span>}
                            {!res.year && !res.sharedBy && "—"}
                          </td>
                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={Boolean(res.isApproved)}
                                onChange={() => handleToggleApprove(res)}
                                size="sm"
                                disabled={isRowToggling}
                                aria-label={`Toggle approval for ${res.title}`}
                              />
                              <Badge variant={res.isApproved ? "success" : "warning"} size="sm">
                                {res.isApproved ? "Approved" : "Pending"}
                              </Badge>
                            </div>
                          </td>
                          <td className="px-3.5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(res)}
                                className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer"
                                title="Edit resource"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteDialog({ open: true, resource: res, loading: false })}
                                className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                                title="Delete resource"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Resource Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!submitting) setModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-lg rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-[var(--admin-shadow-lg)] overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[var(--admin-border-subtle)] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--admin-text-main)]">
                {editingResource ? "Edit Resource" : "Add Resource"}
              </h3>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
                className="p-1 rounded text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto space-y-4">
              {formError && (
                <div className="flex items-start gap-2 p-3 rounded-[var(--admin-radius-input)] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <FormField label="Resource Type" htmlFor="res-type" required error={fieldErrors.type}>
                <Select
                  id="res-type"
                  value={values.type}
                  onChange={(e) => handleFieldChange("type", e.target.value)}
                >
                  {RESOURCE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Title" htmlFor="res-title" required error={fieldErrors.title}>
                <Input
                  id="res-title"
                  value={values.title}
                  onChange={(e) => handleFieldChange("title", e.target.value)}
                  placeholder="e.g. 2024 TU Board Question Paper"
                  hasError={Boolean(fieldErrors.title)}
                  required
                />
              </FormField>

              <FormField label="Document URL" htmlFor="res-url" required error={fieldErrors.url} helpText="HTTPS URL to Google Drive, Dropbox, or PDF host.">
                <Input
                  id="res-url"
                  type="url"
                  value={values.url}
                  onChange={(e) => handleFieldChange("url", e.target.value)}
                  placeholder="https://drive.google.com/..."
                  hasError={Boolean(fieldErrors.url)}
                  required
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Academic Year" htmlFor="res-year" error={fieldErrors.year} helpText="Optional year (e.g. 2024)">
                  <Input
                    id="res-year"
                    type="number"
                    min="1900"
                    max="2200"
                    value={values.year}
                    onChange={(e) => handleFieldChange("year", e.target.value)}
                    placeholder="2024"
                    hasError={Boolean(fieldErrors.year)}
                  />
                </FormField>

                <FormField label="Shared By" htmlFor="res-sharedBy" error={fieldErrors.sharedBy} helpText="Contributor name or student credit">
                  <Input
                    id="res-sharedBy"
                    value={values.sharedBy}
                    onChange={(e) => handleFieldChange("sharedBy", e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    hasError={Boolean(fieldErrors.sharedBy)}
                  />
                </FormField>
              </div>

              <div className="pt-2 border-t border-[var(--admin-border-subtle)]">
                <Switch
                  checked={values.isApproved}
                  onChange={(checked) => handleFieldChange("isApproved", checked)}
                  label="Approved for public display"
                  description="When enabled, this document appears on the public student notes reader."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--admin-border-subtle)]">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:opacity-90 text-white text-xs font-bold transition-colors disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingResource ? "Save Changes" : "Add Resource"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
