"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import CurrentYear from "@/components/CurrentYear";
import { sendMessage, getSettings } from "@/lib/api";
import { adminLogin } from "@/lib/adminApi";
import { DEFAULT_SETTINGS, DEFAULT_CONTACT, DEFAULT_FEATURE_FLAGS, DEFAULT_PAGE_FLAGS } from "@/constants/siteDefaults";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Footer({ content }) {
  const pathname = usePathname();
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [formStatus, setFormStatus] = useState("idle"); // 'idle' | 'sending' | 'sent'
  const [modalView, setModalView] = useState("contact"); // 'contact' | 'admin'
  const [adminCredentials, setAdminCredentials] = useState({
    email: "",
    password: "",
  });
  const [adminStatus, setAdminStatus] = useState("idle"); // 'idle' | 'logging-in' | 'success'
  const [adminError, setAdminError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    topic: "General Question",
    message: "",
    website: "", // hidden honeypot field
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    getSettings()
      .then((res) => {
        if (!active) return;
        if (res?.data) {
          setSettings({
            announcement: res.data.announcement || DEFAULT_SETTINGS.announcement,
            contact: { ...DEFAULT_CONTACT, ...(res.data.contact || {}) },
            featureFlags: { ...DEFAULT_FEATURE_FLAGS, ...(res.data.featureFlags || {}) },
            pageFlags: { ...DEFAULT_PAGE_FLAGS, ...(res.data.pageFlags || {}) },
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const contact = settings.contact || DEFAULT_CONTACT;
  const featureFlags = settings.featureFlags || DEFAULT_FEATURE_FLAGS;
  const isContactFormEnabled = featureFlags.contactFormEnabled !== false;

  useEffect(() => {
    if (!isMessageModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && formStatus !== "sending") {
        setIsMessageModalOpen(false);
        if (formStatus === "sent") {
          setFormStatus("idle");
          setFieldErrors({});
          setSubmitError("");
          setFormData({
            name: "",
            email: "",
            topic: "General Question",
            message: "",
            website: "",
          });
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMessageModalOpen, formStatus]);

  // Hide footer on results pages, notes reader page, and past questions reader page
  if (
    pathname === "/results" ||
    pathname === "/result" ||
    pathname?.includes("/read") ||
    /^\/resources\/past-questions\/[^/]+\/[^/]+/.test(pathname)
  ) {
    return null;
  }

  const topicPrefix = formData.topic ? `[${formData.topic}]\n\n` : "";
  const maxUserMessageLength = Math.max(100, 2000 - topicPrefix.length);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formStatus === "sending") return;

    const email = formData.email.trim();
    const userMessage = formData.message.trim();

    // Secret Admin Gate: if user message is an admin keyword, unlock admin login
    const normalizedMessage = userMessage.toLowerCase();
    const isAdminTrigger =
      normalizedMessage === "admin" ||
      normalizedMessage === "/admin" ||
      normalizedMessage === "login" ||
      normalizedMessage === "/login" ||
      normalizedMessage === "admin login" ||
      normalizedMessage === "bbaadmin" ||
      normalizedMessage === "#admin" ||
      normalizedMessage.startsWith("/admin") ||
      normalizedMessage.startsWith("admin ");

    if (isAdminTrigger) {
      setModalView("admin");
      setAdminCredentials({
        email: email || "",
        password: "",
      });
      setAdminError("");
      setAdminStatus("idle");
      return;
    }

    const errors = {};
    const name = formData.name.trim();

    if (name.length < 2) {
      errors.name = "Name must be at least 2 characters.";
    } else if (name.length > 80) {
      errors.name = "Name must be 80 characters or fewer.";
    }

    if (!email) {
      errors.email = "Email address is required.";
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
    setFormStatus("sending");

    const messageType =
      formData.topic === "Notes & Study Material Request"
        ? "request"
        : "contact";

    const { error, status } = await sendMessage({
      type: messageType,
      name,
      email,
      message: `${topicPrefix}${userMessage}`,
      website: formData.website,
    });

    if (status === 201 && !error) {
      setFormStatus("sent");
      return;
    }

    setFormStatus("idle");
    if (status === 503) {
      setSubmitError(
        "This form is temporarily unavailable. Please try again later.",
      );
    } else if (status === 429) {
      setSubmitError(
        "You have sent too many messages recently. Please wait a while before trying again.",
      );
    } else if (status === 400) {
      setSubmitError(
        error || "Please check the highlighted fields and make sure everything is valid.",
      );
    } else {
      setSubmitError(
        error || "We could not send your message right now. Please try again shortly.",
      );
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    if (adminStatus === "logging-in" || adminStatus === "success") return;

    const email = adminCredentials.email.trim();
    const password = adminCredentials.password;

    if (!email || !password) {
      setAdminError("Please enter both your admin email and password.");
      return;
    }

    setAdminStatus("logging-in");
    setAdminError("");

    const res = await adminLogin({ email, password });

    if (res.error || !res.data) {
      setAdminStatus("idle");
      if (res.status === 429) {
        setAdminError(
          "Too many failed login attempts. Please wait a few minutes before trying again."
        );
      } else if (res.status === 401) {
        setAdminError("Invalid email or password.");
      } else {
        setAdminError(res.error || "Sign in failed. Please try again.");
      }
      return;
    }

    setAdminStatus("success");
    setTimeout(() => {
      window.location.assign("/admin");
    }, 600);
  };

  const handleResetForm = () => {
    setFormStatus("idle");
    setModalView("contact");
    setAdminCredentials({ email: "", password: "" });
    setAdminStatus("idle");
    setAdminError("");
    setFieldErrors({});
    setSubmitError("");
    setFormData({
      name: "",
      email: "",
      topic: "General Question",
      message: "",
      website: "",
    });
  };

  const studyLinks =
    Array.isArray(content?.linkGroups?.[0]?.links) && content.linkGroups[0].links.length > 0
      ? content.linkGroups[0].links
      : [
          { name: "Chapter Notes", href: "/resources?type=notes" },
          { name: "Syllabus Outlines", href: "/resources?type=syllabus" },
          { name: "Past Question Papers", href: "/resources?type=past_paper" },
          { name: "Model Question Sets", href: "/resources?type=model_paper" },
        ];

  const universityLinks =
    Array.isArray(content?.linkGroups?.[1]?.links) && content.linkGroups[1].links.length > 0
      ? content.linkGroups[1].links
      : [
          { name: "Tribhuvan University (TU)", href: "/notes?university=tribhuvan-university" },
          { name: "Pokhara University (PU)", href: "/notes?university=pokhara-university" },
          { name: "Kathmandu University (KU)", href: "/notes?university=kathmandu-university" },
          { name: "Purbanchal University (PU)", href: "/notes?university=purbanchal-university" },
        ];

  const pageFlags = settings.pageFlags || DEFAULT_PAGE_FLAGS;

  const exploreLinks =
    Array.isArray(content?.linkGroups?.[2]?.links) && content.linkGroups[2].links.length > 0
      ? content.linkGroups[2].links
      : [
          { name: "BBA Curriculum", href: "/about-bba" },
          ...(pageFlags.results !== false ? [{ name: "Board Results Hub", href: "/results" }] : []),
          { name: "About Our Mission", href: "/about-us" },
          ...(pageFlags.noticeBoard !== false ? [{ name: "Notice Board", href: "/#notice-board", opensNoticeBoard: true }] : []),
        ];

  const mission =
    content?.mission ||
    "From syllabus outlines to unit-by-unit concept breakdowns and past board papers. BBA Easy Notes is crafted to give every BBA student in Nepal the cleanest, most accessible study sanctuary.";
  const locationLines =
    Array.isArray(content?.locationLines) && content.locationLines.length > 0
      ? content.locationLines
      : ["Bagbazar & Putalisadak, Kathmandu", "Bagmati Province, Nepal"];
  const phone = content?.phone || "(+977) 980-0000000";

  return (
    <>
      <footer className="relative bg-[#0A0D14] text-white overflow-hidden selection:bg-yellow selection:text-navy border-t border-white/10 font-sans">
        
        {/* Subtle Ambient Background Gradient */}
        <div className="absolute top-0 left-1/3 -translate-y-1/2 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 translate-y-1/3 w-80 h-80 bg-yellow/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-14 sm:pt-18 pb-6 sm:pb-8 relative z-10">
          
          {/* ============================================================== */}
          {/* TOP SECTION: BRAND INFO + CLEAN 3-COLUMN NAVIGATION           */}
          {/* ============================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 sm:pb-14">
            
            {/* LEFT SIDE: Brand Logo, Social Icons & Contact Info (lg:col-span-5) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Logo */}
              <Link href="/" className="inline-block group" title="BBA Easy Notes">
                <div className="relative h-9 sm:h-10 w-44">
                  <Image
                    src="/bbaeasynoteslogo-white.png"
                    alt="BBA Easy Notes"
                    fill
                    sizes="176px"
                    className="object-contain object-left group-hover:opacity-90 transition-opacity"
                  />
                </div>
              </Link>

              {/* Social Media Circular Outline Buttons */}
              <div className="flex items-center gap-3">
                {/* Instagram */}
                {contact.instagramUrl && (
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-10 h-10 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white hover:bg-white/10 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>
                )}

                {/* X (Twitter) */}
                {(contact.twitterUrl || contact.xUrl) && (
                  <a
                    href={contact.twitterUrl || contact.xUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X"
                    className="w-10 h-10 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white hover:bg-white/10 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}

                {/* YouTube */}
                {contact.youtubeUrl && (
                  <a
                    href={contact.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="w-10 h-10 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white hover:bg-white/10 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                )}

                {/* Telegram / Community */}
                {contact.telegramUrl && (
                  <a
                    href={contact.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Telegram"
                    className="w-10 h-10 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white hover:bg-white/10 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                    </svg>
                  </a>
                )}

                {/* Facebook */}
                {contact.facebookUrl && (
                  <a
                    href={contact.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-10 h-10 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white hover:bg-white/10 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </a>
                )}

                {/* WhatsApp */}
                {contact.whatsappUrl && (
                  <a
                    href={contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="w-10 h-10 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white hover:bg-white/10 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.276-.1-.476-.15-.676.15-.2.301-.776.978-.952 1.178-.175.2-.35.226-.651.075-.301-.15-1.272-.469-2.423-1.495-.896-.799-1.501-1.787-1.677-2.088-.175-.301-.019-.464.132-.614.136-.135.301-.35.452-.526.15-.175.2-.301.301-.501.101-.2.05-.376-.025-.526-.075-.15-.676-1.63-.927-2.235-.244-.589-.493-.509-.676-.519-.175-.01-.376-.01-.577-.01-.2 0-.526.075-.802.376-.276.301-1.053 1.028-1.053 2.508 0 1.48 1.078 2.909 1.229 3.109.15.2 2.121 3.239 5.14 4.542.718.31 1.279.495 1.716.634.721.23 1.378.197 1.897.12.578-.087 1.78-.727 2.031-1.43.251-.702.251-1.304.175-1.43-.075-.125-.276-.2-.577-.35zM12 2.163c-5.467 0-9.917 4.45-9.917 9.917 0 1.748.455 3.454 1.319 4.962L2 22l5.068-1.33c1.46.797 3.104 1.218 4.78 1.218 5.467 0 9.917-4.45 9.917-9.917 0-5.467-4.45-9.917-9.917-9.917z" />
                    </svg>
                  </a>
                )}
              </div>

              {/* Physical Location & Contact Info */}
              <div className="space-y-1.5 text-xs sm:text-[13px] text-slate-400 font-normal leading-relaxed pt-1">
                {locationLines.map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
                {contact.email && (
                  <p className="pt-1 text-slate-300 font-medium hover:text-white transition-colors">
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </p>
                )}
                <p className="text-slate-400">
                  {phone}
                </p>
              </div>

            </div>

            {/* RIGHT SIDE: 3 Clean Minimal Columns (lg:col-span-7) */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-6 pt-2 lg:pt-0">
              
              {/* Column 1: STUDY */}
              <div className="space-y-3.5">
                <span className="text-[11px] font-bold text-white tracking-widest uppercase block">
                  STUDY
                </span>
                <ul className="space-y-2.5 text-xs sm:text-[13px]">
                  {studyLinks.map((item) => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className="text-slate-400 hover:text-white transition-colors duration-150 inline-block py-0.5"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 2: UNIVERSITIES */}
              <div className="space-y-3.5">
                <span className="text-[11px] font-bold text-white tracking-widest uppercase block">
                  UNIVERSITIES
                </span>
                <ul className="space-y-2.5 text-xs sm:text-[13px]">
                  {universityLinks.map((item) => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className="text-slate-400 hover:text-white transition-colors duration-150 inline-block py-0.5"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: EXPLORE */}
              <div className="space-y-3.5 col-span-2 sm:col-span-1">
                <span className="text-[11px] font-bold text-white tracking-widest uppercase block">
                  EXPLORE
                </span>
                <ul className="space-y-2.5 text-xs sm:text-[13px]">
                  {exploreLinks.map((item) => (
                    <li key={item.name}>
                      {item.opensNoticeBoard ? (
                        <button
                          type="button"
                          onClick={() => {
                            window.dispatchEvent(
                              new CustomEvent("open-floating-notice-board")
                            );
                          }}
                          className="text-slate-400 hover:text-white transition-colors duration-150 inline-block py-0.5 cursor-pointer"
                        >
                          {item.name}
                        </button>
                      ) : (
                        <Link
                          href={item.href}
                          className="text-slate-400 hover:text-white transition-colors duration-150 inline-block py-0.5"
                        >
                          {item.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

            </div>

          </div>

          {/* ============================================================== */}
          {/* DIVIDER LINE WITH RIGHT-DOCKED PILL BUTTON ("Send a Message")   */}
          {/* ============================================================== */}
          <div className="relative w-full border-t border-white/15 my-6 sm:my-8 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setIsMessageModalOpen(true)}
              className="absolute -top-4 right-0 bg-white hover:bg-slate-100 text-slate-950 font-semibold text-xs sm:text-[13px] px-5 sm:px-6 py-2 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 inline-flex items-center gap-2 cursor-pointer group"
            >
              <span>Send us a message</span>
              <svg
                className="w-3.5 h-3.5 text-slate-900 group-hover:translate-x-0.5 transition-transform"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>

          {/* ============================================================== */}
          {/* MIDDLE ROW: Short Mission Statement & Legal Links               */}
          {/* ============================================================== */}
          <div className="pt-4 pb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs sm:text-[13px]">
            
            {/* Mission Statement */}
            <p className="text-slate-400 font-normal leading-relaxed max-w-xl">
              {mission}
            </p>

            {/* Uppercase Legal Links */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] sm:text-xs font-semibold text-slate-400 tracking-wider uppercase shrink-0">
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms of Use
              </Link>
              <Link href="/copyright" className="hover:text-white transition-colors">
                Copyright &amp; DMCA Report
              </Link>
              <button
                type="button"
                onClick={() => setIsMessageModalOpen(true)}
                className="hover:text-white transition-colors cursor-pointer uppercase"
              >
                Contact Us
              </button>
            </div>

          </div>

          {/* Copyright notice line */}
          <div className="pt-2 pb-6 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <p>© <CurrentYear /> BBA Easy Notes. Handcrafted for BBA Students in Nepal 🇳🇵</p>
            <p className="text-slate-400 font-mono text-[11px]">v2.6 · 2026 Ready</p>
          </div>

        </div>

        {/* ============================================================== */}
        {/* GIANT ARCHITECTURAL BRAND WATERMARK TYPOGRAPHY ALONG THE BOTTOM */}
        {/* Matches reference screenshot ("ente. - mome")                  */}
        {/* ============================================================== */}
        <div className="w-full overflow-hidden select-none pointer-events-none -mb-3 sm:-mb-6 md:-mb-10 lg:-mb-14 text-center">
          <span className="text-[54px] sm:text-[88px] md:text-[124px] lg:text-[168px] xl:text-[208px] 2xl:text-[230px] font-black tracking-tighter text-white/[0.045] sm:text-white/[0.055] leading-none uppercase whitespace-nowrap block">
            bbaeasynotes
          </span>
        </div>

      </footer>

      {/* ============================================================== */}
      {/* INTERACTIVE "SEND US A MESSAGE" POPUP MODAL                     */}
      {/* ============================================================== */}
      {isMessageModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-message-modal-title"
          onClick={() => {
            if (formStatus !== "sending" && adminStatus !== "logging-in") {
              setIsMessageModalOpen(false);
              if (formStatus === "sent") handleResetForm();
            }
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-[#0A0D14] border border-white/15 rounded-3xl shadow-[0_25px_70px_-15px_rgba(0,0,0,0.95)] text-white font-sans overflow-hidden my-auto max-h-[94vh] flex flex-col selection:bg-yellow selection:text-navy"
          >
            {/* Top Right: Small Site Logo (Black Design White Logo) + Close Button */}
            <div className="absolute top-4 sm:top-5 right-4 sm:right-5 flex items-center gap-2.5 sm:gap-3 z-20">
              <div className="relative h-6 sm:h-7 w-24 sm:w-28 shrink-0 opacity-85 hover:opacity-100 transition-opacity">
                <Image
                  src="/bbaeasynoteslogo-white.png"
                  alt="BBA Easy Notes"
                  fill
                  sizes="120px"
                  className="object-contain object-right"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (formStatus === "sending" || adminStatus === "logging-in") return;
                  setIsMessageModalOpen(false);
                  handleResetForm();
                }}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                title="Close"
                aria-label="Close message modal"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {modalView === "admin" ? (
              /* Secret Admin Sign In Form */
              <div className="flex flex-col flex-1 overflow-y-auto">
                <form onSubmit={handleAdminSubmit} noValidate className="p-6 sm:p-8 space-y-4 relative z-10 flex-1">
                  {/* Header */}
                  <div className="pr-36 sm:pr-40">
                    <h3
                      id="footer-admin-modal-title"
                      className="text-xl sm:text-2xl font-black text-white tracking-tight"
                    >
                      Administrator Sign In
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-400 mt-1 leading-relaxed">
                      Secret gateway unlocked. Enter your administrator ID and password to open the control panel.
                    </p>
                  </div>

                  {/* Admin Error banner */}
                  {adminError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-semibold text-rose-200 flex items-start gap-2.5"
                    >
                      <svg className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span>{adminError}</span>
                    </div>
                  )}

                  {/* Admin Success banner */}
                  {adminStatus === "success" && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-200 flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                      <span>Access Granted! Opening Admin Panel...</span>
                    </div>
                  )}

                  {/* Admin Form Fields */}
                  <div className="space-y-3.5 pt-1">
                    {/* Email / Admin ID */}
                    <div>
                      <label
                        htmlFor="footer-admin-email"
                        className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5"
                      >
                        Admin Email / ID <span className="text-yellow">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <input
                          id="footer-admin-email"
                          type="email"
                          required
                          autoComplete="email"
                          disabled={adminStatus === "logging-in" || adminStatus === "success"}
                          value={adminCredentials.email}
                          onChange={(e) => {
                            setAdminCredentials((prev) => ({ ...prev, email: e.target.value }));
                            if (adminError) setAdminError("");
                          }}
                          placeholder="bbaeasynotess@gmail.com"
                          className="w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.07] border border-white/15 text-white placeholder-slate-500 text-xs sm:text-sm font-medium focus:bg-white/[0.09] focus:border-yellow focus:ring-2 focus:ring-yellow/20 transition-all outline-none"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div>
                      <label
                        htmlFor="footer-admin-password"
                        className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5"
                      >
                        Admin Password <span className="text-yellow">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <input
                          id="footer-admin-password"
                          type="password"
                          required
                          autoComplete="current-password"
                          disabled={adminStatus === "logging-in" || adminStatus === "success"}
                          value={adminCredentials.password}
                          onChange={(e) => {
                            setAdminCredentials((prev) => ({ ...prev, password: e.target.value }));
                            if (adminError) setAdminError("");
                          }}
                          placeholder="Enter administrator password"
                          className="w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.07] border border-white/15 text-white placeholder-slate-500 text-xs sm:text-sm font-medium focus:bg-white/[0.09] focus:border-yellow focus:ring-2 focus:ring-yellow/20 transition-all outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Admin Actions */}
                  <div className="pt-3 flex items-center justify-between gap-3 border-t border-white/10">
                    <button
                      type="button"
                      disabled={adminStatus === "logging-in" || adminStatus === "success"}
                      onClick={() => {
                        setModalView("contact");
                        setAdminError("");
                      }}
                      className="text-xs sm:text-[13px] font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                    >
                      <span>←</span>
                      <span>Back to Helpdesk</span>
                    </button>

                    <button
                      type="submit"
                      disabled={adminStatus === "logging-in" || adminStatus === "success"}
                      className="px-6 py-2.5 sm:py-3 rounded-full bg-yellow hover:bg-[#e0a726] text-slate-950 font-bold text-xs sm:text-sm shadow-lg transition-all hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
                    >
                      {adminStatus === "logging-in" ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          <span>Verifying...</span>
                        </>
                      ) : (
                        <>
                          <span>Unlock Admin Panel</span>
                          <span>→</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Giant Architectural Brand Watermark Typography like in Footer */}
                <div className="w-full overflow-hidden select-none pointer-events-none -mb-3 sm:-mb-5 -mt-2 text-center shrink-0">
                  <span className="text-[44px] sm:text-[58px] md:text-[68px] font-black tracking-tighter text-white/[0.045] sm:text-white/[0.055] leading-none uppercase whitespace-nowrap block">
                    bbaeasynotes
                  </span>
                </div>
              </div>
            ) : formStatus === "sent" ? (
              /* Success State */
              <div className="flex flex-col flex-1 overflow-y-auto">
                <div className="p-8 sm:p-10 text-center space-y-4 relative z-10 flex-1 flex flex-col justify-center items-center">
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-3xl shadow-lg">
                    ✓
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      Message Delivered!
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-sm mx-auto mt-2 leading-relaxed">
                      Thank you, <strong className="text-yellow">{formData.name}</strong>. Your message has been sent to our academic support team. We will get back to you shortly.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleResetForm();
                        setIsMessageModalOpen(false);
                      }}
                      className="px-7 py-2.5 sm:py-3 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs sm:text-sm shadow-lg transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                    >
                      Close Window
                    </button>
                  </div>
                </div>

                {/* Giant Architectural Brand Watermark Typography like in Footer */}
                <div className="w-full overflow-hidden select-none pointer-events-none -mb-3 sm:-mb-5 text-center shrink-0">
                  <span className="text-[44px] sm:text-[58px] md:text-[68px] font-black tracking-tighter text-white/[0.045] sm:text-white/[0.055] leading-none uppercase whitespace-nowrap block">
                    bbaeasynotes
                  </span>
                </div>
              </div>
            ) : !isContactFormEnabled ? (
              <div className="p-8 sm:p-10 text-center text-slate-300 text-xs sm:text-sm space-y-2">
                <p className="font-bold text-white text-base">Notice</p>
                <p>This form is temporarily unavailable. Please try again later.</p>
              </div>
            ) : (
              /* Message Form */
              <div className="flex flex-col flex-1 overflow-y-auto">
                <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-4 relative z-10 flex-1">
                  {/* Hidden honeypot field — must stay empty for real visitors */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="footer-message-website">Website</label>
                    <input
                      id="footer-message-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) => handleFieldChange("website", e.target.value)}
                    />
                  </div>

                  {/* Header */}
                  <div className="pr-36 sm:pr-40">
                    <h3
                      id="footer-message-modal-title"
                      className="text-xl sm:text-2xl font-black text-white tracking-tight"
                    >
                      Send Us a Message
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-400 mt-1 leading-relaxed">
                      Have a question, feedback, or need specific notes? Let us know and we’ll help you out.
                    </p>
                  </div>

                  {/* Form-level error banner (400 / 429 / network) */}
                  {submitError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-semibold text-rose-200 flex items-start gap-2.5"
                    >
                      <svg className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Form Fields */}
                  <div className="space-y-3.5 pt-1">
                    {/* Name Input */}
                    <div>
                      <label
                        htmlFor="footer-message-name"
                        className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5"
                      >
                        Your Name <span className="text-yellow">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <input
                          id="footer-message-name"
                          type="text"
                          required
                          minLength={2}
                          maxLength={80}
                          value={formData.name}
                          onChange={(e) => handleFieldChange("name", e.target.value)}
                          disabled={formStatus === "sending"}
                          placeholder="e.g. Aayush Sharma"
                          className={`w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.07] border text-white placeholder-slate-500 text-xs sm:text-sm font-medium focus:bg-white/[0.09] transition-all outline-none ${
                            fieldErrors.name
                              ? "border-rose-400/80 bg-rose-500/10 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20"
                              : "border-white/15 focus:border-yellow focus:ring-2 focus:ring-yellow/20"
                          }`}
                        />
                      </div>
                      {fieldErrors.name && (
                        <p role="alert" className="mt-1 text-[11.5px] font-semibold text-rose-300 flex items-center gap-1">
                          <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{fieldErrors.name}</span>
                        </p>
                      )}
                    </div>

                    {/* Email Input */}
                    <div>
                      <label
                        htmlFor="footer-message-email"
                        className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5"
                      >
                        Email Address <span className="text-yellow">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <input
                          id="footer-message-email"
                          type="email"
                          required
                          maxLength={120}
                          value={formData.email}
                          onChange={(e) => handleFieldChange("email", e.target.value)}
                          disabled={formStatus === "sending"}
                          placeholder="e.g. aayush@example.com"
                          className={`w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.07] border text-white placeholder-slate-500 text-xs sm:text-sm font-medium focus:bg-white/[0.09] transition-all outline-none ${
                            fieldErrors.email
                              ? "border-rose-400/80 bg-rose-500/10 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20"
                              : "border-white/15 focus:border-yellow focus:ring-2 focus:ring-yellow/20"
                          }`}
                        />
                      </div>
                      {fieldErrors.email && (
                        <p role="alert" className="mt-1 text-[11.5px] font-semibold text-rose-300 flex items-center gap-1">
                          <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{fieldErrors.email}</span>
                        </p>
                      )}
                    </div>

                    {/* Topic Dropdown */}
                    <div>
                      <label
                        htmlFor="footer-message-topic"
                        className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5"
                      >
                        Subject / Topic
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                        </div>
                        <select
                          id="footer-message-topic"
                          value={formData.topic}
                          onChange={(e) => handleFieldChange("topic", e.target.value)}
                          disabled={formStatus === "sending"}
                          className="w-full pl-10 pr-10 py-2.5 sm:py-3 rounded-xl bg-[#0D121F] border border-white/15 text-white text-xs sm:text-sm font-medium focus:border-yellow focus:ring-2 focus:ring-yellow/20 transition-all outline-none cursor-pointer appearance-none"
                        >
                          <option value="General Question" className="bg-[#0A0D14] text-white">General Question</option>
                          <option value="Notes & Study Material Request" className="bg-[#0A0D14] text-white">Notes &amp; Study Material Request</option>
                          <option value="Syllabus & Course Outline Question" className="bg-[#0A0D14] text-white">Syllabus &amp; Course Outline Question</option>
                          <option value="Report an Error / Suggestion" className="bg-[#0A0D14] text-white">Report an Error / Suggestion</option>
                          <option value="Colleges / University Collaboration" className="bg-[#0A0D14] text-white">Colleges / University Collaboration</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Message Textarea */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="footer-message-body"
                          className="block text-xs font-bold text-slate-300 uppercase tracking-wider"
                        >
                          Message <span className="text-yellow">*</span>
                        </label>
                        <span className="text-[11px] font-semibold text-slate-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md">
                          {formData.message.trim().length}/{maxUserMessageLength}
                        </span>
                      </div>
                      <textarea
                        id="footer-message-body"
                        required
                        minLength={10}
                        maxLength={maxUserMessageLength}
                        rows={3}
                        value={formData.message}
                        onChange={(e) => handleFieldChange("message", e.target.value)}
                        disabled={formStatus === "sending"}
                        placeholder="Write your note, feedback, or inquiry here..."
                        className={`w-full p-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.07] border text-white placeholder-slate-500 text-xs sm:text-sm font-medium focus:bg-white/[0.09] transition-all outline-none resize-none leading-relaxed ${
                          fieldErrors.message
                            ? "border-rose-400/80 bg-rose-500/10 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20"
                            : "border-white/15 focus:border-yellow focus:ring-2 focus:ring-yellow/20"
                        }`}
                      />
                      {fieldErrors.message && (
                        <p role="alert" className="mt-1 text-[11.5px] font-semibold text-rose-300 flex items-center gap-1">
                          <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{fieldErrors.message}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Submit Button & Actions */}
                  <div className="pt-3 flex items-center justify-end gap-3 border-t border-white/10">
                    <button
                      type="button"
                      disabled={formStatus === "sending"}
                      onClick={() => setIsMessageModalOpen(false)}
                      className="px-4 py-2.5 text-xs sm:text-[13px] font-bold text-slate-400 hover:text-white rounded-full transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={formStatus === "sending"}
                      className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2 group"
                    >
                      {formStatus === "sending" ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <svg
                            className="w-4 h-4 text-slate-900 group-hover:translate-x-0.5 transition-transform"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.5}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>

                </form>

                {/* Giant Architectural Brand Watermark Typography like in Footer */}
                <div className="w-full overflow-hidden select-none pointer-events-none -mb-3 sm:-mb-5 -mt-2 text-center shrink-0">
                  <span className="text-[44px] sm:text-[58px] md:text-[68px] font-black tracking-tighter text-white/[0.045] sm:text-white/[0.055] leading-none uppercase whitespace-nowrap block">
                    bbaeasynotes
                  </span>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}
