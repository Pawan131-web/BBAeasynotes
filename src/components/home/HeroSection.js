"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { UNIVERSITIES } from "@/constants/universities";

const POPULAR_SUBJECTS = [
  { label: "Financial Accounting", href: "/notes?search=Financial+Accounting" },
  { label: "Principles of Management", href: "/notes?search=Principles+of+Management" },
  { label: "Business Statistics", href: "/notes?search=Business+Statistics" },
  { label: "Marketing", href: "/notes?search=Marketing" },
];

const UNIVERSITY_OPTIONS = [
  { id: "", label: "All Universities", short: "All Universities", badge: "ALL" },
  ...UNIVERSITIES.map((u) => ({
    id: u.slug,
    label: u.heroLabel || u.name,
    short: u.heroShort || u.shortName,
    badge: u.heroBadge || u.shortName,
  })),
];

const SEMESTERS = [
  { id: "", label: "All Semesters" },
  { id: "1", label: "Semester 1" },
  { id: "2", label: "Semester 2" },
  { id: "3", label: "Semester 3" },
  { id: "4", label: "Semester 4" },
  { id: "5", label: "Semester 5" },
  { id: "6", label: "Semester 6" },
  { id: "7", label: "Semester 7" },
  { id: "8", label: "Semester 8" },
];

const POPULAR_SUBJECT_CHOICES = [
  "Financial Accounting",
  "Principles of Management",
  "Business Statistics",
  "Microeconomics",
  "Macroeconomics",
  "Marketing Management",
  "Business Finance",
  "Business Communication",
  "Human Resource Management",
  "Cost & Management Accounting",
];

const HERO_CARDS = [
  {
    id: "notes",
    title: "Chapter Notes",
    description: "Unit-by-unit concept breakdowns, formula sheets & numerical guides crafted for high GPA.",
    image: "/slide-welcome.jpg",
  },
  {
    id: "questions",
    title: "Past Papers & Solutions",
    description: "University board exam past questions and model papers organized by semester and subject.",
    image: "/slide-materials.jpg",
  },
  {
    id: "syllabus",
    title: "Syllabus & Exam Routines",
    description: "Accredited course outlines, credit hour weightings, and real-time university board exam schedules.",
    image: "/slide-announcement.jpg",
  },
  {
    id: "colleges",
    title: "Top Business Colleges",
    description: "Explore TU, PU, KU, and Purbanchal university BBA programs and study guides.",
    image: "/bba-careers.jpg",
  },
  {
    id: "results",
    title: "Board Results & Ledger",
    description: "Direct university board gateways and roll number verification for semester results across Nepal.",
    image: "/results-bg.jpg",
  },
];

// 3-set circular buffer for seamless, infinite looping without rewinding
const EXTENDED_CARDS = [...HERO_CARDS, ...HERO_CARDS, ...HERO_CARDS];

