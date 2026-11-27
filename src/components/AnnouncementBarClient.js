"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TONE_STYLES = {
  info: {
    bar: "bg-yellow text-navy",
    icon: "text-navy",
  },
  success: {
    bar: "bg-emerald-700 text-white",
    icon: "text-emerald-100",
  },
  warning: {
    bar: "bg-amber-400 text-slate-950",
    icon: "text-slate-950",
  },
};

export default function AnnouncementBarClient({ announcement }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  // Hide on results pages and distraction-free reader pages (renders on homepage when enabled)
  if (
    pathname === "/results" ||
    pathname === "/result" ||
    pathname?.includes("/read") ||
    /^\/resources\/past-questions\/[^/]+\/[^/]+/.test(pathname)
  ) {
    return null;
  }

  const text = announcement?.text || "New: Sem 5 question papers added";
  const linkUrl = announcement?.linkUrl || "/past-questions?sem=5";
  const tone = announcement?.tone || "info";
  const toneStyle = TONE_STYLES[tone] || TONE_STYLES.info;

  const content = (
    <>
      {/* Megaphone / announcement icon */}
      <svg
        className={`w-4 h-4 shrink-0 ${toneStyle.icon}`}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16.5 4.5v15l-6-4.5H4.5A1.5 1.5 0 0 1 3 13.5v-3A1.5 1.5 0 0 1 4.5 9h6l6-4.5Z" />
        <path d="M7.5 15v3.25A1.25 1.25 0 0 0 8.75 19.5h.5A1.25 1.25 0 0 0 10.5 18.25V16L7.5 15Z" />
        <path d="M19.5 8.25a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Z" />
      </svg>
      <span>{text}</span>
      {linkUrl && <span aria-hidden="true">→</span>}
    </>
  );

  return (
    <aside
      aria-label="Announcement"
      className={`${toneStyle.bar} h-[38px] flex items-center justify-center px-4 text-xs sm:text-[13px] tracking-wide`}
    >
      {linkUrl ? (
        <Link
          href={linkUrl}
          className="hover:underline inline-flex items-center gap-2 justify-center font-semibold"
        >
          {content}
        </Link>
      ) : (
        <div className="inline-flex items-center gap-2 justify-center font-semibold">
          {content}
        </div>
      )}
    </aside>
  );
}
