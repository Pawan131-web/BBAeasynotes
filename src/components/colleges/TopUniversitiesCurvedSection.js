"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { isSafeHttpUrl } from "@/lib/api";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";

const CARD_BACKDROPS = [
  "from-slate-900 via-blue-950 to-slate-950",
  "from-slate-900 via-indigo-950 to-slate-950",
  "from-slate-900 via-sky-950 to-slate-950",
  "from-slate-900 via-emerald-950 to-slate-950",
  "from-slate-900 via-violet-950 to-slate-950",
  "from-slate-900 via-cyan-950 to-slate-950",
];

export default function TopUniversitiesCurvedSection({
  universities = [],
  error = null,
}) {
  const safeUniversities = Array.isArray(universities) ? universities : [];
  const total = safeUniversities.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [poppedIndex, setPoppedIndex] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const popTimerRef = useRef(null);

  // Subtle scroll-driven fade out as user scrolls toward the colleges gallery
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const p = Math.min(1, Math.max(0, (scrollY - 40) / 420));
          setScrollProgress(p);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-shift carousel every 3.8 seconds when there are multiple universities
  useEffect(() => {
    if (isPaused || total <= 1) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3800);

    return () => clearInterval(timer);
  }, [isPaused, total]);

  // Clean up pop timer
  useEffect(() => {
    return () => {
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
    };
  }, []);

  const handleCardHover = (idx) => {
    setPoppedIndex(idx);

    if (popTimerRef.current) clearTimeout(popTimerRef.current);
    popTimerRef.current = setTimeout(() => {
      setPoppedIndex(null);
    }, 850);
  };

  const handleCardLeave = () => {
    if (popTimerRef.current) clearTimeout(popTimerRef.current);
    setPoppedIndex(null);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const safeActive = total > 0 ? activeIndex % total : 0;

  return (
    <section
      className="relative py-12 sm:py-16 bg-white overflow-hidden select-none transition-all duration-300 ease-out"
      style={{
        opacity: Math.max(0.12, 1 - scrollProgress * 0.88),
        transform: `translateY(-${scrollProgress * 24}px)`,
      }}
    >
      {/* Header */}
      <div className="max-w-5xl mx-auto px-4 text-center mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-normal text-slate-900 tracking-[-0.02em] leading-tight">
          Universities in Nepal
        </h1>
      </div>

      {/* Error / Empty / 3D Concave Panorama */}
      {error ? (
        <div className="max-w-xl mx-auto px-4">
          <ErrorState title="Could not load universities" message={error} />
        </div>
      ) : total === 0 ? (
        <div className="max-w-xl mx-auto px-4">
          <EmptyState
            title="No universities yet"
            message="Universities will appear here once published."
          />
        </div>
      ) : (
        <>
          <div
            className="relative w-full py-4 sm:py-8 flex items-center justify-center overflow-visible"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => {
              setIsPaused(false);
              handleCardLeave();
            }}
            style={{
              perspective: "1300px",
              perspectiveOrigin: "50% 55%",
            }}
          >
            {/* Full-bleed stage */}
            <div
              className="relative w-full max-w-[1520px] h-[300px] sm:h-[340px] md:h-[370px] lg:h-[390px] flex items-center justify-center"
              style={{
                transformStyle: "preserve-3d",
              }}
            >
              {safeUniversities.map((uni, idx) => {
                let offset = idx - safeActive;
                if (total >= 3) {
                  if (offset < -total / 2) offset += total;
                  if (offset > total / 2) offset -= total;
                }

                const isVisible = Math.abs(offset) <= 2;
                const isCenter = offset === 0;
                const isPopped = poppedIndex === idx;

                const angleY = offset * -21;
                const pitchX = -2.5;
                const xTranslate = offset * 285;
                const baseZ = Math.abs(offset) * Math.abs(offset) * 28 - 80;
                const zTranslate = baseZ + (isPopped ? 140 : 0);
                const scale = isPopped ? 1.06 : 1 + Math.abs(offset) * 0.015;
                const opacity = !isVisible ? 0 : 1 - Math.abs(offset) * 0.1;
                const zIndex = isPopped ? 70 : 20 + Math.abs(offset) * 5;

                const backdropClass = CARD_BACKDROPS[idx % CARD_BACKDROPS.length];
                const typeLabel =
                  uni.type === "autonomous_college"
                    ? "Autonomous College"
                    : "University";
                const badgeText = (
                  uni.shortName ||
                  uni.name?.slice(0, 3) ||
                  "UNI"
                ).toUpperCase();
                const subjectLabel =
                  typeof uni.subjectCount === "number"
                    ? `${uni.subjectCount} ${uni.subjectCount === 1 ? "subject" : "subjects"}`
                    : null;

                return (
                  <div
                    key={uni.id ?? uni.slug}
                    onClick={() => setActiveIndex(idx)}
                    onMouseEnter={() => handleCardHover(idx)}
                    onMouseLeave={handleCardLeave}
                    className={`absolute top-0 w-[270px] sm:w-[320px] md:w-[355px] lg:w-[385px] h-[280px] sm:h-[320px] md:h-[350px] lg:h-[370px] rounded-2xl lg:rounded-[22px] overflow-hidden cursor-pointer transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                      isPopped
                        ? "ring-4 ring-blue-500/40 shadow-2xl shadow-blue-900/30"
                        : isCenter
                        ? "shadow-xl shadow-slate-900/15"
                        : "shadow-md shadow-slate-900/10 hover:opacity-100"
                    }`}
                    style={{
                      transform: `translateX(${xTranslate}px) translateZ(${zTranslate}px) rotateY(${angleY}deg) rotateX(${pitchX}deg) scale(${scale})`,
                      transformStyle: "preserve-3d",
                      zIndex,
                      opacity,
                      visibility: isVisible ? "visible" : "hidden",
                      backfaceVisibility: "hidden",
                    }}
                  >
                    {/* Gradient Surface Backdrop */}
                    <div
                      className={`absolute inset-0 w-full h-full bg-gradient-to-br ${backdropClass}`}
                    >
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.14),transparent_55%)]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                    </div>

                    {/* Top Bar: Logo / ShortName Badge & Type Pill */}
                    <div className="relative z-10 p-3.5 sm:p-4 flex items-center justify-between gap-2">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/95 backdrop-blur-md p-1.5 shadow-md flex items-center justify-center shrink-0 border border-white/50">
                        {isSafeHttpUrl(uni.logoUrl) ? (
                          <img
                            src={uni.logoUrl}
                            alt={uni.name}
                            loading="lazy"
                            className="object-contain max-h-full max-w-full"
                          />
                        ) : (
                          <span className="text-[11px] font-extrabold text-slate-900 tracking-wide">
                            {badgeText}
                          </span>
                        )}
                      </div>

                      <span className="px-2.5 py-0.5 rounded-full bg-slate-950/50 backdrop-blur-md border border-white/20 text-white text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase">
                        {typeLabel}
                      </span>
                    </div>

                    {/* Bottom Bar: University Name, Description, Subject Count, & Link */}
                    <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 text-white flex flex-col justify-end">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base sm:text-lg lg:text-xl font-bold tracking-tight text-white leading-snug drop-shadow-sm">
                          {uni.name}
                        </h3>
                      </div>

                      {uni.description && (
                        <p className="text-xs text-slate-300 font-medium mt-1.5 leading-relaxed line-clamp-2">
                          {uni.description}
                        </p>
                      )}

                      <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2">
                        {subjectLabel ? (
                          <span className="text-[11px] font-semibold text-white/80">
                            {subjectLabel}
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-white/70">
                            {badgeText}
                          </span>
                        )}

                        <Link
                          href={`/notes?uni=${encodeURIComponent(uni.slug)}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1 rounded-full transition-colors"
                        >
                          <span>Browse notes</span>
                          <span>→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {total > 1 && (
              <>
                {/* Left Arrow Button */}
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous University"
                  className="absolute left-2 sm:left-6 lg:left-8 z-50 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 shadow-md hover:shadow-lg flex items-center justify-center text-slate-700 hover:text-slate-900 transition-all cursor-pointer backdrop-blur-md hover:scale-105 active:scale-95"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                {/* Right Arrow Button */}
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next University"
                  className="absolute right-2 sm:right-6 lg:right-8 z-50 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 shadow-md hover:shadow-lg flex items-center justify-center text-slate-700 hover:text-slate-900 transition-all cursor-pointer backdrop-blur-md hover:scale-105 active:scale-95"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {/* Carousel Pagination Pills */}
          {total > 1 && (
            <div className="mt-6 sm:mt-8 flex items-center justify-center gap-2">
              {safeUniversities.map((uni, idx) => (
                <button
                  key={uni.id ?? uni.slug}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to ${uni.name}`}
                  className={`transition-all duration-300 rounded-full cursor-pointer ${
                    safeActive === idx
                      ? "w-7 h-2 bg-slate-900"
                      : "w-2 h-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
