"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { sendMessage, getSettings, isSafeHttpUrl } from "@/lib/api";
import EmptyState from "@/components/EmptyState";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function BookOpenLogo({ className = "w-4 h-4 text-current" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
    </svg>
  );
}

function FullscreenLogo({ isFullscreen = false, className = "w-5 h-5 text-current" }) {
  if (isFullscreen) {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
      </svg>
    );
  }
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
    </svg>
  );
}

function QuillLogo({ className = "w-4 h-4 text-current" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.71 2.29a1 1 0 0 0-1.05-.24c-2.48.83-7.51 2.87-11.45 6.81A12.35 12.35 0 0 0 5.7 13.91L2.29 17.32a1 1 0 0 0-.29.71v3a1 1 0 0 0 1 1h3a1 1 0 0 0 .71-.29l3.41-3.41c1.68 1.48 3.32 2.22 5.05 2.22 4.18 0 7.83-4.22 8.54-16.71a1 1 0 0 0-.25-.85zM4 19.59l2.59-2.59 1.41 1.41L5.41 21H4v-1.41zm11-1.63c-1.35 0-2.73-.67-4.14-2.01l7.15-7.15a1 1 0 0 0-1.41-1.41L9.45 14.54C8.06 13.06 7.42 11.63 7.42 10.3c0-3.3 3.65-6.85 9.42-8.3-1.45 5.77-5 9.42-8.3 9.42z" />
    </svg>
  );
}

