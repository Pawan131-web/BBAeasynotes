"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { sendMessage, isSafeHttpUrl } from "@/lib/api";
import EmptyState from "@/components/EmptyState";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RESOURCE_GROUPS = [
  { key: "syllabus", label: "Syllabus", badgeClass: "bg-blue-50 text-blue-800 border-blue-200/80" },
  { key: "past_paper", label: "Past papers", badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80" },
  { key: "model_paper", label: "Model papers", badgeClass: "bg-purple-50 text-purple-800 border-purple-200/80" },
  { key: "student_note", label: "Student notes", badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200/80" },
];

// Botanical Leaf & Line Corner Filigree (preserving existing book aesthetic)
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
      className={`absolute w-9 h-9 pointer-events-none opacity-30 text-navy ${rotation} ${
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
        <circle cx="10" cy="10" r="3" fill="currentColor" />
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

  const resources = useMemo(
    () => (Array.isArray(subject?.resources) ? subject.resources : []),
    [subject],
  );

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

  const messagePrefix = `Subject: ${subject.name} (${subject.slug})\n\n`;
  const maxUserMessageLength = Math.max(100, 2000 - messagePrefix.length);

  const hasUnits = units.length > 0;
  const hasResources = resources.length > 0;
  const isCompletelyEmpty = !hasUnits && !hasResources;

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
    if (status === 429) {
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
      <section className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-6 sm:pt-8">
        {/* Top Breadcrumb & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <Link
            href="/notes"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 text-xs font-bold text-slate-600 hover:text-navy hover:border-navy/30 transition-all shadow-2xs group"
          >
            <svg
              className="w-3.5 h-3.5 text-slate-400 group-hover:text-navy transition-transform group-hover:-translate-x-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
              />
            </svg>
            <span>Library</span>
            <span className="text-slate-300">/</span>
            <span className="text-navy font-serif font-bold truncate max-w-[200px] sm:max-w-md">
              {subject.name}
            </span>
          </Link>

          <button
            type="button"
            onClick={openSuggestModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer"
          >
            <span>+</span>
            <span>Suggest a note</span>
          </button>
        </div>

        {/* ================================================================= */}
        {/* SUBJECT HEADER CARD (API FIELDS ONLY)                             */}
        {/* ================================================================= */}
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
              {subject.description && (
                <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
                  {subject.description}
                </p>
              )}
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
          <div className="relative">
            {/* Top Silk Bookmark Ribbons */}
            <div className="hidden lg:block absolute -top-4 left-[46%] -translate-x-full w-6 h-12 bg-gradient-to-b from-navy via-navy to-[#0a1630] rounded-t-sm shadow-md z-30 pointer-events-none">
              <div className="absolute bottom-0 inset-x-0 h-2 bg-[#060c1c] clip-v-tail" />
            </div>
            <div className="hidden lg:block absolute -top-4 left-[54%] w-5 h-10 bg-gradient-to-b from-[#F5B82E] via-amber-400 to-amber-500 rounded-t-sm shadow-md z-30 pointer-events-none">
              <div className="absolute bottom-0 inset-x-0 h-2 bg-amber-600 clip-v-tail" />
            </div>

            {/* Navy Hardcover Book Casing */}
            <div className="relative bg-[#0F1E3D] border-4 border-[#1E3A70] rounded-2xl p-2.5 sm:p-3 lg:p-4 shadow-[0_22px_50px_rgba(18,38,79,0.22)]">
              <div className="absolute inset-1 border border-white/10 rounded-xl pointer-events-none" />

              {/* Two Open Pages */}
              <div className="relative grid grid-cols-1 lg:grid-cols-2 bg-white rounded-xl overflow-hidden shadow-inner border border-slate-200">
                {/* Center Spine Shadow */}
                <div className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-14 bg-gradient-to-r from-transparent via-slate-900/10 to-transparent z-20 pointer-events-none" />
                <div className="hidden lg:block absolute inset-y-0 left-1/2 w-[1px] bg-slate-300 z-20 pointer-events-none" />

                {/* =========================================================== */}
                {/* PAGE 1 (LEFT): CHAPTER UNITS                                */}
                {/* =========================================================== */}
                <div className="p-6 sm:p-8 lg:p-10 relative flex flex-col justify-between min-h-[540px] bg-[#FCFDFD]">
                  <LeafCornerFiligree position="top-left" />
                  <LeafCornerFiligree position="top-right" />
                  <LeafCornerFiligree position="bottom-left" />
                  <LeafCornerFiligree position="bottom-right" />

                  <div className="absolute inset-3 sm:inset-4.5 border border-slate-200/90 rounded-lg pointer-events-none" />
                  <div className="absolute inset-4 sm:inset-5.5 border border-slate-100 rounded-md pointer-events-none" />

                  <div className="relative z-10 flex-1 flex flex-col">
                    <div className="text-center pb-3">
                      <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-navy bg-navy/10 px-2.5 py-0.5 rounded">
                        STUDY UNITS &bull; {units.length}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-serif font-bold italic text-navy mt-2 leading-tight">
                        Chapter Notes
                      </h2>
                      <LeafDivider />
                    </div>

                    {hasUnits ? (
                      <div className="space-y-3 mt-1 flex-1">
                        {units.map((unit) => (
                          <Link
                            key={unit.id ?? unit.unitNumber}
                            href={`/notes/${encodeURIComponent(subject.slug)}/read?unit=${encodeURIComponent(String(unit.unitNumber))}`}
                            className="group block p-4 rounded-xl bg-white hover:bg-[#FAF7EE] border border-slate-200/90 hover:border-navy/40 shadow-2xs hover:shadow-sm transition-all"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy/10 text-navy">
                                    Unit {unit.unitNumber}
                                  </span>
                                  <span className="text-[10px] font-serif italic text-slate-400">
                                    Chapter {getRomanNumeral(unit.unitNumber)}
                                  </span>
                                </div>

                                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-navy leading-snug transition-colors">
                                  {unit.title}
                                </h3>

                                {unit.summary && (
                                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                                    {unit.summary}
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
                        ))}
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
                    <span>{units.length} {units.length === 1 ? "Unit" : "Units"}</span>
                    <span>{subject.university?.shortName || "BBA Easy Notes"}</span>
                  </div>
                </div>

                {/* =========================================================== */}
                {/* PAGE 2 (RIGHT): RESOURCES GROUPED BY TYPE                   */}
                {/* =========================================================== */}
                <div className="p-6 sm:p-8 lg:p-10 relative flex flex-col justify-between min-h-[540px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200">
                  <LeafCornerFiligree position="top-left" />
                  <LeafCornerFiligree position="top-right" />
                  <LeafCornerFiligree position="bottom-left" />
                  <LeafCornerFiligree position="bottom-right" />

                  <div className="absolute inset-3 sm:inset-4.5 border border-slate-200/90 rounded-lg pointer-events-none" />
                  <div className="absolute inset-4 sm:inset-5.5 border border-slate-100 rounded-md pointer-events-none" />

                  <div className="relative z-10 flex-1 flex flex-col">
                    <div className="text-center pb-3">
                      <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded">
                        STUDY RESOURCES &bull; {resources.length}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-serif font-bold italic text-navy mt-2 leading-tight">
                        Files &amp; Materials
                      </h2>
                      <LeafDivider />
                    </div>

                    {/* Resource Group Filter Tabs (Book-Style Study Menu) */}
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
                      <div className="space-y-5 flex-1">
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
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between text-xs relative z-10">
                    <span className="text-[11px] text-slate-400">
                      Have a helpful link or paper?
                    </span>
                    <button
                      type="button"
                      onClick={openSuggestModal}
                      className="text-xs font-bold text-navy hover:underline cursor-pointer"
                    >
                      Suggest a note →
                    </button>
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
