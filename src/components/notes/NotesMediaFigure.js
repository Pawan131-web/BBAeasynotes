"use client";

import { useState, useEffect } from "react";
import { isAllowedNotesMediaImage } from "@/lib/notesMedia";

export { isAllowedNotesMediaImage };

export default function NotesMediaFigure({
  src,
  alt = "",
  width,
  height,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setIsZoomed(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = origOverflow;
    };
  }, [isOpen]);

  if (!isAllowedNotesMediaImage(src)) {
    return null;
  }

  const cleanSrc = src.trim();
  const caption = typeof alt === "string" ? alt.trim() : "";

  return (
    <>
      <figure className="my-6 flex flex-col items-center w-full">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsOpen(true);
            }
          }}
          aria-label={caption ? `View ${caption} in full screen` : "View image in full screen"}
          className="w-full max-w-2xl sm:max-w-3xl rounded-2xl bg-white p-4 sm:p-6 shadow-xs border border-slate-200/90 overflow-hidden cursor-zoom-in hover:shadow-md hover:border-slate-300 transition-all focus:outline-none focus:ring-2 focus:ring-[var(--reader-link)] flex items-center justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cleanSrc}
            alt={caption}
            loading="lazy"
            decoding="async"
            width={width}
            height={height}
            className="w-full max-w-full h-auto object-contain mx-auto rounded-lg block"
          />
        </div>
        {caption ? (
          <figcaption className="mt-2.5 text-center text-xs text-[var(--reader-muted)] italic max-w-lg leading-relaxed">
            {caption}
          </figcaption>
        ) : null}
      </figure>

      {/* Full-Screen Interactive Viewer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/85 backdrop-blur-xs p-4 animate-in fade-in duration-150 select-none"
          role="dialog"
          aria-modal="true"
          aria-label={caption || "Full screen image viewer"}
          onClick={() => {
            setIsOpen(false);
            setIsZoomed(false);
          }}
        >
          {/* Top Controls Bar */}
          <div
            className="w-full max-w-5xl flex items-center justify-between pb-3 text-white shrink-0 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold">
                {isZoomed ? "Zoomed (Actual size)" : "Fit to screen"}
              </span>
              <span>•</span>
              <span>Press Esc to close</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsZoomed((prev) => !prev)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                {isZoomed ? "Fit to screen" : "Zoom in"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsZoomed(false);
                }}
                aria-label="Close viewer"
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                ✕ Close
              </button>
            </div>
          </div>

          {/* Centered Image Container with White Background for Contrast */}
          <div
            className="relative flex-1 w-full max-w-5xl flex items-center justify-center overflow-auto p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`bg-white rounded-2xl p-4 sm:p-6 shadow-2xl transition-transform duration-200 ${
                isZoomed ? "cursor-zoom-out w-auto max-w-none" : "cursor-zoom-in w-full max-w-4xl"
              }`}
              onClick={() => setIsZoomed((prev) => !prev)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cleanSrc}
                alt={caption}
                decoding="async"
                className={`${
                  isZoomed
                    ? "w-[1000px] max-w-none h-auto object-contain"
                    : "w-full max-h-[75vh] object-contain"
                } mx-auto block`}
              />
            </div>
          </div>

          {/* Bottom Caption */}
          {caption ? (
            <div
              className="w-full max-w-2xl text-center text-xs text-slate-200 mt-2 px-4 truncate shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              {caption}
            </div>
          ) : (
            <div className="h-4 shrink-0" />
          )}
        </div>
      )}
    </>
  );
}
