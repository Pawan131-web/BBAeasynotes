"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { getNotices, sendMessage, isSafeHttpUrl } from "@/lib/api";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatNoticeDate(isoDate) {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function validateRequestForm(form) {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const message = form.message.trim();

  if (name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (name.length > 80) {
    errors.name = "Name must be 80 characters or fewer.";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (email.length > 120 || !EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (message.length < 10) {
    errors.message = "Message must be at least 10 characters.";
  } else if (message.length > 2000) {
    errors.message = "Message must be 2000 characters or fewer.";
  }

  return errors;
}

export default function NoticeBoardFeed({ isFloating = false }) {
  const [notices, setNotices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  // Share notification toast
  const [toastMessage, setToastMessage] = useState("");
  const toastTimeoutRef = useRef(null);

  // Request a post form state (backed by POST /api/messages with type "request")
  const [requestForm, setRequestForm] = useState({
    name: "",
    email: "",
    message: "",
    website: "", // hidden honeypot field
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [requestStatus, setRequestStatus] = useState("idle"); // "idle" | "submitting" | "success"

  const loadNotices = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    const { data, error } = await getNotices({ limit: 20 });
    if (error) {
      setNotices([]);
      setLoadError(error);
    } else {
      setNotices(Array.isArray(data) ? data : []);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  // Listen for floating dock compose button
  useEffect(() => {
    const handleOpenModal = () => setIsRequestModalOpen(true);
    window.addEventListener("open-request-post-modal", handleOpenModal);
    return () => {
      window.removeEventListener("open-request-post-modal", handleOpenModal);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToastMessage(""), 2800);
  };

  // Plain share handler: Web Share API with copy-link fallback
  const handleShare = async (notice) => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "";
    const shareTitle = notice?.title || "BBA Easy Notes Notice";

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: shareTitle,
          text: notice?.body ? notice.body.slice(0, 140) : shareTitle,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Link copied to clipboard!");
        return;
      } catch {
        // fall through
      }
    }

    showToast("Could not copy link automatically.");
  };

  const handleFieldChange = (field, value) => {
    setRequestForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError("");
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (requestStatus === "submitting") return;

    const errors = validateRequestForm(requestForm);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setRequestStatus("submitting");

    const { error, status } = await sendMessage({
      type: "request",
      name: requestForm.name.trim(),
      email: requestForm.email.trim(),
      message: requestForm.message.trim(),
      website: requestForm.website,
    });

    if (status === 201 && !error) {
      setRequestStatus("success");
      return;
    }

    setRequestStatus("idle");
    if (status === 429) {
      setSubmitError(
        "You have sent too many requests recently. Please wait a while before trying again.",
      );
    } else if (status === 400) {
      setSubmitError(
        error || "Please check the form fields and make sure everything is valid.",
      );
    } else {
      setSubmitError(
        error || "We could not submit your request right now. Please try again shortly.",
      );
    }
  };

  const handleResetModal = () => {
    setIsRequestModalOpen(false);
    setRequestStatus("idle");
    setFieldErrors({});
    setSubmitError("");
    setRequestForm({
      name: "",
      email: "",
      message: "",
      website: "",
    });
  };

  return (
    <div className="relative w-full h-full flex flex-col font-sans select-text">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg border border-white/10 animate-fade-in pointer-events-none">
          {toastMessage}
        </div>
      )}

      {/* Main Feed Shell */}
      <div
        className={`relative z-10 bg-white flex flex-col overflow-hidden ${
          isFloating
            ? "border-0 shadow-none rounded-none h-full flex-1"
            : "rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm h-[580px] sm:h-[620px] lg:h-[660px] xl:h-[690px]"
        }`}
      >
        {/* Top App Bar (Standalone only; dock bar replaces it when floating) */}
        {!isFloating && (
          <div className="p-3 sm:p-3.5 border-b border-slate-100 flex items-center justify-between bg-white/95 backdrop-blur-md shrink-0">
            <Link
              href="/"
              className="group flex items-center min-w-0 select-none hover:opacity-95 transition-opacity"
              title="bbaeasynotes"
            >
              <span className="font-blink-brand text-[25px] sm:text-[28px] font-bold text-slate-950 tracking-tight leading-none flex items-center">
                bbaeasynotes
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsRequestModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-[11px] sm:text-xs font-bold transition-all shadow-xs hover:shadow-sm hover:scale-[1.02] cursor-pointer"
              title="Request to submit your announcement for admin review"
            >
              <span className="text-xs font-black">+</span>
              <span>Request a post</span>
            </button>
          </div>
        )}

        {/* Scrollable Notices List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 scrollbar-thin">
          {isLoading ? (
            <LoadingSkeleton variant="list" count={3} />
          ) : loadError ? (
            <div className="p-4">
              <ErrorState
                compact
                title="Could not load notices"
                message={loadError}
                onRetry={loadNotices}
              />
            </div>
          ) : notices.length === 0 ? (
            <div className="p-4">
              <EmptyState
                compact
                title="No notices yet"
                message="Announcements and exam updates will appear here once published."
                action={
                  <button
                    type="button"
                    onClick={() => setIsRequestModalOpen(true)}
                    className="px-4 py-1.5 rounded-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Request a post
                  </button>
                }
              />
            </div>
          ) : (
            notices.map((notice) => {
              const dateLabel = formatNoticeDate(notice.publishedAt);
              const hasImage = isSafeHttpUrl(notice.imageUrl);
              const hasVideo = isSafeHttpUrl(notice.videoUrl);

              return (
                <article
                  key={notice.id}
                  className="p-3.5 sm:p-4 bg-white flex flex-col gap-3"
                >
                  {/* Post Header: Avatar, Source, Date, Pinned Label, Plain Share Button */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative w-9 h-9 rounded-full shrink-0 ring-1 ring-slate-200/80 bg-slate-50 overflow-hidden">
                        <Image
                          src="/updatedsitelogo.png"
                          alt="BBA Easy Notes"
                          fill
                          className="object-contain p-1"
                          sizes="36px"
                        />
                      </div>

                      <div className="min-w-0 flex flex-col">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[13px] font-extrabold text-slate-900 tracking-tight truncate">
                            BBA Easy Notes
                          </span>
                          {notice.isPinned && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/90 text-amber-800 text-[10px] font-bold tracking-wide uppercase">
                              Pinned
                            </span>
                          )}
                        </div>
                        {dateLabel && (
                          <span className="text-[10.5px] text-slate-500 font-medium">
                            {dateLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Plain Share Button (Web Share API with copy-link fallback) */}
                    <button
                      type="button"
                      onClick={() => handleShare(notice)}
                      className="text-slate-500 hover:text-blue-600 hover:bg-slate-100 p-1.5 rounded-full transition-colors cursor-pointer shrink-0"
                      title="Share notice"
                      aria-label={`Share ${notice.title}`}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="1.9"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Notice Title & Body (Plain text only) */}
                  <div className="space-y-1.5">
                    <h4 className="text-[13.5px] sm:text-sm font-bold text-slate-900 leading-snug tracking-tight">
                      {notice.title}
                    </h4>
                    {notice.body && (
                      <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line break-words">
                        {notice.body}
                      </p>
                    )}
                  </div>

                  {/* Optional Image (http/https only, standard <img> with lazy loading) */}
                  {hasImage && (
                    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200/70 bg-slate-50 shadow-2xs">
                      <img
                        src={notice.imageUrl}
                        alt={notice.title}
                        loading="lazy"
                        className="w-full max-h-64 object-cover"
                      />
                    </div>
                  )}

                  {/* Optional Video Link (http/https only, external safe link) */}
                  {hasVideo && (
                    <div>
                      <a
                        href={notice.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 text-xs font-semibold text-blue-700 transition-colors"
                      >
                        <svg
                          className="w-3.5 h-3.5 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span>Watch video</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* ==================== REQUEST A POST MODAL ==================== */}
      {isRequestModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
          onClick={handleResetModal}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Request a Post
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Send an announcement or notice request for admin review
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetModal}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-200/80 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto flex-1">
              {requestStatus === "success" ? (
                <div className="py-8 flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl font-bold mb-3 shadow-inner">
                    ✓
                  </div>
                  <h4 className="text-lg font-black text-slate-900 mb-1">
                    Request Submitted!
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-sm mb-6 leading-relaxed">
                    Thank you! Your post request has been sent to our admin team for review.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetModal}
                    className="px-6 py-2.5 rounded-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-sm hover:scale-[1.02] cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleFormSubmit}
                  noValidate
                  className="flex flex-col gap-3.5"
                >
                  {/* Hidden honeypot field — must stay empty for real users */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="notice-request-website">Website</label>
                    <input
                      id="notice-request-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={requestForm.website}
                      onChange={(e) => handleFieldChange("website", e.target.value)}
                    />
                  </div>

                  {/* Form-level error banner (400 / 429 / network) */}
                  {submitError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
                    >
                      {submitError}
                    </div>
                  )}

                  {/* Name (2 to 80 chars) */}
                  <div>
                    <label
                      htmlFor="notice-request-name"
                      className="block text-[11.5px] font-bold text-slate-700 mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="notice-request-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={requestForm.name}
                      onChange={(e) => handleFieldChange("name", e.target.value)}
                      placeholder="e.g. Suman Sharma"
                      className={`w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none ${
                        fieldErrors.name
                          ? "border-rose-400 focus:border-rose-500"
                          : "border-slate-200 focus:border-blue-500"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="notice-request-email"
                      className="block text-[11.5px] font-bold text-slate-700 mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="notice-request-email"
                      type="email"
                      required
                      maxLength={120}
                      value={requestForm.email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      placeholder="e.g. suman@example.com"
                      className={`w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none ${
                        fieldErrors.email
                          ? "border-rose-400 focus:border-rose-500"
                          : "border-slate-200 focus:border-blue-500"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  {/* Message (10 to 2000 chars) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="notice-request-message"
                        className="block text-[11.5px] font-bold text-slate-700"
                      >
                        Notice Details
                      </label>
                      <span className="text-[10.5px] text-slate-400">
                        {requestForm.message.trim().length}/2000
                      </span>
                    </div>
                    <textarea
                      id="notice-request-message"
                      required
                      minLength={10}
                      maxLength={2000}
                      rows={4}
                      value={requestForm.message}
                      onChange={(e) => handleFieldChange("message", e.target.value)}
                      placeholder="Share the notice details, university/campus, date, or link..."
                      className={`w-full bg-slate-50 border rounded-xl p-3 text-xs text-slate-800 focus:outline-none ${
                        fieldErrors.message
                          ? "border-rose-400 focus:border-rose-500"
                          : "border-slate-200 focus:border-blue-500"
                      }`}
                    />
                    {fieldErrors.message && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Actions */}
                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleResetModal}
                      disabled={requestStatus === "submitting"}
                      className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={requestStatus === "submitting"}
                      className="px-5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold transition-all shadow-sm hover:scale-[1.02] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {requestStatus === "submitting"
                        ? "Sending..."
                        : "Submit Request →"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
