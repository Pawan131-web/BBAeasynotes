"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Mail,
  Send,
  MessageCircle,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { getAdminSettings, updateAdminSetting } from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";
import SaveDiscardBar from "@/components/admin/ui/SaveDiscardBar";
import Badge from "@/components/admin/ui/Badge";
import ErrorState from "@/components/admin/ui/ErrorState";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isSafeHttpsUrl(val) {
  if (!val || typeof val !== "string") return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (!trimmed.startsWith("https://")) return false;
  try {
    const u = new URL(trimmed);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

// Dedicated Social Icons matching brand SVG paths
function TelegramIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={`${className} fill-current`} viewBox="0 0 24 24">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
    </svg>
  );
}

function WhatsAppIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={`${className} fill-current`} viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.276-.1-.476-.15-.676.15-.2.301-.776.978-.952 1.178-.175.2-.35.226-.651.075-.301-.15-1.272-.469-2.423-1.495-.896-.799-1.501-1.787-1.677-2.088-.175-.301-.019-.464.132-.614.136-.135.301-.35.452-.526.15-.175.2-.301.301-.501.101-.2.05-.376-.025-.526-.075-.15-.676-1.63-.927-2.235-.244-.589-.493-.509-.676-.519-.175-.01-.376-.01-.577-.01-.2 0-.526.075-.802.376-.276.301-1.053 1.028-1.053 2.508 0 1.48 1.078 2.909 1.229 3.109.15.2 2.121 3.239 5.14 4.542.718.31 1.279.495 1.716.634.721.23 1.378.197 1.897.12.578-.087 1.78-.727 2.031-1.43.251-.702.251-1.304.175-1.43-.075-.125-.276-.2-.577-.35zM12 2.163c-5.467 0-9.917 4.45-9.917 9.917 0 1.748.455 3.454 1.319 4.962L2 22l5.068-1.33c1.46.797 3.104 1.218 4.78 1.218 5.467 0 9.917-4.45 9.917-9.917 0-5.467-4.45-9.917-9.917-9.917z" />
    </svg>
  );
}

function FacebookIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={`${className} fill-current`} viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={`${className} fill-current`} viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function YouTubeIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={`${className} fill-current`} viewBox="0 0 24 24">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

const SOCIAL_FIELDS = [
  {
    key: "telegramUrl",
    label: "Telegram Community URL",
    placeholder: "https://t.me/bbaeasynotes",
    icon: TelegramIcon,
    description: "Official discussion group and announcement channel for students.",
  },
  {
    key: "whatsappUrl",
    label: "WhatsApp Channel / Group URL",
    placeholder: "https://chat.whatsapp.com/...",
    icon: WhatsAppIcon,
    description: "Semester announcement channel or direct WhatsApp community.",
  },
  {
    key: "facebookUrl",
    label: "Facebook Page URL",
    placeholder: "https://facebook.com/bbaeasynotes",
    icon: FacebookIcon,
    description: "Official Facebook page for updates, announcements, and queries.",
  },
  {
    key: "instagramUrl",
    label: "Instagram Profile URL",
    placeholder: "https://instagram.com/bbaeasynotes",
    icon: InstagramIcon,
    description: "Instagram handle for visual study tips and campus updates.",
  },
  {
    key: "youtubeUrl",
    label: "YouTube Channel URL",
    placeholder: "https://youtube.com/@bbaeasynotes",
    icon: YouTubeIcon,
    description: "Video lecture playlists, syllabus breakdowns, and tutorials.",
  },
];

