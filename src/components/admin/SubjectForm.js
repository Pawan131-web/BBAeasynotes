"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getAdminUniversities,
  createAdminSubject,
  updateAdminSubject,
} from "@/lib/adminApi";
import {
  slugifySubjectName,
  validateSubjectForm,
  inspectSubjectUnitsForVerify,
} from "@/lib/adminValidation";
import { SUBJECT_DOMAINS } from "@/constants/domains";
import FormField from "@/components/admin/ui/FormField";
import Input from "@/components/admin/ui/Input";
import Select from "@/components/admin/ui/Select";
import Textarea from "@/components/admin/ui/Textarea";
import Switch from "@/components/admin/ui/Switch";
import PublishVerifyDialog from "@/components/admin/PublishVerifyDialog";
import SubjectCoverPreview from "@/components/admin/SubjectCoverPreview";
import { useToast } from "@/components/admin/Toast";
import { ArrowLeft, Save, Loader2, AlertCircle } from "lucide-react";

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

function toInitialValues(subject) {
  if (!subject) {
    return {
      universityId: "",
      semester: "1",
      name: "",
      slug: "",
      courseCode: "",
      creditHours: "",
      internalMarks: "",
      boardMarks: "",
      domain: "",
      description: "",
      coverImageUrl: "",
      isPublished: false,
    };
  }
  return {
    universityId: subject.universityId ? String(subject.universityId) : "",
    semester: subject.semester ? String(subject.semester) : "1",
    name: subject.name || "",
    slug: subject.slug || "",
    courseCode: subject.courseCode || "",
    creditHours:
      subject.creditHours !== null && subject.creditHours !== undefined
        ? String(subject.creditHours)
        : "",
    internalMarks:
      subject.internalMarks !== null && subject.internalMarks !== undefined
        ? String(subject.internalMarks)
        : "",
    boardMarks:
      subject.boardMarks !== null && subject.boardMarks !== undefined
        ? String(subject.boardMarks)
        : "",
    domain: subject.domain || "",
    description: subject.description || "",
    coverImageUrl: subject.coverImageUrl || "",
    isPublished: Boolean(subject.isPublished),
  };
}

