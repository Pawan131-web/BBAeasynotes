"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { getAdminSettings, updateAdminSetting } from "@/lib/adminApi";
import Switch from "@/components/admin/ui/Switch";
import FormField from "@/components/admin/ui/FormField";
import Input from "@/components/admin/ui/Input";
import ErrorState from "@/components/admin/ui/ErrorState";
import { useToast } from "@/components/admin/Toast";
import {
  Megaphone,
  ToggleRight,
  Mail,
  ShieldCheck,
  ExternalLink,
  Save,
  Loader2,
  AlertTriangle,
  RotateCcw,
  Check,
  Globe,
  MessageCircle,
  Youtube,
  Instagram,
  Facebook,
  ChevronRight,
  Zap,
  Lock,
  Settings,
  Bell,
  Users,
  BarChart2,
} from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

const SETTINGS_TABS = [
  {
    id: "general",
    label: "General",
    icon: Megaphone,
    description: "Announcement banner & platform info",
    color: "text-amber-500",
    bgColor: "bg-amber-50 dark:bg-amber-950/30",
    borderColor: "border-amber-200 dark:border-amber-800",
  },
  {
    id: "features",
    label: "Forms & Features",
    icon: Zap,
    description: "Public forms & feature toggles",
    color: "text-purple-500",
    bgColor: "bg-purple-50 dark:bg-purple-950/30",
    borderColor: "border-purple-200 dark:border-purple-800",
  },
  {
    id: "contact",
    label: "Contact & Social",
    icon: Globe,
    description: "Helpdesk email & social links",
    color: "text-blue-500",
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
    borderColor: "border-blue-200 dark:border-blue-800",
  },
  {
    id: "account",
    label: "Account & Security",
    icon: Lock,
    description: "Credentials & admin sessions",
    color: "text-emerald-500",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
    borderColor: "border-emerald-200 dark:border-emerald-800",
  },
];

// ─── Reusable Setting Row ─────────────────────────────────────────────────────
function SettingRow({ icon: Icon, iconColor = "text-orange-500", iconBg = "bg-orange-50 dark:bg-orange-950/40", label, description, control }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          <Icon className={`w-4 h-4 ${iconColor}`} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

// ─── Section Card ─────────────────────────────────────────────────────────────
function SectionCard({ title, description, icon: Icon, iconColor = "text-orange-500", iconBg = "bg-orange-50 dark:bg-orange-950/40", badge, children, action }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-5 py-4 bg-slate-50/60 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${iconBg}`}>
            <Icon className={`w-4 h-4 ${iconColor}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
              {badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                  {badge}
                </span>
              )}
            </div>
            {description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="px-5 py-5">{children}</div>
    </div>
  );
}

