"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getAdminSubject,
  getAdminUnit,
  createAdminUnit,
  updateAdminUnit,
  deleteAdminUnit,
} from "@/lib/adminApi";
import {
  countWords,
  validateUnitForm,
} from "@/lib/adminValidation";
import { validateMathContent } from "@/lib/mathValidator";
import FormField from "@/components/admin/ui/FormField";
import Input from "@/components/admin/ui/Input";
import Textarea from "@/components/admin/ui/Textarea";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import MarkdownPreview from "@/components/admin/MarkdownPreview";
import UnitHistoryDrawer from "@/components/admin/UnitHistoryDrawer";
import Badge from "@/components/admin/ui/Badge";
import Switch from "@/components/admin/ui/Switch";
import Skeleton from "@/components/admin/ui/Skeleton";
import ErrorState from "@/components/admin/ui/ErrorState";
import { useToast } from "@/components/admin/Toast";
import {
  ArrowLeft,
  Save,
  Trash2,
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Table,
  Link as LinkIcon,
  AlertTriangle,
  Clock,
  Calendar,
  History,
  FileText,
  RotateCcw,
  CheckCircle2,
  Loader2,
  Eye,
  PenLine,
} from "lucide-react";

// Nepal Time is strictly UTC+05:45
function isoToNepalDateTime(iso) {
  if (!iso) return { date: "", time: "" };
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { date: "", time: "" };
  const utcMs = d.getTime() + (d.getTimezoneOffset() * 60000);
  const nepalMs = utcMs + ((5 * 60 + 45) * 60000);
  const nd = new Date(nepalMs);
  const yyyy = nd.getFullYear();
  const mm = String(nd.getMonth() + 1).padStart(2, "0");
  const dd = String(nd.getDate()).padStart(2, "0");
  const hh = String(nd.getHours()).padStart(2, "0");
  const min = String(nd.getMinutes()).padStart(2, "0");
  return { date: `${yyyy}-${mm}-${dd}`, time: `${hh}:${min}` };
}

function nepalDateTimeToIso(dateStr, timeStr) {
  if (!dateStr) return null;
  const [yyyy, mm, dd] = dateStr.split("-").map(Number);
  const [hh, min] = (timeStr || "00:00").split(":").map(Number);
  if (isNaN(yyyy) || isNaN(mm) || isNaN(dd)) return null;
  const date = new Date(Date.UTC(yyyy, mm - 1, dd, hh || 0, min || 0, 0));
  const utcMs = date.getTime() - ((5 * 60 + 45) * 60000);
  return new Date(utcMs).toISOString();
}

