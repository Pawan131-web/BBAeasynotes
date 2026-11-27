"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import {
  X,
  Upload,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  FileQuestion,
  Loader2,
  Trash2,
  Search,
  Sparkles,
  ArrowRight,
  FileText,
} from "lucide-react";
import Modal from "@/components/admin/ui/Modal";
import Badge from "@/components/admin/ui/Badge";
import { useToast } from "@/components/admin/Toast";
import {
  createAdminPaper,
  uploadAdminPaperPages,
  getAdminPaper,
  updateAdminPaper,
} from "@/lib/adminApi";
import { formatBytes, naturalSortFiles } from "./papersUtils";

const BATCH_SIZE = 12;

export default function PaperWizardModal({
  isOpen,
  onClose,
  subjects = [],
  existingPapers = [],
  onSuccess,
}) {
  const toast = useToast();

  const [step, setStep] = useState(1);

  // Step 1: Metadata
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [category, setCategory] = useState("past");
  const [label, setLabel] = useState("");
  const [year, setYear] = useState("");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Step 2: Chosen Files
  // items: [{ id, file, name, size, previewUrl, rotate, isLandscape }]
  const [fileItems, setFileItems] = useState([]);
  const [fileError, setFileError] = useState("");
  const [draggedIdx, setDraggedIdx] = useState(null);
  const fileInputRef = useRef(null);

  // Step 3: Upload & Verification
  const [uploading, setUploading] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [createdPaper, setCreatedPaper] = useState(null);
  const [processedPages, setProcessedPages] = useState([]);
  const [publishing, setPublishing] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedSubjectId("");
      setCategory("past");
      setLabel("");
      setYear("");
      setSubjectSearch("");
      setFieldErrors({});
      setFileItems([]);
      setFileError("");
      setUploading(false);
      setUploadStatusText("");
      setUploadError("");
      setCreatedPaper(null);
      setProcessedPages([]);
      setPublishing(false);
    } else {
      // Cleanup preview URLs
      fileItems.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    }
  }, [isOpen]);

  // Grouped & filtered subjects for searchable picker
  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    return subjects.filter((s) => {
      if (!q) return true;
      const name = (s.name || "").toLowerCase();
      const code = (s.courseCode || "").toLowerCase();
      const uni = (s.university?.name || s.university?.shortName || "").toLowerCase();
      return name.includes(q) || code.includes(q) || uni.includes(q);
    });
  }, [subjects, subjectSearch]);

  const groupedSubjects = useMemo(() => {
    const groups = {};
    for (let i = 1; i <= 8; i++) groups[i] = [];
    filteredSubjects.forEach((sub) => {
      const sem = sub.semester || 1;
      if (!groups[sem]) groups[sem] = [];
      groups[sem].push(sub);
    });
    return groups;
  }, [filteredSubjects]);

  // Duplicate check
  const duplicateWarning = useMemo(() => {
    if (!selectedSubjectId || !label.trim()) return false;
    const normLabel = label.trim().toLowerCase();
    const subId = Number(selectedSubjectId);
    return existingPapers.some(
      (p) =>
        p.subjectId === subId &&
        p.category === category &&
        (p.label || "").trim().toLowerCase() === normLabel
    );
  }, [selectedSubjectId, category, label, existingPapers]);

  // Handle file addition with strict rejection of PDF, HEIC, and >8MB
  const handleAddFiles = (selectedFiles) => {
    setFileError("");
    const newItems = [];
    const errors = [];

    const fileList = Array.from(selectedFiles || []);
    if (fileList.length === 0) return;

    for (const f of fileList) {
      const ext = f.name.toLowerCase().split(".").pop();
      const mime = (f.type || "").toLowerCase();

      // Check for PDF
      if (ext === "pdf" || mime.includes("pdf")) {
        errors.push(`"${f.name}" is a PDF. PDFs are not supported — please select JPG, PNG, or WebP images.`);
        continue;
      }

      // Check for HEIC/HEIF
      if (ext === "heic" || ext === "heif" || mime.includes("heic") || mime.includes("heif")) {
        errors.push(`"${f.name}" is a HEIC photo. HEIC is not supported — please export as JPG or PNG.`);
        continue;
      }

      // Check for supported formats
      const isSupported = ["jpg", "jpeg", "png", "webp"].includes(ext) || ["image/jpeg", "image/png", "image/webp"].includes(mime);
      if (!isSupported) {
        errors.push(`"${f.name}" format is not supported. Use JPG, PNG, or WebP only.`);
        continue;
      }

      // Check size (8 MB = 8 * 1024 * 1024 = 8,388,608 bytes)
      if (f.size > 8 * 1024 * 1024) {
        errors.push(`"${f.name}" (${formatBytes(f.size)}) exceeds the 8 MB maximum size limit.`);
        continue;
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

      // Probe natural orientation
      const img = new window.Image();
      img.onload = () => {
        if (img.naturalWidth > img.naturalHeight) {
          setFileItems((prev) =>
            prev.map((it) => (it.id === item.id ? { ...it, isLandscape: true } : it))
          );
        }
      };
      img.src = previewUrl;

      newItems.push(item);
    }

    if (errors.length > 0) {
      setFileError(errors.join(" "));
    }

    if (newItems.length > 0) {
      setFileItems((prev) => {
        const combined = [...prev, ...newItems];
        return naturalSortFiles(combined);
      });
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Reordering helpers
  const moveItem = (index, targetIndex) => {
    if (targetIndex < 0 || targetIndex >= fileItems.length) return;
    setFileItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const removeItem = (id) => {
    setFileItems((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((x) => x.id !== id);
    });
  };

  const rotateItem = (id) => {
    setFileItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const nextRotate = (it.rotate + 90) % 360;
        return { ...it, rotate: nextRotate };
      })
    );
  };

  // Drag-and-drop
  const handleDragStart = (e, index) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === dropIndex) return;
    moveItem(draggedIdx, dropIndex);
    setDraggedIdx(null);
  };

  // Step 1 Validation
  const validateStep1 = () => {
    const errors = {};
    if (!selectedSubjectId) errors.subjectId = "Please select a subject";
    if (!label.trim()) errors.label = "Label is required (e.g. 2078)";
    else if (label.trim().length > 60) errors.label = "Label must be at most 60 characters";

    if (year) {
      const y = Number(year);
      if (isNaN(y) || y < 1900 || y > 2200) {
        errors.year = "Year must be between 1900 and 2200";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Step navigation
  const handleGoToStep2 = () => {
    if (!validateStep1()) return;
    setStep(2);
  };

  const handleGoToStep3 = () => {
    if (fileItems.length === 0) {
      setFileError("Please choose at least one image file before proceeding.");
      return;
    }
    setStep(3);
  };

  // Step 3: Upload flow
  const handleStartUpload = async () => {
    setUploading(true);
    setUploadError("");
    setUploadStatusText("Creating question paper record...");

    try {
      // 1. Create Paper
      const paperRes = await createAdminPaper({
        subjectId: Number(selectedSubjectId),
        category,
        label: label.trim(),
        year: year ? Number(year) : null,
        isPublished: false,
      });

      if (paperRes.error || !paperRes.data?.id) {
        throw new Error(paperRes.error || "Failed to create question paper record.");
      }

      const paper = paperRes.data;
      setCreatedPaper(paper);

      // 2. Upload Pages in batches of at most 12
      const totalFiles = fileItems.length;
      const totalBatches = Math.ceil(totalFiles / BATCH_SIZE);

      for (let b = 0; b < totalBatches; b++) {
        const start = b * BATCH_SIZE;
        const end = Math.min(start + BATCH_SIZE, totalFiles);
        const batchItems = fileItems.slice(start, end);

        setUploadStatusText(
          `Uploading and watermarking batch ${b + 1} of ${totalBatches} (${start + 1}–${end} of ${totalFiles} pages)...`
        );

        const formData = new FormData();
        let anyLandscape = false;

        batchItems.forEach((it) => {
          formData.append("files", it.file, it.name);
          formData.append("rotates", String(it.rotate || 0));

          // Check effective orientation after rotation
          const effectiveLandscape =
            it.rotate % 180 === 0 ? it.isLandscape : !it.isLandscape;
          if (effectiveLandscape) anyLandscape = true;
        });

        if (anyLandscape) {
          formData.append("force", "true");
        }

        const uploadRes = await uploadAdminPaperPages(paper.id, formData);
        if (uploadRes.error) {
          throw new Error(
            `Failed on batch ${b + 1}: ${uploadRes.error}. Your paper was saved as a draft with ${start} pages.`
          );
        }
      }

      // 3. Fetch final processed paper with pages from server
      setUploadStatusText("Finalizing and retrieving watermarked pages...");
      const finalRes = await getAdminPaper(paper.id);
      if (finalRes.data) {
        setCreatedPaper(finalRes.data);
        setProcessedPages(finalRes.data.pages || []);
      }

      setUploadStatusText("Processing complete! Review the watermarked pages below.");
      toast.success("Pages uploaded, resized, and watermarked successfully!");
    } catch (err) {
      setUploadError(err.message || "An unexpected error occurred during upload.");
      toast.error(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  // Final Action: Publish Now
  const handlePublishNow = async () => {
    if (!createdPaper?.id) return;
    setPublishing(true);
    try {
      const res = await updateAdminPaper(createdPaper.id, { isPublished: true });
      if (res.error) {
        toast.error(res.error || "Failed to publish paper.");
      } else {
        toast.success(`"${createdPaper.label}" published successfully.`);
        onSuccess?.();
        onClose();
      }
    } catch (err) {
      toast.error(err.message || "Failed to publish paper.");
    } finally {
      setPublishing(false);
    }
  };

  // Final Action: Keep as Draft
  const handleKeepDraft = () => {
    toast.info(`"${createdPaper?.label || label}" saved as draft.`);
    onSuccess?.();
    onClose();
  };

  const selectedSubject = subjects.find((s) => String(s.id) === String(selectedSubjectId));

  return (
    <Modal
      isOpen={isOpen}
      onClose={uploading ? () => {} : onClose}
      size="xl"
      title={
        <div className="flex items-center gap-2">
          <FileQuestion className="w-5 h-5 text-[var(--admin-primary)]" />
          <span>Add Question Paper</span>
        </div>
      }
      description="Create, watermark, and organize past questions or model papers."
    >
      <div className="space-y-6">
        {/* Stepper Progress Header */}
        <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-4 text-xs">
          <div className={`flex items-center gap-2 font-semibold ${step === 1 ? "text-[var(--admin-primary)] font-bold" : step > 1 ? "text-[var(--admin-success-text)]" : "text-[var(--admin-text-subtle)]"}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 1 ? "bg-[var(--admin-primary)] text-white" : step > 1 ? "bg-[var(--admin-success-subtle)] text-[var(--admin-success-text)] font-bold" : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)]"}`}>
              {step > 1 ? "✓" : "1"}
            </span>
            <span>1. Paper Details</span>
          </div>

          <div className="h-px w-8 sm:w-16 bg-[var(--admin-border)]" />

          <div className={`flex items-center gap-2 font-semibold ${step === 2 ? "text-[var(--admin-primary)] font-bold" : step > 2 ? "text-[var(--admin-success-text)]" : "text-[var(--admin-text-subtle)]"}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 2 ? "bg-[var(--admin-primary)] text-white" : step > 2 ? "bg-[var(--admin-success-subtle)] text-[var(--admin-success-text)] font-bold" : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)]"}`}>
              {step > 2 ? "✓" : "2"}
            </span>
            <span>2. Pick & Arrange Pages</span>
          </div>

          <div className="h-px w-8 sm:w-16 bg-[var(--admin-border)]" />

          <div className={`flex items-center gap-2 font-semibold ${step === 3 ? "text-[var(--admin-primary)] font-bold" : "text-[var(--admin-text-subtle)]"}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 3 ? "bg-[var(--admin-primary)] text-white" : "bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)]"}`}>
              3
            </span>
            <span>3. Watermark & Review</span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* STEP 1: Paper Details */}
        {/* ================================================================= */}
        {step === 1 && (
          <div className="space-y-5">
            {/* Subject Picker */}
            <div>
              <label className="block text-xs font-semibold text-[var(--admin-text-main)] mb-1.5">
                Subject <span className="text-rose-500">*</span>
              </label>

              {/* Subject Search / Filter Input */}
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--admin-text-subtle)] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter subjects by name or course code..."
                  value={subjectSearch}
                  onChange={(e) => setSubjectSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] placeholder-[var(--admin-text-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-accent)]"
                />
              </div>

              {/* Grouped Select */}
              <select
                value={selectedSubjectId}
                onChange={(e) => {
                  setSelectedSubjectId(e.target.value);
                  if (fieldErrors.subjectId) setFieldErrors((prev) => ({ ...prev, subjectId: null }));
                }}
                className={`w-full px-3 py-2 rounded-[var(--admin-radius-input)] border bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] ${fieldErrors.subjectId ? "border-rose-400" : "border-[var(--admin-border)]"}`}
              >
                <option value="">-- Choose Subject (Grouped by Semester) --</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
                  const subs = groupedSubjects[sem] || [];
                  if (subs.length === 0) return null;
                  return (
                    <optgroup key={sem} label={`Semester ${sem} (${subs.length} subjects)`}>
                      {subs.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name} {sub.courseCode ? `(${sub.courseCode})` : ""} — {sub.university?.shortName || sub.university?.name || "TU"}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
              {fieldErrors.subjectId && (
                <p className="mt-1 text-xs text-rose-500">{fieldErrors.subjectId}</p>
              )}
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-xs font-semibold text-[var(--admin-text-main)] mb-1.5">
                Category <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCategory("past")}
                  className={`p-3 rounded-[var(--admin-radius-card)] border text-left cursor-pointer transition-all ${category === "past" ? "border-[var(--admin-primary)] bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)] shadow-xs" : "border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg-subtle)]"}`}
                >
                  <div className="font-semibold text-xs flex items-center justify-between">
                    <span>Past Question Paper</span>
                    {category === "past" && <CheckCircle2 className="w-4 h-4 text-[var(--admin-primary)]" />}
                  </div>
                  <p className="text-[11px] text-[var(--admin-text-subtle)] mt-1">
                    Official past exam papers from previous university examinations.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCategory("model")}
                  className={`p-3 rounded-[var(--admin-radius-card)] border text-left cursor-pointer transition-all ${category === "model" ? "border-[var(--admin-primary)] bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)] shadow-xs" : "border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg-subtle)]"}`}
                >
                  <div className="font-semibold text-xs flex items-center justify-between">
                    <span>Model Question Paper</span>
                    {category === "model" && <CheckCircle2 className="w-4 h-4 text-[var(--admin-primary)]" />}
                  </div>
                  <p className="text-[11px] text-[var(--admin-text-subtle)] mt-1">
                    University sample questions, practice papers, or curriculum models.
                  </p>
                </button>
              </div>
            </div>

            {/* Label input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[var(--admin-text-main)]">
                  Paper Label <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] text-[var(--admin-text-subtle)]">
                  {label.length}/60 characters
                </span>
              </div>
              <input
                type="text"
                placeholder='e.g. "2078", "2078 Chaitra", "2023 Fall", "Model 2024"'
                value={label}
                maxLength={60}
                onChange={(e) => {
                  setLabel(e.target.value);
                  if (fieldErrors.label) setFieldErrors((prev) => ({ ...prev, label: null }));
                }}
                className={`w-full px-3 py-2 rounded-[var(--admin-radius-input)] border bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] placeholder-[var(--admin-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] ${fieldErrors.label ? "border-rose-400" : "border-[var(--admin-border)]"}`}
              />
              <p className="mt-1 text-[11px] text-[var(--admin-text-subtle)]">
                💡 Hint: The exact text printed on the paper (e.g. &ldquo;2078&rdquo; or &ldquo;2078 Chaitra&rdquo;).
              </p>
              {fieldErrors.label && <p className="mt-1 text-xs text-rose-500">{fieldErrors.label}</p>}
            </div>

            {/* Year input (optional) */}
            <div>
              <label className="block text-xs font-semibold text-[var(--admin-text-main)] mb-1.5">
                Year <span className="text-[var(--admin-text-subtle)] font-normal">(Optional, for sorting)</span>
              </label>
              <input
                type="number"
                placeholder="e.g. 2024"
                min={1900}
                max={2200}
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  if (fieldErrors.year) setFieldErrors((prev) => ({ ...prev, year: null }));
                }}
                className={`w-full max-w-xs px-3 py-2 rounded-[var(--admin-radius-input)] border bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] placeholder-[var(--admin-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] ${fieldErrors.year ? "border-rose-400" : "border-[var(--admin-border)]"}`}
              />
              {fieldErrors.year && <p className="mt-1 text-xs text-rose-500">{fieldErrors.year}</p>}
            </div>

            {/* Duplicate warning banner */}
            {duplicateWarning && (
              <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Duplicate Warning: </span>
                  <span>A {category === "past" ? "past" : "model"} question paper for &ldquo;{selectedSubject?.name}&rdquo; with label &ldquo;{label}&rdquo; already exists. Submitting with the same label may conflict.</span>
                </div>
              </div>
            )}

            {/* Step 1 Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--admin-border)]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGoToStep2}
                disabled={!selectedSubjectId || !label.trim()}
                className="px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-semibold hover:bg-[var(--admin-primary)]/90 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
              >
                <span>Next: Choose Pages</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* STEP 2: Pick & Arrange Pages */}
        {/* ================================================================= */}
        {step === 2 && (
          <div className="space-y-5">
            {/* Paper Context Pill */}
            <div className="p-3 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-bold text-[var(--admin-text-main)]">{selectedSubject?.name}</span>
                <span className="text-[var(--admin-text-subtle)] mx-1.5">•</span>
                <span className="capitalize">{category} paper</span>
                <span className="text-[var(--admin-text-subtle)] mx-1.5">•</span>
                <span className="font-semibold text-[var(--admin-primary)]">&ldquo;{label}&rdquo;</span>
                {year && <span className="text-[var(--admin-text-subtle)] ml-1">({year})</span>}
              </div>
              <Badge variant={category === "past" ? "brand" : "new"} size="sm">
                Sem {selectedSubject?.semester}
              </Badge>
            </div>

            {/* Dropzone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleAddFiles(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-[var(--admin-border)] hover:border-[var(--admin-primary)] rounded-[var(--admin-radius-card)] p-6 text-center bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleAddFiles(e.target.files)}
              />
              <div className="flex flex-col items-center justify-center gap-2">
                <div className="p-3 rounded-full bg-[var(--admin-primary-subtle)] text-[var(--admin-primary)]">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <span className="font-bold text-[var(--admin-primary)]">Click to browse</span> or drag & drop paper page images
                </div>
                <p className="text-[11px] text-[var(--admin-text-subtle)] max-w-md">
                  Supports <strong>JPG, PNG, or WebP</strong> up to <strong>8 MB</strong> each. Start in natural page order.
                  <br />
                  <span className="text-rose-600 dark:text-rose-400 font-medium">PDFs and HEIC photos are not supported.</span>
                </p>
              </div>
            </div>

            {/* Error Message */}
            {fileError && (
              <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-900/50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-200 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{fileError}</span>
              </div>
            )}

            {/* File List Summary & Batch Notice */}
            {fileItems.length > 0 && (
              <div className="flex items-center justify-between text-xs text-[var(--admin-text-subtle)]">
                <span>
                  <strong>{fileItems.length}</strong> {fileItems.length === 1 ? "page" : "pages"} selected (Total: {formatBytes(fileItems.reduce((acc, f) => acc + f.size, 0))})
                </span>
                {fileItems.length > 12 && (
                  <span className="text-amber-600 dark:text-amber-400 font-medium">
                    Will be uploaded in {Math.ceil(fileItems.length / 12)} batches (max 12 per batch)
                  </span>
                )}
              </div>
            )}

            {/* Pages Grid */}
            {fileItems.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[380px] overflow-y-auto p-1">
                {fileItems.map((item, idx) => {
                  const effectiveLandscape =
                    item.rotate % 180 === 0 ? item.isLandscape : !item.isLandscape;

                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, idx)}
                      onDragOver={(e) => handleDragOver(e, idx)}
                      onDrop={(e) => handleDrop(e, idx)}
                      className={`relative rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] p-2 shadow-xs transition-all flex flex-col justify-between group ${draggedIdx === idx ? "opacity-40 border-dashed" : "hover:border-[var(--admin-primary)]"}`}
                    >
                      {/* Top Bar: Page Tag & Controls */}
                      <div className="flex items-center justify-between gap-1 mb-1.5 text-[11px]">
                        <span className="font-bold text-[var(--admin-text-main)] px-1.5 py-0.5 rounded bg-[var(--admin-bg-subtle)]">
                          Page {idx + 1}
                        </span>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(idx, idx - 1);
                            }}
                            disabled={idx === 0}
                            title="Move page left"
                            aria-label={`Move page ${idx + 1} left`}
                            className="p-1 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(idx, idx + 1);
                            }}
                            disabled={idx === fileItems.length - 1}
                            title="Move page right"
                            aria-label={`Move page ${idx + 1} right`}
                            className="p-1 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeItem(item.id);
                            }}
                            title="Remove page"
                            aria-label={`Remove page ${idx + 1}`}
                            className="p-1 rounded hover:bg-rose-100 text-rose-500 hover:text-rose-700 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Preview Image with CSS Rotation */}
                      <div className="relative w-full aspect-3/4 rounded bg-slate-100 dark:bg-slate-900 overflow-hidden flex items-center justify-center mb-2 border border-[var(--admin-border)]">
                        <img
                          src={item.previewUrl}
                          alt={`Page ${idx + 1}`}
                          className="max-w-full max-h-full object-contain transition-transform duration-300"
                          style={{ transform: `rotate(${item.rotate}deg)` }}
                        />

                        {/* Landscape Warning Chip */}
                        {effectiveLandscape && (
                          <div
                            title="Landscape detected: server portrait flattening will apply unless forced"
                            className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500 text-white shadow-xs flex items-center gap-1"
                          >
                            <AlertTriangle className="w-2.5 h-2.5" />
                            <span>Landscape</span>
                          </div>
                        )}

                        {/* Current Rotation Badge if rotated */}
                        {item.rotate > 0 && (
                          <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[var(--admin-primary)] text-white shadow-xs">
                            {item.rotate}°
                          </div>
                        )}
                      </div>

                      {/* Bottom Bar: Name, Size & Rotate Button */}
                      <div className="flex items-center justify-between gap-1 pt-1 border-t border-[var(--admin-border)] text-[10px]">
                        <span className="truncate text-[var(--admin-text-subtle)] max-w-[70px]" title={item.name}>
                          {item.name}
                        </span>
                        <span className="text-[var(--admin-text-subtle)]">
                          {formatBytes(item.size)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            rotateItem(item.id);
                          }}
                          title="Rotate 90° clockwise (applied before watermark)"
                          aria-label={`Rotate page ${idx + 1} 90 degrees`}
                          className="p-1 rounded bg-[var(--admin-bg-subtle)] hover:bg-[var(--admin-primary-subtle)] text-[var(--admin-text-main)] hover:text-[var(--admin-primary)] transition-colors cursor-pointer flex items-center gap-0.5 font-semibold"
                        >
                          <RotateCw className="w-3 h-3" />
                          <span>90°</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-[var(--admin-text-subtle)]">
                No pages chosen yet. Drop or select images above to arrange them.
              </div>
            )}

            {/* Step 2 Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-[var(--admin-border)]">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleGoToStep3}
                disabled={fileItems.length === 0}
                className="px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-semibold hover:bg-[var(--admin-primary)]/90 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
              >
                <span>Next: Review & Upload ({fileItems.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* STEP 3: Review, Batch Upload & Server Verification */}
        {/* ================================================================= */}
        {step === 3 && (
          <div className="space-y-5">
            {/* Header info */}
            <div className="p-4 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-bg-subtle)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-[var(--admin-text-subtle)]">Question Paper Summary</span>
                <Badge variant={category === "past" ? "brand" : "new"}>
                  {category === "past" ? "Past Examination" : "Model Paper"}
                </Badge>
              </div>
              <h3 className="text-base font-bold text-[var(--admin-text-main)]">
                {selectedSubject?.name} — {label} {year && `(${year})`}
              </h3>
              <p className="text-xs text-[var(--admin-text-subtle)]">
                University: {selectedSubject?.university?.name} • Semester {selectedSubject?.semester} • {fileItems.length} pages ready for automatic watermarking.
              </p>
            </div>

            {/* Upload in progress / not started / completed */}
            {!createdPaper && !uploading && !uploadError && (
              <div className="p-6 rounded-xl border border-dashed border-[var(--admin-border)] text-center space-y-3">
                <Sparkles className="w-8 h-8 text-[var(--admin-primary)] mx-auto animate-pulse" />
                <h4 className="text-sm font-bold text-[var(--admin-text-main)]">Ready for Automatic Server Processing</h4>
                <p className="text-xs text-[var(--admin-text-subtle)] max-w-md mx-auto">
                  When you click Start Upload, the server will create the paper, apply your EXIF & 90° rotations, watermark each page with the official site overlay, and compress pages to lightweight WebP.
                </p>
                <button
                  type="button"
                  onClick={handleStartUpload}
                  className="px-6 py-2.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:bg-[var(--admin-primary)]/90 transition-colors cursor-pointer shadow-sm"
                >
                  Start Upload & Processing ({fileItems.length} pages)
                </button>
              </div>
            )}

            {/* Uploading Spinner & Status */}
            {uploading && (
              <div className="p-8 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-center space-y-3">
                <Loader2 className="w-8 h-8 text-[var(--admin-primary)] animate-spin mx-auto" />
                <h4 className="text-sm font-bold text-[var(--admin-text-main)]">Processing Question Paper</h4>
                <p className="text-xs text-[var(--admin-primary)] font-medium animate-pulse">
                  {uploadStatusText}
                </p>
                <p className="text-[11px] text-[var(--admin-text-subtle)]">
                  Please do not close this window while watermarks are being composited.
                </p>
              </div>
            )}

            {/* Upload Error Banner */}
            {uploadError && (
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-900/50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Upload Interrupted</span>
                </div>
                <p>{uploadError}</p>
                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleStartUpload}
                    className="px-3 py-1.5 rounded bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                  >
                    Retry Upload
                  </button>
                  <span className="text-[11px] text-[var(--admin-text-subtle)]">
                    Paper is kept as draft. You can retry or manage it from the papers list.
                  </span>
                </div>
              </div>
            )}

            {/* Successfully Processed Pages Grid */}
            {processedPages.length > 0 && (
              <div className="space-y-4">
                <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold">Resized and watermarked automatically! </span>
                      <span>Review the server-processed pages below before publishing.</span>
                    </div>
                  </div>
                  <Badge variant="success" size="sm">
                    {processedPages.length} {processedPages.length === 1 ? "page" : "pages"} ready
                  </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[320px] overflow-y-auto p-1">
                  {processedPages.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] p-2 shadow-xs text-xs"
                    >
                      <div className="relative aspect-3/4 rounded bg-slate-100 dark:bg-slate-900 overflow-hidden mb-1.5 border border-[var(--admin-border)]">
                        <img
                          src={p.url}
                          alt={`Processed Page ${p.pageNumber}`}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                        <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/70 text-white backdrop-blur-xs">
                          Page {p.pageNumber}
                        </div>
                        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-600 text-white">
                          Watermarked
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[var(--admin-text-subtle)]">
                        <span>{p.width}×{p.height}</span>
                        <span className="font-semibold text-[var(--admin-text-main)]">
                          {formatBytes(p.bytes)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Final Decision Buttons */}
                <div className="p-4 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-bg-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-[var(--admin-text-main)]">Publish or Keep Draft?</h4>
                    <p className="text-[11px] text-[var(--admin-text-subtle)]">
                      Publishing makes this paper immediately accessible on the public website.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleKeepDraft}
                      disabled={publishing}
                      className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer"
                    >
                      Keep as Draft
                    </button>
                    <button
                      type="button"
                      onClick={handlePublishNow}
                      disabled={publishing}
                      className="px-5 py-2 rounded-[var(--admin-radius-input)] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                    >
                      {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>Publish Now</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Back Button if not finished and not uploading */}
            {!processedPages.length && !uploading && (
              <div className="flex items-center justify-between pt-3 border-t border-[var(--admin-border)]">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] cursor-pointer flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back to Pages</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