export default function HeroSection({ content }) {
  const router = useRouter();
  const [university, setUniversity] = useState("");
  const [semester, setSemester] = useState("");
  const [query, setQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null); // 'uni' | 'sem' | 'subject' | null
  const [isSearchActive, setIsSearchActive] = useState(false);

  const heroTitle = content?.title || "Everything You Need to Ace BBA, in One Place";
  const heroSubtitle =
    content?.subtitle ||
    "Syllabus outlines, chapter notes, past questions, and model papers organized for TU, PU, KU, and Purbanchal University.";
  const popularSubjects =
    Array.isArray(content?.popularSubjects) && content.popularSubjects.length > 0
      ? content.popularSubjects
      : POPULAR_SUBJECTS;
  const cards =
    Array.isArray(content?.cards) && content.cards.length > 0 ? content.cards : HERO_CARDS;
  const extendedCards = [...cards, ...cards, ...cards];

  const universityOptions = UNIVERSITY_OPTIONS;
  
  // Continuous circular loop carousel state (starts at middle set index = cards.length)
  const [currentIndex, setCurrentIndex] = useState(cards.length);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [cardsPerView, setCardsPerView] = useState(3);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const containerRef = useRef(null);
  const timerRef = useRef(null);

  // Responsive cards per view tracking
  useEffect(() => {
    function updateCardsPerView() {
      if (typeof window !== "undefined") {
        if (window.innerWidth < 640) {
          setCardsPerView(1);
        } else if (window.innerWidth < 1024) {
          setCardsPerView(2);
        } else {
          setCardsPerView(3);
        }
      }
    }
    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView);
    return () => window.removeEventListener("resize", updateCardsPerView);
  }, []);

  // Seamless circular auto-advance every 4.5s (pauses on hover or active search)
  useEffect(() => {
    if (isSearchActive || isCarouselHovered) return;
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setCurrentIndex((prev) => prev + 1);
    }, 4500);
    return () => clearInterval(interval);
  }, [isSearchActive, isCarouselHovered]);

  // When instant teleport happens without transition, re-enable transition for subsequent slides
  useEffect(() => {
    if (!isTransitioning) {
      const raf1 = requestAnimationFrame(() => {
        const raf2 = requestAnimationFrame(() => {
          setIsTransitioning(true);
        });
        return () => cancelAnimationFrame(raf2);
      });
      return () => cancelAnimationFrame(raf1);
    }
  }, [isTransitioning]);

  const handleNextSlide = () => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev + 1);
  };

  const handlePrevSlide = () => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev - 1);
  };

  const jumpToSlide = (idx) => {
    setIsTransitioning(true);
    setCurrentIndex(cards.length + idx);
  };

  // Instant seamless teleport on transition end when crossing boundary
  const handleTransitionEnd = () => {
    if (currentIndex >= cards.length * 2) {
      setIsTransitioning(false);
      setCurrentIndex(currentIndex - cards.length);
    } else if (currentIndex < cards.length) {
      setIsTransitioning(false);
      setCurrentIndex(currentIndex + cards.length);
    }
  };

  const activeDot = ((currentIndex % cards.length) + cards.length) % cards.length;

  // 5-second inactivity timer helper: restores cards if screen is left untouched
  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setOpenDropdown(null);
      setIsSearchActive(false);
    }, 5000);
  };

  const handleOpenDropdown = (type) => {
    if (openDropdown === type) {
      setOpenDropdown(null);
      resetTimer();
    } else {
      setOpenDropdown(type);
      setIsSearchActive(true);
      resetTimer();
    }
  };

  const selectUniversity = (id) => {
    setUniversity(id);
    setOpenDropdown(null);
    setIsSearchActive(true);
    resetTimer();
  };

  const selectSemester = (id) => {
    setSemester(id);
    setOpenDropdown(null);
    setIsSearchActive(true);
    resetTimer();
  };

  const selectSubject = (subj) => {
    setQuery(subj);
    setOpenDropdown(null);
    setIsSearchActive(true);
    resetTimer();
  };

  // Close open dropdown and restore cards when clicking outside the search capsule
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        if (timerRef.current) clearTimeout(timerRef.current);
        setOpenDropdown(null);
        setIsSearchActive(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSearch = (e) => {
    e?.preventDefault?.();
    if (timerRef.current) clearTimeout(timerRef.current);
    setOpenDropdown(null);
    setIsSearchActive(false);
    const params = new URLSearchParams();
    if (university) params.set("university", university);
    if (semester) {
      const semNum = String(semester).match(/\d+/)?.[0];
      if (semNum) params.set("semester", semNum);
    }
    if (query && query.trim()) {
      params.set("search", query.trim());
    }
    const qs = params.toString();
    router.push(qs ? `/notes?${qs}` : `/notes`);
  };

  return (
    <section
      id="hero-section"
      className="relative overflow-hidden bg-slate-950 text-white -mt-[58px] sm:-mt-[66px] pt-[92px] sm:pt-[110px] lg:pt-[124px] pb-14 sm:pb-20 lg:pb-24 px-4 sm:px-6 lg:px-8 border-b border-white/10 select-none"
    >
      
      {/* Background Image: business.jpg extending all the way behind transparent header */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/business.jpg"
          alt="Business background"
          fill
          priority
          className="object-cover object-center scale-105"
          sizes="100vw"
        />
        {/* Cinematic Winzy-style moody vignette & smoked overlay */}
        <div className="absolute inset-0 bg-slate-950/45 sm:bg-slate-950/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-transparent to-slate-950/85" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_30%,_rgba(2,6,23,0.7)_100%)] pointer-events-none" />

        {/* Liquid Glass Caustics & Ambient Light Refraction Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[950px] h-[380px] bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.22)_0%,rgba(37,99,235,0.10)_45%,transparent_70%)] blur-3xl pointer-events-none -z-0" />
        <div className="absolute top-1/3 right-10 w-[450px] h-[280px] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.14)_0%,transparent_65%)] blur-3xl pointer-events-none -z-0" />
        <div className="absolute top-1/3 left-10 w-[400px] h-[260px] bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.12)_0%,transparent_65%)] blur-3xl pointer-events-none -z-0" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col items-center">
        
        {/* ==================== 1. UPPER SECTION (Full Width Centered Header & Search) ==================== */}
        <div className="w-full text-center max-w-4xl mx-auto flex flex-col items-center">

          {/* Main Centered Headline */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.14] drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
            {heroTitle}
          </h1>

          {/* Centered Subtitle */}
          <p className="text-sm sm:text-base md:text-lg text-white/85 max-w-2xl mx-auto leading-relaxed mt-3 sm:mt-4 font-normal drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
            {heroSubtitle}
          </p>

          {/* Full-Width Search Console (VisionOS-inspired Liquid Glass Capsule) */}
          <div
            ref={containerRef}
            onMouseMove={() => {
              if (isSearchActive) resetTimer();
            }}
            className="relative z-40 w-full max-w-4xl mx-auto mt-8 sm:mt-10"
          >
            <div className="relative backdrop-blur-3xl bg-gradient-to-b from-white/[0.18] via-white/[0.08] to-white/[0.03] hover:from-white/[0.22] hover:via-white/[0.11] hover:to-white/[0.05] p-1.5 sm:p-2 rounded-full border border-white/45 hover:border-white/65 shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.85),inset_0_3px_6px_rgba(255,255,255,0.22),inset_0_-2px_4px_rgba(0,0,0,0.45),inset_1.5px_0_3px_rgba(255,255,255,0.2),inset_-1.5px_0_3px_rgba(255,255,255,0.2),0_20px_50px_rgba(0,0,0,0.65),0_0_25px_rgba(255,255,255,0.12)] flex items-center justify-between gap-1 sm:gap-2 lg:gap-3 transition-all duration-300">
              
              {/* Item 1: Search university ⌵ */}
              <div className="relative flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => handleOpenDropdown("uni")}
                  className={`w-full flex items-center justify-between gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-white/95 hover:text-white font-medium text-xs sm:text-sm lg:text-[15px] transition-all rounded-full cursor-pointer group ${
                    openDropdown === "uni"
                      ? "bg-white/[0.22] text-white border border-white/40 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.6),inset_0_-1px_1.5px_rgba(0,0,0,0.3)] backdrop-blur-md"
                      : "hover:bg-white/[0.12] hover:border hover:border-white/25 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_-1px_1px_rgba(0,0,0,0.2)] border border-transparent"
                  }`}
                >
                  <span className="truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                    {university
                      ? universityOptions.find((u) => u.id === university)?.short || "University"
                      : "Search university"}
                  </span>
                  <svg
                    className={`w-3.5 h-3.5 text-white/80 group-hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-transform duration-200 shrink-0 ${
                      openDropdown === "uni" ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* University Dropdown Popover */}
                {openDropdown === "uni" && (
                  <div className="absolute top-full left-0 mt-3 z-50 w-72 sm:w-80 bg-slate-900/90 backdrop-blur-3xl border border-white/40 rounded-2xl shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.5),inset_0_-1px_2px_rgba(0,0,0,0.4),0_25px_60px_rgba(0,0,0,0.85),0_0_25px_rgba(255,255,255,0.12)] p-2 text-left animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/50 border-b border-white/10 mb-1">
                      Select University
                    </div>
                    <div className="space-y-1">
                      {universityOptions.map((u) => (
                        <button
                          key={u.id || "all"}
                          type="button"
                          onClick={() => selectUniversity(u.id)}
                          className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm text-left flex items-center justify-between transition-colors ${
                            university === u.id
                              ? "bg-white/20 text-white font-bold"
                              : "text-white/80 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-8 h-7 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-[10.5px] font-extrabold text-white shrink-0 tracking-wide">
                              {u.badge}
                            </span>
                            <span className="truncate">{u.label}</span>
                          </div>
                          {university === u.id && <span className="text-white text-xs font-bold shrink-0">✓</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Liquid glass vertical divider */}
              <div className="hidden sm:block w-[1px] h-7 bg-gradient-to-b from-transparent via-white/35 to-transparent shrink-0 pointer-events-none shadow-[1px_0_0_rgba(0,0,0,0.35)]" />

              {/* Item 2: Select semester ⌵ */}
              <div className="relative flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => handleOpenDropdown("sem")}
                  className={`w-full flex items-center justify-between gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-white/95 hover:text-white font-medium text-xs sm:text-sm lg:text-[15px] transition-all rounded-full cursor-pointer group ${
                    openDropdown === "sem"
                      ? "bg-white/[0.22] text-white border border-white/40 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.6),inset_0_-1px_1.5px_rgba(0,0,0,0.3)] backdrop-blur-md"
                      : "hover:bg-white/[0.12] hover:border hover:border-white/25 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_-1px_1px_rgba(0,0,0,0.2)] border border-transparent"
                  }`}
                >
                  <span className="truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                    {semester ? `Semester ${semester}` : "Select semester"}
                  </span>
                  <svg
                    className={`w-3.5 h-3.5 text-white/80 group-hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-transform duration-200 shrink-0 ${
                      openDropdown === "sem" ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Semester Dropdown Popover */}
                {openDropdown === "sem" && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 z-50 w-72 sm:w-80 bg-slate-900/90 backdrop-blur-3xl border border-white/40 rounded-2xl shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.5),inset_0_-1px_2px_rgba(0,0,0,0.4),0_25px_60px_rgba(0,0,0,0.85),0_0_25px_rgba(255,255,255,0.12)] p-3 text-left animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-white/50 border-b border-white/10 mb-2">
                      Select Semester
                    </div>
                    <button
                      type="button"
                      onClick={() => selectSemester("")}
                      className={`w-full mb-2.5 py-2 px-3 rounded-xl text-xs font-medium text-left flex items-center justify-between transition-colors ${
                        !semester
                          ? "bg-white/20 text-white font-bold"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span>All Semesters (1 to 8)</span>
                      {!semester && <span className="text-white text-xs font-bold">✓</span>}
                    </button>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SEMESTERS.slice(1).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => selectSemester(s.id)}
                          className={`py-2 rounded-xl text-xs text-center font-bold transition-all ${
                            semester === s.id
                              ? "bg-white text-slate-950 shadow-md scale-105"
                              : "bg-white/10 text-white hover:bg-white/20"
                          }`}
                        >
                          Sem {s.id}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Liquid glass vertical divider */}
              <div className="hidden sm:block w-[1px] h-7 bg-gradient-to-b from-transparent via-white/35 to-transparent shrink-0 pointer-events-none shadow-[1px_0_0_rgba(0,0,0,0.35)]" />

              {/* Item 3: Search subject ⌵ */}
              <div className="relative flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => handleOpenDropdown("subject")}
                  className={`w-full flex items-center justify-between gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-white/95 hover:text-white font-medium text-xs sm:text-sm lg:text-[15px] transition-all rounded-full cursor-pointer group ${
                    openDropdown === "subject"
                      ? "bg-white/[0.22] text-white border border-white/40 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.6),inset_0_-1px_1.5px_rgba(0,0,0,0.3)] backdrop-blur-md"
                      : "hover:bg-white/[0.12] hover:border hover:border-white/25 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_-1px_1px_rgba(0,0,0,0.2)] border border-transparent"
                  }`}
                >
                  <span className="truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                    {query ? query : "Search subject"}
                  </span>
                  <svg
                    className={`w-3.5 h-3.5 text-white/80 group-hover:text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-transform duration-200 shrink-0 ${
                      openDropdown === "subject" ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Subject Dropdown Popover */}
                {openDropdown === "subject" && (
                  <div className="absolute top-full right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 mt-3 z-50 w-72 sm:w-88 bg-slate-900/90 backdrop-blur-3xl border border-white/40 rounded-2xl shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.5),inset_0_-1px_2px_rgba(0,0,0,0.4),0_25px_60px_rgba(0,0,0,0.85),0_0_25px_rgba(255,255,255,0.12)] p-3 text-left animate-in fade-in zoom-in-95 duration-150">
                    {/* Search Input inside Dropdown */}
                    <div className="relative mb-2.5">
                      <svg
                        className="w-4 h-4 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <input
                        type="text"
                        placeholder="Search subject or chapter..."
                        value={query}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          resetTimer();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            setOpenDropdown(null);
                            handleSearch();
                          }
                        }}
                        className="w-full bg-white/10 rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-white/40 border border-white/15"
                        autoFocus
                      />
                      {query && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuery("");
                            resetTimer();
                          }}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white text-xs px-1"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <div className="px-1 py-1 text-[11px] font-bold uppercase tracking-wider text-white/50 flex items-center justify-between border-b border-white/10 mb-1.5">
                      <span>Popular Subjects</span>
                      <span className="text-[10px] text-white/40 lowercase">click to choose</span>
                    </div>

                    <div className="max-h-52 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                      {POPULAR_SUBJECT_CHOICES.map((subj) => (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => selectSubject(subj)}
                          className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm text-left transition-colors flex items-center justify-between ${
                            query === subj
                              ? "bg-white/20 text-white font-bold"
                              : "text-white/80 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <span className="truncate">{subj}</span>
                          {query === subj && <span className="text-white text-xs font-bold shrink-0 ml-2">✓</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button: Explore (Tactile Liquid Glass Pill matching Image 1) */}
              <button
                type="button"
                onClick={handleSearch}
                className="relative group bg-gradient-to-b from-white/[0.30] via-white/[0.18] to-white/[0.08] hover:from-white/[0.42] hover:via-white/[0.28] hover:to-white/[0.14] active:scale-95 text-white font-extrabold text-xs sm:text-sm lg:text-[15px] px-6 sm:px-8 py-2.5 sm:py-3 rounded-full transition-all shrink-0 cursor-pointer border border-white/70 hover:border-white/90 shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.95),inset_0_3px_5px_rgba(255,255,255,0.3),inset_0_-1.5px_2px_rgba(0,0,0,0.4),0_8px_24px_rgba(0,0,0,0.45),0_0_18px_rgba(255,255,255,0.2)] hover:shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,1),inset_0_3px_6px_rgba(255,255,255,0.4),inset_0_-1.5px_2px_rgba(0,0,0,0.4),0_12px_28px_rgba(0,0,0,0.55),0_0_28px_rgba(255,255,255,0.35)] hover:scale-105 flex items-center justify-center gap-2 backdrop-blur-xl"
              >
                <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)] tracking-wide">Explore</span>
                <svg
                  className="w-4 h-4 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)] transition-transform duration-200 group-hover:translate-x-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </button>
            </div>
          </div>

          {/* Popular Search Topics (Liquid Glass Pills matching Image 1) */}
          <div
            className={`flex flex-wrap items-center justify-center gap-2.5 mt-5 max-w-3xl relative z-10 transition-all duration-500 ease-in-out ${
              isSearchActive
                ? "opacity-0 -translate-y-2 pointer-events-none"
                : "opacity-100 translate-y-0"
            }`}
          >
            <span className="text-xs sm:text-sm font-medium text-white/75 mr-1 flex items-center gap-1.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
              <span>🔥</span> Popular:
            </span>
            {popularSubjects.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="px-4 py-1.5 rounded-full bg-gradient-to-b from-white/[0.18] via-white/[0.09] to-white/[0.03] hover:from-white/[0.30] hover:via-white/[0.18] hover:to-white/[0.08] border border-white/40 hover:border-white/75 text-white/95 hover:text-white text-xs font-semibold backdrop-blur-2xl transition-all shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.75),inset_0_2px_4px_rgba(255,255,255,0.2),inset_0_-1px_1.5px_rgba(0,0,0,0.4),0_6px_16px_rgba(0,0,0,0.35)] hover:shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.95),inset_0_2px_4px_rgba(255,255,255,0.3),inset_0_-1px_1.5px_rgba(0,0,0,0.45),0_8px_24px_rgba(0,0,0,0.5),0_0_18px_rgba(255,255,255,0.28)] hover:scale-105 active:scale-95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* ==================== 2. LOWER SECTION (5 Featured Liquid Glass Showcase Carousel) ==================== */}
        {/* Slideshow with 5 cards, auto-advance, left/right arrows, dot indicators, and on-hover description reveal */}
        <div
          onMouseEnter={() => setIsCarouselHovered(true)}
          onMouseLeave={() => setIsCarouselHovered(false)}
          className={`relative w-full max-w-6xl mx-auto mt-12 sm:mt-14 lg:mt-16 transition-all duration-500 ease-in-out ${
            isSearchActive
              ? "opacity-0 translate-y-6 pointer-events-none invisible"
              : "opacity-100 translate-y-0 visible"
          }`}
        >
          {/* Left Arrow Button (Circular Liquid Glass matching Image 1) */}
          <button
            type="button"
            onClick={handlePrevSlide}
            className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-white/[0.28] via-white/[0.14] to-white/[0.05] hover:from-white/[0.40] hover:via-white/[0.22] hover:to-white/[0.09] active:scale-95 backdrop-blur-3xl border border-white/65 hover:border-white/90 text-white flex items-center justify-center shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.95),inset_0_3px_5px_rgba(255,255,255,0.25),inset_0_-1.5px_2px_rgba(0,0,0,0.4),0_15px_35px_rgba(0,0,0,0.65),0_0_18px_rgba(255,255,255,0.2)] hover:shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,1),inset_0_3px_6px_rgba(255,255,255,0.35),inset_0_-1.5px_2px_rgba(0,0,0,0.45),0_18px_40px_rgba(0,0,0,0.7),0_0_28px_rgba(255,255,255,0.35)] transition-all hover:scale-110 cursor-pointer group"
            aria-label="Previous slide"
          >
            <svg className="w-5 h-5 -ml-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Right Arrow Button (Circular Liquid Glass matching Image 1) */}
          <button
            type="button"
            onClick={handleNextSlide}
            className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-white/[0.28] via-white/[0.14] to-white/[0.05] hover:from-white/[0.40] hover:via-white/[0.22] hover:to-white/[0.09] active:scale-95 backdrop-blur-3xl border border-white/65 hover:border-white/90 text-white flex items-center justify-center shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.95),inset_0_3px_5px_rgba(255,255,255,0.25),inset_0_-1.5px_2px_rgba(0,0,0,0.4),0_15px_35px_rgba(0,0,0,0.65),0_0_18px_rgba(255,255,255,0.2)] hover:shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,1),inset_0_3px_6px_rgba(255,255,255,0.35),inset_0_-1.5px_2px_rgba(0,0,0,0.45),0_18px_40px_rgba(0,0,0,0.7),0_0_28px_rgba(255,255,255,0.35)] transition-all hover:scale-110 cursor-pointer group"
            aria-label="Next slide"
          >
            <svg className="w-5 h-5 -mr-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Carousel Viewport */}
          <div className="overflow-hidden w-full rounded-3xl p-1">
            <div
              className="flex"
              style={{
                transform: `translateX(-${currentIndex * (100 / cardsPerView)}%)`,
                transition: isTransitioning ? "transform 500ms cubic-bezier(0.25, 1, 0.5, 1)" : "none",
              }}
              onTransitionEnd={handleTransitionEnd}
            >
              {extendedCards.map((card, idx) => (
                <div
                  key={`${card.id}-${idx}`}
                  style={{ width: `${100 / cardsPerView}%` }}
                  className="shrink-0 p-2 sm:p-2.5"
                >
                  <div className="relative h-[310px] sm:h-[340px] lg:h-[370px] rounded-3xl overflow-hidden border border-white/25 hover:border-white/60 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.45),0_25px_60px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.08)] group transition-all duration-300 hover:scale-[1.02] backdrop-blur-2xl bg-gradient-to-b from-white/[0.14] via-white/[0.04] to-slate-950/85 hover:from-white/[0.20] hover:via-white/[0.08]">
                    {/* Top liquid reflection sheen */}
                    <div className="absolute inset-x-0 top-0 h-[40%] bg-gradient-to-b from-white/25 via-white/5 to-transparent pointer-events-none z-10" />

                    {/* Full Background Photograph with Zoom Effect */}
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108 opacity-90 group-hover:opacity-100"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />

                    {/* Multi-stop Vignette Gradient for Contrast */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/45 to-slate-950/20" />

                    {/* Bottom Title & Little Description (Clean text directly on card, no inner box) */}
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 z-10 flex flex-col justify-end">
                      <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-white group-hover:text-amber-300 transition-colors drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                        {card.title}
                      </h3>
                      {/* Little description - smoothly reveals on card hover */}
                      <div className="max-h-0 opacity-0 group-hover:max-h-24 group-hover:opacity-100 transition-all duration-300 ease-out overflow-hidden">
                        <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed mt-1.5 font-normal drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dot Indicators */}
          <div className="flex items-center justify-center gap-2 mt-5">
            {cards.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                onClick={() => jumpToSlide(idx)}
                aria-label={`Jump to slide ${idx + 1}: ${card.title}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeDot === idx
                    ? "w-8 bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]"
                    : "w-2 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
