"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import {
  getAdminNotices,
  createAdminNotice,
  updateAdminNotice,
  deleteAdminNotice,
} from "@/lib/adminApi";
import {
  NOTICE_TYPES,
  validateNoticeForm,
  isValidAdminHttpUrl,
} from "@/lib/adminValidation";
import {
  NoticeVideoPlayer,
  NoticeImage,
  formatNoticeDate,
} from "@/components/home/NoticeBoardFeed";
import DataTable from "@/components/admin/ui/DataTable";
import FilterBar from "@/components/admin/ui/FilterBar";
import Badge from "@/components/admin/ui/Badge";
import Switch from "@/components/admin/ui/Switch";
import Drawer from "@/components/admin/ui/Drawer";
import Dropdown from "@/components/admin/ui/Dropdown";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import FormField from "@/components/admin/ui/FormField";
import Input from "@/components/admin/ui/Input";
import Textarea from "@/components/admin/ui/Textarea";
import Select from "@/components/admin/ui/Select";
import { useToast } from "@/components/admin/Toast";
import {
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Pin,
  Eye,
  Sparkles,
  Loader2,
  Bell,
  Film,
  CheckCircle2,
} from "lucide-react";

const EMPTY_NOTICE = {
  type: "notice",
  title: "",
  body: "",
  imageUrl: "",
  videoUrl: "",
  isPinned: false,
  isPublished: false,
};

function toFormValues(notice) {
  if (!notice) return { ...EMPTY_NOTICE };
  return {
    type: notice.type || "notice",
    title: notice.title || "",
    body: notice.body || "",
    imageUrl: notice.imageUrl || "",
    videoUrl: notice.videoUrl || "",
    isPinned: Boolean(notice.isPinned),
    isPublished: Boolean(notice.isPublished),
  };
}

