"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  X,
  Edit,
  ExternalLink,
  Trash2,
  Upload,
  RotateCw,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  FileQuestion,
  Layers,
  Save,
  Plus,
} from "lucide-react";
import Modal from "@/components/admin/ui/Modal";
import Badge from "@/components/admin/ui/Badge";
import Switch from "@/components/admin/ui/Switch";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { useToast } from "@/components/admin/Toast";
import {
  getAdminPaper,
  updateAdminPaper,
  deleteAdminPaper,
  deleteAdminPaperPage,
  reorderAdminPaperPages,
  uploadAdminPaperPages,
} from "@/lib/adminApi";
import { formatBytes, getPaperPublicUrl, formatPaperDate } from "./papersUtils";

export default function PaperEditModal({
  paper: initialPaper,
  isOpen,
  onClose,
  onSuccess,
}) {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState("details"); // 'details' | 'pages' | 'danger'
  const [paper, setPaper] = useState(initialPaper);
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [label, setLabel] = useState("");
  const [year, setYear] = useState("");
  const [category, setCategory] = useState("past");
  const [isPublished, setIsPublished] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // Pages state
  const [pages, setPages] = useState([]);
  const [hasReordered, setHasReordered] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  // Add pages state
  const [newFiles, setNewFiles] = useState([]); // [{ id, file, name, size, previewUrl, rotate, isLandscape }]
  const [uploadingPages, setUploadingPages] = useState(false);
  const [addPagesError, setAddPagesError] = useState("");
  const newFileInputRef = useRef(null);

  // Page deletion dialog
  const [deletePageTarget, setDeletePageTarget] = useState(null);
  const [deletingPage, setDeletingPage] = useState(false);

  // Paper deletion dialog
  const [deletePaperOpen, setDeletePaperOpen] = useState(false);
  const [deletingPaper, setDeletingPaper] = useState(false);

  // Sync state when modal opens or paper changes
  useEffect(() => {
    if (isOpen && initialPaper) {
      setPaper(initialPaper);
      setLabel(initialPaper.label || "");
      setYear(initialPaper.year ? String(initialPaper.year) : "");
      setCategory(initialPaper.category || "past");
      setIsPublished(Boolean(initialPaper.isPublished));
      setActiveTab("details");
      setFieldErrors({});
      setHasReordered(false);
      setNewFiles([]);
      setAddPagesError("");

      // Fetch fresh detail with full pages list
      fetchFullPaper(initialPaper.id);
    }
  }, [isOpen, initialPaper]);

  const fetchFullPaper = async (id) => {
    setLoading(true);
    try {
      const res = await getAdminPaper(id);
      if (res.data) {
        setPaper(res.data);
        setPages(res.data.pages || []);
      }
    } catch (err) {
      toast.error("Failed to load paper details.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================================================
  // Tab 1: Details Update
  // =========================================================================
  const handleSaveDetails = async (e) => {
    e?.preventDefault();
    const errors = {};
    if (!label.trim()) errors.label = "Label is required";
    else if (label.trim().length > 60) errors.label = "Label must be at most 60 characters";

    if (year) {
      const y = Number(year);
      if (isNaN(y) || y < 1900 || y > 2200) {
        errors.year = "Year must be between 1900 and 2200";
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSavingDetails(true);
    setFieldErrors({});
    try {
      const res = await updateAdminPaper(paper.id, {
        label: label.trim(),
        year: year ? Number(year) : null,
        category,
        isPublished,
      });

      if (res.error) {
        toast.error(res.error || "Failed to update paper details.");
      } else {
        toast.success("Paper details updated successfully.");
        setPaper((prev) => ({ ...prev, ...res.data, isPublished }));
        onSuccess?.();
      }
    } catch (err) {
      toast.error(err.message || "Failed to update paper details.");
    } finally {
      setSavingDetails(false);
    }
  };

  // =========================================================================
  // Tab 2: Pages Reordering, Deletion, Addition
  // =========================================================================
  const movePage = (index, targetIndex) => {
    if (targetIndex < 0 || targetIndex >= pages.length) return;
    const copy = [...pages];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    setPages(copy);
    setHasReordered(true);
  };

  const handleSaveOrder = async () => {
    if (!hasReordered || savingOrder) return;
    setSavingOrder(true);
    try {
      const pageIds = pages.map((p) => p.id);
      const res = await reorderAdminPaperPages(paper.id, pageIds);
      if (res.error) {
        toast.error(res.error || "Failed to save page order.");
      } else {
        toast.success("Page order saved successfully.");
        setHasReordered(false);
        fetchFullPaper(paper.id);
        onSuccess?.();
      }
    } catch (err) {
      toast.error(err.message || "Failed to reorder pages.");
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDeletePageConfirm = async () => {
    if (!deletePageTarget || deletingPage) return;
    setDeletingPage(true);
    try {
      const res = await deleteAdminPaperPage(paper.id, deletePageTarget.id);
      if (res.error) {
        toast.error(res.error || "Failed to delete page.");
      } else {
        toast.success(`Page ${deletePageTarget.pageNumber} deleted.`);
        setDeletePageTarget(null);
        fetchFullPaper(paper.id);
        onSuccess?.();
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete page.");
    } finally {
      setDeletingPage(false);
    }
  };

  // Add more pages
  const handleAddNewFiles = (fileList) => {
    setAddPagesError("");
    const newItems = [];
    const errors = [];

    Array.from(fileList || []).forEach((f) => {
      const ext = f.name.toLowerCase().split(".").pop();
      if (ext === "pdf" || f.type === "application/pdf") {
        errors.push(`"${f.name}" is a PDF. PDFs are not supported.`);
        return;
      }
      if (ext === "heic" || ext === "heif") {
        errors.push(`"${f.name}" is a HEIC photo. HEIC is not supported.`);
        return;
      }
      if (f.size > 8 * 1024 * 1024) {
        errors.push(`"${f.name}" exceeds 8 MB size limit.`);
        return;
      }

      const previewUrl = URL.createObjectURL(f);
      const item = {
        id: crypto.randomUUID(),
        file: f,
        name: f.name,
        size: f.size,
        previewUrl,
        rotate: 0,
        isLandscape: false,
      };

      const img = new window.Image();
      img.onload = () => {
        if (img.naturalWidth > img.naturalHeight) {
          setNewFiles((prev) =>
            prev.map((it) => (it.id === item.id ? { ...it, isLandscape: true } : it))
          );
        }
      };
      img.src = previewUrl;

      newItems.push(item);
    });

    if (errors.length > 0) setAddPagesError(errors.join(" "));
    if (newItems.length > 0) setNewFiles((prev) => [...prev, ...newItems]);
    if (newFileInputRef.current) newFileInputRef.current.value = "";
  };

  const handleUploadNewPages = async () => {
    if (newFiles.length === 0 || uploadingPages) return;
    if (newFiles.length > 12) {
      setAddPagesError("Please upload at most 12 files at a time.");
      return;
    }

    setUploadingPages(true);
    setAddPagesError("");

    try {
      const formData = new FormData();
      let anyLandscape = false;

      newFiles.forEach((it) => {
        formData.append("files", it.file, it.name);
        formData.append("rotates", String(it.rotate || 0));
        const effectiveLandscape =
          it.rotate % 180 === 0 ? it.isLandscape : !it.isLandscape;
        if (effectiveLandscape) anyLandscape = true;
      });

      if (anyLandscape) formData.append("force", "true");

      const res = await uploadAdminPaperPages(paper.id, formData);
      if (res.error) {
        setAddPagesError(res.error);
        toast.error(res.error || "Failed to append pages.");
      } else {
        toast.success(`${newFiles.length} pages added and watermarked.`);
        newFiles.forEach((it) => URL.revokeObjectURL(it.previewUrl));
        setNewFiles([]);
        fetchFullPaper(paper.id);
        onSuccess?.();
      }
    } catch (err) {
      setAddPagesError(err.message || "Failed to append pages.");
      toast.error(err.message || "Upload failed.");
    } finally {
      setUploadingPages(false);
    }
  };

  // =========================================================================
  // Tab 3: Danger Zone / Delete Paper
  // =========================================================================
  const handleDeletePaperConfirm = async () => {
    if (deletingPaper) return;
    setDeletingPaper(true);
    try {
      const res = await deleteAdminPaper(paper.id);
      if (res.error) {
        toast.error(res.error || "Failed to delete question paper.");
      } else {
        toast.success(`Question paper "${paper.label}" deleted.`);
        setDeletePaperOpen(false);
        onSuccess?.();
        onClose();
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete question paper.");
    } finally {
      setDeletingPaper(false);
    }
  };

  const publicUrl = getPaperPublicUrl(paper);

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="lg"
        title={
          <div className="flex items-center gap-2">
            <FileQuestion className="w-5 h-5 text-[var(--admin-primary)]" />
            <span>Edit Question Paper</span>
          </div>
        }
        description={`Subject: ${paper?.subject?.name || "—"} (${paper?.subject?.university?.name || "TU"})`}
      >
        <div className="space-y-5">
          {/* Tabs Navigation */}
          <div className="flex items-center gap-1 border-b border-[var(--admin-border)] pb-2 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("details")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${activeTab === "details" ? "bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)]" : "text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"}`}
            >
              Paper Metadata
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pages")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${activeTab === "pages" ? "bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)]" : "text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"}`}
            >
              <span>Manage Pages</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[var(--admin-bg-subtle)]">
                {pages.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("danger")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 ${activeTab === "danger" ? "bg-rose-100 dark:bg-rose-950/60 font-bold" : ""}`}
            >
              Danger Zone
            </button>
          </div>

          {/* =============================================================== */}
          {/* TAB 1: Paper Metadata */}
          {/* =============================================================== */}
          {activeTab === "details" && (
            <form onSubmit={handleSaveDetails} className="space-y-4">
              {/* Category radio */}
              <div>
                <label className="block text-xs font-semibold text-[var(--admin-text-main)] mb-1.5">
                  Category
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCategory("past")}
                    className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer transition-all ${category === "past" ? "border-[var(--admin-primary)] bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)] font-semibold" : "border-[var(--admin-border)] text-[var(--admin-text-muted)]"}`}
                  >
                    Past Exam Paper
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategory("model")}
                    className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer transition-all ${category === "model" ? "border-[var(--admin-primary)] bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)] font-semibold" : "border-[var(--admin-border)] text-[var(--admin-text-muted)]"}`}
                  >
                    Model Question Paper
                  </button>
                </div>
              </div>

              {/* Label */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[var(--admin-text-main)]">
                    Label <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] text-[var(--admin-text-subtle)]">{label.length}/60</span>
                </div>
                <input
                  type="text"
                  maxLength={60}
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className={`w-full px-3 py-2 rounded-[var(--admin-radius-input)] border bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] ${fieldErrors.label ? "border-rose-400" : "border-[var(--admin-border)]"}`}
                />
                {fieldErrors.label && <p className="mt-1 text-xs text-rose-500">{fieldErrors.label}</p>}
              </div>

              {/* Year */}
              <div>
                <label className="block text-xs font-semibold text-[var(--admin-text-main)] mb-1.5">
                  Year <span className="text-[var(--admin-text-subtle)] font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  min={1900}
                  max={2200}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className={`w-full max-w-xs px-3 py-2 rounded-[var(--admin-radius-input)] border bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] ${fieldErrors.year ? "border-rose-400" : "border-[var(--admin-border)]"}`}
                />
                {fieldErrors.year && <p className="mt-1 text-xs text-rose-500">{fieldErrors.year}</p>}
              </div>

              {/* Published Switch */}
              <div className="p-3.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-bg-subtle)] flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[var(--admin-text-main)]">Published Status</h4>
                  <p className="text-[11px] text-[var(--admin-text-subtle)]">
                    When active, this question paper is visible to students on the public site.
                  </p>
                </div>
                <Switch
                  checked={isPublished}
                  onChange={(val) => setIsPublished(val)}
                  ariaLabel="Toggle publication status"
                />
              </div>

              {/* View on Site link if published */}
              {isPublished && publicUrl && (
                <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>This paper is live on the public site.</span>
                  </div>
                  <Link
                    href={publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold underline hover:opacity-80"
                  >
                    <span>View on site</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--admin-border)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingDetails}
                  className="px-5 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:bg-[var(--admin-primary)]/90 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                >
                  {savingDetails ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Metadata</span>
                </button>
              </div>
            </form>
          )}

          {/* =============================================================== */}
          {/* TAB 2: Manage Pages */}
          {/* =============================================================== */}
          {activeTab === "pages" && (
            <div className="space-y-5">
              {/* Note about wrongly rotated pages */}
              <div className="p-3 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-subtle)] text-xs text-[var(--admin-text-subtle)] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[var(--admin-primary)] shrink-0 mt-0.5" />
                <span>
                  <strong>Page Management:</strong> You can reorder, add, or delete pages. To fix a wrongly rotated page, delete it and upload it again with the correct 90° rotation.
                </span>
              </div>

              {/* Save Order Action Bar if modified */}
              {hasReordered && (
                <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/40 flex items-center justify-between text-xs text-amber-800 dark:text-amber-200">
                  <span>Page sequence has changed. Save changes to update database.</span>
                  <button
                    type="button"
                    onClick={handleSaveOrder}
                    disabled={savingOrder}
                    className="px-3 py-1.5 rounded bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer flex items-center gap-1"
                  >
                    {savingOrder ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                    <span>Save Order</span>
                  </button>
                </div>
              )}

              {/* Existing Pages List */}
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {pages.length > 0 ? (
                  pages.map((p, idx) => (
                    <div
                      key={p.id}
                      className="p-2.5 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        {/* Page thumbnail */}
                        <div className="w-10 h-14 rounded bg-slate-100 dark:bg-slate-900 border border-[var(--admin-border)] overflow-hidden shrink-0">
                          <img
                            src={p.url}
                            alt={`Page ${p.pageNumber}`}
                            className="w-full h-full object-contain"
                            loading="lazy"
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[var(--admin-text-main)]">Page {idx + 1}</span>
                            <Badge variant="neutral" size="sm">
                              {p.width}×{p.height}
                            </Badge>
                          </div>
                          <span className="text-[11px] text-[var(--admin-text-subtle)]">
                            {formatBytes(p.bytes)} • Watermarked WebP
                          </span>
                        </div>
                      </div>

                      {/* Reorder and Delete Controls */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => movePage(idx, idx - 1)}
                          disabled={idx === 0}
                          title="Move Up"
                          aria-label={`Move Page ${idx + 1} up`}
                          className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] disabled:opacity-20 cursor-pointer"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePage(idx, idx + 1)}
                          disabled={idx === pages.length - 1}
                          title="Move Down"
                          aria-label={`Move Page ${idx + 1} down`}
                          className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] disabled:opacity-20 cursor-pointer"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletePageTarget(p)}
                          title="Delete Page"
                          aria-label={`Delete Page ${idx + 1}`}
                          className="p-1.5 rounded hover:bg-rose-100 text-rose-500 hover:text-rose-700 cursor-pointer ml-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-6 text-xs text-[var(--admin-text-subtle)]">
                    This paper currently has no pages.
                  </p>
                )}
              </div>

              {/* Add Pages Section */}
              <div className="pt-4 border-t border-[var(--admin-border)] space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[var(--admin-text-main)]">Add More Pages</h4>
                  <button
                    type="button"
                    onClick={() => newFileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-xs font-semibold text-[var(--admin-text-main)] cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Choose Images</span>
                  </button>
                  <input
                    ref={newFileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleAddNewFiles(e.target.files)}
                  />
                </div>

                {addPagesError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{addPagesError}</p>
                )}

                {/* Staged new pages */}
                {newFiles.length > 0 && (
                  <div className="p-3 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-subtle)] space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--admin-text-main)]">
                        {newFiles.length} new {newFiles.length === 1 ? "page" : "pages"} staged
                      </span>
                      <button
                        type="button"
                        onClick={handleUploadNewPages}
                        disabled={uploadingPages}
                        className="px-3 py-1.5 rounded bg-[var(--admin-primary)] text-white text-xs font-bold hover:bg-[var(--admin-primary)]/90 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {uploadingPages ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>Upload & Append</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {newFiles.map((item, idx) => (
                        <div key={item.id} className="p-1.5 rounded bg-white dark:bg-slate-900 border border-[var(--admin-border)] text-[10px]">
                          <div className="relative aspect-3/4 bg-slate-100 dark:bg-slate-950 rounded overflow-hidden mb-1 flex items-center justify-center">
                            <img
                              src={item.previewUrl}
                              alt={item.name}
                              className="max-h-full max-w-full object-contain"
                              style={{ transform: `rotate(${item.rotate}deg)` }}
                            />
                            {item.rotate > 0 && (
                              <span className="absolute bottom-1 right-1 px-1 rounded bg-black/60 text-white text-[8px]">
                                {item.rotate}°
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="truncate max-w-[50px]">{item.name}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setNewFiles((prev) =>
                                  prev.map((x) => (x.id === item.id ? { ...x, rotate: (x.rotate + 90) % 360 } : x))
                                );
                              }}
                              title="Rotate 90°"
                              className="p-0.5 rounded hover:bg-[var(--admin-bg-subtle)]"
                            >
                              <RotateCw className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 3: Danger Zone */}
          {/* =============================================================== */}
          {activeTab === "danger" && (
            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-900/50 dark:bg-rose-950/30 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                    Delete Question Paper
                  </h4>
                  <p className="text-xs text-rose-700 dark:text-rose-300 mt-1">
                    Permanently delete &ldquo;{paper?.label}&rdquo; and purge all its processed WebP pages and thumbnails from the server disk. This action is irreversible.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setDeletePaperOpen(true)}
                  className="px-4 py-2 rounded-[var(--admin-radius-input)] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete This Paper</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Confirmation Dialog: Delete Single Page */}
      <ConfirmDialog
        isOpen={Boolean(deletePageTarget)}
        onClose={() => setDeletePageTarget(null)}
        onConfirm={handleDeletePageConfirm}
        title="Delete Page?"
        message={`Are you sure you want to delete Page ${deletePageTarget?.pageNumber}? To fix a wrongly rotated page, delete it and upload it again with the correct rotation.`}
        confirmText="Delete Page"
        danger={true}
        loading={deletingPage}
      />

      {/* Type-to-Confirm Dialog: Delete Whole Paper */}
      <ConfirmDialog
        isOpen={deletePaperOpen}
        onClose={() => setDeletePaperOpen(false)}
        onConfirm={handleDeletePaperConfirm}
        title={`Delete "${paper?.label}"?`}
        message="This will permanently delete this question paper and remove all its processed images from the server. Type the paper label below to confirm."
        confirmKeyword={paper?.label || "DELETE"}
        confirmText="Delete Paper"
        danger={true}
        loading={deletingPaper}
      />
    </>
  );
}