function formatNepalDateTime(iso) {
  if (!iso) return "";
  const { date, time } = isoToNepalDateTime(iso);
  if (!date) return "";
  const [y, m, d] = date.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[Number(m) - 1]} ${y} at ${time} NPT`;
}

function makeSnapshot(vals) {
  return JSON.stringify({
    unitNumber: String(vals.unitNumber ?? ""),
    title: String(vals.title ?? ""),
    summary: String(vals.summary ?? ""),
    content: String(vals.content ?? ""),
    isPublished: Boolean(vals.isPublished),
    publishAt: String(vals.publishAt ?? ""),
  });
}

function getReadingTime(words) {
  return Math.max(1, Math.ceil(words / 200));
}

export default function UnitEditorClient({ subjectId, unitId = "new" }) {
  const isCreate = unitId === "new" || !unitId;
  const router = useRouter();
  const toast = useToast();
  const textareaRef = useRef(null);

  const [subject, setSubject] = useState(null);
  const [unit, setUnit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [values, setValues] = useState({
    unitNumber: "1",
    title: "",
    summary: "",
    content: "",
    isPublished: false,
    publishAt: null,
  });
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);

  // Mobile / Narrow tabs: "write" | "preview"
  const [mobileTab, setMobileTab] = useState("write");

  // Autosave restore banner state
  const [autosavePrompt, setAutosavePrompt] = useState(null);

  // Unsaved-changes dialog & delete unit dialog
  const [leaveDialog, setLeaveDialog] = useState({
    open: false,
    destination: "",
  });
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    loading: false,
  });
  const [publishConfirmDialog, setPublishConfirmDialog] = useState({
    open: false,
    loading: false,
    pendingPayload: null,
    hasVerify: false,
    hasMathErrors: false,
    mathErrorCount: 0,
  });
  const [mathValidation, setMathValidation] = useState({
    errors: [],
    totalSegments: 0,
  });

  const autosaveKey = `admin-autosave-unit-${subjectId}-${unitId}`;

  const loadData = useCallback(
    async (signal) => {
      setLoading(true);
      setLoadError(null);

      const subjectRes = await getAdminSubject(subjectId, { signal });
      if (signal?.aborted) return;

      if (subjectRes.error || !subjectRes.data) {
        setLoadError(subjectRes.error || "Subject not found.");
        setLoading(false);
        return;
      }

      const loadedSubject = subjectRes.data;
      setSubject(loadedSubject);

      let initialValues;
      if (isCreate) {
        const existingUnits = Array.isArray(loadedSubject.units)
          ? loadedSubject.units
          : [];
        const maxNum = existingUnits.reduce(
          (max, u) =>
            typeof u.unitNumber === "number" && u.unitNumber > max ? u.unitNumber : max,
          0
        );
        initialValues = {
          unitNumber: String(maxNum + 1),
          title: "",
          summary: "",
          content: "",
          isPublished: false,
          publishAt: null,
        };
        setUnit(null);
        setValues(initialValues);
        setSavedSnapshot(makeSnapshot(initialValues));
      } else {
        const unitRes = await getAdminUnit(unitId, { signal });
        if (signal?.aborted) return;
        if (unitRes.error || !unitRes.data) {
          setLoadError(unitRes.error || "Unit not found.");
          setLoading(false);
          return;
        }

        const loadedUnit = unitRes.data;
        initialValues = {
          unitNumber: String(loadedUnit.unitNumber ?? "1"),
          title: loadedUnit.title || "",
          summary: loadedUnit.summary || "",
          content: loadedUnit.content || "",
          isPublished: Boolean(loadedUnit.isPublished),
          publishAt: loadedUnit.publishAt || null,
        };
        setUnit(loadedUnit);
        setValues(initialValues);
        setSavedSnapshot(makeSnapshot(initialValues));
      }

      setLoading(false);

      // Check for local autosaved draft
      try {
        const raw = localStorage.getItem(autosaveKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (
            parsed &&
            typeof parsed === "object" &&
            (parsed.content !== initialValues.content || parsed.title !== initialValues.title)
          ) {
            setAutosavePrompt(parsed);
          }
        }
      } catch {
        // ignore
      }
    },
    [subjectId, unitId, isCreate, autosaveKey]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  // Autosave to localStorage on debounced edits
  useEffect(() => {
    if (loading || !savedSnapshot) return;

    const currentSnap = makeSnapshot(values);
    if (currentSnap === savedSnapshot) {
      try {
        localStorage.removeItem(autosaveKey);
      } catch {}
      return;
    }

    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          autosaveKey,
          JSON.stringify({
            ...values,
            savedAt: new Date().toISOString(),
          })
        );
      } catch {}
    }, 1200);

    return () => clearTimeout(timer);
  }, [values, savedSnapshot, loading, autosaveKey]);

  // Unsaved changes beforeunload guard
  const isDirty = useMemo(() => {
    if (!savedSnapshot) return false;
    return makeSnapshot(values) !== savedSnapshot;
  }, [values, savedSnapshot]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Debounced 500ms KaTeX math validation running in an idle callback
  useEffect(() => {
    let idleHandle = null;
    let isCancelled = false;

    const timer = setTimeout(() => {
      const runValidation = () => {
        if (isCancelled) return;
        const result = validateMathContent(values.content || "");
        if (!isCancelled) {
          setMathValidation(result);
        }
      };

      if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
        idleHandle = window.requestIdleCallback(runValidation, { timeout: 1000 });
      } else {
        runValidation();
      }
    }, 500);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
      if (
        idleHandle !== null &&
        typeof window !== "undefined" &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleHandle);
      }
    };
  }, [values.content]);

  // Restore autosaved draft
  const handleRestoreAutosave = () => {
    if (!autosavePrompt) return;
    setValues((prev) => ({
      ...prev,
      title: autosavePrompt.title || prev.title,
      summary: autosavePrompt.summary || prev.summary,
      content: autosavePrompt.content || prev.content,
      unitNumber: autosavePrompt.unitNumber || prev.unitNumber,
    }));
    setAutosavePrompt(null);
    toast.info("Restored autosaved draft.");
  };

  const handleDiscardAutosave = () => {
    try {
      localStorage.removeItem(autosaveKey);
    } catch {}
    setAutosavePrompt(null);
  };

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveForm();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const handleChange = (field, val) => {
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

  // Markdown Toolbar helper to wrap or insert text
  const insertMarkdown = (before, after = "", defaultText = "") => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = el.value;
    const selected = text.slice(start, end) || defaultText;

    const replacement = `${before}${selected}${after}`;
    const newText = text.slice(0, start) + replacement + text.slice(end);

    handleChange("content", newText);

    setTimeout(() => {
      el.focus();
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      );
    }, 0);
  };

  // Find all [VERIFY markers with their line numbers
  const verifyMarkers = useMemo(() => {
    const lines = (values.content || "").split("\n");
    const markers = [];
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes("[VERIFY")) {
        markers.push({
          lineNumber: i + 1,
          lineText: lines[i].trim(),
        });
      }
    }
    return markers;
  }, [values.content]);

  // Jump to line in textarea
  const jumpToLine = (lineNumber) => {
    const el = textareaRef.current;
    if (!el) return;

    const lines = el.value.split("\n");
    let charOffset = 0;
    for (let i = 0; i < lineNumber - 1 && i < lines.length; i++) {
      charOffset += lines[i].length + 1;
    }

    el.focus();
    el.setSelectionRange(charOffset, charOffset + (lines[lineNumber - 1] || "").length);

    // Approximate vertical scroll
    const lineHeight = 20;
    el.scrollTop = Math.max(0, (lineNumber - 4) * lineHeight);
  };

  const executeSave = async (payload, force = false) => {
    setSubmitting(true);
    setFormError("");

    const finalPayload = force ? { ...payload, force: true } : payload;

    try {
      if (isCreate) {
        const res = await createAdminUnit(subjectId, finalPayload);
        setSubmitting(false);

        if (res.error) {
          if (res.status === 409 && res.error.includes("VERIFY")) {
            setPublishConfirmDialog({
              open: true,
              loading: false,
              pendingPayload: payload,
              hasVerify: true,
              hasMathErrors: false,
              mathErrorCount: 0,
            });
            return;
          }
          if (res.fields) setFieldErrors(res.fields);
          setFormError(res.error);
          toast.error(res.error);
          return;
        }

        try {
          localStorage.removeItem(autosaveKey);
        } catch {}
        toast.success(`Created Unit ${payload.unitNumber}: ${payload.title}.`);
        router.push(`/admin/subjects/${subjectId}`);
        router.refresh();
      } else {
        const res = await updateAdminUnit(unit.id, finalPayload);
        setSubmitting(false);

        if (res.error) {
          if (res.status === 409 && res.error.includes("VERIFY")) {
            setPublishConfirmDialog({
              open: true,
              loading: false,
              pendingPayload: payload,
              hasVerify: true,
              hasMathErrors: false,
              mathErrorCount: 0,
            });
            return;
          }
          if (res.fields) setFieldErrors(res.fields);
          setFormError(res.error);
          toast.error(res.error);
          return;
        }

        try {
          localStorage.removeItem(autosaveKey);
        } catch {}
        setSavedSnapshot(makeSnapshot(values));
        toast.success(`Saved Unit ${payload.unitNumber}: ${payload.title}.`);
        router.refresh();
      }
    } catch {
      setSubmitting(false);
      setFormError("An unexpected error occurred while saving.");
      toast.error("Failed to save unit.");
    }
  };

  const saveForm = async () => {
    if (submitting) return;

    const { errors, payload } = validateUnitForm(values, { isEdit: !isCreate });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix the highlighted errors before saving.");
      return;
    }

    const hasVerify = Boolean(payload.isPublished && payload.content && payload.content.includes("[VERIFY"));
    const hasMathErrors = Boolean(payload.isPublished && mathValidation.errors.length > 0);

    if (hasVerify || hasMathErrors) {
      setPublishConfirmDialog({
        open: true,
        loading: false,
        pendingPayload: payload,
        hasVerify,
        hasMathErrors,
        mathErrorCount: mathValidation.errors.length,
      });
      return;
    }

    await executeSave(payload, false);
  };

  const handleConfirmDelete = async () => {
    if (!unit) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    const res = await deleteAdminUnit(unit.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    try {
      localStorage.removeItem(autosaveKey);
    } catch {}
    toast.success(`Deleted Unit ${unit.unitNumber}: ${unit.title}.`);
    router.push(`/admin/subjects/${subjectId}`);
    router.refresh();
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setLeaveDialog({ open: true, destination: `/admin/subjects/${subjectId}` });
    } else {
      router.push(`/admin/subjects/${subjectId}`);
    }
  };

  const wordCount = useMemo(() => countWords(values.content || ""), [values.content]);
  const readingTime = useMemo(() => getReadingTime(wordCount), [wordCount]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-32 rounded-[var(--admin-radius-card)]" />
        <Skeleton className="h-96 rounded-[var(--admin-radius-card)]" />
      </div>
    );
  }

  if (loadError || !subject) {
    return (
      <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-8">
        <ErrorState
          title="Could not load unit"
          message={loadError || "Unit or subject not found."}
          retryHref={`/admin/subjects/${subjectId}`}
          retryLabel="Back to Subject"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Unsaved changes leave dialog */}
      <ConfirmDialog
        open={leaveDialog.open}
        title="Leave without saving?"
        message="You have unsaved changes in this study chapter. If you leave now, your edits may be lost."
        confirmText="Leave Page"
        danger
        onConfirm={() => {
          setLeaveDialog({ open: false, destination: "" });
          router.push(leaveDialog.destination);
        }}
        onCancel={() => setLeaveDialog({ open: false, destination: "" })}
      />

      {/* Delete unit dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        title={`Delete Unit ${values.unitNumber}: ${values.title}?`}
        message="Are you sure you want to delete this chapter? All notes and markdown content will be permanently removed."
        confirmText="Delete Unit"
        danger
        loading={deleteDialog.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ open: false, loading: false })}
      />

      {/* Publish confirmation dialog when [VERIFY] or Math errors exist */}
      <ConfirmDialog
        open={publishConfirmDialog.open}
        title={
          publishConfirmDialog.hasMathErrors && publishConfirmDialog.hasVerify
            ? "Publish Warnings: Math Errors & [VERIFY] Markers"
            : publishConfirmDialog.hasMathErrors
            ? `Unit contains ${publishConfirmDialog.mathErrorCount} Math ${publishConfirmDialog.mathErrorCount === 1 ? "Error" : "Errors"}`
            : "Unit contains [VERIFY] markers"
        }
        message={
          publishConfirmDialog.hasMathErrors && publishConfirmDialog.hasVerify
            ? `This unit contains ${publishConfirmDialog.mathErrorCount} broken KaTeX math ${publishConfirmDialog.mathErrorCount === 1 ? "formula" : "formulas"} and unverified '[VERIFY' markers. Publishing will expose broken formulas and placeholders to students. Are you sure you want to publish anyway?`
            : publishConfirmDialog.hasMathErrors
            ? `This unit contains ${publishConfirmDialog.mathErrorCount} broken KaTeX math ${publishConfirmDialog.mathErrorCount === 1 ? "formula" : "formulas"} that will fail to render for students. Are you sure you want to publish anyway?`
            : "This unit contains unverified '[VERIFY' placeholder markers in its markdown content. Are you sure you want to force-publish it?"
        }
        confirmText="Publish Anyway"
        danger={publishConfirmDialog.hasMathErrors}
        loading={publishConfirmDialog.loading}
        onConfirm={async () => {
          if (publishConfirmDialog.pendingPayload) {
            await executeSave(publishConfirmDialog.pendingPayload, true);
          } else {
            setValues((prev) => ({ ...prev, isPublished: true }));
          }
          setPublishConfirmDialog({
            open: false,
            loading: false,
            pendingPayload: null,
            hasVerify: false,
            hasMathErrors: false,
            mathErrorCount: 0,
          });
        }}
        onCancel={() =>
          setPublishConfirmDialog({
            open: false,
            loading: false,
            pendingPayload: null,
            hasVerify: false,
            hasMathErrors: false,
            mathErrorCount: 0,
          })
        }
      />

      {/* Autosave draft restoration prompt */}
      {autosavePrompt && (
        <div className="rounded-[var(--admin-radius-card)] border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-4 shadow-[var(--admin-shadow-sm)] flex items-center justify-between gap-4 flex-wrap animate-in slide-in-from-top-1 duration-150">
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                Unsaved local draft found
              </p>
              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                You have a newer unsaved draft from this browser session.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRestoreAutosave}
              className="px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
            >
              Restore Draft
            </button>
            <button
              type="button"
              onClick={handleDiscardAutosave}
              className="px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-transparent hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-900 dark:text-amber-200 text-xs font-semibold transition-colors"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-[var(--admin-border-subtle)]">
        <div>
          <button
            type="button"
            onClick={handleCancelClick}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {subject.name}</span>
          </button>
          <div className="mt-1 flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
              {isCreate ? "New Study Unit" : `Unit ${values.unitNumber}: ${values.title || "Untitled"}`}
            </h1>
            {isDirty && (
              <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900">
                Unsaved changes
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {/* Publish Switch & Status Badge */}
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-[var(--admin-radius-input)] bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)]">
            <Switch
              checked={Boolean(values.isPublished)}
              onChange={(targetState) => {
                const hasVerify = Boolean(targetState && values.content && values.content.includes("[VERIFY"));
                const hasMathErrors = Boolean(targetState && mathValidation.errors.length > 0);
                if (hasVerify || hasMathErrors) {
                  setPublishConfirmDialog({
                    open: true,
                    loading: false,
                    pendingPayload: null,
                    hasVerify,
                    hasMathErrors,
                    mathErrorCount: mathValidation.errors.length,
                  });
                } else {
                  setValues((prev) => ({ ...prev, isPublished: targetState }));
                }
              }}
              size="sm"
              ariaLabel="Toggle publish status"
            />
            <Badge variant={values.isPublished ? "published" : "draft"} size="sm">
              {values.isPublished ? "Published" : "Draft"}
            </Badge>
          </div>

          {!isCreate && (
            <button
              type="button"
              onClick={() => setHistoryDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-xs font-semibold text-[var(--admin-text-main)] transition-colors cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
              <span>History</span>
            </button>
          )}

          {!isCreate && (
            <button
              type="button"
              onClick={() => setDeleteDialog({ open: true, loading: false })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCancelClick}
            className="px-3.5 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={saveForm}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:opacity-90 text-white text-xs font-bold shadow-xs transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save (Ctrl+S)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {formError && (
        <div className="p-3.5 rounded-[var(--admin-radius-input)] border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-200 font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Meta Fields Card */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 shadow-[var(--admin-shadow-sm)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-1">
            <FormField label="Unit Number" htmlFor="unit-num" required error={fieldErrors.unitNumber}>
              <Input
                id="unit-num"
                type="number"
                min="1"
                max="99"
                value={values.unitNumber}
                onChange={(e) => handleChange("unitNumber", e.target.value)}
                placeholder="1"
                hasError={Boolean(fieldErrors.unitNumber)}
                required
              />
            </FormField>
          </div>

          <div className="sm:col-span-3">
            <FormField label="Unit Title" htmlFor="unit-title" required error={fieldErrors.title}>
              <Input
                id="unit-title"
                value={values.title}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="e.g. Introduction to Organizational Behavior"
                hasError={Boolean(fieldErrors.title)}
                required
              />
            </FormField>
          </div>
        </div>

        <FormField label="Chapter Summary" htmlFor="unit-summary" error={fieldErrors.summary} helpText="Brief outline or syllabus overview for this unit.">
          <Input
            id="unit-summary"
            value={values.summary}
            onChange={(e) => handleChange("summary", e.target.value)}
            placeholder="Key concepts, topics, and exam objectives covered..."
            hasError={Boolean(fieldErrors.summary)}
          />
        </FormField>

        {/* Scheduled Publishing in Nepal Time */}
        <div className="pt-4 border-t border-[var(--admin-border-subtle)] space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--admin-accent)]" />
              <span className="text-xs font-bold text-[var(--admin-text-main)]">
                Scheduled Publishing (Nepal Time)
              </span>
              {values.publishAt && (!values.isPublished || new Date(values.publishAt) > new Date()) && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" />
                  Scheduled: {formatNepalDateTime(values.publishAt)}
                </span>
              )}
            </div>

            {values.publishAt && (
              <button
                type="button"
                onClick={() => handleChange("publishAt", null)}
                className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                Clear schedule
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
            <div>
              <label htmlFor="schedule-date" className="block text-[11px] font-medium text-[var(--admin-text-subtle)] mb-1">
                Release Date (NPT)
              </label>
              <Input
                id="schedule-date"
                type="date"
                value={isoToNepalDateTime(values.publishAt).date}
                onChange={(e) => {
                  const newDate = e.target.value;
                  if (!newDate) {
                    handleChange("publishAt", null);
                  } else {
                    const currentSchedule = isoToNepalDateTime(values.publishAt);
                    const iso = nepalDateTimeToIso(newDate, currentSchedule.time || "09:00");
                    handleChange("publishAt", iso);
                  }
                }}
              />
            </div>
            <div>
              <label htmlFor="schedule-time" className="block text-[11px] font-medium text-[var(--admin-text-subtle)] mb-1">
                Release Time (NPT, UTC+5:45)
              </label>
              <Input
                id="schedule-time"
                type="time"
                value={isoToNepalDateTime(values.publishAt).time}
                onChange={(e) => {
                  const newTime = e.target.value;
                  const currentSchedule = isoToNepalDateTime(values.publishAt);
                  const baseDate = currentSchedule.date || isoToNepalDateTime(new Date().toISOString()).date;
                  const iso = nepalDateTimeToIso(baseDate, newTime || "09:00");
                  handleChange("publishAt", iso);
                }}
              />
            </div>
          </div>
          <p className="text-[10px] text-[var(--admin-text-subtle)]">
            When scheduled, the system automated runner publishes this unit once Nepal Time reaches the target timestamp.
          </p>
        </div>
      </div>

      {/* Mobile Tab Switcher (Write vs Preview) */}
      <div className="lg:hidden flex items-center p-1 rounded-[var(--admin-radius-input)] bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)]">
        <button
          type="button"
          onClick={() => setMobileTab("write")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-[var(--admin-radius-sm)] text-xs font-bold transition-colors ${
            mobileTab === "write"
              ? "bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] shadow-xs"
              : "text-[var(--admin-text-subtle)]"
          }`}
        >
          <PenLine className="w-3.5 h-3.5" />
          <span>Write Notes</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-[var(--admin-radius-sm)] text-xs font-bold transition-colors ${
            mobileTab === "preview"
              ? "bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] shadow-xs"
              : "text-[var(--admin-text-subtle)]"
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Live Preview</span>
        </button>
      </div>

      {/* Side-by-side or Tabbed Content Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Pane: Markdown Toolbar & Textarea */}
        <div className={`space-y-3 ${mobileTab === "preview" ? "hidden lg:block" : "block"}`}>
          <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] overflow-hidden shadow-[var(--admin-shadow-sm)] flex flex-col">
            {/* Toolbar */}
            <div className="flex items-center gap-1 p-2 bg-[var(--admin-bg-page)] border-b border-[var(--admin-border-subtle)] overflow-x-auto flex-wrap">
              <button
                type="button"
                onClick={() => insertMarkdown("**", "**", "bold text")}
                title="Bold (Ctrl+B)"
                className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("*", "*", "italic text")}
                title="Italic (Ctrl+I)"
                className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <div className="w-[1px] h-4 bg-[var(--admin-border-subtle)] mx-1" />
              <button
                type="button"
                onClick={() => insertMarkdown("## ", "\n", "Heading 2")}
                title="Heading 2"
                className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs"
              >
                <Heading2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("### ", "\n", "Heading 3")}
                title="Heading 3"
                className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs"
              >
                <Heading3 className="w-3.5 h-3.5" />
              </button>
              <div className="w-[1px] h-4 bg-[var(--admin-border-subtle)] mx-1" />
              <button
                type="button"
                onClick={() => insertMarkdown("- ", "\n", "List item")}
                title="Bullet List"
                className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("1. ", "\n", "Numbered item")}
                title="Numbered List"
                className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs"
              >
                <ListOrdered className="w-3.5 h-3.5" />
              </button>
              <div className="w-[1px] h-4 bg-[var(--admin-border-subtle)] mx-1" />
              <button
                type="button"
                onClick={() =>
                  insertMarkdown(
                    "\n| Header 1 | Header 2 |\n| :--- | :--- |\n| Value 1 | Value 2 |\n"
                  )
                }
                title="Insert Table"
                className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs"
              >
                <Table className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("[", "](https://example.com)", "Link text")}
                title="Insert Link"
                className="p-1.5 rounded hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs"
              >
                <LinkIcon className="w-3.5 h-3.5" />
              </button>
              <div className="w-[1px] h-4 bg-[var(--admin-border-subtle)] mx-1" />
              <button
                type="button"
                onClick={() => insertMarkdown("[VERIFY: ", "]", "check citation/data")}
                title="Insert [VERIFY] Marker"
                className="px-2 py-1 rounded bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-[10px] font-bold"
              >
                + [VERIFY]
              </button>
            </div>

            {/* Markdown Textarea */}
            <textarea
              ref={textareaRef}
              rows={22}
              value={values.content}
              onChange={(e) => handleChange("content", e.target.value)}
              placeholder="# Introduction&#10;&#10;Write clean Markdown notes here. Use headers, bullet points, tables, and formula references..."
              className="w-full p-4 font-mono text-xs leading-relaxed bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] focus:outline-none resize-y min-h-[440px]"
            />

            {/* Footer Stats */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--admin-bg-page)] border-t border-[var(--admin-border-subtle)] text-[11px] text-[var(--admin-text-subtle)] font-medium">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span className="font-bold text-[var(--admin-text-main)]">{wordCount.toLocaleString()}</span> words
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>~{readingTime} min read</span>
                </span>
                <span
                  className={`flex items-center gap-1.5 ${
                    mathValidation.errors.length > 0
                      ? "text-rose-600 dark:text-rose-400 font-bold"
                      : "text-[var(--admin-text-subtle)]"
                  }`}
                >
                  {mathValidation.errors.length > 0 ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      <span>{mathValidation.errors.length} math {mathValidation.errors.length === 1 ? "error" : "errors"}</span>
                    </>
                  ) : (
                    <span>Math: {mathValidation.totalSegments} formulas (0 errors)</span>
                  )}
                </span>
              </div>
              <span className="text-[10px] font-mono">Markdown (GFM)</span>
            </div>
          </div>
        </div>

        {/* Right Pane: Live Sanitized Reader Preview & [VERIFY / Math Inspector */}
        <div className={`space-y-4 ${mobileTab === "write" ? "hidden lg:block" : "block"}`}>
          {/* Math Check Panel */}
          <div
            className={`rounded-[var(--admin-radius-card)] border ${
              mathValidation.errors.length > 0
                ? "border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40"
                : "border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)]"
            } p-4 shadow-[var(--admin-shadow-sm)] space-y-2.5`}
          >
            <div className="flex items-center justify-between">
              <h4
                className={`text-xs font-bold flex items-center gap-1.5 ${
                  mathValidation.errors.length > 0
                    ? "text-rose-900 dark:text-rose-200"
                    : "text-[var(--admin-text-main)]"
                }`}
              >
                {mathValidation.errors.length > 0 ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                )}
                <span>Math Check</span>
                <span
                  className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    mathValidation.errors.length > 0
                      ? "bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200"
                      : "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300"
                  }`}
                >
                  {mathValidation.errors.length}{" "}
                  {mathValidation.errors.length === 1 ? "error" : "errors"}
                </span>
              </h4>
              <span
                className={`text-[10px] font-semibold ${
                  mathValidation.errors.length > 0
                    ? "text-rose-700 dark:text-rose-300"
                    : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {mathValidation.errors.length > 0
                  ? "KaTeX validation failed"
                  : `${mathValidation.totalSegments} ${
                      mathValidation.totalSegments === 1 ? "formula" : "formulas"
                    } verified`}
              </span>
            </div>

            {mathValidation.errors.length > 0 ? (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {mathValidation.errors.map((err, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-2 p-2 rounded bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 text-xs"
                  >
                    <div className="min-w-0 flex-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      <div>
                        <strong className="text-rose-700 dark:text-rose-400">Line {err.lineNumber}:</strong>{" "}
                        <span className="text-slate-600 dark:text-slate-300 font-sans text-xs">
                          {err.message}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5 font-mono">
                        {err.snippet}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToLine(err.lineNumber)}
                      className="shrink-0 px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900/50 hover:bg-rose-200 text-rose-900 dark:text-rose-200 text-[10px] font-bold cursor-pointer"
                    >
                      Jump to line
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[var(--admin-text-subtle)]">
                {mathValidation.totalSegments > 0
                  ? "All mathematical formulas in this unit parsed cleanly with KaTeX (throwOnError: true)."
                  : "No mathematical formulas found in this unit."}
              </p>
            )}
          </div>

          {/* [VERIFY Markers Panel */}
          {verifyMarkers.length > 0 && (
            <div className="rounded-[var(--admin-radius-card)] border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-4 shadow-[var(--admin-shadow-sm)] space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Unverified Markers ({verifyMarkers.length})</span>
                </h4>
                <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                  Must review before publishing
                </span>
              </div>
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                {verifyMarkers.map((m, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 p-2 rounded bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 text-xs"
                  >
                    <span className="truncate text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                      <strong className="text-amber-700 dark:text-amber-400">Line {m.lineNumber}:</strong> {m.lineText}
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToLine(m.lineNumber)}
                      className="shrink-0 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 hover:bg-amber-200 text-amber-900 dark:text-amber-200 text-[10px] font-bold"
                    >
                      Jump to line
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sanitized Live Preview Container */}
          <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--admin-bg-page)] border-b border-[var(--admin-border-subtle)]">
              <span className="text-xs font-bold text-[var(--admin-text-main)] flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[var(--admin-accent)]" />
                <span>Reader Live Preview</span>
              </span>
              <span className="text-[10px] font-semibold text-[var(--admin-text-subtle)]">
                Public Reader Sanitized Pipeline
              </span>
            </div>

            <div className="p-6 max-h-[600px] overflow-y-auto">
              {values.content?.trim() ? (
                <MarkdownPreview content={values.content} />
              ) : (
                <div className="py-20 text-center text-xs text-[var(--admin-text-subtle)]">
                  Live preview will render here as you write.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Unit History Revisions Drawer */}
      {!isCreate && (
        <UnitHistoryDrawer
          isOpen={historyDrawerOpen}
          onClose={() => setHistoryDrawerOpen(false)}
          unitId={unitId}
          currentTitle={values.title}
          currentSummary={values.summary}
          currentContent={values.content}
          onRestore={(restoredUnit) => {
            if (!restoredUnit) return;
            const newVals = {
              ...values,
              title: restoredUnit.title || "",
              summary: restoredUnit.summary || "",
              content: restoredUnit.content || "",
            };
            setValues(newVals);
            setSavedSnapshot(makeSnapshot(newVals));
          }}
        />
      )}
    </div>
  );
}