export default function NoticesManagerClient() {
  const toast = useToast();

  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [notices, setNotices] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Composer Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [values, setValues] = useState(EMPTY_NOTICE);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Delete dialog state
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    notice: null,
    loading: false,
  });

  const loadNotices = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      const res = await getAdminNotices(
        {
          type: typeFilter || undefined,
          isPublished:
            statusFilter === "published"
              ? true
              : statusFilter === "draft"
              ? false
              : undefined,
          page,
          limit: pageSize,
        },
        { signal }
      );
      if (signal?.aborted) return;

      if (res.error) {
        setNotices([]);
        setMeta(null);
        setError(res.error);
      } else {
        let list = Array.isArray(res.data) ? res.data : [];
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          list = list.filter(
            (n) =>
              n.title?.toLowerCase().includes(q) ||
              n.body?.toLowerCase().includes(q)
          );
        }
        setNotices(list);
        setMeta(res.meta || null);
      }
      setLoading(false);
    },
    [typeFilter, statusFilter, searchQuery, page, pageSize]
  );

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadNotices(controller.signal);
    return () => controller.abort();
  }, [loadNotices, reloadTick]);

  const handleTogglePin = async (notice, nextPinned) => {
    const res = await updateAdminNotice(notice.id, { isPinned: nextPinned });
    if (res.error) {
      toast.error(res.error);
      throw new Error(res.error);
    }

    setNotices((prev) =>
      prev.map((n) => (n.id === notice.id ? { ...n, isPinned: nextPinned } : n))
    );
    toast.success(
      nextPinned ? `Pinned "${notice.title}".` : `Unpinned "${notice.title}".`
    );
  };

  const handleTogglePublish = async (notice, nextPublished) => {
    const res = await updateAdminNotice(notice.id, { isPublished: nextPublished });
    if (res.error) {
      toast.error(res.error);
      throw new Error(res.error);
    }

    setNotices((prev) =>
      prev.map((n) =>
        n.id === notice.id ? { ...n, isPublished: nextPublished } : n
      )
    );
    toast.success(
      nextPublished
        ? `Published "${notice.title}".`
        : `Moved "${notice.title}" to draft.`
    );
  };

  const openCreateDrawer = (type = "notice") => {
    setEditingNotice(null);
    setValues({ ...EMPTY_NOTICE, type });
    setFieldErrors({});
    setFormError("");
    setDrawerOpen(true);
  };

  const openEditDrawer = (notice) => {
    setEditingNotice(notice);
    setValues(toFormValues(notice));
    setFieldErrors({});
    setFormError("");
    setDrawerOpen(true);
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

  const handleDrawerSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { errors, payload } = validateNoticeForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix the highlighted errors before saving.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      if (editingNotice) {
        const res = await updateAdminNotice(editingNotice.id, payload);
        setSubmitting(false);

        if (res.error) {
          if (res.fields) setFieldErrors(res.fields);
          setFormError(res.error);
          toast.error(res.error);
          return;
        }

        toast.success(`Updated "${payload.title}".`);
        setDrawerOpen(false);
        setReloadTick((t) => t + 1);
      } else {
        const res = await createAdminNotice(payload);
        setSubmitting(false);

        if (res.error) {
          if (res.fields) setFieldErrors(res.fields);
          setFormError(res.error);
          toast.error(res.error);
          return;
        }

        toast.success(`Created ${payload.type === "story" ? "story" : "notice"} "${payload.title}".`);
        setDrawerOpen(false);
        setReloadTick((t) => t + 1);
      }
    } catch {
      setSubmitting(false);
      setFormError("An unexpected error occurred.");
      toast.error("Failed to save announcement.");
    }
  };

  const handleConfirmDelete = async () => {
    const target = deleteDialog.notice;
    if (!target) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    const res = await deleteAdminNotice(target.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    toast.success(`Deleted "${target.title}".`);
    setDeleteDialog({ open: false, notice: null, loading: false });
    setReloadTick((t) => t + 1);
  };

  const filterChips = useMemo(() => {
    return [
      {
        key: "type",
        label: "Type",
        options: [
          { label: "All Types", value: "" },
          { label: "Post (Notice)", value: "notice" },
          { label: "Story", value: "story" },
        ],
        value: typeFilter,
        onChange: (v) => {
          setTypeFilter(v);
          setPage(1);
        },
      },
      {
        key: "status",
        label: "Status",
        options: [
          { label: "All Statuses", value: "" },
          { label: "Published", value: "published" },
          { label: "Draft", value: "draft" },
        ],
        value: statusFilter,
        onChange: (v) => {
          setStatusFilter(v);
          setPage(1);
        },
      },
    ];
  }, [typeFilter, statusFilter]);

  const columns = [
    {
      key: "title",
      label: "Title & Caption",
      render: (row) => {
        const isStory = row.type === "story";
        const hasImg = Boolean(row.imageUrl && isValidAdminHttpUrl(row.imageUrl));
        const hasVid = Boolean(row.videoUrl && isValidAdminHttpUrl(row.videoUrl));

        return (
          <div className="flex items-center gap-3 min-w-[260px]">
            {/* Visual Media / Avatar Thumbnail */}
            <div className="shrink-0">
              {isStory ? (
                <div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 shadow-xs flex items-center justify-center">
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-white dark:bg-slate-900">
                    {hasImg ? (
                      <Image
                        src={row.imageUrl}
                        alt={row.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <Image
                        src="/bbaeasynoteslogo.png"
                        alt="Story"
                        fill
                        className="object-contain p-0.5"
                      />
                    )}
                  </div>
                </div>
              ) : hasImg ? (
                <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs">
                  <Image
                    src={row.imageUrl}
                    alt={row.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : hasVid ? (
                <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-2xs">
                  <Film className="w-5 h-5" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-900/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-2xs">
                  <Bell className="w-5 h-5" />
                </div>
              )}
            </div>

            {/* Title & Body Meta */}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-[var(--admin-text-main)] leading-snug truncate">
                  {row.title}
                </span>
                {row.isPinned && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                    <Pin className="w-2.5 h-2.5" /> Pinned
                  </span>
                )}
              </div>
              {row.body && (
                <p className="text-[11px] text-[var(--admin-text-subtle)] line-clamp-1 mt-0.5">
                  {row.body}
                </p>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "type",
      label: "Format",
      render: (row) => (
        row.type === "story" ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-purple-500/10 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-900/60">
            <Sparkles className="w-3 h-3 text-rose-500" />
            <span>Story</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
            <Bell className="w-3 h-3 text-blue-500" />
            <span>Feed Post</span>
          </span>
        )
      ),
    },
    {
      key: "isPinned",
      label: "Pinned",
      align: "center",
      render: (row) => (
        <Switch
          checked={Boolean(row.isPinned)}
          onChange={(next) => handleTogglePin(row, next)}
          size="sm"
          aria-label={`Toggle pin for ${row.title}`}
        />
      ),
    },
    {
      key: "isPublished",
      label: "Published",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={Boolean(row.isPublished)}
            onChange={(next) => handleTogglePublish(row, next)}
            size="sm"
            aria-label={`Toggle publish for ${row.title}`}
          />
          <Badge variant={row.isPublished ? "success" : "default"} size="sm">
            {row.isPublished ? "Published" : "Draft"}
          </Badge>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (row) => (
        <span className="text-[11px] text-[var(--admin-text-subtle)] whitespace-nowrap">
          {formatNoticeDate(row.createdAt) || "—"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => openEditDrawer(row)}
            title="Edit notice"
            className="p-1.5 rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-subtle)] hover:text-orange-600 dark:hover:text-amber-400 hover:border-orange-300 dark:hover:border-amber-500/40 hover:bg-orange-50/50 dark:hover:bg-amber-950/20 transition-all cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteDialog({ open: true, notice: row, loading: false })}
            title="Delete notice"
            className="p-1.5 rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-subtle)] hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-500/40 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        title={`Delete "${deleteDialog.notice?.title}"?`}
        message="Are you sure you want to delete this notice? It will immediately disappear from the student notice board."
        confirmText="Delete Notice"
        danger
        loading={deleteDialog.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ open: false, notice: null, loading: false })}
      />

      {/* Slide-over Composer Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingNotice ? "Edit Announcement" : "Create Announcement"}
        description="Compose an official notice feed post or circular story."
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setDrawerOpen(false)}
              className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleDrawerSubmit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{editingNotice ? "Save Changes" : "Publish Announcement"}</span>
              )}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left: Input Form */}
          <form onSubmit={handleDrawerSubmit} className="space-y-4">
            {formError && (
              <div className="p-3 rounded-[var(--admin-radius-input)] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 font-semibold">
                {formError}
              </div>
            )}

            <FormField label="Display Format" htmlFor="notice-format" required>
              <Select
                id="notice-format"
                value={values.type}
                onChange={(e) => handleFieldChange("type", e.target.value)}
              >
                <option value="notice">Feed Post (Standard announcement)</option>
                <option value="story">Circular Story (Top highlights bubble)</option>
              </Select>
            </FormField>

            <FormField label="Title / Headline" htmlFor="notice-title" required error={fieldErrors.title}>
              <Input
                id="notice-title"
                value={values.title}
                onChange={(e) => handleFieldChange("title", e.target.value)}
                placeholder="e.g. 2026 Examination Schedule Released"
                hasError={Boolean(fieldErrors.title)}
                required
              />
            </FormField>

            <FormField label="Body Message" htmlFor="notice-body" error={fieldErrors.body} helpText="Plain text announcement caption.">
              <Textarea
                id="notice-body"
                rows={4}
                value={values.body}
                onChange={(e) => handleFieldChange("body", e.target.value)}
                placeholder="Write full details, dates, instructions, or exam notes..."
                hasError={Boolean(fieldErrors.body)}
              />
            </FormField>

            <FormField label="Image URL" htmlFor="notice-image" error={fieldErrors.imageUrl} helpText="HTTPS URL for attached banner/flyer.">
              <Input
                id="notice-image"
                type="url"
                value={values.imageUrl}
                onChange={(e) => handleFieldChange("imageUrl", e.target.value)}
                placeholder="https://..."
                hasError={Boolean(fieldErrors.imageUrl)}
              />
            </FormField>

            <FormField label="Video URL" htmlFor="notice-video" error={fieldErrors.videoUrl} helpText="YouTube URL (watch/shorts) or direct .mp4 link.">
              <Input
                id="notice-video"
                type="url"
                value={values.videoUrl}
                onChange={(e) => handleFieldChange("videoUrl", e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                hasError={Boolean(fieldErrors.videoUrl)}
              />
            </FormField>

            <div className="pt-2 border-t border-[var(--admin-border-subtle)] space-y-3">
              <Switch
                checked={values.isPinned}
                onChange={(checked) => handleFieldChange("isPinned", checked)}
                label="Pin to top of feed"
                description="Keeps this notice pinned above newer posts."
              />
              <Switch
                checked={values.isPublished}
                onChange={(checked) => handleFieldChange("isPublished", checked)}
                label="Publish immediately"
                description="Make visible on public Notice Board feed."
              />
            </div>
          </form>

          {/* Right: Live Preview using Public Notice Board Components */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--admin-text-main)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
                <span>Public Notice Board Preview</span>
              </span>
              <Badge variant={values.isPublished ? "success" : "default"} size="sm">
                {values.isPublished ? "Published" : "Draft"}
              </Badge>
            </div>

            {/* If Story preview */}
            {values.type === "story" ? (
              <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 text-center space-y-4">
                <p className="text-[11px] font-semibold text-[var(--admin-text-subtle)]">
                  Story Circular Bubble & Overlay Preview
                </p>

                {/* Circular thumbnail representation */}
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 shadow-md flex items-center justify-center">
                    <div className="w-full h-full rounded-full overflow-hidden bg-white border border-white relative flex items-center justify-center">
                      {values.imageUrl ? (
                        <Image
                          src={values.imageUrl}
                          alt={values.title}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <Image
                          src="/updatedsitelogo.png"
                          alt="BBA Easy Notes"
                          fill
                          className="object-contain p-1"
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="max-w-xs mx-auto">
                  <p className="text-xs font-bold text-[var(--admin-text-main)] truncate">
                    {values.title || "Story Headline"}
                  </p>
                  <p className="text-[11px] text-[var(--admin-text-subtle)] mt-1 line-clamp-3">
                    {values.body || "Story caption text will appear when students open the circle."}
                  </p>
                </div>

                {values.videoUrl && (
                  <div className="pt-2">
                    <NoticeVideoPlayer
                      videoUrl={values.videoUrl}
                      title={values.title}
                      isStory={true}
                    />
                  </div>
                )}
              </div>
            ) : (
              /* If Post (Notice) preview */
              <div className="rounded-[var(--admin-radius-card)] border border-slate-200 bg-white p-4 shadow-sm text-left space-y-3">
                {/* Post Header: Avatar, Verified Name, Date, Pinned Label */}
                <div className="flex items-center gap-2.5">
                  <div className="relative w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 shrink-0">
                    <div className="relative w-full h-full rounded-full overflow-hidden bg-white border border-white">
                      <Image
                        src="/updatedsitelogo.png"
                        alt="BBA Easy Notes"
                        fill
                        className="object-contain p-0.5"
                      />
                    </div>
                  </div>

                  <div className="min-w-0 flex flex-col">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[13px] font-extrabold text-slate-900 tracking-tight">
                        bbaeasynotes
                      </span>
                      <svg
                        className="w-3.5 h-3.5 text-blue-500 shrink-0"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-label="Verified official account"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {values.isPinned && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold uppercase">
                          Pinned
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {values.isPublished ? "Today" : "Draft (Not published)"}
                    </span>
                  </div>
                </div>

                {/* Notice Title & Plain Text Body Caption */}
                <div className="space-y-1">
                  <h4 className="text-[13.5px] font-bold text-slate-900 leading-snug">
                    {values.title || "Announcement headline will appear here"}
                  </h4>
                  {values.body && (
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line break-words">
                      {values.body}
                    </p>
                  )}
                </div>

                {/* Image (Safe URL only, graceful preview using NoticeImage) */}
                {values.imageUrl && isValidAdminHttpUrl(values.imageUrl) && (
                  <NoticeImage
                    imageUrl={values.imageUrl}
                    title={values.title}
                  />
                )}

                {/* Video (Strict YouTube embed on click or direct video) */}
                {values.videoUrl && isValidAdminHttpUrl(values.videoUrl) && (
                  <NoticeVideoPlayer
                    videoUrl={values.videoUrl}
                    title={values.title}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </Drawer>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
            Notices & Highlights
          </h1>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Broadcast official examination alerts, semester schedules, and story highlights.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openCreateDrawer("story")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] text-xs font-bold hover:bg-[var(--admin-bg-subtle)] shadow-xs transition-colors shrink-0 cursor-pointer"
          >
            <Film className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
            <span>New Story</span>
          </button>
          <button
            type="button"
            onClick={() => openCreateDrawer("notice")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--admin-radius-input)] bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Notice</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[var(--admin-text-subtle)] uppercase tracking-wider">Total Notices</p>
            <p className="text-xl font-extrabold text-[var(--admin-text-main)] mt-0.5">{meta?.total ?? notices.length}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[var(--admin-text-subtle)] uppercase tracking-wider">Live Published</p>
            <p className="text-xl font-extrabold text-[var(--admin-text-main)] mt-0.5">{notices.filter((n) => n.isPublished).length}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Pin className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[var(--admin-text-subtle)] uppercase tracking-wider">Pinned Alerts</p>
            <p className="text-xl font-extrabold text-[var(--admin-text-main)] mt-0.5">{notices.filter((n) => n.isPinned).length}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[var(--admin-text-subtle)] uppercase tracking-wider">Visual Stories</p>
            <p className="text-xl font-extrabold text-[var(--admin-text-main)] mt-0.5">{notices.filter((n) => n.type === "story").length}</p>
          </div>
        </div>
      </div>

      {/* Quick Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { label: "All Notices", type: "", status: "", count: meta?.total ?? notices.length },
          { label: "Feed Posts", type: "notice", status: "", count: notices.filter((n) => n.type !== "story").length },
          { label: "Stories", type: "story", status: "", count: notices.filter((n) => n.type === "story").length },
          { label: "Published", type: "", status: "published", count: notices.filter((n) => n.isPublished).length },
          { label: "Drafts", type: "", status: "draft", count: notices.filter((n) => !n.isPublished).length },
        ].map((tab) => {
          const isActive = tab.type === typeFilter && tab.status === statusFilter;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setTypeFilter(tab.type);
                setStatusFilter(tab.status);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-orange-600 text-white shadow-xs"
                  : "bg-[var(--admin-bg-surface)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isActive ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchValue={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setPage(1);
        }}
        searchPlaceholder="Search notice title or message text..."
        filters={filterChips}
        onReset={() => {
          setTypeFilter("");
          setStatusFilter("");
          setSearchQuery("");
          setPage(1);
        }}
      />

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={notices}
        loading={loading}
        error={error}
        onRetry={() => setReloadTick((t) => t + 1)}
        pagination={{
          page,
          pageSize,
          total: meta?.total ?? notices.length,
          totalPages: meta?.totalPages ?? Math.max(1, Math.ceil((meta?.total ?? notices.length) / pageSize)),
          onPageChange: setPage,
          onPageSizeChange: (s) => {
            setPageSize(s);
            setPage(1);
          },
        }}
        emptyState={
          <div className="py-14 px-4 text-center max-w-md mx-auto space-y-4">
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500/15 via-rose-500/15 to-purple-500/15 border border-rose-500/20 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center shadow-xs">
              <Bell className="w-8 h-8 text-amber-600 dark:text-amber-400" />
              <Sparkles className="w-4 h-4 text-rose-500 absolute -top-1 -right-1" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--admin-text-main)]">
                {searchQuery || typeFilter || statusFilter
                  ? "No matching announcements"
                  : "No announcements posted yet"}
              </h3>
              <p className="text-xs text-[var(--admin-text-subtle)] mt-1 leading-relaxed">
                {searchQuery || typeFilter || statusFilter
                  ? "No posts or stories match the selected filter. Try clearing filters or searching for another keyword."
                  : "Publish examination routines, semester results, and campus updates, or post 24-hour visual stories for BBA students."}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
              {searchQuery || typeFilter || statusFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setTypeFilter("");
                    setStatusFilter("");
                    setSearchQuery("");
                    setPage(1);
                  }}
                  className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-xs font-semibold text-[var(--admin-text-main)] cursor-pointer"
                >
                  Reset Filters
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openCreateDrawer("notice")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Notice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreateDrawer("story")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] text-xs font-bold hover:bg-[var(--admin-bg-subtle)] shadow-xs cursor-pointer"
                  >
                    <Film className="w-3.5 h-3.5 text-rose-500" />
                    <span>Post Story</span>
                  </button>
                </>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
}