function ResourceTabIcon({ groupKey, isActive }) {
  const activeColor = "text-amber-400";
  if (groupKey === "syllabus") {
    return (
      <svg className={`w-4 h-4 shrink-0 transition-colors ${isActive ? activeColor : "text-blue-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 13.5h6m-6 3h4.5" />
      </svg>
    );
  }
  if (groupKey === "past_paper") {
    return (
      <BookOpenLogo className={`w-4 h-4 shrink-0 transition-colors ${isActive ? activeColor : "text-amber-600"}`} />
    );
  }
  if (groupKey === "model_paper") {
    return (
      <svg className={`w-4 h-4 shrink-0 transition-colors ${isActive ? activeColor : "text-purple-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12l.75.75 1.5-1.5" />
      </svg>
    );
  }
  return (
    <svg className={`w-4 h-4 shrink-0 transition-colors ${isActive ? activeColor : "text-emerald-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.516 0c.85.493 1.509 1.333 1.509 2.316V18" />
    </svg>
  );
}

const RESOURCE_GROUPS = [
  { key: "syllabus", label: "Syllabus", badgeClass: "bg-blue-50 text-blue-800 border-blue-200/80" },
  { key: "past_paper", label: "Past papers", badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80" },
  { key: "model_paper", label: "Model papers", badgeClass: "bg-purple-50 text-purple-800 border-purple-200/80" },
  { key: "student_note", label: "Student notes", badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200/80" },
];

// Botanical Leaf & Line Victorian Corner Filigree (exact original SVG)
function LeafCornerFiligree({ position = "top-left" }) {
  const rotation =
    position === "top-right"
      ? "rotate-90"
      : position === "bottom-right"
      ? "rotate-180"
      : position === "bottom-left"
      ? "-rotate-90"
      : "";

  return (
    <div
      className={`absolute w-10 h-10 pointer-events-none opacity-35 text-navy ${rotation} ${
        position.includes("top") ? "top-3 sm:top-4" : "bottom-3 sm:bottom-4"
      } ${position.includes("left") ? "left-3 sm:left-4" : "right-3 sm:right-4"}`}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        className="w-full h-full"
        aria-hidden="true"
      >
        <path d="M 12 12 Q 40 12 55 28 Q 28 55 12 12 Z" fill="currentColor" fillOpacity="0.12" />
        <path d="M 10 10 L 85 10 M 10 10 L 10 85" strokeWidth="2.5" />
        <path d="M 16 16 L 70 16 M 16 16 L 16 70" strokeWidth="1" strokeDasharray="3,3" />
        <path d="M 28 28 Q 45 35 55 22 Q 35 45 28 28" fill="currentColor" fillOpacity="0.22" />
        <path d="M 28 28 Q 35 45 22 55 Q 45 35 28 28" fill="currentColor" fillOpacity="0.22" />
        <circle cx="10" cy="10" r="3" fill="currentColor" />
        <circle cx="85" cy="10" r="2" fill="currentColor" />
        <circle cx="10" cy="85" r="2" fill="currentColor" />
      </svg>
    </div>
  );
}

function LeafDivider() {
  return (
    <div className="flex items-center justify-center my-2 text-navy/40" aria-hidden="true">
      <div className="h-[1px] w-14 bg-gradient-to-r from-transparent via-navy/30 to-navy/40" />
      <span className="mx-2 text-sm text-amber-600/90 select-none">❦</span>
      <div className="h-[1px] w-14 bg-gradient-to-l from-transparent via-navy/30 to-navy/40" />
    </div>
  );
}

function getRomanNumeral(num) {
  const map = {
    1: "I",
    2: "II",
    3: "III",
    4: "IV",
    5: "V",
    6: "VI",
    7: "VII",
    8: "VIII",
    9: "IX",
    10: "X",
    11: "XI",
    12: "XII",
  };
  return map[num] || String(num);
}

export default function SubjectDetailClient({ subject }) {
  const units = useMemo(() => {
    const raw = Array.isArray(subject?.units) ? subject.units : [];
    return [...raw].sort((a, b) => a.unitNumber - b.unitNumber);
  }, [subject]);

  const outline = useMemo(() => {
    const raw = Array.isArray(subject?.outline) ? subject.outline : [];
    return [...raw].sort((a, b) => a.unitNumber - b.unitNumber);
  }, [subject]);

  const resources = useMemo(
    () => (Array.isArray(subject?.resources) ? subject.resources : []),
    [subject],
  );

  const hasUnits = units.length > 0;
  const hasOutline = outline.length > 0;
  const hasResources = resources.length > 0;
  const hasDescription = Boolean(subject?.description && subject.description.trim());
  const isCompletelyEmpty = !hasUnits && !hasResources && !hasDescription && !hasOutline;

  // The list displays real units if available, or fallback outline units
  const displayItems = hasUnits ? units : (hasOutline ? outline : []);

  // Split units across the two open pages of the book when there are more than 2 units
  const splitIndex = useMemo(() => {
    if (displayItems.length <= 2) return displayItems.length;
    return Math.ceil(displayItems.length / 2);
  }, [displayItems.length]);

  const page1Items = useMemo(
    () => displayItems.slice(0, splitIndex),
    [displayItems, splitIndex],
  );
  const page2Items = useMemo(
    () => displayItems.slice(splitIndex),
    [displayItems, splitIndex],
  );

  // Right page view: "outline" (continuation of units) | "resources" (Files & Materials)
  const [rightPageView, setRightPageView] = useState("outline");

  useEffect(() => {
    if (displayItems.length > 2) {
      setRightPageView("outline");
    } else {
      setRightPageView("resources");
    }
  }, [displayItems.length]);

  const [showNotesNotice, setShowNotesNotice] = useState(false);
  const noticeTimerRef = useRef(null);

  const triggerNotesNotice = useCallback(() => {
    setShowNotesNotice(true);
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = setTimeout(() => {
      setShowNotesNotice(false);
    }, 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Group resources by type: Syllabus, Past papers, Model papers, Student notes
  const groupedResources = useMemo(() => {
    const map = {
      syllabus: [],
      past_paper: [],
      model_paper: [],
      student_note: [],
    };
    for (const res of resources) {
      if (map[res.type]) {
        map[res.type].push(res);
      }
    }
    return map;
  }, [resources]);

  const [activeResourceTab, setActiveResourceTab] = useState("all");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSyllabusOpen, setIsSyllabusOpen] = useState(false);

  // Full Screen Reading Mode toggle
  const toggleFullscreen = useCallback(() => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (typeof document !== "undefined" && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } catch {}
    } else {
      setIsFullscreen(false);
      try {
        if (typeof document !== "undefined" && document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      } catch {}
    }
  }, [isFullscreen]);

  // Listen for native Fullscreen changes and ESC key to exit
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (typeof document !== "undefined" && !document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (isSyllabusOpen) {
          setIsSyllabusOpen(false);
        } else if (isFullscreen) {
          setIsFullscreen(false);
          try {
            if (typeof document !== "undefined" && document.fullscreenElement && document.exitFullscreen) {
              document.exitFullscreen().catch(() => {});
            }
          } catch {}
        }
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("fullscreenchange", handleFullscreenChange);
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      if (typeof document !== "undefined") {
        document.removeEventListener("fullscreenchange", handleFullscreenChange);
        window.removeEventListener("keydown", handleKeyDown);
      }
    };
  }, [isFullscreen, isSyllabusOpen]);

  // "Suggest a note" / "Request these notes" modal state
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  const [suggestForm, setSuggestForm] = useState({
    name: "",
    email: "",
    message: "",
    website: "", // hidden honeypot field
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitStatus, setSubmitStatus] = useState("idle"); // "idle" | "submitting" | "success"
  const [isRequestFormEnabled, setIsRequestFormEnabled] = useState(true);

  useEffect(() => {
    let active = true;
    getSettings()
      .then((res) => {
        if (!active) return;
        if (res?.data?.featureFlags) {
          setIsRequestFormEnabled(res.data.featureFlags.requestFormEnabled !== false);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const messagePrefix = `Subject: ${subject.name} (${subject.slug})\n\n`;
  const maxUserMessageLength = Math.max(100, 2000 - messagePrefix.length);

  const hasBothMarks =
    subject.internalMarks !== null &&
    subject.internalMarks !== undefined &&
    subject.boardMarks !== null &&
    subject.boardMarks !== undefined;

  const visibleGroups = useMemo(() => {
    if (activeResourceTab === "all") {
      return RESOURCE_GROUPS.filter((g) => groupedResources[g.key].length > 0);
    }
    return RESOURCE_GROUPS.filter((g) => g.key === activeResourceTab);
  }, [activeResourceTab, groupedResources]);

  const openSuggestModal = () => {
    setIsSuggestModalOpen(true);
  };

  const resetSuggestModal = () => {
    setIsSuggestModalOpen(false);
    setSubmitStatus("idle");
    setFieldErrors({});
    setSubmitError("");
    setSuggestForm({
      name: "",
      email: "",
      message: "",
      website: "",
    });
  };

  const handleFieldChange = (field, value) => {
    setSuggestForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError("");
  };

  const handleSuggestSubmit = async (e) => {
    e.preventDefault();
    if (submitStatus === "submitting") return;

    const errors = {};
    const name = suggestForm.name.trim();
    const email = suggestForm.email.trim();
    const userMessage = suggestForm.message.trim();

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

    if (userMessage.length < 10) {
      errors.message = "Message must be at least 10 characters.";
    } else if (userMessage.length > maxUserMessageLength) {
      errors.message = `Message must be ${maxUserMessageLength} characters or fewer.`;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setSubmitStatus("submitting");

    const fullMessage = `${messagePrefix}${userMessage}`;

    const { error, status } = await sendMessage({
      type: "request",
      name,
      email,
      message: fullMessage,
      website: suggestForm.website,
    });

    if (status === 201 && !error) {
      setSubmitStatus("success");
      return;
    }

    setSubmitStatus("idle");
    if (status === 503) {
      setSubmitError(
        "This form is temporarily unavailable. Please try again later.",
      );
    } else if (status === 429) {
      setSubmitError(
        "You have sent too many requests recently. Please wait a while before trying again.",
      );
    } else if (status === 400) {
      setSubmitError(
        error || "Please check your details and make sure every field is valid.",
      );
    } else {
      setSubmitError(
        error || "We could not submit your request right now. Please try again shortly.",
      );
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-16 selection:bg-amber-200 selection:text-navy">
      <section
        id="book-workspace"
        className={
          isFullscreen
            ? "fixed inset-0 z-50 bg-[#070F1E] w-screen h-screen overflow-y-auto flex flex-col p-2 sm:p-4 lg:p-6"
            : "max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-6 sm:pt-8"
        }
      >
        {/* Fullscreen Reading Top Control Bar */}
        {isFullscreen && (
          <div className="w-full max-w-[1720px] mx-auto flex items-center justify-between pb-3 px-2 text-white select-none shrink-0 border-b border-white/10 mb-4">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-amber-400 font-serif font-bold text-sm sm:text-base flex items-center gap-2 shrink-0">
                <BookOpenLogo className="w-4 h-4 text-amber-400" />
                <span>BBA Easy Notes</span>
              </span>
              <span className="text-slate-500 hidden sm:inline">&bull;</span>
              <span className="text-xs sm:text-sm font-bold text-slate-200 truncate max-w-xs sm:max-w-md">
                {subject.name}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-navy font-bold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0"
              title="Exit Full Screen Mode (or press Esc)"
            >
              <FullscreenLogo isFullscreen={true} className="w-4 h-4 text-navy" />
              <span>Exit</span>
              <kbd className="hidden sm:inline bg-navy/20 px-1.5 py-0.5 rounded text-[10px] font-mono">
                ESC
              </kbd>
            </button>
          </div>
        )}

        {/* Normal Mode Top Action Bar */}
        {!isFullscreen && (
          <div className="flex items-center justify-end gap-2 mb-5">
            <button
              type="button"
              onClick={openSuggestModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer"
            >
              <span>+</span>
              <span>Suggest a note</span>
            </button>

            {!isCompletelyEmpty && (
              <button
                type="button"
                onClick={toggleFullscreen}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center bg-white hover:bg-navy text-navy hover:text-white border border-slate-300 hover:border-navy transition-all cursor-pointer shadow-xs hover:shadow-md group"
                title="Full Screen Reading"
                aria-label="Full Screen"
              >
                <FullscreenLogo
                  isFullscreen={false}
                  className="w-5 h-5 text-navy group-hover:text-amber-400 transition-colors"
                />
              </button>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* SUBJECT HEADER CARD (API FIELDS ONLY — hidden in fullscreen)      */}
        {/* ================================================================= */}
        {!isFullscreen && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-xs mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-2.5 min-w-0">
              {/* Pills: University, Semester, Domain */}
              <div className="flex flex-wrap items-center gap-2">
                {subject.university && (
                  <Link
                    href={`/notes?university=${encodeURIComponent(subject.university.slug)}`}
                    className="px-2.5 py-0.5 rounded-full bg-navy/10 text-navy text-xs font-bold hover:bg-navy/15 transition-colors"
                  >
                    {subject.university.name}
                    {subject.university.shortName
                      ? ` (${subject.university.shortName})`
                      : ""}
                  </Link>
                )}

                <span className="px-2.5 py-0.5 rounded-full bg-yellow text-navy text-xs font-bold">
                  Semester {subject.semester}
                </span>

                {subject.domain && (
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/80 text-xs font-semibold">
                    {subject.domain}
                  </span>
                )}
              </div>

              {/* Subject Name */}
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-navy tracking-tight leading-tight">
                {subject.name}
              </h1>

              {/* Optional Description */}
              {hasDescription && (
                <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
                  {subject.description}
                </p>
              )}

              {/* "Get full notes" Button Prominently Under Summary */}
              <div className="pt-1.5">
                {hasUnits ? (
                  <Link
                    href={`/notes/${encodeURIComponent(subject.slug)}/read?unit=1`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer group"
                  >
                    <BookOpenLogo className="w-4 h-4 text-amber-400" />
                    <span>Get full notes</span>
                    <svg
                      className="w-3.5 h-3.5 text-amber-300 transition-transform group-hover:translate-x-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                      />
                    </svg>
                  </Link>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={triggerNotesNotice}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer group"
                    >
                      <BookOpenLogo className="w-4 h-4 text-amber-400" />
                      <span>Get full notes</span>
                      <svg
                        className="w-3.5 h-3.5 text-amber-300 transition-transform group-hover:translate-x-0.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                        />
                      </svg>
                    </button>

                    {showNotesNotice && (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 max-w-xl transition-all duration-300 animate-fadeIn">
                        <span>Full notes for this subject will be added soon.</span>
                        <button
                          type="button"
                          onClick={openSuggestModal}
                          className="text-navy font-bold hover:underline cursor-pointer ml-auto"
                        >
                          Request these notes →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Metadata Strip: Course Code, Credit Hours, Internal/Board Marks */}
            {(subject.courseCode ||
              subject.creditHours != null ||
              hasBothMarks) && (
              <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2 shrink-0 text-xs">
                {subject.courseCode && (
                  <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 font-semibold">
                    <span className="text-slate-400 mr-1.5">Code:</span>
                    <span className="text-navy font-bold">{subject.courseCode}</span>
                  </div>
                )}

                {subject.creditHours != null && (
                  <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 font-semibold">
                    <span className="text-slate-400 mr-1.5">Credits:</span>
                    <span className="text-navy font-bold">
                      {subject.creditHours} {subject.creditHours === 1 ? "Credit Hour" : "Credit Hours"}
                    </span>
                  </div>
                )}

                {hasBothMarks && (
                  <div className="px-3 py-1.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-950 font-semibold">
                    Internal {subject.internalMarks} / Board {subject.boardMarks}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}

        {/* ================================================================= */}
        {/* EMPTY STATE (NO UNITS AND NO RESOURCES)                           */}
        {/* ================================================================= */}
        {isCompletelyEmpty ? (
          <div className="max-w-2xl mx-auto my-10">
            <EmptyState
              title="Notes for this subject are being prepared"
              message="We haven't published units or resources for this subject yet. Let us know if you need them soon or want to share a helpful link."
              action={
                <button
                  type="button"
                  onClick={openSuggestModal}
                  className="px-5 py-2.5 rounded-xl bg-yellow hover:bg-[#ffc642] text-navy text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Request these notes
                </button>
              }
            />
          </div>
        ) : (
          /* ================================================================= */
          /* OPEN-BOOK STUDY ROOM WORKSPACE (LEFT: UNITS | RIGHT: RESOURCES)   */
          /* ================================================================= */
          <div className="relative pl-0 lg:pl-11 xl:pl-12">
            {/* LEFT-EDGE VERTICAL BOOK INDEX TABS */}
            <div className="hidden lg:flex flex-col gap-2 absolute left-0 top-12 bottom-12 z-30 select-none">
              {/* Consolidated "Units" Drawer / Card Tab */}
              {displayItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsSyllabusOpen((prev) => !prev)}
                  className={`flex items-center justify-center rounded-l-xl transition-all cursor-pointer font-serif ${
                    isSyllabusOpen
                      ? "w-11 xl:w-12 py-4 bg-amber-400 text-navy font-bold border-y-2 border-l-2 border-navy -translate-x-2.5 shadow-lg z-30 ring-1 ring-navy/10"
                      : "w-9 xl:w-10 py-3.5 bg-[#DCE2ED] hover:bg-white text-navy font-bold border-y border-l border-slate-300 shadow-xs hover:-translate-x-1"
                  }`}
                  title={isSyllabusOpen ? "Close Units drawer" : `Click to view all ${displayItems.length} units`}
                  aria-expanded={isSyllabusOpen}
                >
                  <div className="flex flex-col items-center justify-center gap-1.5 [writing-mode:vertical-rl] rotate-180">
                    <span className="text-[10px] xl:text-[11px] font-sans font-bold tracking-widest uppercase flex items-center gap-1.5">
                      <BookOpenLogo className="w-3.5 h-3.5" />
                      <span>Units ({displayItems.length})</span>
                    </span>
                  </div>
                </button>
              )}

              {/* Side Tab for Files & Materials */}
              <button
                type="button"
                onClick={() =>
                  setRightPageView((prev) =>
                    prev === "resources" && page2Items.length > 0 ? "outline" : "resources"
                  )
                }
                className={`flex items-center justify-center rounded-l-xl transition-all cursor-pointer font-serif ${
                  rightPageView === "resources"
                    ? "w-11 xl:w-12 py-3.5 bg-amber-400 text-navy font-bold border-y-2 border-l-2 border-navy -translate-x-2.5 shadow-lg z-30 ring-1 ring-navy/10"
                    : "w-9 xl:w-10 py-3 bg-[#E9ECF2] hover:bg-white text-slate-600 hover:text-navy border-y border-l border-slate-300 shadow-xs hover:-translate-x-1"
                }`}
                title={`Files & Materials (${resources.length})`}
              >
                <div className="flex flex-col items-center justify-center [writing-mode:vertical-rl] rotate-180">
                  <span className="text-[10px] xl:text-[11px] font-sans font-bold tracking-wider whitespace-nowrap">
                    Files ({resources.length})
                  </span>
                </div>
              </button>

              {/* Quick Suggest Action Tab at Bottom of Left Tabs */}
              <button
                type="button"
                onClick={openSuggestModal}
                className="w-9 xl:w-10 py-3 rounded-l-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 border-y border-l border-amber-500/40 flex flex-col items-center justify-center cursor-pointer transition-all hover:-translate-x-1 mt-auto shadow-xs"
                title="Suggest a note or resource for this subject"
              >
                <span className="text-xs font-bold">+</span>
                <span className="text-[9px] font-bold uppercase tracking-tighter [writing-mode:vertical-rl] rotate-180 mt-1">
                  Suggest
                </span>
              </button>
            </div>

            {/* Top Silk Bookmark Ribbons */}
            <div className="hidden lg:block absolute -top-4 left-[46%] -translate-x-full w-6 h-14 bg-gradient-to-b from-navy via-navy to-[#0a1630] rounded-t-sm shadow-md z-30 pointer-events-none">
              <div className="absolute bottom-0 inset-x-0 h-2 bg-[#060c1c] clip-v-tail" />
            </div>
            <div className="hidden lg:block absolute -top-4 left-[54%] w-5 h-12 bg-gradient-to-b from-[#F5B82E] via-amber-400 to-amber-500 rounded-t-sm shadow-md z-30 pointer-events-none">
              <div className="absolute bottom-0 inset-x-0 h-2 bg-amber-600 clip-v-tail" />
            </div>

            {/* ANIMATED EXPANDABLE "COURSE UNITS" PARCHMENT CARD */}
            {isSyllabusOpen && displayItems.length > 0 && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1.5px] transition-opacity"
                  onClick={() => setIsSyllabusOpen(false)}
                />
                <div
                  className="absolute left-10 lg:left-14 top-4 sm:top-6 z-50 w-80 sm:w-96 max-w-[94vw] bg-[#FDFBF7] border-2 border-[#D8C7A5] rounded-2xl shadow-[0_25px_60px_rgba(18,38,79,0.38)] p-5 sm:p-6 animate-parchment-in select-none"
                  onClick={(e) => e.stopPropagation()}
                >
                  <LeafCornerFiligree position="top-left" />
                  <LeafCornerFiligree position="top-right" />
                  <LeafCornerFiligree position="bottom-left" />
                  <LeafCornerFiligree position="bottom-right" />

                  <div className="absolute inset-2.5 border border-[#E8DFC9] rounded-xl pointer-events-none" />

                  <button
                    type="button"
                    onClick={() => setIsSyllabusOpen(false)}
                    className="absolute top-3.5 right-3.5 text-slate-400 hover:text-navy text-sm font-bold w-7 h-7 rounded-full hover:bg-slate-200/60 flex items-center justify-center transition-colors cursor-pointer z-10"
                    title="Close Units"
                    aria-label="Close Units"
                  >
                    ✕
                  </button>

                  <div className="text-center pt-1 pb-2 relative z-10">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#8F764B] bg-[#EFE8D6] px-2.5 py-0.5 rounded-full border border-[#D6C4A1]">
                      {displayItems.length} {displayItems.length === 1 ? "Unit" : "Units"} • TU BBA
                    </span>
                    <h3 className="font-serif font-bold text-2xl text-navy tracking-tight mt-1.5">
                      Course Units
                    </h3>
                    <div className="flex items-center justify-center gap-2 my-2 text-navy/40">
                      <div className="h-[1px] w-12 bg-gradient-to-r from-transparent via-[#C4B290] to-[#C4B290]" />
                      <span className="text-xs text-[#A88E60] select-none">❦</span>
                      <div className="h-[1px] w-12 bg-gradient-to-l from-transparent via-[#C4B290] to-[#C4B290]" />
                    </div>
                  </div>

                  <div className="space-y-1.5 relative z-10 my-1 max-h-[58vh] overflow-y-auto pr-1.5 [scrollbar-width:thin]">
                    {displayItems.map((u) => {
                      const padded = String(u.unitNumber).padStart(2, "0");
                      if (hasUnits) {
                        return (
                          <Link
                            key={u.id ?? u.unitNumber}
                            href={`/notes/${encodeURIComponent(subject.slug)}/read?unit=${encodeURIComponent(String(u.unitNumber))}`}
                            onClick={() => setIsSyllabusOpen(false)}
                            className="group relative flex items-start gap-2.5 p-2.5 rounded-xl border border-transparent hover:border-[#D6C4A1] bg-white/70 hover:bg-[#F4EFE3] transition-all cursor-pointer font-serif shadow-2xs hover:shadow-xs"
                          >
                            <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10.5px] font-sans font-bold bg-[#EFE8D6] text-navy border border-[#D6C4A1] rounded shrink-0 mt-0.5">
                              Unit {padded}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="text-[13px] sm:text-[13.5px] font-bold text-slate-800 group-hover:text-navy leading-snug">
                                {u.title}
                              </div>
                              {(u.summary || u.blurb) && (
                                <p className="text-[11px] text-slate-500 font-sans line-clamp-1 mt-0.5">
                                  {u.summary || u.blurb}
                                </p>
                              )}
                            </div>
                            <span className="text-xs text-amber-700 opacity-0 group-hover:opacity-100 transition-opacity font-sans font-bold shrink-0 self-center">
                              Read →
                            </span>
                          </Link>
                        );
                      }

                      return (
                        <button
                          key={u.unitNumber}
                          type="button"
                          onClick={() => {
                            setIsSyllabusOpen(false);
                            triggerNotesNotice();
                          }}
                          className="w-full text-left group relative flex items-start gap-2.5 p-2.5 rounded-xl border border-transparent hover:border-[#D6C4A1] bg-white/70 hover:bg-[#F4EFE3] transition-all cursor-pointer font-serif"
                        >
                          <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10.5px] font-sans font-bold bg-[#EFE8D6] text-navy border border-[#D6C4A1] rounded shrink-0 mt-0.5">
                            Unit {padded}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] sm:text-[13.5px] font-bold text-slate-800 group-hover:text-navy leading-snug">
                              {u.title}
                            </div>
                            {(u.summary || u.blurb) && (
                              <p className="text-[11px] text-slate-500 font-sans line-clamp-1 mt-0.5">
                                {u.summary || u.blurb}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 mt-1 text-center relative z-10">
                    <div className="flex items-center justify-center gap-2 text-navy/30">
                      <div className="h-[1px] w-10 bg-[#D4C3A3]" />
                      <span className="text-xs text-[#B5A07A]">❧</span>
                      <div className="h-[1px] w-10 bg-[#D4C3A3]" />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Inline 5-second Notice Above Book */}
            {showNotesNotice && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-center justify-between gap-3 shadow-xs animate-fadeIn">
                <div className="flex items-center gap-2">
                  <BookOpenLogo className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Full notes for this subject will be added soon.</span>
                </div>
                <button
                  type="button"
                  onClick={openSuggestModal}
                  className="text-navy font-bold hover:underline cursor-pointer shrink-0"
                >
                  Request these notes →
                </button>
              </div>
            )}

            {/* Navy Hardcover Book Casing */}
            <div className="relative bg-[#0F1E3D] border-4 border-[#1E3A70] rounded-2xl p-2.5 sm:p-3 lg:p-4 shadow-[0_22px_50px_rgba(18,38,79,0.22)]">
              <div className="absolute inset-1 border border-white/10 rounded-xl pointer-events-none" />

              {/* Two Open Pages */}
              <div className="relative grid grid-cols-1 lg:grid-cols-2 bg-white rounded-xl overflow-hidden shadow-inner border border-slate-200">
                {/* Center Spine Shadow */}
                <div className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-14 bg-gradient-to-r from-transparent via-slate-900/10 to-transparent z-20 pointer-events-none" />
                <div className="hidden lg:block absolute inset-y-0 left-1/2 w-[1px] bg-slate-300 z-20 pointer-events-none" />

                {/* =========================================================== */}
                {/* PAGE 1 (LEFT): CHAPTER UNITS / AT A GLANCE OUTLINE          */}
                {/* =========================================================== */}
                <div className="p-6 sm:p-8 lg:p-10 relative flex flex-col justify-between min-h-[620px] sm:min-h-[660px] lg:min-h-[700px] bg-[#FCFDFD]">
                  <LeafCornerFiligree position="top-left" />
                  <LeafCornerFiligree position="top-right" />
                  <LeafCornerFiligree position="bottom-left" />
                  <LeafCornerFiligree position="bottom-right" />

                  <div className="absolute inset-3 sm:inset-4.5 border border-slate-200/90 rounded-lg pointer-events-none" />
                  <div className="absolute inset-4 sm:inset-5.5 border border-slate-100 rounded-md pointer-events-none" />

                  <div className="relative z-10 flex-1 flex flex-col">
                    <div className="text-center pb-3">
                      <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-navy bg-navy/10 px-2.5 py-0.5 rounded">
                        {hasUnits ? `STUDY UNITS • ${units.length}` : `COURSE OUTLINE • ${outline.length}`}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-serif font-bold italic text-navy mt-2 leading-tight">
                        At a glance
                      </h2>
                      <LeafDivider />
                      {hasDescription && (
                        <p className="text-xs sm:text-[13.5px] text-slate-700 font-serif leading-relaxed text-justify sm:text-center pt-1 max-w-xl mx-auto">
                          {subject.description}
                        </p>
                      )}
                    </div>

                    {page1Items.length > 0 ? (
                      <div className="space-y-2.5 sm:space-y-3 mt-1 flex-1 overflow-y-auto max-h-[540px] lg:max-h-[580px] pr-1.5 [scrollbar-width:thin]">
                        {page1Items.map((item) => {
                          const descriptionText = hasUnits ? item.summary : item.blurb;
                          if (hasUnits) {
                            return (
                              <Link
                                key={item.id ?? item.unitNumber}
                                href={`/notes/${encodeURIComponent(subject.slug)}/read?unit=${encodeURIComponent(String(item.unitNumber))}`}
                                className="group block p-3.5 sm:p-4 rounded-xl bg-white hover:bg-[#FAF7EE] border border-slate-200/90 hover:border-navy/40 shadow-2xs hover:shadow-sm transition-all"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy/10 text-navy">
                                        Unit {item.unitNumber}
                                      </span>
                                      <span className="text-[10px] font-serif italic text-slate-400">
                                        Chapter {getRomanNumeral(item.unitNumber)}
                                      </span>
                                    </div>

                                    <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-navy leading-snug transition-colors">
                                      {item.title}
                                    </h3>

                                    {descriptionText && (
                                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                                        {descriptionText}
                                      </p>
                                    )}
                                  </div>

                                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy text-white text-[11px] font-bold shrink-0 group-hover:bg-navy-dark transition-colors">
                                    <span>Read</span>
                                    <span className="text-amber-300 transition-transform group-hover:translate-x-0.5">
                                      →
                                    </span>
                                  </span>
                                </div>
                              </Link>
                            );
                          }

                          return (
                            <button
                              key={item.unitNumber}
                              type="button"
                              onClick={triggerNotesNotice}
                              className="group text-left block w-full p-3.5 sm:p-4 rounded-xl bg-white hover:bg-slate-50/80 border border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy/10 text-navy">
                                      Unit {item.unitNumber}
                                    </span>
                                    <span className="text-[10px] font-serif italic text-slate-400">
                                      Chapter {getRomanNumeral(item.unitNumber)}
                                    </span>
                                  </div>

                                  <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-navy leading-snug transition-colors">
                                    {item.title}
                                  </h3>

                                  {descriptionText && (
                                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                                      {descriptionText}
                                    </p>
                                  )}
                                </div>

                                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 group-hover:bg-amber-100 text-slate-600 group-hover:text-amber-900 text-[11px] font-bold shrink-0 transition-colors">
                                  <span>Soon</span>
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="my-auto py-6">
                        <EmptyState
                          compact
                          title="Notes for this subject are being prepared"
                          message="Chapter units have not been published yet."
                          action={
                            <button
                              type="button"
                              onClick={openSuggestModal}
                              className="px-4 py-2 rounded-xl bg-yellow hover:bg-[#ffc642] text-navy text-xs font-bold transition-colors cursor-pointer"
                            >
                              Request these notes
                            </button>
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400 relative z-10">
                    <span>
                      {page2Items.length > 0
                        ? `Units 1–${page1Items.length} of ${displayItems.length}`
                        : `${displayItems.length} ${displayItems.length === 1 ? "Unit" : "Units"}`}
                    </span>
                    <span>{subject.university?.shortName || "BBA Easy Notes"}</span>
                  </div>
                </div>

                {/* =========================================================== */}
                {/* PAGE 2 (RIGHT): OUTLINE CONTINUATION OR RESOURCES           */}
                {/* =========================================================== */}
                <div className="p-6 sm:p-8 lg:p-10 relative flex flex-col justify-between min-h-[620px] sm:min-h-[660px] lg:min-h-[700px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200">
                  <LeafCornerFiligree position="top-left" />
                  <LeafCornerFiligree position="top-right" />
                  <LeafCornerFiligree position="bottom-left" />
                  <LeafCornerFiligree position="bottom-right" />

                  <div className="absolute inset-3 sm:inset-4.5 border border-slate-200/90 rounded-lg pointer-events-none" />
                  <div className="absolute inset-4 sm:inset-5.5 border border-slate-100 rounded-md pointer-events-none" />

                  <div className="relative z-10 flex-1 flex flex-col">
                    {/* Top tab switcher between Outline (cont.) and Files & Materials */}
                    {page2Items.length > 0 && (
                      <div className="flex items-center justify-center mb-3">
                        <div className="inline-flex items-center bg-[#FAF7EE] border border-[#E3D9C3] rounded-xl p-0.5">
                          <button
                            type="button"
                            onClick={() => setRightPageView("outline")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                              rightPageView === "outline"
                                ? "bg-navy text-white shadow-xs"
                                : "text-slate-600 hover:text-navy hover:bg-[#F2ECE0]"
                            }`}
                          >
                            <span>Outline (cont.)</span>
                            <span
                              className={`text-[10px] px-1.5 rounded-full ${
                                rightPageView === "outline"
                                  ? "bg-amber-400 text-navy"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {page2Items.length}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setRightPageView("resources")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                              rightPageView === "resources"
                                ? "bg-navy text-white shadow-xs"
                                : "text-slate-600 hover:text-navy hover:bg-[#F2ECE0]"
                            }`}
                          >
                            <span>Files &amp; Materials</span>
                            <span
                              className={`text-[10px] px-1.5 rounded-full ${
                                rightPageView === "resources"
                                  ? "bg-amber-400 text-navy"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {resources.length}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {rightPageView === "outline" && page2Items.length > 0 ? (
                      /* OUTLINE CONTINUATION VIEW (PAGE 2) */
                      <>
                        <div className="text-center pb-3">
                          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-navy bg-navy/10 px-2.5 py-0.5 rounded">
                            {hasUnits
                              ? `STUDY UNITS (CONT.) • ${page2Items.length}`
                              : `COURSE OUTLINE (CONT.) • ${page2Items.length}`}
                          </span>
                          <h2 className="text-xl sm:text-2xl font-serif font-bold italic text-navy mt-2 leading-tight">
                            Course Outline (cont.)
                          </h2>
                          <LeafDivider />
                        </div>

                        <div className="space-y-2.5 sm:space-y-3 mt-1 flex-1 overflow-y-auto max-h-[540px] lg:max-h-[580px] pr-1.5 [scrollbar-width:thin]">
                          {page2Items.map((item) => {
                            const descriptionText = hasUnits ? item.summary : item.blurb;
                            if (hasUnits) {
                              return (
                                <Link
                                  key={item.id ?? item.unitNumber}
                                  href={`/notes/${encodeURIComponent(subject.slug)}/read?unit=${encodeURIComponent(String(item.unitNumber))}`}
                                  className="group block p-3.5 sm:p-4 rounded-xl bg-white hover:bg-[#FAF7EE] border border-slate-200/90 hover:border-navy/40 shadow-2xs hover:shadow-sm transition-all"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy/10 text-navy">
                                          Unit {item.unitNumber}
                                        </span>
                                        <span className="text-[10px] font-serif italic text-slate-400">
                                          Chapter {getRomanNumeral(item.unitNumber)}
                                        </span>
                                      </div>

                                      <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-navy leading-snug transition-colors">
                                        {item.title}
                                      </h3>

                                      {descriptionText && (
                                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                                          {descriptionText}
                                        </p>
                                      )}
                                    </div>

                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy text-white text-[11px] font-bold shrink-0 group-hover:bg-navy-dark transition-colors">
                                      <span>Read</span>
                                      <span className="text-amber-300 transition-transform group-hover:translate-x-0.5">
                                        →
                                      </span>
                                    </span>
                                  </div>
                                </Link>
                              );
                            }

                            return (
                              <button
                                key={item.unitNumber}
                                type="button"
                                onClick={triggerNotesNotice}
                                className="group text-left block w-full p-3.5 sm:p-4 rounded-xl bg-white hover:bg-slate-50/80 border border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy/10 text-navy">
                                        Unit {item.unitNumber}
                                      </span>
                                      <span className="text-[10px] font-serif italic text-slate-400">
                                        Chapter {getRomanNumeral(item.unitNumber)}
                                      </span>
                                    </div>

                                    <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-navy leading-snug transition-colors">
                                      {item.title}
                                    </h3>

                                    {descriptionText && (
                                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                                        {descriptionText}
                                      </p>
                                    )}
                                  </div>

                                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 group-hover:bg-amber-100 text-slate-600 group-hover:text-amber-900 text-[11px] font-bold shrink-0 transition-colors">
                                    <span>Soon</span>
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      /* FILES & MATERIALS VIEW (PAGE 2) */
                      <>
                        <div className="text-center pb-3">
                          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded">
                            STUDY RESOURCES &bull; {resources.length}
                          </span>
                          <h2 className="text-xl sm:text-2xl font-serif font-bold italic text-navy mt-2 leading-tight">
                            Files &amp; Materials
                          </h2>
                          <LeafDivider />
                        </div>

                        {/* Resource Group Filter Tabs */}
                        {hasResources && (
                          <div className="mb-4 bg-[#FAF7EE] border border-[#E3D9C3] rounded-xl p-1 flex items-center gap-1 overflow-x-auto scrollbar-none">
                            <button
                              type="button"
                              onClick={() => setActiveResourceTab("all")}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                                activeResourceTab === "all"
                                  ? "bg-navy text-white shadow-xs"
                                  : "text-slate-600 hover:text-navy hover:bg-[#F2ECE0]"
                              }`}
                            >
                              <span>All</span>
                              <span
                                className={`text-[10px] px-1.5 rounded-full ${
                                  activeResourceTab === "all"
                                    ? "bg-amber-400 text-navy"
                                    : "bg-slate-200 text-slate-700"
                                }`}
                              >
                                {resources.length}
                              </span>
                            </button>

                            {RESOURCE_GROUPS.map((group) => {
                              const count = groupedResources[group.key].length;
                              const isActive = activeResourceTab === group.key;
                              return (
                                <button
                                  key={group.key}
                                  type="button"
                                  onClick={() => setActiveResourceTab(group.key)}
                                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                                    isActive
                                      ? "bg-navy text-white shadow-xs"
                                      : "text-slate-600 hover:text-navy hover:bg-[#F2ECE0]"
                                  }`}
                                >
                                  <ResourceTabIcon groupKey={group.key} isActive={isActive} />
                                  <span>{group.label}</span>
                                  <span
                                    className={`text-[10px] px-1.5 rounded-full ${
                                      isActive
                                        ? "bg-amber-400 text-navy"
                                        : "bg-slate-200 text-slate-700"
                                    }`}
                                  >
                                    {count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Grouped Resource Lists */}
                        {hasResources ? (
                          <div className="space-y-5 flex-1 overflow-y-auto max-h-[540px] lg:max-h-[580px] pr-1.5 [scrollbar-width:thin]">
                            {visibleGroups.map((group) => {
                              const items = groupedResources[group.key];
                              if (items.length === 0) {
                                return (
                                  <div key={group.key} className="py-4">
                                    <EmptyState
                                      compact
                                      title={`No ${group.label.toLowerCase()} yet`}
                                      message={`Approved ${group.label.toLowerCase()} for this subject will appear here.`}
                                      action={
                                        <button
                                          type="button"
                                          onClick={openSuggestModal}
                                          className="px-4 py-1.5 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy-dark transition-colors cursor-pointer"
                                        >
                                          Suggest a note
                                        </button>
                                      }
                                    />
                                  </div>
                                );
                              }

                              return (
                                <div key={group.key}>
                                  <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy">
                                      {group.label}
                                    </h3>
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${group.badgeClass}`}
                                    >
                                      {items.length}
                                    </span>
                                  </div>

                                  <div className="space-y-2">
                                    {items.map((res) => {
                                      const safeUrl = isSafeHttpUrl(res.url);
                                      const metaParts = [];
                                      if (res.year != null) metaParts.push(String(res.year));
                                      if (res.sharedBy) metaParts.push(`Shared by ${res.sharedBy}`);

                                      return (
                                        <div
                                          key={res.id}
                                          className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 hover:border-navy/30 transition-colors"
                                        >
                                          <div className="min-w-0 flex-1">
                                            <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug">
                                              {res.title}
                                            </h4>
                                            {metaParts.length > 0 && (
                                              <p className="text-[11px] text-slate-500 mt-0.5">
                                                {metaParts.join(" · ")}
                                              </p>
                                            )}
                                          </div>

                                          {safeUrl ? (
                                            <a
                                              href={res.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              data-resource-id={res.id}
                                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy hover:bg-navy-dark text-white text-[11px] font-bold shrink-0 transition-colors"
                                            >
                                              <span>Open</span>
                                              <span aria-hidden="true">↗</span>
                                            </a>
                                          ) : (
                                            <span className="text-[11px] text-slate-400 font-medium shrink-0">
                                              Unavailable
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="my-auto py-6">
                            <EmptyState
                              compact
                              title="No resources yet"
                              message="Syllabus, past papers, model papers, and student notes will appear here once added."
                              action={
                                <button
                                  type="button"
                                  onClick={openSuggestModal}
                                  className="px-4 py-2 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-bold transition-colors cursor-pointer"
                                >
                                  Suggest a note
                                </button>
                              }
                            />
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between text-xs relative z-10">
                    {rightPageView === "outline" && page2Items.length > 0 ? (
                      <>
                        <span className="text-[11px] text-slate-400">
                          Units {splitIndex + 1}–{displayItems.length} of {displayItems.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setRightPageView("resources")}
                          className="text-xs font-bold text-navy hover:underline cursor-pointer"
                        >
                          Files &amp; Materials ({resources.length}) →
                        </button>
                      </>
                    ) : (
                      <>
                        {page2Items.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => setRightPageView("outline")}
                            className="text-xs font-bold text-navy hover:underline cursor-pointer"
                          >
                            ← Back to Outline
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Have a helpful link or paper?
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={openSuggestModal}
                          className="text-xs font-bold text-navy hover:underline cursor-pointer"
                        >
                          Suggest a note →
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Book Drop Shadow */}
            <div className="h-5 w-[88%] mx-auto bg-slate-900/15 rounded-full blur-[12px] mt-3 pointer-events-none" />
          </div>
        )}
      </section>

      {/* =================================================================== */}
      {/* SUGGEST A NOTE / REQUEST THESE NOTES MODAL                          */}
      {/* =================================================================== */}
      {isSuggestModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-xs"
          onClick={resetSuggestModal}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 relative shadow-2xl text-slate-800 border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 shrink-0">
              <div>
                <h3 className="font-bold text-lg sm:text-xl text-navy">
                  Suggest a note
                </h3>
                <p className="text-[11.5px] text-slate-500 mt-0.5">
                  {subject.name}
                  {subject.university?.shortName
                    ? ` · ${subject.university.shortName}`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={resetSuggestModal}
                aria-label="Close modal"
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto pt-4 flex-1">
              {submitStatus === "success" ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-bold border-2 border-emerald-400">
                    ✓
                  </div>
                  <h4 className="font-bold text-lg text-slate-900">
                    Suggestion Received!
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
                    Thank you! Your note request or suggestion for{" "}
                    <strong>{subject.name}</strong> has been sent to our team for review.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={resetSuggestModal}
                      className="px-6 py-2 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : !isRequestFormEnabled ? (
                <div className="py-8 text-center text-slate-600 text-xs sm:text-sm">
                  This form is temporarily unavailable. Please try again later.
                </div>
              ) : (
                <form onSubmit={handleSuggestSubmit} noValidate className="space-y-3.5 text-xs">
                  <div className="p-3 bg-blue-50 border border-blue-200/80 rounded-xl leading-relaxed text-blue-900">
                    Share a link to helpful notes, past papers, or syllabus materials—or let us know which topics you need for this subject. Our team reviews every submission before publishing.
                  </div>

                  {/* Hidden honeypot field */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="suggest-note-website">Website</label>
                    <input
                      id="suggest-note-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={suggestForm.website}
                      onChange={(e) => handleFieldChange("website", e.target.value)}
                    />
                  </div>

                  {/* Form-level error (400 / 429 / network) */}
                  {submitError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
                    >
                      {submitError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="suggest-note-name"
                      className="font-bold text-navy block mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="suggest-note-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      placeholder="e.g. Suman Karki"
                      value={suggestForm.name}
                      onChange={(e) => handleFieldChange("name", e.target.value)}
                      className={`w-full px-3 py-2 bg-slate-50 border rounded-lg text-xs text-navy focus:outline-none focus:ring-2 focus:ring-navy/20 ${
                        fieldErrors.name
                          ? "border-rose-400 focus:border-rose-500"
                          : "border-slate-200 focus:border-navy"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="suggest-note-email"
                      className="font-bold text-navy block mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="suggest-note-email"
                      type="email"
                      required
                      maxLength={120}
                      placeholder="e.g. suman@example.com"
                      value={suggestForm.email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      className={`w-full px-3 py-2 bg-slate-50 border rounded-lg text-xs text-navy focus:outline-none focus:ring-2 focus:ring-navy/20 ${
                        fieldErrors.email
                          ? "border-rose-400 focus:border-rose-500"
                          : "border-slate-200 focus:border-navy"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="suggest-note-message"
                        className="font-bold text-navy block"
                      >
                        Message or Note Link
                      </label>
                      <span className="text-[10.5px] text-slate-400">
                        {suggestForm.message.trim().length}/{maxUserMessageLength}
                      </span>
                    </div>
                    <textarea
                      id="suggest-note-message"
                      required
                      minLength={10}
                      maxLength={maxUserMessageLength}
                      rows={4}
                      placeholder="Paste a link to the note or tell us which chapters/papers you are requesting..."
                      value={suggestForm.message}
                      onChange={(e) => handleFieldChange("message", e.target.value)}
                      className={`w-full px-3 py-2 bg-slate-50 border rounded-lg text-xs text-navy focus:outline-none focus:ring-2 focus:ring-navy/20 ${
                        fieldErrors.message
                          ? "border-rose-400 focus:border-rose-500"
                          : "border-slate-200 focus:border-navy"
                      }`}
                    />
                    {fieldErrors.message && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={resetSuggestModal}
                      disabled={submitStatus === "submitting"}
                      className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitStatus === "submitting"}
                      className="px-5 py-2 rounded-lg bg-navy hover:bg-navy-dark text-white font-bold text-xs shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitStatus === "submitting" ? "Sending..." : "Send Suggestion"}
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
