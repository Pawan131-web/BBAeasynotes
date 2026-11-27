"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import NoticeBoardFeed from "./NoticeBoardFeed";
import { getNotices, getSettings } from "@/lib/api";

export default function FloatingNoticeBoard() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isEnabled, setIsEnabled] = useState(true);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimeoutRef = useRef(null);
  const menuRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToastMessage(""), 2800);
  };

  // Close menu dropdown if clicked outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isMenuOpen]);

  // Respect pageFlags.noticeBoard
  useEffect(() => {
    let active = true;
    getSettings()
      .then((res) => {
        if (!active) return;
        if (res?.data?.pageFlags?.noticeBoard === false) {
          setIsEnabled(false);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Fetch notices to compute unread badge (newer than last visit timestamp in localStorage)
  useEffect(() => {
    let active = true;
    getNotices({ type: "notice", limit: 30 })
      .then((res) => {
        if (!active || !Array.isArray(res?.data)) return;
        if (typeof window === "undefined") return;

        const lastOpenedStr = localStorage.getItem("bba_notice_last_opened");
        if (!lastOpenedStr) {
          // First visit: count up to 9 with "9+"
          setUnreadCount(res.data.length);
        } else {
          const lastOpenedTime = Number(lastOpenedStr);
          const newer = res.data.filter((n) => {
            if (!n.publishedAt) return false;
            return new Date(n.publishedAt).getTime() > lastOpenedTime;
          });
          setUnreadCount(newer.length);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Listen to custom event when notices are marked read
  useEffect(() => {
    const handleResetUnread = () => {
      setUnreadCount(0);
      if (typeof window !== "undefined") {
        localStorage.setItem("bba_notice_last_opened", Date.now().toString());
      }
    };
    window.addEventListener("reset-notice-unread", handleResetUnread);
    return () => {
      window.removeEventListener("reset-notice-unread", handleResetUnread);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  // Hide on distraction-free reading mode or if disabled in pageFlags
  if (!isEnabled || pathname?.includes("/read")) {
    return null;
  }

  const handleComposeClick = (e) => {
    e.stopPropagation();
    if (!isOpen) {
      setIsOpen(true);
      setUnreadCount(0);
      if (typeof window !== "undefined") {
        localStorage.setItem("bba_notice_last_opened", Date.now().toString());
      }
    }
    // Small timeout to allow feed mounting if expanding from collapsed state
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("open-request-post-modal"));
    }, 120);
  };

  const handleSearchClick = (e) => {
    e.stopPropagation();
    if (!isOpen) {
      setIsOpen(true);
      setUnreadCount(0);
      if (typeof window !== "undefined") {
        localStorage.setItem("bba_notice_last_opened", Date.now().toString());
      }
    }
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("toggle-notice-search"));
    }, 120);
  };

  const toggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setUnreadCount(0);
        if (typeof window !== "undefined") {
          localStorage.setItem("bba_notice_last_opened", Date.now().toString());
        }
      }
      return next;
    });
    setIsMenuOpen(false);
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/#notice-board`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url);
        showToast("Notice Board link copied!");
      } else {
        showToast("Link: " + url);
      }
    }
    setIsMenuOpen(false);
  };

  const handleToggleSavedFilter = () => {
    if (!isOpen) {
      setIsOpen(true);
      setUnreadCount(0);
      if (typeof window !== "undefined") {
        localStorage.setItem("bba_notice_last_opened", Date.now().toString());
      }
    }
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("toggle-saved-filter"));
    }, 120);
    setIsMenuOpen(false);
  };

  return (
    <div
      className={`fixed bottom-0 right-2.5 sm:right-6 z-50 flex flex-col items-end transition-all duration-300 ease-out select-none motion-reduce:transition-none ${
        isOpen
          ? "w-[calc(100vw-20px)] sm:w-[395px] xl:w-[415px] h-[580px] sm:h-[620px] max-h-[85vh]"
          : "w-[270px] sm:w-[300px] h-[50px] sm:h-[52px]"
      }`}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg border border-white/10 pointer-events-none whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* Outer Shell styled after LinkedIn Messaging Dock */}
      <div className="w-full h-full bg-white rounded-t-2xl shadow-[0_-8px_32px_rgba(15,23,42,0.14)] border border-slate-200/90 flex flex-col overflow-hidden">
        
        {/* ==================== DOCK HEADER BAR ==================== */}
        <div
          onClick={toggleOpen}
          className="h-[50px] sm:h-[52px] px-3 sm:px-3.5 bg-white border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 transition-colors shrink-0"
        >
          {/* Left: Avatar with Active Status Dot & Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Avatar with Green Dot at 5 o'clock */}
            <div className="relative w-8 h-8 rounded-full shrink-0 ring-1 ring-slate-200/80 bg-slate-50">
              <div className="relative w-full h-full rounded-full overflow-hidden">
                <Image
                  src="/updatedsitelogo.png"
                  alt="Notice Board"
                  fill
                  className="object-contain p-0.5"
                  sizes="32px"
                />
              </div>
              {/* Online Green Dot Indicator */}
              <span
                className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-500/30"
                title="Active updates"
              />
            </div>

            {/* Title & Badge */}
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[13.5px] sm:text-[14.5px] font-bold text-slate-800 tracking-tight truncate">
                Notice Board
              </span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-rose-500 text-white shadow-2xs">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>
          </div>

          {/* Right Action Icons (Matching LinkedIn Messaging Header) */}
          <div className="flex items-center gap-0.5 sm:gap-1 text-slate-600">
            {/* Search Icon (Visible when open) */}
            {isOpen && (
              <button
                type="button"
                onClick={handleSearchClick}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                title="Search notices"
                aria-label="Search notices"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            )}

            {/* Three Dots Menu Button */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen((prev) => !prev);
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                title="More options"
                aria-label="More options"
              >
                <span className="text-base font-extrabold tracking-widest leading-none">···</span>
              </button>

              {/* Dropdown Menu */}
              {isMenuOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200/90 py-1.5 z-50 text-xs font-semibold text-slate-700 animate-fade-in"
                >
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 transition-colors text-slate-700 text-left cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <span>Copy link</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleSavedFilter}
                    className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 transition-colors text-slate-700 text-left cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                    <span>Saved on this device</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      handleComposeClick(e);
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 transition-colors text-slate-700 text-left cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Request to post</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      handleSearchClick(e);
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 transition-colors text-slate-700 text-left cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <span>Search notice feed</span>
                  </button>
                </div>
              )}
            </div>

            {/* Compose / Pencil Icon Button (LinkedIn Style) */}
            <button
              type="button"
              onClick={handleComposeClick}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Request a post / announcement"
              aria-label="Request a post"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                />
              </svg>
            </button>

            {/* Chevron Toggle Button (Up when collapsed, Down when open) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleOpen();
              }}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title={isOpen ? "Minimize notice board" : "Expand notice board"}
              aria-label={isOpen ? "Minimize notice board" : "Expand notice board"}
            >
              {isOpen ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* ==================== EXPANDED PORTRAIT FEED BODY ==================== */}
        {isOpen && (
          <div className="flex-1 min-h-0 w-full overflow-hidden bg-white flex flex-col">
            <NoticeBoardFeed isFloating={true} />
          </div>
        )}

      </div>
    </div>
  );
}