// ─── URL Input with prefix icon ───────────────────────────────────────────────
function UrlInputField({ id, label, value, onChange, placeholder, error, helperText, icon: Icon }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-slate-400" />}
        {label}
      </label>
      <input
        id={id}
        type="url"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 transition-colors ${
          error
            ? "border-rose-400 focus:ring-rose-400"
            : "border-slate-200 dark:border-slate-700 focus:ring-[#12264F] dark:focus:ring-[#F5B82E]"
        }`}
      />
      {error && <p className="text-[11px] text-rose-500 font-medium">{error}</p>}
      {helperText && !error && <p className="text-[11px] text-slate-400">{helperText}</p>}
    </div>
  );
}

export default function AdminSettingsClient() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [initialSettings, setInitialSettings] = useState(null);

  const [announcementForm, setAnnouncementForm] = useState({ enabled: false, text: "", linkUrl: "" });
  const [announcementErrors, setAnnouncementErrors] = useState({});
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);

  const [contactForm, setContactForm] = useState({
    email: "",
    telegramUrl: "",
    whatsappUrl: "",
    facebookUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
  });
  const [contactErrors, setContactErrors] = useState({});
  const [savingContact, setSavingContact] = useState(false);

  const [featureFlagsForm, setFeatureFlagsForm] = useState({
    contactFormEnabled: true,
    requestFormEnabled: true,
    analyticsEnabled: true,
  });
  const [savingFlags, setSavingFlags] = useState(false);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const res = await getAdminSettings();
    setLoading(false);
    if (res.error) { setLoadError(res.error); return; }
    const data = res.data || {};
    const ann = data.announcement || { enabled: false, text: "", linkUrl: "" };
    const con = data.contact || {};
    const flags = data.featureFlags || { contactFormEnabled: true, requestFormEnabled: true, analyticsEnabled: true };
    setInitialSettings({ announcement: { ...ann }, contact: { ...con }, featureFlags: { ...flags } });
    setAnnouncementForm({ enabled: Boolean(ann.enabled), text: ann.text || "", linkUrl: ann.linkUrl || "" });
    setContactForm({
      email: con.email || "", telegramUrl: con.telegramUrl || "", whatsappUrl: con.whatsappUrl || "",
      facebookUrl: con.facebookUrl || "", instagramUrl: con.instagramUrl || "", youtubeUrl: con.youtubeUrl || "",
    });
    setFeatureFlagsForm({
      contactFormEnabled: flags.contactFormEnabled !== false,
      requestFormEnabled: flags.requestFormEnabled !== false,
      analyticsEnabled: flags.analyticsEnabled !== false,
    });
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const isAnnouncementDirty = useMemo(() => {
    if (!initialSettings?.announcement) return false;
    const init = initialSettings.announcement;
    return (
      Boolean(announcementForm.enabled) !== Boolean(init.enabled) ||
      announcementForm.text.trim() !== (init.text || "").trim() ||
      announcementForm.linkUrl.trim() !== (init.linkUrl || "").trim()
    );
  }, [announcementForm, initialSettings]);

  const isContactDirty = useMemo(() => {
    if (!initialSettings?.contact) return false;
    const init = initialSettings.contact;
    return Object.keys(contactForm).some((k) => (contactForm[k] || "").trim() !== (init[k] || "").trim());
  }, [contactForm, initialSettings]);

  const isFlagsDirty = useMemo(() => {
    if (!initialSettings?.featureFlags) return false;
    const init = initialSettings.featureFlags;
    return Object.keys(featureFlagsForm).some((k) => Boolean(featureFlagsForm[k]) !== Boolean(init[k]));
  }, [featureFlagsForm, initialSettings]);

  const hasUnsavedChanges = isAnnouncementDirty || isContactDirty || isFlagsDirty;
  const savingCurrent = savingAnnouncement || savingContact || savingFlags;

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) { e.preventDefault(); e.returnValue = ""; }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleSaveAnnouncement = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (savingAnnouncement) return;
    const errors = {};
    const textTrimmed = announcementForm.text.trim();
    if (announcementForm.enabled && !textTrimmed) errors.text = "Announcement text is required when enabled.";
    else if (textTrimmed.length > 160) errors.text = "Text must be 160 characters or fewer.";
    if (announcementForm.linkUrl && !isValidLinkUrl(announcementForm.linkUrl)) errors.linkUrl = "Link must be an internal path (/) or https:// URL.";
    if (Object.keys(errors).length > 0) { setAnnouncementErrors(errors); toast.error("Please fix the highlighted errors."); return false; }
    setAnnouncementErrors({});
    setSavingAnnouncement(true);
    const payload = { enabled: Boolean(announcementForm.enabled), text: textTrimmed, linkUrl: announcementForm.linkUrl.trim() || null };
    const res = await updateAdminSetting("announcement", payload);
    setSavingAnnouncement(false);
    if (res.error) { if (res.fields) setAnnouncementErrors(res.fields); toast.error(res.error); return false; }
    toast.success("Announcement banner saved.");
    setInitialSettings((prev) => ({ ...prev, announcement: { ...payload } }));
    return true;
  };

  const handleSaveContact = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (savingContact) return;
    const errors = {};
    const emailTrimmed = contactForm.email.trim();
    if (emailTrimmed && !EMAIL_REGEX.test(emailTrimmed)) errors.email = "Please enter a valid email address.";
    for (const key of ["telegramUrl", "whatsappUrl", "facebookUrl", "instagramUrl", "youtubeUrl"]) {
      if (contactForm[key] && !isSafeHttpsUrl(contactForm[key])) errors[key] = "Must be a valid https:// URL.";
    }
    if (Object.keys(errors).length > 0) { setContactErrors(errors); toast.error("Please fix the highlighted errors."); return false; }
    setContactErrors({});
    setSavingContact(true);
    const payload = {
      email: emailTrimmed || null,
      telegramUrl: contactForm.telegramUrl.trim() || null,
      whatsappUrl: contactForm.whatsappUrl.trim() || null,
      facebookUrl: contactForm.facebookUrl.trim() || null,
      instagramUrl: contactForm.instagramUrl.trim() || null,
      youtubeUrl: contactForm.youtubeUrl.trim() || null,
    };
    const res = await updateAdminSetting("contact", payload);
    setSavingContact(false);
    if (res.error) { if (res.fields) setContactErrors(res.fields); toast.error(res.error); return false; }
    toast.success("Contact & social links updated.");
    setInitialSettings((prev) => ({ ...prev, contact: { ...payload } }));
    return true;
  };

  const handleSaveFlags = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (savingFlags) return;
    setSavingFlags(true);
    const payload = {
      contactFormEnabled: Boolean(featureFlagsForm.contactFormEnabled),
      requestFormEnabled: Boolean(featureFlagsForm.requestFormEnabled),
      analyticsEnabled: Boolean(featureFlagsForm.analyticsEnabled),
    };
    const res = await updateAdminSetting("featureFlags", payload);
    setSavingFlags(false);
    if (res.error) { toast.error(res.error); return false; }
    toast.success("Feature flags updated.");
    setInitialSettings((prev) => ({ ...prev, featureFlags: { ...payload } }));
    return true;
  };

  const handleDiscard = () => {
    if (!initialSettings) return;
    if (activeTab === "general" && initialSettings.announcement) {
      setAnnouncementForm({ enabled: Boolean(initialSettings.announcement.enabled), text: initialSettings.announcement.text || "", linkUrl: initialSettings.announcement.linkUrl || "" });
      setAnnouncementErrors({});
    } else if (activeTab === "features" && initialSettings.featureFlags) {
      setFeatureFlagsForm({ ...initialSettings.featureFlags });
    } else if (activeTab === "contact" && initialSettings.contact) {
      setContactForm({ ...initialSettings.contact });
      setContactErrors({});
    }
    toast.info("Changes discarded.");
  };

  const handleSaveActiveTab = async () => {
    if (activeTab === "general") await handleSaveAnnouncement();
    else if (activeTab === "features") await handleSaveFlags();
    else if (activeTab === "contact") await handleSaveContact();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-slate-900 dark:text-white">Loading settings</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Fetching platform configuration...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <ErrorState title="Could not load settings" message={loadError} onRetry={fetchSettings} />
      </div>
    );
  }

  const activeTabConfig = SETTINGS_TABS.find((t) => t.id === activeTab);

  return (
    <div className="space-y-6 pb-24 max-w-6xl mx-auto">
      {/* ─── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-xl bg-[#12264F] flex items-center justify-center">
              <Settings className="w-4 h-4 text-[#F5B82E]" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Site Settings
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 ml-10.5">
            Manage announcements, features, contacts, and admin security.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Platform
          </span>
        </div>
      </div>

      {/* ─── Main Layout ─────────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* ── Left Sidebar Navigation ─── */}
        <nav
          aria-label="Settings navigation"
          className="w-full lg:w-72 shrink-0 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Configuration</p>
          </div>
          <div className="p-2 space-y-0.5">
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              let isTabDirty = false;
              if (tab.id === "general") isTabDirty = isAnnouncementDirty;
              if (tab.id === "features") isTabDirty = isFlagsDirty;
              if (tab.id === "contact") isTabDirty = isContactDirty;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-all group cursor-pointer ${
                    isActive
                      ? "bg-[#12264F] text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isActive ? "bg-white/15" : tab.bgColor
                  }`}>
                    <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#F5B82E]" : tab.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-bold truncate ${isActive ? "text-white" : ""}`}>
                      {tab.label}
                    </p>
                    <p className={`text-[10px] truncate mt-0.5 ${isActive ? "text-white/60" : "text-slate-400"}`}>
                      {tab.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isTabDirty && (
                      <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" title="Unsaved changes" />
                    )}
                    <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? "text-white/60 translate-x-0.5" : "text-slate-300 dark:text-slate-600"}`} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick links at bottom */}
          <div className="p-3 mt-1 border-t border-slate-100 dark:border-slate-800">
            <Link
              href="/admin/account"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">Account Security</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Password, 2FA, sessions</p>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-slate-500 transition-colors" />
            </Link>
          </div>
        </nav>

        {/* ── Right Content Area ─── */}
        <div className="flex-1 w-full space-y-5">
          {/* Active Tab Header pill */}
          <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border ${activeTabConfig?.borderColor} ${activeTabConfig?.bgColor}`}>
            {activeTabConfig && (
              <>
                <activeTabConfig.icon className={`w-4 h-4 ${activeTabConfig.color}`} />
                <span className="text-sm font-bold text-slate-900 dark:text-white">{activeTabConfig.label}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">— {activeTabConfig.description}</span>
              </>
            )}
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* TAB: GENERAL                                                 */}
          {/* ═══════════════════════════════════════════════════════════ */}
          {activeTab === "general" && (
            <div className="space-y-5">
              {/* Announcement Banner */}
              <SectionCard
                title="Announcement Banner"
                description="Site-wide alert bar for exam updates, syllabus uploads & notices"
                icon={Bell}
                iconColor="text-amber-500"
                iconBg="bg-amber-50 dark:bg-amber-950/40"
                badge={announcementForm.enabled ? "LIVE" : "Off"}
                action={
                  <Switch
                    id="announcement-enabled"
                    checked={announcementForm.enabled}
                    onChange={(val) => setAnnouncementForm((prev) => ({ ...prev, enabled: val }))}
                    aria-label="Enable announcement banner"
                  />
                }
              >
                <form onSubmit={handleSaveAnnouncement} className="space-y-5">
                  {/* Live Preview */}
                  <div className="rounded-xl bg-slate-950/5 dark:bg-black/20 p-3 border border-dashed border-slate-200 dark:border-slate-700">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Live Preview</p>
                    {announcementForm.enabled ? (
                      <div className="bg-[#F5B82E] text-[#12264F] h-10 rounded-lg px-4 flex items-center justify-center text-xs font-bold shadow-sm gap-2 select-none">
                        <Megaphone className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {announcementForm.text.trim() || "Your announcement will appear here..."}
                        </span>
                        <span aria-hidden="true">→</span>
                      </div>
                    ) : (
                      <div className="h-10 rounded-lg border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 text-xs text-slate-400 select-none">
                        <Bell className="w-3.5 h-3.5" />
                        <span>Banner is currently disabled</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      label="Banner Message"
                      htmlFor="announcement-text"
                      error={announcementErrors.text}
                      required={announcementForm.enabled}
                      helperText={`${announcementForm.text.length}/160 characters`}
                    >
                      <Input
                        id="announcement-text"
                        value={announcementForm.text}
                        maxLength={160}
                        onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, text: e.target.value }))}
                        placeholder="e.g., TU 2024 Exam Papers now uploaded!"
                      />
                    </FormField>

                    <FormField
                      label="Destination Link (Optional)"
                      htmlFor="announcement-url"
                      error={announcementErrors.linkUrl}
                      helperText="e.g., /resources/past-questions or https://..."
                    >
                      <Input
                        id="announcement-url"
                        value={announcementForm.linkUrl}
                        onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, linkUrl: e.target.value }))}
                        placeholder="/resources/past-questions"
                      />
                    </FormField>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={savingAnnouncement || !isAnnouncementDirty}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#12264F] text-white hover:bg-[#1a3665] text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm cursor-pointer"
                    >
                      {savingAnnouncement ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span>Saving...</span></>
                      ) : (
                        <><Save className="w-3.5 h-3.5 text-[#F5B82E]" /><span>Save Announcement</span></>
                      )}
                    </button>
                  </div>
                </form>
              </SectionCard>

              {/* Platform Environment */}
              <SectionCard
                title="Platform Environment"
                description="Read-only operational metadata"
                icon={Globe}
                iconColor="text-blue-500"
                iconBg="bg-blue-50 dark:bg-blue-950/40"
              >
                <div className="space-y-0 divide-y divide-slate-100 dark:divide-slate-800">
                  {[
                    { label: "Platform Name", value: "BBA Easy Notes" },
                    { label: "Primary Timezone", value: "Asia/Kathmandu (NPT)" },
                    { label: "Academic Curricula", value: "TU, PU, PoU, KU" },
                    { label: "Platform Status", value: "Live", badge: true },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between py-3 text-sm">
                      <span className="text-slate-500 dark:text-slate-400 text-xs">{row.label}</span>
                      {row.badge ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {row.value}
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{row.value}</span>
                      )}
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* TAB: FEATURES                                                */}
          {/* ═══════════════════════════════════════════════════════════ */}
          {activeTab === "features" && (
            <SectionCard
              title="Feature Toggles"
              description="Instantly enable or disable public forms and analytics"
              icon={Zap}
              iconColor="text-purple-500"
              iconBg="bg-purple-50 dark:bg-purple-950/40"
            >
              <form onSubmit={handleSaveFlags} className="space-y-1">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  <SettingRow
                    icon={MessageCircle}
                    iconColor="text-blue-500"
                    iconBg="bg-blue-50 dark:bg-blue-950/40"
                    label="Public Contact & Feedback Form"
                    description="Controls the message modal in the site footer. When disabled, students see a temporary maintenance message."
                    control={
                      <Switch
                        id="toggle-contact-form"
                        checked={featureFlagsForm.contactFormEnabled}
                        onChange={(val) => setFeatureFlagsForm((prev) => ({ ...prev, contactFormEnabled: val }))}
                        aria-label="Toggle contact form"
                      />
                    }
                  />
                  <SettingRow
                    icon={Users}
                    iconColor="text-purple-500"
                    iconBg="bg-purple-50 dark:bg-purple-950/40"
                    label="Student Note & Material Requests"
                    description="Controls community requests on subject pages and resource upload proposals from students."
                    control={
                      <Switch
                        id="toggle-request-form"
                        checked={featureFlagsForm.requestFormEnabled}
                        onChange={(val) => setFeatureFlagsForm((prev) => ({ ...prev, requestFormEnabled: val }))}
                        aria-label="Toggle request forms"
                      />
                    }
                  />
                  <SettingRow
                    icon={BarChart2}
                    iconColor="text-emerald-500"
                    iconBg="bg-emerald-50 dark:bg-emerald-950/40"
                    label="Platform Analytics Collection"
                    description="Controls anonymous visitor, pageview, and click recording. Turning off immediately stops all event collection."
                    control={
                      <Switch
                        id="toggle-analytics"
                        checked={featureFlagsForm.analyticsEnabled}
                        onChange={(val) => setFeatureFlagsForm((prev) => ({ ...prev, analyticsEnabled: val }))}
                        aria-label="Toggle analytics collection"
                      />
                    }
                  />
                </div>

                <div className="flex justify-end pt-5">
                  <button
                    type="submit"
                    disabled={savingFlags || !isFlagsDirty}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#12264F] text-white hover:bg-[#1a3665] text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm cursor-pointer"
                  >
                    {savingFlags ? (
                      <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span>Saving...</span></>
                    ) : (
                      <><Save className="w-3.5 h-3.5 text-[#F5B82E]" /><span>Save Feature Flags</span></>
                    )}
                  </button>
                </div>
              </form>
            </SectionCard>
          )}

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* TAB: CONTACT & SOCIAL                                        */}
          {/* ═══════════════════════════════════════════════════════════ */}
          {activeTab === "contact" && (
            <div className="space-y-5">
              <SectionCard
                title="Official Contact Email"
                description="Displayed in the site footer and student support modals"
                icon={Mail}
                iconColor="text-blue-500"
                iconBg="bg-blue-50 dark:bg-blue-950/40"
              >
                <form onSubmit={handleSaveContact} className="space-y-5">
                  <FormField
                    label="Support Email Address"
                    htmlFor="contact-email"
                    error={contactErrors.email}
                    helperText="Used for student inquiries and official communications."
                  >
                    <Input
                      id="contact-email"
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="bbaeasynotess@gmail.com"
                    />
                  </FormField>

                  {/* Community Channels */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">Student Community</span>
                      <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <UrlInputField
                        id="contact-telegram"
                        label="Telegram Channel"
                        value={contactForm.telegramUrl}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, telegramUrl: e.target.value }))}
                        placeholder="https://t.me/bbaeasynotes"
                        error={contactErrors.telegramUrl}
                        helperText="https://t.me/..."
                      />
                      <UrlInputField
                        id="contact-whatsapp"
                        label="WhatsApp Community"
                        value={contactForm.whatsappUrl}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, whatsappUrl: e.target.value }))}
                        placeholder="https://chat.whatsapp.com/..."
                        error={contactErrors.whatsappUrl}
                        helperText="https://chat.whatsapp.com/..."
                      />
                    </div>
                  </div>

                  {/* Social Profiles */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">Social Media</span>
                      <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <UrlInputField
                        id="contact-facebook"
                        label="Facebook Page"
                        value={contactForm.facebookUrl}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, facebookUrl: e.target.value }))}
                        placeholder="https://facebook.com/bbaeasynotes"
                        error={contactErrors.facebookUrl}
                        helperText="https://facebook.com/..."
                      />
                      <UrlInputField
                        id="contact-instagram"
                        label="Instagram Profile"
                        value={contactForm.instagramUrl}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, instagramUrl: e.target.value }))}
                        placeholder="https://instagram.com/bbaeasynotes"
                        error={contactErrors.instagramUrl}
                        helperText="https://instagram.com/..."
                      />
                      <UrlInputField
                        id="contact-youtube"
                        label="YouTube Channel"
                        value={contactForm.youtubeUrl}
                        onChange={(e) => setContactForm((prev) => ({ ...prev, youtubeUrl: e.target.value }))}
                        placeholder="https://youtube.com/@bbaeasynotes"
                        error={contactErrors.youtubeUrl}
                        helperText="https://youtube.com/@..."
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={savingContact || !isContactDirty}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#12264F] text-white hover:bg-[#1a3665] text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm cursor-pointer"
                    >
                      {savingContact ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span>Saving...</span></>
                      ) : (
                        <><Save className="w-3.5 h-3.5 text-[#F5B82E]" /><span>Save Contact Links</span></>
                      )}
                    </button>
                  </div>
                </form>
              </SectionCard>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* TAB: ACCOUNT & SECURITY                                      */}
          {/* ═══════════════════════════════════════════════════════════ */}
          {activeTab === "account" && (
            <div className="space-y-5">
              <SectionCard
                title="Administrator Access"
                description="Session authentication and credential management"
                icon={ShieldCheck}
                iconColor="text-emerald-500"
                iconBg="bg-emerald-50 dark:bg-emerald-950/40"
              >
                <div className="space-y-4">
                  {/* Status Row */}
                  <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                        <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">Session Active</p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                          Protected by HTTP-only secure session cookies & 2FA email verification
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Secured
                    </span>
                  </div>

                  {/* Security feature rows */}
                  <div className="space-y-0 divide-y divide-slate-100 dark:divide-slate-800">
                    {[
                      { label: "Authentication Method", value: "Password + Email OTP (2-Step)" },
                      { label: "Session Persistence", value: "Single-Tab (closes on exit)" },
                      { label: "Step 1 Verification", value: "Code sent to registered email" },
                      { label: "Step 2 Verification", value: "Master code to rimalpawan4@gmail.com" },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between py-3 text-sm">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{row.label}</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white text-right max-w-[60%]">{row.value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Change password, invalidate all sessions, or update security settings.
                    </p>
                    <Link
                      href="/admin/account"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#12264F] text-white hover:bg-[#1a3665] text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Open Account Settings</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#F5B82E]" />
                    </Link>
                  </div>
                </div>
              </SectionCard>
            </div>
          )}
        </div>
      </div>

      {/* ─── Sticky Save Bar ─────────────────────────────────────────── */}
      {hasUnsavedChanges && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[480px] z-50 bg-[#12264F] rounded-2xl shadow-2xl border border-white/10 p-4 flex items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#F5B82E] shrink-0 animate-pulse" />
            <span className="text-xs font-bold text-white truncate">
              Unsaved changes in {activeTabConfig?.label}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDiscard}
              disabled={savingCurrent}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3 h-3 text-white/70" />
              <span>Discard</span>
            </button>
            <button
              type="button"
              onClick={handleSaveActiveTab}
              disabled={savingCurrent}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#F5B82E] text-[#12264F] hover:bg-[#f0b020] text-xs font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingCurrent ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span>Saving...</span></>
              ) : (
                <><Save className="w-3.5 h-3.5" /><span>Save Changes</span></>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