export default function SubjectForm({ mode = "create", initialSubject = null }) {
  const isEdit = mode === "edit" && Boolean(initialSubject?.id);
  const router = useRouter();
  const toast = useToast();

  const [values, setValues] = useState(() => {
    const base = toInitialValues(initialSubject);
    if (!initialSubject && typeof window !== "undefined") {
      try {
        const sp = new URLSearchParams(window.location.search);
        const prefill = sp.get("title") || sp.get("name") || "";
        if (prefill.trim()) {
          base.name = prefill.trim();
          base.slug = slugifySubjectName(prefill.trim());
        }
      } catch {}
    }
    return base;
  });
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Universities dropdown data from API
  const [universities, setUniversities] = useState([]);
  const [loadingUnis, setLoadingUnis] = useState(true);
  const [unisError, setUnisError] = useState("");

  // Verify-before-publish dialog state
  const [verifyDialog, setVerifyDialog] = useState({
    open: false,
    unitsWithVerify: [],
    pendingPayload: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    async function loadUnis() {
      setLoadingUnis(true);
      setUnisError("");
      const res = await getAdminUniversities(
        { page: 1, limit: 100 },
        { signal: controller.signal }
      );
      if (controller.signal.aborted) return;
      if (res.error) {
        setUnisError(res.error);
        setUniversities([]);
      } else {
        setUniversities(Array.isArray(res.data) ? res.data : []);
      }
      setLoadingUnis(false);
    }
    loadUnis();
    return () => controller.abort();
  }, []);

  const handleChange = (field, val) => {
    setValues((prev) => {
      const next = { ...prev, [field]: val };
      if (field === "name" && !slugTouched) {
        next.slug = slugifySubjectName(val);
      }
      return next;
    });

    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError("");
  };

  const handleSlugChange = (e) => {
    setSlugTouched(true);
    handleChange("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
  };

  const submitPayload = async (payload) => {
    setSubmitting(true);
    setFormError("");

    try {
      if (isEdit) {
        const res = await updateAdminSubject(initialSubject.id, payload);
        if (res.error) {
          if (res.fields) setFieldErrors(res.fields);
          setFormError(res.error);
          toast.error(res.error);
          setSubmitting(false);
          return;
        }
        toast.success(`Updated "${payload.name || initialSubject.name}".`);
        router.push(`/admin/subjects/${initialSubject.id}`);
        router.refresh();
      } else {
        const res = await createAdminSubject(payload);
        if (res.error) {
          if (res.fields) setFieldErrors(res.fields);
          setFormError(res.error);
          toast.error(res.error);
          setSubmitting(false);
          return;
        }
        const createdId = res.data?.id;
        toast.success(`Created "${res.data?.name || payload.name}".`);
        if (createdId) {
          router.push(`/admin/subjects/${createdId}`);
        } else {
          router.push("/admin/subjects");
        }
        router.refresh();
      }
    } catch {
      setFormError("An unexpected error occurred. Please try again.");
      toast.error("Failed to save subject.");
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { errors, payload } = validateSubjectForm(values, { isEdit });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix the highlighted errors before saving.");
      return;
    }

    // Verify-before-publish check in edit mode if changing draft -> published
    if (isEdit && payload.isPublished && !initialSubject?.isPublished) {
      const check = await inspectSubjectUnitsForVerify(initialSubject.id);
      if (check.error) {
        toast.error(check.error);
        return;
      }
      if (check.unitsWithVerify.length > 0) {
        setVerifyDialog({
          open: true,
          unitsWithVerify: check.unitsWithVerify,
          pendingPayload: payload,
        });
        return;
      }
    }

    await submitPayload(payload);
  };

  const handleConfirmVerifyPublish = async () => {
    const payload = verifyDialog.pendingPayload;
    setVerifyDialog({ open: false, unitsWithVerify: [], pendingPayload: null });
    if (payload) {
      await submitPayload(payload);
    }
  };

  const selectedUniversity = useMemo(() => {
    if (!values.universityId) return "University";
    const found = universities.find((u) => String(u.id) === String(values.universityId));
    return found?.shortName || found?.name || "University";
  }, [universities, values.universityId]);

  return (
    <div className="space-y-6">
      <PublishVerifyDialog
        open={verifyDialog.open}
        subjectId={initialSubject?.id}
        subjectName={initialSubject?.name}
        unitsWithVerify={verifyDialog.unitsWithVerify}
        loading={submitting}
        onConfirm={handleConfirmVerifyPublish}
        onCancel={() =>
          setVerifyDialog({ open: false, unitsWithVerify: [], pendingPayload: null })
        }
      />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href={isEdit ? `/admin/subjects/${initialSubject.id}` : "/admin/subjects"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isEdit ? "Back to subject" : "Back to subjects"}</span>
        </Link>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--admin-radius-input)] border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs font-semibold text-rose-800 dark:text-rose-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {/* Main Form & Preview Layout */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Form Sections */}
          <div className="lg:col-span-2 space-y-6">
            {/* 1. Basics Section */}
            <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--admin-text-main)]">
                  1. Basics
                </h3>
                <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5">
                  Core identification and curriculum placement.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <FormField
                    label="Subject Name"
                    htmlFor="subject-name"
                    required
                    error={fieldErrors.name}
                    helpText="Full formal name of the course as listed in syllabus."
                  >
                    <Input
                      id="subject-name"
                      value={values.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      placeholder="e.g. Principles of Management"
                      hasError={Boolean(fieldErrors.name)}
                      required
                    />
                  </FormField>
                </div>

                <div className="sm:col-span-2">
                  <FormField
                    label="URL Slug"
                    htmlFor="subject-slug"
                    required
                    error={fieldErrors.slug}
                    helpText="Used in web addresses (/notes/:slug). Lowercase letters, numbers, and hyphens only."
                  >
                    <Input
                      id="subject-slug"
                      value={values.slug}
                      onChange={handleSlugChange}
                      placeholder="e.g. principles-of-management"
                      hasError={Boolean(fieldErrors.slug)}
                      required
                    />
                  </FormField>
                </div>

                <div>
                  <FormField
                    label="University"
                    htmlFor="subject-university"
                    required
                    error={fieldErrors.universityId}
                  >
                    <Select
                      id="subject-university"
                      value={values.universityId}
                      onChange={(e) => handleChange("universityId", e.target.value)}
                      disabled={loadingUnis}
                      hasError={Boolean(fieldErrors.universityId)}
                    >
                      <option value="">Select University</option>
                      {universities.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.shortName})
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  {unisError && (
                    <p className="mt-1 text-[11px] text-rose-500 font-medium">
                      {unisError}
                    </p>
                  )}
                </div>

                <div>
                  <FormField
                    label="Semester"
                    htmlFor="subject-semester"
                    required
                    error={fieldErrors.semester}
                  >
                    <Select
                      id="subject-semester"
                      value={values.semester}
                      onChange={(e) => handleChange("semester", e.target.value)}
                      hasError={Boolean(fieldErrors.semester)}
                    >
                      {SEMESTERS.map((s) => (
                        <option key={s} value={String(s)}>
                          Semester {s}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </div>
              </div>
            </div>

            {/* 2. Academic Details Section */}
            <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--admin-text-main)]">
                  2. Academic Details
                </h3>
                <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5">
                  Exam weighting, course codes, and domain categorization.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FormField
                    label="Course Code"
                    htmlFor="subject-code"
                    error={fieldErrors.courseCode}
                    helpText="e.g. MGT 201 or IT 211"
                  >
                    <Input
                      id="subject-code"
                      value={values.courseCode}
                      onChange={(e) => handleChange("courseCode", e.target.value)}
                      placeholder="e.g. MGT 201"
                      hasError={Boolean(fieldErrors.courseCode)}
                    />
                  </FormField>
                </div>

                <div>
                  <FormField
                    label="Academic Domain"
                    htmlFor="subject-domain"
                    error={fieldErrors.domain}
                  >
                    <Select
                      id="subject-domain"
                      value={values.domain}
                      onChange={(e) => handleChange("domain", e.target.value)}
                      hasError={Boolean(fieldErrors.domain)}
                    >
                      <option value="">Select Domain (Optional)</option>
                      {SUBJECT_DOMAINS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </div>

                <div>
                  <FormField
                    label="Credit Hours"
                    htmlFor="subject-credits"
                    error={fieldErrors.creditHours}
                  >
                    <Input
                      id="subject-credits"
                      type="number"
                      min="1"
                      max="10"
                      value={values.creditHours}
                      onChange={(e) => handleChange("creditHours", e.target.value)}
                      placeholder="3"
                      hasError={Boolean(fieldErrors.creditHours)}
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    label="Internal Marks"
                    htmlFor="subject-internal"
                    error={fieldErrors.internalMarks}
                  >
                    <Input
                      id="subject-internal"
                      type="number"
                      min="0"
                      max="100"
                      value={values.internalMarks}
                      onChange={(e) => handleChange("internalMarks", e.target.value)}
                      placeholder="40"
                      hasError={Boolean(fieldErrors.internalMarks)}
                    />
                  </FormField>

                  <FormField
                    label="Board Marks"
                    htmlFor="subject-board"
                    error={fieldErrors.boardMarks}
                  >
                    <Input
                      id="subject-board"
                      type="number"
                      min="0"
                      max="100"
                      value={values.boardMarks}
                      onChange={(e) => handleChange("boardMarks", e.target.value)}
                      placeholder="60"
                      hasError={Boolean(fieldErrors.boardMarks)}
                    />
                  </FormField>
                </div>
              </div>
            </div>

            {/* 3. Display Section */}
            <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--admin-text-main)]">
                  3. Display & Visibility
                </h3>
                <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5">
                  Public description, cover media, and publication status.
                </p>
              </div>

              <div className="space-y-4">
                <FormField
                  label="Description"
                  htmlFor="subject-description"
                  error={fieldErrors.description}
                  helpText="Short overview of the subject displayed on the notes overview page."
                >
                  <Textarea
                    id="subject-description"
                    rows={3}
                    value={values.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    placeholder="Brief description of the subject and core learning goals..."
                    hasError={Boolean(fieldErrors.description)}
                  />
                </FormField>

                <FormField
                  label="Cover Image URL"
                  htmlFor="subject-cover"
                  error={fieldErrors.coverImageUrl}
                  helpText="Optional HTTPS URL to an illustration or book cover."
                >
                  <Input
                    id="subject-cover"
                    type="url"
                    value={values.coverImageUrl}
                    onChange={(e) => handleChange("coverImageUrl", e.target.value)}
                    placeholder="https://example.com/cover.jpg"
                    hasError={Boolean(fieldErrors.coverImageUrl)}
                  />
                </FormField>

                <div className="pt-2 border-t border-[var(--admin-border-subtle)]">
                  <Switch
                    checked={values.isPublished}
                    onChange={(checked) => handleChange("isPublished", checked)}
                    label="Published to students"
                    description="When enabled, this subject and its chapters are visible publicly on BBA Easy Notes."
                  />
                </div>
              </div>
            </div>

            {/* Submit Action Bar */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                href={isEdit ? `/admin/subjects/${initialSubject.id}` : "/admin/subjects"}
                className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:opacity-90 text-white text-xs font-bold shadow-xs transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>{isEdit ? "Save Changes" : "Create Subject"}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Live Cover Preview */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <SubjectCoverPreview
                values={values}
                universityName={selectedUniversity}
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
