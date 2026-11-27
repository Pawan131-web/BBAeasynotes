"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { getNotices, sendMessage, getSettings } from "@/lib/api";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function formatNoticeDate(isoDate) {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function formatNoticeRelativeTime(isoDate) {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";
  const now = new Date();
  const diffMs = now.getTime() - parsed.getTime();
  if (diffMs < 0) return "Just now";

  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays <= 7) return `${diffDays}d ago`;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function isSafeMediaUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.includes("..")) return false;

  // Site-relative paths matching ^/notices/[A-Za-z0-9._-]+\.(webp|png|jpg|jpeg|svg)$
  if (trimmed.startsWith("/notices/")) {
    if (trimmed.includes("//")) return false;
    return /^\/notices\/[A-Za-z0-9._-]+\.(webp|png|jpg|jpeg|svg)$/i.test(trimmed);
  }

  // Site-relative video paths matching ^/videos/[A-Za-z0-9._-]+\.(mp4|webm)$
  if (trimmed.startsWith("/videos/")) {
    if (trimmed.includes("//")) return false;
    return /^\/videos\/[A-Za-z0-9._-]+\.(mp4|webm)$/i.test(trimmed);
  }

  // Absolute URLs
  try {
    const parsed = new URL(trimmed);
    if (process.env.NODE_ENV === "production") {
      return parsed.protocol === "https:";
    }
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getYouTubeVideoId(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    const isYouTubeHost =
      host === "youtube.com" ||
      host === "www.youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtu.be";
    if (!isYouTubeHost) return null;

    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (parsed.pathname === "/watch") {
      const v = parsed.searchParams.get("v");
      return v && /^[a-zA-Z0-9_-]{11}$/.test(v) ? v : null;
    }

    const embedMatch = parsed.pathname.match(
      /^\/(?:embed|shorts)\/([a-zA-Z0-9_-]{11})/,
    );
    if (embedMatch) {
      return embedMatch[1];
    }
    return null;
  } catch {
    return null;
  }
}

export function resolvePlayableVideoUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("/videos/")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.pathname.startsWith("/videos/")) {
      return parsed.pathname;
    }
  } catch {}
  return trimmed;
}

function isDirectVideoUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = resolvePlayableVideoUrl(url);
  if (trimmed.startsWith("/videos/") && /\.(mp4|webm)$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return /\.(mp4|webm)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

const REQUEST_POST_TYPES = [
  "Exam Routine",
  "College Notice",
  "Notes / Syllabus",
  "Campus Event",
];

const REQUEST_UNIVERSITIES = [
  "All Universities",
  "Tribhuvan University (TU)",
  "Pokhara University (PU)",
  "Kathmandu University (KU)",
  "Purbanchal University (PoU)",
];

function composeRequestMessage(form) {
  const parts = ["Request a post", ""];
  if (form.postType) parts.push(`Category: ${form.postType}`);
  if (form.university && form.university !== "All Universities") {
    parts.push(`University: ${form.university}`);
  }
  const img = form.imageUrl.trim();
  const vid = form.videoUrl.trim();

  if (img) parts.push(`Image: ${img}`);
  if (vid) parts.push(`Video: ${vid}`);
  if (form.postType || (form.university && form.university !== "All Universities") || img || vid) {
    parts.push("");
  }

  parts.push(form.message.trim());
  return parts.join("\n");
}

function validateRequestStep1(form) {
  const errors = {};
  const message = form.message.trim();

  if (message.length < 10) {
    errors.message = "Message must be at least 10 characters.";
  }

  const composed = composeRequestMessage(form);
  if (composed.length > 2000) {
    errors.message = `Total request message exceeds 2000 characters (currently ${composed.length}). Please shorten your message or links.`;
  }

  return errors;
}

function validateRequestForm(form) {
  const errors = validateRequestStep1(form);
  const name = form.name.trim();
  const email = form.email.trim();
  const imageUrl = form.imageUrl.trim();
  const videoUrl = form.videoUrl.trim();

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

  if (imageUrl) {
    if (imageUrl.length > 500) {
      errors.imageUrl = "Image link must be 500 characters or fewer.";
    } else if (!isSafeMediaUrl(imageUrl)) {
      errors.imageUrl =
        "Please enter a valid https:// address or a site-relative path like /notices/photo.webp.";
    }
  }

  if (videoUrl) {
    if (videoUrl.length > 500) {
      errors.videoUrl = "Video link must be 500 characters or fewer.";
    } else if (!isSafeMediaUrl(videoUrl)) {
      errors.videoUrl =
        process.env.NODE_ENV === "production"
          ? "Please enter a valid https:// address for the video."
          : "Please enter a valid http:// or https:// address for the video.";
    }
  }

  return errors;
}

export function NoticeVideoPlayer({ videoUrl, title, isStory = false }) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (!isSafeMediaUrl(videoUrl)) return null;

  const resolvedUrl = resolvePlayableVideoUrl(videoUrl);
  const ytId = getYouTubeVideoId(resolvedUrl);
  if (ytId) {
    if (!isPlaying && !isStory) {
      return (
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/80 shadow-xs group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
            alt={title || "Video preview"}
            loading="lazy"
            width={480}
            height={360}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label="Play video"
            className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/25 transition-colors cursor-pointer"
          >
            <div className="w-13 h-9 sm:w-14 sm:h-10 rounded-xl bg-red-600 group-hover:bg-red-500 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
              <svg className="w-5 h-5 fill-current ml-0.5" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </button>
        </div>
      );
    }

    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/80 shadow-xs">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1${
            isStory ? "&mute=1" : ""
          }`}
          title={title || "YouTube video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  if (isDirectVideoUrl(resolvedUrl)) {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/80 shadow-xs">
        <video
          src={resolvedUrl}
          controls
          playsInline
          autoPlay={isStory}
          muted={isStory}
          preload="metadata"
          className="w-full h-full object-cover"
        >
          <source src={resolvedUrl} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }

  return (
    <div>
      <a
        href={resolvedUrl}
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
  );
}

export function NoticeImage({ imageUrl, title, isWelcome = false }) {
  if (!isSafeMediaUrl(imageUrl)) return null;

  return (
    <div
      className={`relative w-full ${
        isWelcome ? "aspect-16/10 bg-slate-50" : "aspect-[4/3] bg-slate-100"
      } rounded-2xl overflow-hidden border border-slate-200/70 shadow-xs group`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={title || "Notice image"}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className={`w-full h-full ${
          isWelcome ? "object-contain p-4" : "object-cover"
        } transition-transform duration-500 group-hover:scale-102`}
      />
    </div>
  );
}

export default function NoticeBoardFeed({ isFloating = false }) {
  const [notices, setNotices] = useState([]);
  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Client-side search state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Saved notices (localStorage only, no server call)
  const [savedIds, setSavedIds] = useState(new Set());
  const [filterSavedOnly, setFilterSavedOnly] = useState(false);

  // Active story viewer state
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);

  // Request a post modal
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isRequestFormEnabled, setIsRequestFormEnabled] = useState(true);

  // Toast notification
  const [toastMessage, setToastMessage] = useState("");
  const toastTimeoutRef = useRef(null);

  // Request a post form state
  const [requestStep, setRequestStep] = useState(1);
  const [requestForm, setRequestForm] = useState({
    postType: "Exam Routine",
    university: "All Universities",
    name: "",
    email: "",
    imageUrl: "",
    videoUrl: "",
    message: "",
    website: "", // hidden honeypot
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [requestStatus, setRequestStatus] = useState("idle");

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToastMessage(""), 2800);
  };

  // Load saved notice IDs from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("bba_saved_notices");
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          setSavedIds(new Set(arr));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Check request form feature flag
  useEffect(() => {
    let active = true;
    getSettings()
      .then((res) => {
        if (!active) return;
        if (res?.data?.featureFlags) {
          setIsRequestFormEnabled(
            res.data.featureFlags.requestFormEnabled !== false,
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Fetch feed data (notices & stories)
  const loadFeedData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const [noticesRes, storiesRes] = await Promise.all([
        getNotices({ type: "notice", limit: 30 }),
        getNotices({ type: "story", limit: 30 }),
      ]);

      if (noticesRes.error) {
        setNotices([]);
        setStories([]);
        setLoadError(noticesRes.error);
      } else {
        setNotices(Array.isArray(noticesRes.data) ? noticesRes.data : []);
        setStories(Array.isArray(storiesRes.data) ? storiesRes.data : []);
      }
    } catch (err) {
      setNotices([]);
      setStories([]);
      setLoadError(err?.message || "Failed to load notices");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFeedData();
  }, [loadFeedData]);

  // Global event listeners for floating header actions
  useEffect(() => {
    const handleOpenModal = () => setIsRequestModalOpen(true);
    const handleToggleSearch = () => setIsSearchOpen((prev) => !prev);
    const handleToggleSaved = () => setFilterSavedOnly((prev) => !prev);

    window.addEventListener("open-request-post-modal", handleOpenModal);
    window.addEventListener("toggle-notice-search", handleToggleSearch);
    window.addEventListener("toggle-saved-filter", handleToggleSaved);

    return () => {
      window.removeEventListener("open-request-post-modal", handleOpenModal);
      window.removeEventListener("toggle-notice-search", handleToggleSearch);
      window.removeEventListener("toggle-saved-filter", handleToggleSaved);
    };
  }, []);

  // Keyboard navigation for Story Viewer (Esc to close, left/right arrow to switch)
  useEffect(() => {
    if (activeStoryIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveStoryIndex(null);
      } else if (e.key === "ArrowLeft") {
        setActiveStoryIndex((prev) => (prev > 0 ? prev - 1 : prev));
      } else if (e.key === "ArrowRight") {
        setActiveStoryIndex((prev) =>
          prev < stories.length - 1 ? prev + 1 : prev,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeStoryIndex, stories.length]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  // Toggle Save (Bookmark)
  const handleToggleSave = (noticeId) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      const isSaved = next.has(noticeId);
      if (isSaved) {
        next.delete(noticeId);
        showToast("Notice removed from saved");
      } else {
        next.add(noticeId);
        showToast("Notice saved to this device!");
      }
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("bba_saved_notices", JSON.stringify([...next]));
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  // Plain share handler: Web Share API with copy-link fallback
  const handleShare = async (notice) => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/#notice-board`
        : "";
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
        showToast("Notice link copied to clipboard!");
        return;
      } catch {
        // fall through
      }
    }

    showToast("Could not copy link. URL: " + shareUrl);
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

    if (requestStep === 1) {
      handleNextStep();
      return;
    }

    const errors = validateRequestForm(requestForm);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setRequestStatus("submitting");
    setSubmitError("");

    const composedMessage = composeRequestMessage(requestForm);

    const { error, status } = await sendMessage({
      type: "request",
      name: requestForm.name.trim(),
      email: requestForm.email.trim(),
      message: composedMessage,
      website: requestForm.website,
    });

    if (status === 201 && !error) {
      setRequestStatus("success");
      return;
    }

    setRequestStatus("idle");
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
        error || "Please check the form fields and make sure everything is valid.",
      );
    } else {
      setSubmitError(
        error || "We could not submit your request right now. Please try again shortly.",
      );
    }
  };

  const handleNextStep = () => {
    const errors = validateRequestStep1(requestForm);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitError("");
    setRequestStep(2);
  };

  const handleResetModal = () => {
    setIsRequestModalOpen(false);
    setRequestStep(1);
    setRequestStatus("idle");
    setFieldErrors({});
    setSubmitError("");
    setRequestForm({
      postType: "Exam Routine",
      university: "All Universities",
      name: "",
      email: "",
      imageUrl: "",
      videoUrl: "",
      message: "",
      website: "",
    });
  };

  // Client-side filtering: search query + saved filter
  const filteredNotices = notices.filter((notice) => {
    if (filterSavedOnly && !savedIds.has(notice.id)) {
      return false;
    }
    if (!searchQuery.trim()) {
      return true;
    }
    const q = searchQuery.toLowerCase();
    const matchesTitle = notice.title?.toLowerCase().includes(q);
    const matchesBody = notice.body?.toLowerCase().includes(q);
    const matchesTag = notice.tag?.toLowerCase().includes(q);
    return Boolean(matchesTitle || matchesBody || matchesTag);
  });

  const activeStory =
    activeStoryIndex !== null && stories[activeStoryIndex]
      ? stories[activeStoryIndex]
      : null;

  return (
    <div className="relative w-full h-full flex flex-col font-sans select-text">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg border border-white/10 animate-fade-in pointer-events-none whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* Main Social Feed Phone/App Shell Container */}
      <div
        className={`relative z-10 bg-white flex flex-col overflow-hidden ${
          isFloating
            ? "border-0 shadow-none rounded-none h-full flex-1"
            : "rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm h-[580px] sm:h-[620px] lg:h-[660px] xl:h-[690px]"
        }`}
      >
        {/* ==================== 1. TOP APP BAR (Standalone only) ==================== */}
        {!isFloating && (
          <div className="p-3 sm:p-3.5 border-b border-slate-100 flex items-center justify-between bg-white/95 backdrop-blur-md shrink-0">
            {/* Brand Wordmark styled after 'blink' reference */}
            <Link
              href="/"
              className="group flex items-center min-w-0 select-none hover:opacity-95 transition-opacity"
              title="bbaeasynotes"
            >
              <span className="font-blink-brand text-[25px] sm:text-[28px] font-bold text-slate-950 tracking-tight leading-none flex items-center">
                bbaeasynotes
                {/* Signature Coral Teardrop Accent */}
                <svg
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 -ml-0.5 -mt-2 inline-block shrink-0 transition-transform group-hover:scale-110 group-hover:rotate-12 duration-300"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 1.5C8 1.5 13 6.5 13 10C13 12.7614 10.7614 15 8 15C5.23858 15 3 12.7614 3 10C3 6.5 8 1.5 8 1.5Z"
                    fill="url(#brand-droplet-grad)"
                    transform="rotate(22 8 8)"
                  />
                  <defs>
                    <linearGradient
                      id="brand-droplet-grad"
                      x1="3"
                      y1="2"
                      x2="13"
                      y2="15"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#FB7185" />
                      <stop offset="0.6" stopColor="#F43F5E" />
                      <stop offset="1" stopColor="#FB923C" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </Link>

            {/* Right Action Icons & Request Post Button */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Search Toggle Icon */}
              <button
                type="button"
                onClick={() => setIsSearchOpen((prev) => !prev)}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  isSearchOpen
                    ? "bg-slate-100 text-blue-600"
                    : "text-slate-800 hover:bg-slate-100"
                }`}
                aria-label="Search notices"
                title="Search notices"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>

              {/* Saved on Device Filter Toggle */}
              <button
                type="button"
                onClick={() => setFilterSavedOnly((prev) => !prev)}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  filterSavedOnly
                    ? "bg-amber-50 text-amber-600"
                    : "text-slate-800 hover:bg-slate-100"
                }`}
                aria-label="Filter saved notices"
                title="Saved notices"
              >
                <svg
                  className="w-5 h-5"
                  fill={filterSavedOnly ? "currentColor" : "none"}
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={filterSavedOnly ? "0" : "2"}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                  />
                </svg>
              </button>

              {/* Request Post Button */}
              {isRequestFormEnabled && (
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-[11px] sm:text-xs font-bold transition-all shadow-xs hover:shadow-sm hover:scale-[1.02] cursor-pointer"
                  title="Request to submit your announcement for admin review"
                >
                  <span className="text-xs font-black">+</span>
                  <span>Request Post</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* ==================== EXPANDABLE SEARCH BAR ==================== */}
        {isSearchOpen && (
          <div className="px-3.5 py-2 border-b border-slate-100 bg-slate-50/80 flex items-center gap-2 animate-fade-in">
            <svg
              className="w-4 h-4 text-slate-400 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notices by title, body, or tag..."
              className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* ==================== SAVED FILTER INDICATOR CHIP ==================== */}
        {filterSavedOnly && (
          <div className="px-3.5 py-1.5 bg-amber-50 border-b border-amber-200/70 flex items-center justify-between text-xs text-amber-900 animate-fade-in shrink-0">
            <span className="font-semibold flex items-center gap-1.5">
              <span>★</span> Saved on this device ({savedIds.size})
            </span>
            <button
              type="button"
              onClick={() => setFilterSavedOnly(false)}
              className="text-[11px] font-bold text-amber-700 hover:text-amber-900 underline cursor-pointer"
            >
              Show all
            </button>
          </div>
        )}

        {/* ==================== 2. STORIES / HIGHLIGHTS ROW ==================== */}
        <div className="py-2.5 px-3 border-b border-slate-100 bg-slate-50/40 shrink-0 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-3 w-max">
            {/* "Your story" Circle with Blue Plus Badge */}
            <button
              type="button"
              onClick={() => setIsRequestModalOpen(true)}
              className="flex flex-col items-center gap-1 group cursor-pointer"
            >
              <div className="relative w-[50px] h-[50px] rounded-full p-[2px] bg-slate-200 group-hover:bg-slate-300 transition-colors">
                <div className="relative w-full h-full rounded-full overflow-hidden bg-white border border-white">
                  <Image
                    src="/updatedsitelogo.png"
                    alt="Your profile"
                    fill
                    className="object-contain p-0.5"
                    sizes="50px"
                  />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-black border-2 border-white shadow-xs group-hover:scale-110 transition-transform">
                  +
                </div>
              </div>
              <span className="text-[10px] font-bold text-slate-700 whitespace-nowrap">
                Your story
              </span>
            </button>

            {/* Published Stories */}
            {stories.map((story, idx) => (
              <button
                key={story.id}
                type="button"
                onClick={() => setActiveStoryIndex(idx)}
                className="flex flex-col items-center gap-1 group cursor-pointer"
              >
                {/* Highlight Story Circle with Gradient Ring */}
                <div className="relative w-[50px] h-[50px] rounded-full p-[2.5px] bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 group-hover:scale-105 transition-all">
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-white border-2 border-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        isSafeMediaUrl(story.imageUrl)
                          ? story.imageUrl
                          : "/updatedsitelogo.png"
                      }
                      alt={story.title}
                      loading="lazy"
                      width={48}
                      height={48}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = "/updatedsitelogo.png";
                      }}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
                <span className="text-[10.5px] font-semibold text-slate-600 group-hover:text-slate-900 whitespace-nowrap max-w-[58px] truncate transition-colors">
                  {story.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ==================== 3. SCROLLABLE SOCIAL FEED POSTS ==================== */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 scrollbar-thin">
          {isLoading ? (
            <LoadingSkeleton variant="list" count={3} />
          ) : loadError ? (
            <div className="p-4">
              <ErrorState
                compact
                title="Could not load notices"
                message={loadError}
                onRetry={loadFeedData}
              />
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              {searchQuery ? (
                <>No notices found matching &ldquo;{searchQuery}&rdquo;.</>
              ) : filterSavedOnly ? (
                <>
                  No saved notices on this device yet. Tap the bookmark icon on
                  any notice to save it here.
                </>
              ) : (
                <EmptyState
                  compact
                  title="No notices yet"
                  message="Announcements and exam updates will appear here once published."
                  action={
                    isRequestFormEnabled ? (
                      <button
                        type="button"
                        onClick={() => setIsRequestModalOpen(true)}
                        className="px-4 py-1.5 rounded-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        Request Post
                      </button>
                    ) : null
                  }
                />
              )}
            </div>
          ) : (
            filteredNotices.map((notice) => {
              const isSaved = savedIds.has(notice.id);
              const timeOrPinned = notice.isPinned
                ? "Pinned"
                : formatNoticeRelativeTime(notice.publishedAt);
              const tagPart = notice.tag ? ` · ${notice.tag}` : "";
              const subtitle = `${timeOrPinned}${tagPart} · Official Portal`;

              return (
                <article
                  key={notice.id}
                  className="p-3.5 sm:p-4 bg-white flex flex-col gap-3"
                >
                  {/* Post Top Header: Avatar, Name (@bbaeasynotes), Subtitle, and Options Dots */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Author Avatar with Ring */}
                      <div className="relative w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 shrink-0">
                        <div className="relative w-full h-full rounded-full overflow-hidden bg-white border border-white">
                          <Image
                            src="/updatedsitelogo.png"
                            alt="BBA Easy Notes"
                            fill
                            className="object-contain p-0.5"
                            sizes="36px"
                          />
                        </div>
                      </div>

                      {/* Author Details */}
                      <div className="min-w-0 flex flex-col">
                        <div className="flex items-center gap-1">
                          <span className="text-[13.5px] font-extrabold text-slate-900 tracking-tight truncate">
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
                        </div>
                        <span className="text-[10.5px] text-slate-500 font-medium truncate">
                          {subtitle}
                        </span>
                      </div>
                    </div>

                    {/* Options Dots */}
                    <button
                      type="button"
                      onClick={() => handleShare(notice)}
                      className="text-slate-400 hover:text-slate-700 p-1 rounded-full transition-colors cursor-pointer"
                      title="Share notice"
                      aria-label="Options"
                    >
                      <span className="text-base font-bold tracking-widest leading-none">
                        &middot;&middot;&middot;
                      </span>
                    </button>
                  </div>

                  {/* Post Media: VIDEO vs PHOTO (Exclusive: if video exists, play video only without extra image) */}
                  {notice.videoUrl ? (
                    <NoticeVideoPlayer
                      videoUrl={notice.videoUrl}
                      title={notice.title}
                    />
                  ) : notice.imageUrl ? (
                    <NoticeImage
                      imageUrl={notice.imageUrl}
                      title={notice.title}
                      isWelcome={notice.title?.toLowerCase().includes("welcome")}
                    />
                  ) : null}

                  {/* Social Action Bar: Share and Bookmark (Honest Controls) */}
                  <div className="flex items-center justify-between pt-0.5">
                    <div className="flex items-center gap-3.5">
                      {/* Share Button */}
                      <button
                        type="button"
                        onClick={() => handleShare(notice)}
                        className="text-slate-800 hover:text-blue-600 transition-colors group cursor-pointer"
                        aria-label={`Share ${notice.title}`}
                        title="Share notice"
                      >
                        <svg
                          className="w-5 h-5 group-hover:scale-110 transition-transform"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                          />
                        </svg>
                      </button>
                    </div>

                    {/* Bookmark / Save Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleSave(notice.id)}
                      className="text-slate-800 hover:text-amber-500 transition-colors group cursor-pointer"
                      aria-label={
                        isSaved ? "Remove from saved" : "Save on this device"
                      }
                      title={isSaved ? "Saved on this device" : "Save on this device"}
                    >
                      <svg
                        className={`w-5 h-5 transition-transform active:scale-125 ${
                          isSaved
                            ? "text-amber-500 fill-amber-500"
                            : "group-hover:scale-110"
                        }`}
                        fill={isSaved ? "currentColor" : "none"}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={isSaved ? "0" : "1.8"}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Caption & Title with Bolder Styling */}
                  <div className="leading-relaxed space-y-1">
                    <h4 className="text-[13.5px] sm:text-sm font-bold text-slate-900 leading-snug tracking-tight">
                      {notice.title}
                    </h4>
                    {notice.body && (
                      <p className="text-xs sm:text-[13px] font-semibold text-slate-800 leading-relaxed whitespace-pre-line break-words">
                        {notice.body}
                      </p>
                    )}
                    {notice.tag && (
                      <div className="pt-0.5 flex flex-wrap gap-1.5">
                        <span className="text-[10.5px] font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-full">
                          #{notice.tag}
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* ==================== 4. REQUEST TO POST MODAL ==================== */}
      {isRequestModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in"
          onClick={handleResetModal}
        >
          <div
            className="relative w-full max-w-[420px] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal inner scroll */}
            <div className="px-7 pt-7 pb-7 overflow-y-auto flex-1">
              {requestStatus === "success" ? (
                <div className="py-8 flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-full bg-lime-100 flex items-center justify-center mb-5 shadow-sm">
                    <svg className="w-7 h-7 text-lime-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-950 tracking-tight mb-2">Submitted for Review!</h3>
                  <p className="text-[13px] text-slate-500 max-w-xs mb-5 leading-relaxed">
                    Thank you! Our team will verify your notice and publish it to the campus feed shortly.
                  </p>
                  <div className="inline-flex items-center gap-2 bg-slate-100 rounded-full px-4 py-1.5 text-[11.5px] font-medium text-slate-700 mb-7">
                    <span className="w-2 h-2 rounded-full bg-lime-500" />
                    <span>Pending @bbaeasynotes Review</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetModal}
                    className="w-full px-7 py-3 rounded-2xl bg-lime-400 hover:bg-lime-500 text-slate-950 text-[14px] font-bold transition-all cursor-pointer shadow-sm"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  {/* Top row: step indicator + close */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11.5px] font-semibold text-slate-400 tracking-wide uppercase">
                      Step {requestStep} of 2
                    </span>
                    <button
                      type="button"
                      onClick={handleResetModal}
                      aria-label="Close modal"
                      className="w-8 h-8 rounded-full border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center text-lg leading-none transition-colors cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-[3px] bg-slate-100 rounded-full overflow-hidden mb-5">
                    <div
                      className={`h-full bg-lime-400 rounded-full transition-all duration-400 ease-out ${
                        requestStep === 1 ? "w-1/2" : "w-full"
                      }`}
                    />
                  </div>

                  {/* Headline */}
                  <div className="mb-6">
                    <h3 className="text-[22px] font-bold text-slate-900 tracking-tight leading-snug">
                      {requestStep === 1
                        ? "What do you want to post?"
                        : "Who should we contact?"}
                    </h3>
                    <p className="text-[13px] text-slate-500 mt-1.5 leading-relaxed">
                      {requestStep === 1
                        ? "Tell us what kind of notice you'd like to share with the campus community."
                        : "All submissions are manually reviewed by @bbaeasynotes before going live."}
                    </p>
                  </div>

                  <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                    {submitError && (
                      <div className="px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                        {submitError}
                      </div>
                    )}

                    {/* Honeypot */}
                    <div className="hidden" aria-hidden="true">
                      <input
                        id="notice-req-website"
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={requestForm.website}
                        onChange={(e) => handleFieldChange("website", e.target.value)}
                      />
                    </div>

                    {requestStep === 1 ? (
                      <>
                        {/* Notice type chips */}
                        <div>
                          <span className="block text-[12px] font-semibold text-slate-600 mb-2.5">
                            Notice type:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {REQUEST_POST_TYPES.map((typeOption) => {
                              const isSelected = requestForm.postType === typeOption;
                              return (
                                <button
                                  key={typeOption}
                                  type="button"
                                  onClick={() => handleFieldChange("postType", typeOption)}
                                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium border-2 transition-all cursor-pointer ${
                                    isSelected
                                      ? "bg-white border-slate-800 text-slate-950 shadow-sm"
                                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                                  }`}
                                >
                                  {isSelected && (
                                    <span className="w-4.5 h-4.5 rounded-full bg-lime-400 flex items-center justify-center shrink-0">
                                      <svg className="w-2.5 h-2.5 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                      </svg>
                                    </span>
                                  )}
                                  {typeOption}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* University */}
                        <div>
                          <label htmlFor="notice-req-university" className="block text-[12px] font-semibold text-slate-600 mb-2">
                            Target university:
                          </label>
                          <div className="relative">
                            <select
                              id="notice-req-university"
                              value={requestForm.university}
                              onChange={(e) => handleFieldChange("university", e.target.value)}
                              className="w-full appearance-none rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 pr-10 text-[13px] text-slate-900 focus:border-slate-800 focus:outline-none transition-colors cursor-pointer"
                            >
                              {REQUEST_UNIVERSITIES.map((uni) => (
                                <option key={uni} value={uni}>{uni}</option>
                              ))}
                            </select>
                            <svg className="w-4 h-4 text-slate-400 pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </div>

                        {/* Notice details */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label htmlFor="notice-req-message" className="text-[12px] font-semibold text-slate-600">
                              Notice details:
                            </label>
                            <span className="text-[11px] text-slate-400">{requestForm.message.trim().length}/2000</span>
                          </div>
                          <textarea
                            id="notice-req-message"
                            required
                            minLength={10}
                            maxLength={2000}
                            rows={3}
                            value={requestForm.message}
                            onChange={(e) => handleFieldChange("message", e.target.value)}
                            placeholder="Provide full details, date, venue, or instructions..."
                            className={`w-full bg-white border-2 rounded-2xl px-4 py-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors resize-none ${
                              fieldErrors.message ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-800"
                            }`}
                          />
                          {fieldErrors.message && (
                            <p className="mt-1.5 text-[11.5px] font-medium text-rose-600">{fieldErrors.message}</p>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Name + Email side-by-side on sm+ */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label htmlFor="notice-req-name" className="block text-[12px] font-semibold text-slate-600 mb-2">
                              Your Name / Representative
                            </label>
                            <input
                              id="notice-req-name"
                              type="text"
                              required
                              value={requestForm.name}
                              onChange={(e) => handleFieldChange("name", e.target.value)}
                              placeholder="e.g. Suman Sharma (Sem 6)"
                              className={`w-full bg-white border-2 rounded-2xl px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors ${
                                fieldErrors.name ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-800"
                              }`}
                            />
                            {fieldErrors.name && <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.name}</p>}
                          </div>
                          <div>
                            <label htmlFor="notice-req-email" className="block text-[12px] font-semibold text-slate-600 mb-2">
                              Contact Email
                            </label>
                            <input
                              id="notice-req-email"
                              type="email"
                              required
                              value={requestForm.email}
                              onChange={(e) => handleFieldChange("email", e.target.value)}
                              placeholder="yourname@gmail.com"
                              className={`w-full bg-white border-2 rounded-2xl px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors ${
                                fieldErrors.email ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-800"
                              }`}
                            />
                            {fieldErrors.email && <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.email}</p>}
                          </div>
                        </div>

                        {/* Notice Flyer or Photo Link */}
                        <div>
                          <label htmlFor="notice-req-image" className="block text-[12px] font-semibold text-slate-600 mb-2">
                            Notice Flyer or Photo Link{" "}
                            <span className="text-slate-400 font-normal">(Optional)</span>
                          </label>
                          <input
                            id="notice-req-image"
                            type="text"
                            value={requestForm.imageUrl}
                            onChange={(e) => handleFieldChange("imageUrl", e.target.value)}
                            placeholder="https://... or /notices/filename.webp"
                            className={`w-full bg-white border-2 rounded-2xl px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors ${
                              fieldErrors.imageUrl ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-800"
                            }`}
                          />
                          {fieldErrors.imageUrl && <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.imageUrl}</p>}
                        </div>

                        {/* Video Link */}
                        <div>
                          <label htmlFor="notice-req-video" className="block text-[12px] font-semibold text-slate-600 mb-2">
                            Video Link{" "}
                            <span className="text-slate-400 font-normal">(Optional)</span>
                          </label>
                          <input
                            id="notice-req-video"
                            type="url"
                            value={requestForm.videoUrl}
                            onChange={(e) => handleFieldChange("videoUrl", e.target.value)}
                            placeholder="https://youtube.com/watch?v=... or direct MP4 link"
                            className={`w-full bg-white border-2 rounded-2xl px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors ${
                              fieldErrors.videoUrl ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-slate-800"
                            }`}
                          />
                          {fieldErrors.videoUrl && <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.videoUrl}</p>}
                        </div>
                      </>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between gap-3 mt-2">
                      {requestStep === 1 ? (
                        <>
                          <button
                            type="button"
                            onClick={handleResetModal}
                            className="flex-1 px-5 py-3 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[14px] font-semibold transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleNextStep}
                            className="flex-1 px-6 py-3 rounded-2xl bg-lime-400 hover:bg-lime-500 active:scale-[0.98] text-slate-950 text-[14px] font-bold transition-all cursor-pointer shadow-sm"
                          >
                            Next →
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => { setFieldErrors({}); setSubmitError(""); setRequestStep(1); }}
                            disabled={requestStatus === "submitting"}
                            className="flex-1 px-5 py-3 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[14px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            ← Back
                          </button>
                          <button
                            type="submit"
                            disabled={requestStatus === "submitting"}
                            className="flex-1 px-6 py-3 rounded-2xl bg-lime-400 hover:bg-lime-500 active:scale-[0.98] text-slate-950 text-[14px] font-bold transition-all cursor-pointer disabled:opacity-50 shadow-sm"
                          >
                            {requestStatus === "submitting" ? "Submitting…" : "Submit for Verification →"}
                          </button>
                        </>
                      )}
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 5. INTERACTIVE STORY VIEWER MODAL ==================== */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none animate-fade-in"
          onClick={() => setActiveStoryIndex(null)}
        >
          <div
            className="relative w-full max-w-md h-[88vh] max-h-[700px] bg-slate-950 text-white rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Story Top Segmented Progress Bar */}
            <div className="absolute top-2.5 inset-x-3 z-30 flex items-center gap-1.5">
              {stories.map((s, i) => (
                <div
                  key={s.id}
                  className="h-1 flex-1 rounded-full overflow-hidden bg-white/25"
                >
                  <div
                    className={`h-full transition-all duration-300 ${
                      i <= activeStoryIndex ? "w-full bg-white" : "w-0"
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Story Header */}
            <div className="absolute top-5 inset-x-3.5 z-30 flex items-center justify-between text-white drop-shadow-md">
              <div className="flex items-center gap-2 min-w-0">
                <div className="relative w-8 h-8 rounded-full overflow-hidden bg-white/10 border border-white/30 shrink-0">
                  <Image
                    src="/updatedsitelogo.png"
                    alt="BBA Easy Notes"
                    fill
                    className="object-contain p-0.5"
                    sizes="32px"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold truncate">
                    {activeStory.title}
                  </span>
                  <span className="text-[10px] text-white/70">
                    {formatNoticeRelativeTime(activeStory.publishedAt) || "Story"}
                  </span>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setActiveStoryIndex(null)}
                aria-label="Close story"
                className="w-7 h-7 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center text-base transition-colors cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Story Media / Content Area */}
            <div className="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden bg-slate-900">
              {activeStory.videoUrl ? (
                <div className="w-full h-full flex items-center justify-center p-2">
                  <NoticeVideoPlayer
                    videoUrl={activeStory.videoUrl}
                    title={activeStory.title}
                    isStory={true}
                  />
                </div>
              ) : activeStory.imageUrl && isSafeMediaUrl(activeStory.imageUrl) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeStory.imageUrl}
                  alt={activeStory.title}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="p-8 text-center text-white/80 max-w-sm">
                  <h4 className="text-base font-bold mb-2">
                    {activeStory.title}
                  </h4>
                  {activeStory.body && (
                    <p className="text-xs text-white/70 leading-relaxed whitespace-pre-line">
                      {activeStory.body}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Left / Right Tap Touch Nav Zones */}
            <div
              className="absolute inset-y-16 left-0 w-1/3 z-20 cursor-pointer"
              onClick={() =>
                setActiveStoryIndex((prev) => (prev > 0 ? prev - 1 : prev))
              }
              aria-label="Previous story"
            />
            <div
              className="absolute inset-y-16 right-0 w-1/3 z-20 cursor-pointer"
              onClick={() =>
                setActiveStoryIndex((prev) =>
                  prev < stories.length - 1 ? prev + 1 : prev,
                )
              }
              aria-label="Next story"
            />
          </div>
        </div>
      )}
    </div>
  );
}
