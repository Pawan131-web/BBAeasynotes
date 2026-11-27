"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Bell,
  Megaphone,
  Info,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ArrowRight,
  Sparkles,
  Eye,
  RotateCcw,
} from "lucide-react";
import { getAdminSettings, updateAdminSetting } from "@/lib/adminApi";
import { useToast } from "@/components/admin/Toast";
import SaveDiscardBar from "@/components/admin/ui/SaveDiscardBar";
import Switch from "@/components/admin/ui/Switch";
import Badge from "@/components/admin/ui/Badge";
import ErrorState from "@/components/admin/ui/ErrorState";

const MAX_TEXT_LEN = 160;
const MAX_URL_LEN = 500;

function isValidLinkUrl(val) {
  if (!val || typeof val !== "string") return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/")) return true;
  if (trimmed.startsWith("https://")) {
    try {
      const u = new URL(trimmed);
      return u.protocol === "https:";
    } catch {
      return false;
    }
  }
  return false;
}

const TONES = [
  {
    id: "info",
    label: "Info",
    description: "General alerts and update news",
    icon: Info,
    lightClasses: "bg-blue-50 text-blue-900 border-blue-200",
    darkClasses: "dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800",
    pillBadge: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    id: "success",
    label: "Success",
    description: "Feature launches and good news",
    icon: CheckCircle2,
    lightClasses: "bg-emerald-50 text-emerald-900 border-emerald-200",
    darkClasses: "dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800",
    pillBadge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "warning",
    label: "Warning",
    description: "Urgent notices, exam deadlines",
    icon: AlertTriangle,
    lightClasses: "bg-amber-50 text-amber-950 border-amber-200",
    darkClasses: "dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800",
    pillBadge: "bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-200",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
];

export default function BannerAnnouncementClient() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Banner State
  const [banner, setBanner] = useState({
    enabled: false,
    text: "",
    linkUrl: "",
    tone: "info",
  });
  const [savedBanner, setSavedBanner] = useState(null);

  // Announcement State
  const [announcement, setAnnouncement] = useState({
    enabled: false,
    text: "",
    linkUrl: "",
  });
  const [savedAnnouncement, setSavedAnnouncement] = useState(null);

  // Active tone tab for previewing
  const [previewTone, setPreviewTone] = useState("info");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminSettings();
      if (!res.ok) {
        throw new Error(res.error || "Failed to load banner settings");
      }
      const data = res.data || {};

      const bannerData = {
        enabled: Boolean(data.banner?.enabled),
        text: data.banner?.text || "",
        linkUrl: data.banner?.linkUrl || "",
        tone: data.banner?.tone || "info",
      };
      setBanner(bannerData);
      setSavedBanner(JSON.parse(JSON.stringify(bannerData)));
      setPreviewTone(bannerData.tone || "info");

      const annData = {
        enabled: Boolean(data.announcement?.enabled),
        text: data.announcement?.text || "",
        linkUrl: data.announcement?.linkUrl || "",
      };
      setAnnouncement(annData);
      setSavedAnnouncement(JSON.parse(JSON.stringify(annData)));
    } catch (err) {
      setError(err.message || "Failed to load banner and announcement settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Keep previewTone in sync when banner.tone is edited
  useEffect(() => {
    if (banner.tone) {
      setPreviewTone(banner.tone);
    }
  }, [banner.tone]);

  // Dirty State
  const isDirty = useMemo(() => {
    if (!savedBanner || !savedAnnouncement) return false;
    const bannerDirty = JSON.stringify(banner) !== JSON.stringify(savedBanner);
    const annDirty =
      JSON.stringify(announcement) !== JSON.stringify(savedAnnouncement);
    return bannerDirty || annDirty;
  }, [banner, savedBanner, announcement, savedAnnouncement]);

  // Validation
  const errors = useMemo(() => {
    const errs = { banner: {}, announcement: {} };

    // Banner validation
    if (banner.enabled && !banner.text.trim()) {
      errs.banner.text = "Message text is required when banner is enabled";
    } else if (banner.text.length > MAX_TEXT_LEN) {
      errs.banner.text = `Message must be ${MAX_TEXT_LEN} characters or fewer`;
    }

    if (banner.linkUrl && banner.linkUrl.trim()) {
      if (banner.linkUrl.length > MAX_URL_LEN) {
        errs.banner.linkUrl = `URL must be ${MAX_URL_LEN} characters or fewer`;
      } else if (!isValidLinkUrl(banner.linkUrl)) {
        errs.banner.linkUrl = "Must start with / or https://";
      }
    }

    // Announcement validation
    if (announcement.enabled && !announcement.text.trim()) {
      errs.announcement.text =
        "Message text is required when announcement is enabled";
    } else if (announcement.text.length > MAX_TEXT_LEN) {
      errs.announcement.text = `Message must be ${MAX_TEXT_LEN} characters or fewer`;
    }

    if (announcement.linkUrl && announcement.linkUrl.trim()) {
      if (announcement.linkUrl.length > MAX_URL_LEN) {
        errs.announcement.linkUrl = `URL must be ${MAX_URL_LEN} characters or fewer`;
      } else if (!isValidLinkUrl(announcement.linkUrl)) {
        errs.announcement.linkUrl = "Must start with / or https://";
      }
    }

    return errs;
  }, [banner, announcement]);

  const hasErrors =
    Object.keys(errors.banner).length > 0 ||
    Object.keys(errors.announcement).length > 0;

  const handleDiscard = () => {
    if (savedBanner) setBanner(JSON.parse(JSON.stringify(savedBanner)));
    if (savedAnnouncement)
      setAnnouncement(JSON.parse(JSON.stringify(savedAnnouncement)));
    toast.show({
      type: "info",
      title: "Changes discarded",
      message: "Reverted banner and announcement settings to saved values.",
    });
  };

  const handleSave = async () => {
    if (hasErrors) {
      toast.show({
        type: "error",
        title: "Validation error",
        message: "Please correct the highlighted errors before saving.",
      });
      return;
    }

    setSaving(true);
    try {
      const bannerDirty =
        JSON.stringify(banner) !== JSON.stringify(savedBanner);
      const annDirty =
        JSON.stringify(announcement) !== JSON.stringify(savedAnnouncement);

      const promises = [];

      if (bannerDirty) {
        promises.push(
          updateAdminSetting("banner", {
            enabled: Boolean(banner.enabled),
            text: banner.text.trim(),
            linkUrl: banner.linkUrl.trim() || null,
            tone: banner.tone,
          })
        );
      }

      if (annDirty) {
        promises.push(
          updateAdminSetting("announcement", {
            enabled: Boolean(announcement.enabled),
            text: announcement.text.trim(),
            linkUrl: announcement.linkUrl.trim() || null,
          })
        );
      }

      const results = await Promise.all(promises);
      const failed = results.find((r) => !r.ok);
      if (failed) {
        throw new Error(failed.error || "Failed to save settings");
      }

      setSavedBanner(JSON.parse(JSON.stringify(banner)));
      setSavedAnnouncement(JSON.parse(JSON.stringify(announcement)));

      toast.show({
        type: "success",
        title: "Settings saved",
        message: "Banner and announcement strip updated successfully.",
      });
    } catch (err) {
      toast.show({
        type: "error",
        title: "Save failed",
        message: err.message || "Failed to save banner settings",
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
          title="Could not load banner settings"
          message={error}
          onRetry={loadSettings}
        />
      </div>
    );
  }

  const activeToneConfig =
    TONES.find((t) => t.id === previewTone) || TONES[0];
  const ToneIcon = activeToneConfig.icon;

  return (
    <div className="space-y-6 pb-24">
      {/* Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[var(--admin-navy)]/10 dark:bg-[var(--admin-yellow)]/10 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]">
              <Megaphone className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-[var(--admin-text-main)]">
              Banner & Announcement
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[var(--admin-text-muted)]">
            Configure site-wide notification banners with three semantic tone styles and the top announcement bar.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {banner.enabled && (
            <Badge variant="info" size="sm" dot>
              Banner Live
            </Badge>
          )}
          {announcement.enabled && (
            <Badge variant="warning" size="sm" dot>
              Strip Live
            </Badge>
          )}
          {isDirty && (
            <Badge variant="warning" size="sm" dot>
              Unsaved changes
            </Badge>
          )}
        </div>
      </div>

      {/* Main Grid: Left Controls & Right Live Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Top Banner Control Panel */}
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--admin-border)] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[var(--admin-navy)] dark:text-[var(--admin-yellow)]" />
                  <h2 className="text-base font-bold text-[var(--admin-text-main)]">
                    Notification Banner
                  </h2>
                </div>
                <p className="text-xs text-[var(--admin-text-muted)] mt-0.5">
                  Shows at the top of site pages with an optional action link.
                </p>
              </div>

              <Switch
                checked={banner.enabled}
                onChange={(checked) =>
                  setBanner((prev) => ({ ...prev, enabled: checked }))
                }
                label="Toggle notification banner visibility"
              />
            </div>

            {/* Tone Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--admin-text-main)]">
                Banner Tone & Styling
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {TONES.map((toneItem) => {
                  const Icon = toneItem.icon;
                  const isSelected = banner.tone === toneItem.id;
                  return (
                    <button
                      key={toneItem.id}
                      type="button"
                      onClick={() =>
                        setBanner((prev) => ({ ...prev, tone: toneItem.id }))
                      }
                      className={`p-3 rounded-xl border text-left transition flex flex-col justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? "border-[var(--admin-yellow)] ring-2 ring-[var(--admin-yellow)]/30 bg-[var(--admin-yellow)]/5 dark:bg-[var(--admin-yellow)]/10"
                          : "border-[var(--admin-border)] hover:bg-[var(--admin-bg-muted)]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-1.5 font-bold text-xs text-[var(--admin-text-main)]">
                          <Icon className={`w-3.5 h-3.5 ${toneItem.iconColor}`} />
                          <span>{toneItem.label}</span>
                        </div>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-[var(--admin-yellow)]" />
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--admin-text-muted)] line-clamp-2">
                        {toneItem.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Banner Text Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="banner-text-input"
                  className="font-semibold text-[var(--admin-text-main)]"
                >
                  Banner Message
                </label>
                <span
                  className={`font-mono text-[11px] ${
                    banner.text.length > MAX_TEXT_LEN
                      ? "text-rose-500 font-bold"
                      : "text-[var(--admin-text-muted)]"
                  }`}
                >
                  {banner.text.length} / {MAX_TEXT_LEN}
                </span>
              </div>
              <input
                id="banner-text-input"
                type="text"
                value={banner.text}
                maxLength={MAX_TEXT_LEN}
                onChange={(e) =>
                  setBanner((prev) => ({ ...prev, text: e.target.value }))
                }
                placeholder="e.g. Tribhuvan University 2026 examination routine has been published."
                className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] transition focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] ${
                  errors.banner.text
                    ? "border-rose-400 ring-rose-200"
                    : "border-[var(--admin-border)]"
                }`}
              />
              {errors.banner.text && (
                <p className="text-[11px] text-rose-500">{errors.banner.text}</p>
              )}
            </div>

            {/* Banner Link URL */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="banner-url-input"
                  className="font-semibold text-[var(--admin-text-main)]"
                >
                  Action Link URL <span className="font-normal text-[var(--admin-text-muted)]">(optional)</span>
                </label>
                <span className="font-mono text-[11px] text-[var(--admin-text-muted)]">
                  {banner.linkUrl.length} / {MAX_URL_LEN}
                </span>
              </div>
              <input
                id="banner-url-input"
                type="text"
                value={banner.linkUrl}
                maxLength={MAX_URL_LEN}
                onChange={(e) =>
                  setBanner((prev) => ({ ...prev, linkUrl: e.target.value }))
                }
                placeholder="e.g. /resources/past-questions or https://example.com/notice"
                className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] font-mono transition focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] ${
                  errors.banner.linkUrl
                    ? "border-rose-400 ring-rose-200"
                    : "border-[var(--admin-border)]"
                }`}
              />
              {errors.banner.linkUrl && (
                <p className="text-[11px] text-rose-500">{errors.banner.linkUrl}</p>
              )}
            </div>
          </div>

          {/* Classic Announcement Strip Panel */}
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--admin-border)] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-amber-500" />
                  <h2 className="text-base font-bold text-[var(--admin-text-main)]">
                    Classic Announcement Strip
                  </h2>
                </div>
                <p className="text-xs text-[var(--admin-text-muted)] mt-0.5">
                  The compact 38px yellow header bar for short announcements.
                </p>
              </div>

              <Switch
                checked={announcement.enabled}
                onChange={(checked) =>
                  setAnnouncement((prev) => ({ ...prev, enabled: checked }))
                }
                label="Toggle announcement strip visibility"
              />
            </div>

            {/* Announcement Text Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="ann-text-input"
                  className="font-semibold text-[var(--admin-text-main)]"
                >
                  Announcement Text
                </label>
                <span
                  className={`font-mono text-[11px] ${
                    announcement.text.length > MAX_TEXT_LEN
                      ? "text-rose-500 font-bold"
                      : "text-[var(--admin-text-muted)]"
                  }`}
                >
                  {announcement.text.length} / {MAX_TEXT_LEN}
                </span>
              </div>
              <input
                id="ann-text-input"
                type="text"
                value={announcement.text}
                maxLength={MAX_TEXT_LEN}
                onChange={(e) =>
                  setAnnouncement((prev) => ({ ...prev, text: e.target.value }))
                }
                placeholder="e.g. New: Sem 5 question papers added"
                className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] transition focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] ${
                  errors.announcement.text
                    ? "border-rose-400 ring-rose-200"
                    : "border-[var(--admin-border)]"
                }`}
              />
              {errors.announcement.text && (
                <p className="text-[11px] text-rose-500">
                  {errors.announcement.text}
                </p>
              )}
            </div>

            {/* Announcement Link URL */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="ann-url-input"
                  className="font-semibold text-[var(--admin-text-main)]"
                >
                  Target Link <span className="font-normal text-[var(--admin-text-muted)]">(optional)</span>
                </label>
                <span className="font-mono text-[11px] text-[var(--admin-text-muted)]">
                  {announcement.linkUrl.length} / {MAX_URL_LEN}
                </span>
              </div>
              <input
                id="ann-url-input"
                type="text"
                value={announcement.linkUrl}
                maxLength={MAX_URL_LEN}
                onChange={(e) =>
                  setAnnouncement((prev) => ({ ...prev, linkUrl: e.target.value }))
                }
                placeholder="e.g. /resources/past-questions?sem=5"
                className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] font-mono transition focus:outline-none focus:ring-2 focus:ring-[var(--admin-yellow)] ${
                  errors.announcement.linkUrl
                    ? "border-rose-400 ring-rose-200"
                    : "border-[var(--admin-border)]"
                }`}
              />
              {errors.announcement.linkUrl && (
                <p className="text-[11px] text-rose-500">
                  {errors.announcement.linkUrl}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Previews in Three Tones (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Banner Live Preview in All 3 Tones */}
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-muted)]">
                  Live Preview: Banner
                </span>
                <p className="text-[11px] text-[var(--admin-text-muted)] mt-0.5">
                  Interactive tone previews
                </p>
              </div>

              {/* Tone switcher pills */}
              <div className="flex items-center gap-1 bg-[var(--admin-bg-muted)] p-1 rounded-lg">
                {TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreviewTone(t.id)}
                    className={`px-2 py-0.5 text-xs font-medium rounded capitalize transition cursor-pointer ${
                      previewTone === t.id
                        ? "bg-[var(--admin-card-bg)] text-[var(--admin-text-main)] shadow-sm"
                        : "text-[var(--admin-text-muted)] hover:text-[var(--admin-text-main)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Tone Preview Card */}
            <div
              className={`p-4 rounded-xl border transition-all shadow-sm ${
                activeToneConfig.lightClasses
              } ${activeToneConfig.darkClasses}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ToneIcon className={`w-4 h-4 shrink-0 ${activeToneConfig.iconColor}`} />
                  <span className="text-xs sm:text-sm font-semibold tracking-wide">
                    {banner.text || "Your announcement message will display here."}
                  </span>
                </div>
                {banner.linkUrl ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold underline shrink-0 cursor-pointer">
                    <span>Learn more</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-40" />
                )}
              </div>
            </div>

            {/* Side-by-side snapshot of all three tones */}
            <div className="pt-2 border-t border-[var(--admin-border)] space-y-2">
              <span className="text-[11px] font-semibold text-[var(--admin-text-muted)] uppercase tracking-wider">
                Tone Comparison
              </span>
              <div className="space-y-1.5">
                {TONES.map((toneItem) => {
                  const Icon = toneItem.icon;
                  const isCurrent = banner.tone === toneItem.id;
                  return (
                    <div
                      key={toneItem.id}
                      onClick={() => setPreviewTone(toneItem.id)}
                      className={`p-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                        toneItem.lightClasses
                      } ${toneItem.darkClasses} ${
                        previewTone === toneItem.id
                          ? "ring-2 ring-[var(--admin-yellow)]"
                          : "opacity-80 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${toneItem.iconColor}`} />
                        <span className="font-medium truncate">
                          {toneItem.label}: {banner.text || "Sample alert headline"}
                        </span>
                      </div>
                      {isCurrent && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 shrink-0">
                          Active
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Announcement Strip Preview */}
          <div className="p-5 rounded-[var(--admin-radius-card)] border border-[var(--admin-border)] bg-[var(--admin-card-bg)] shadow-[var(--admin-shadow-card)] space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--admin-text-muted)]">
              Live Preview: Yellow Strip
            </span>

            <div className="rounded-xl overflow-hidden border border-[var(--admin-border)] shadow-sm">
              <aside
                aria-label="Announcement Preview"
                className="bg-[#F5B82E] text-[#12264F] h-[38px] flex items-center justify-center px-4 text-xs tracking-wide font-semibold shadow-inner"
              >
                <div className="inline-flex items-center gap-2 justify-center truncate">
                  <Megaphone className="w-3.5 h-3.5 shrink-0 text-[#12264F]" />
                  <span className="truncate">
                    {announcement.text || "New: Sem 5 question papers added"}
                  </span>
                  <span aria-hidden="true" className="shrink-0 font-bold">
                    →
                  </span>
                </div>
              </aside>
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
        saveLabel="Save Banner Settings"
        discardLabel="Discard changes"
      />
    </div>
  );
}