export default function FooterContactClient() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    email: "",
    telegramUrl: "",
    whatsappUrl: "",
    facebookUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
  });
  const [savedData, setSavedData] = useState(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminSettings();
      if (!res.ok) {
        throw new Error(res.error || "Failed to load contact settings");
      }
      const contact = res.data?.contact || {};
      const state = {
        email: contact.email || "",
        telegramUrl: contact.telegramUrl || "",
        whatsappUrl: contact.whatsappUrl || "",
        facebookUrl: contact.facebookUrl || "",
        instagramUrl: contact.instagramUrl || "",
        youtubeUrl: contact.youtubeUrl || "",
      };
      setFormData(state);
      setSavedData(JSON.parse(JSON.stringify(state)));
    } catch (err) {
      setError(err.message || "Failed to load footer and contact settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Dirty State
  const isDirty = useMemo(() => {
    if (!savedData) return false;
    return JSON.stringify(formData) !== JSON.stringify(savedData);
  }, [formData, savedData]);

  // Validation
  const errors = useMemo(() => {
    const errs = {};

    // Email
    if (formData.email && formData.email.trim()) {
      const val = formData.email.trim();
      if (val.length > 200) {
        errs.email = "Email must be 200 characters or fewer";
      } else if (!EMAIL_REGEX.test(val)) {
        errs.email = "Please enter a valid email address";
      }
    }

    // Social URLs (must be https and <= 300)
    SOCIAL_FIELDS.forEach(({ key }) => {
      const val = formData[key]?.trim();
      if (val) {
        if (val.length > 300) {
          errs[key] = "URL must be 300 characters or fewer";
        } else if (!isSafeHttpsUrl(val)) {
          errs[key] = "Must be a valid HTTPS URL (starting with https://)";
        }
      }
    });

    return errs;
  }, [formData]);

  const hasErrors = Object.keys(errors).length > 0;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleDiscard = () => {
    if (savedData) {
      setFormData(JSON.parse(JSON.stringify(savedData)));
    }
    toast.show({
      type: "info",
      title: "Changes discarded",
      message: "Reverted contact and social links to saved values.",
    });
  };

  const handleSave = async () => {
    if (hasErrors) {
      toast.show({
        type: "error",
        title: "Validation error",
        message: "Please correct highlighted URL or email errors before saving.",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        email: formData.email.trim() || null,
        telegramUrl: formData.telegramUrl.trim() || null,
        whatsappUrl: formData.whatsappUrl.trim() || null,
        facebookUrl: formData.facebookUrl.trim() || null,
        instagramUrl: formData.instagramUrl.trim() || null,
        youtubeUrl: formData.youtubeUrl.trim() || null,
      };

      const res = await updateAdminSetting("contact", payload);
      if (!res.ok) {
        throw new Error(res.error || "Failed to save contact settings");
      }

      setSavedData(JSON.parse(JSON.stringify(formData)));
      toast.show({
        type: "success",
        title: "Contact links saved",
        message: "Footer email and social channels updated successfully.",
      });
    } catch (err) {
      toast.show({
        type: "error",
        title: "Save failed",
        message: err.message || "Failed to update contact settings",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-56 rounded bg-[var(--admin-bg-muted)] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
          <div className="h-96 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-muted)] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <ErrorState
          title="Could not load contact settings"
          message={error}
          onRetry={loadSettings}
        />
      </div>
    );
  }

  const activeLinksCount = [
    formData.email,
    formData.telegramUrl,
    formData.whatsappUrl,
    formData.facebookUrl,
    formData.instagramUrl,
    formData.youtubeUrl,
  ].filter(Boolean).length;

  return (
    <div className="space-y-6 pb-24">
      {/* Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[var(--admin-navy)]/10 dark:bg-[var(--admin-yellow)]/10 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]">
              <Mail className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-[var(--admin-text-main)]">
              Footer & Contact Links
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[var(--admin-text-muted)]">
            Manage your official support email and student community channels displayed in the site footer.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Badge variant="neutral" size="sm">
            {activeLinksCount} active links
          </Badge>
          {isDirty && (
            <Badge variant="warning" size="sm" dot>
              Unsaved changes
            </Badge>
          )}
        </div>
      </div>

      {/* Main Grid: Left Controls & Right Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Fields (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Email Support Card */}
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--admin-border)] pb-3">
              <Mail className="w-4 h-4 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]" />
              <h2 className="text-base font-bold text-[var(--admin-text-main)]">
                Helpdesk & Inquiries Email
              </h2>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="contact-email"
                  className="font-semibold text-[var(--admin-text-main)]"
                >
                  Contact Email Address
                </label>
                <span className="text-[11px] font-mono text-[var(--admin-text-muted)]">
                  {formData.email.length} / 200
                </span>
              </div>
              <input
                id="contact-email"
                type="email"
                value={formData.email}
                maxLength={200}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="e.g. bbaeasynotess@gmail.com"
                className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] transition focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] ${
                  errors.email
                    ? "border-rose-400 ring-rose-200"
                    : "border-[var(--admin-border)]"
                }`}
              />
              {errors.email ? (
                <p className="text-[11px] text-rose-500">{errors.email}</p>
              ) : (
                <p className="text-[11px] text-[var(--admin-text-muted)]">
                  Publicly displayed in the footer and utilized for student inquiries.
                </p>
              )}
            </div>
          </div>

          {/* Social Channels Card */}
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-5">
            <div className="flex items-center gap-2 border-b border-[var(--admin-border)] pb-3">
              <MessageCircle className="w-4 h-4 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]" />
              <h2 className="text-base font-bold text-[var(--admin-text-main)]">
                Community & Social Channels
              </h2>
            </div>

            <div className="space-y-4">
              {SOCIAL_FIELDS.map(({ key, label, placeholder, icon: Icon, description }) => {
                const val = formData[key] || "";
                const err = errors[key];
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-[var(--admin-text-main)]">
                        <Icon className="w-3.5 h-3.5 text-[var(--admin-text-muted)]" />
                        <label htmlFor={`social-${key}`}>{label}</label>
                      </div>
                      <span className="text-[11px] font-mono text-[var(--admin-text-muted)]">
                        {val.length} / 300
                      </span>
                    </div>
                    <input
                      id={`social-${key}`}
                      type="url"
                      value={val}
                      maxLength={300}
                      onChange={(e) => handleChange(key, e.target.value)}
                      placeholder={placeholder}
                      className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] font-mono transition focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] ${
                        err
                          ? "border-rose-400 ring-rose-200"
                          : "border-[var(--admin-border)]"
                      }`}
                    />
                    {err ? (
                      <p className="text-[11px] text-rose-500">{err}</p>
                    ) : (
                      <p className="text-[11px] text-[var(--admin-text-muted)]">
                        {description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Live Footer Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-muted)]">
                  Live Preview: Footer Bar
                </span>
                <p className="text-[11px] text-[var(--admin-text-muted)] mt-0.5">
                  How contact items render on the live site
                </p>
              </div>
              <Badge variant="neutral" size="sm">
                Public View
              </Badge>
            </div>

            {/* Mock Footer Card mimicking site footer styling */}
            <div className="p-6 rounded-xl bg-[#0E1E45] text-white space-y-6 border border-white/10 shadow-lg">
              {/* Brand and Email */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-[#F5B82E] text-[#12264F] flex items-center justify-center font-bold text-xs">
                    B
                  </div>
                  <span className="font-bold text-sm tracking-tight text-white">
                    BBA Easy Notes
                  </span>
                </div>
                <p className="text-xs text-white/70">
                  Nepal&apos;s free, student-first management learning sanctuary.
                </p>

                {formData.email ? (
                  <div className="pt-2 flex items-center gap-2 text-xs text-[#F5B82E]">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-mono hover:underline">{formData.email}</span>
                  </div>
                ) : (
                  <div className="pt-2 text-xs text-white/40 italic">
                    No contact email specified.
                  </div>
                )}
              </div>

              {/* Social Channels Row */}
              <div className="pt-4 border-t border-white/10 space-y-2">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-white/60">
                  Connect & Join
                </span>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {SOCIAL_FIELDS.map(({ key, label, icon: Icon }) => {
                    const url = formData[key]?.trim();
                    const isActive = Boolean(url);

                    return (
                      <div
                        key={key}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                          isActive
                            ? "bg-white/10 text-white hover:bg-[#F5B82E] hover:text-[#12264F] shadow-sm"
                            : "bg-white/5 text-white/30"
                        }`}
                        title={isActive ? `${label}: ${url}` : `${label}: Not set`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Checklist */}
              <div className="pt-3 border-t border-white/10 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between text-white/70">
                  <span>Support Email:</span>
                  <span className={formData.email ? "text-emerald-400 font-semibold" : "text-white/40"}>
                    {formData.email ? "Configured" : "Unset"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-white/70">
                  <span>Social Links:</span>
                  <span className="text-emerald-400 font-semibold">
                    {activeLinksCount - (formData.email ? 1 : 0)} / 5 enabled
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Save and Discard Bar */}
      <SaveDiscardBar
        open={isDirty}
        loading={saving}
        disabled={hasErrors}
        onSave={handleSave}
        onDiscard={handleDiscard}
        saveLabel="Save Contact Settings"
        discardLabel="Discard changes"
      />
    </div>
  );
}
