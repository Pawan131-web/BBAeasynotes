"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  getAdminMessages,
  updateAdminMessageStatus,
  deleteAdminMessage,
} from "@/lib/adminApi";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import Skeleton from "@/components/admin/ui/Skeleton";
import { useToast } from "@/components/admin/Toast";
import {
  Inbox,
  CheckCircle2,
  Trash2,
  Copy,
  Check,
  Mail,
  Clock,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  FileQuestion,
  Search,
  X,
  RefreshCw,
  ShieldAlert,
  RotateCcw,
  Sparkles,
  ExternalLink,
} from "lucide-react";

function formatDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

function formatRelativeTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const diffMs = Date.now() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(d);
}

function getInitials(name, email) {
  const source = (name || email || "?").trim();
  if (!source) return "?";
  const cleaned = source.replace(/<[^>]*>/g, "").trim();
  const parts = (cleaned || source).split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (cleaned || source).slice(0, 2).toUpperCase();
}

function hasSuspiciousMarkup(msg) {
  if (!msg) return false;
  const combined = `${msg.name || ""} ${msg.message || ""} ${msg.email || ""}`;
  return /<\s*script|onerror\s*=|onload\s*=|javascript:|<\s*img[^>]+on\w+/i.test(combined);
}

function notifyMessagesUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("admin-messages-updated"));
  }
}

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "done", label: "Done" },
];

const TYPE_PILLS = [
  { value: "", label: "All Types" },
  { value: "contact", label: "General Contact" },
  { value: "request", label: "Note Request" },
];

export default function MessagesInboxClient() {
  const searchParams = useSearchParams();
  const toast = useToast();

  const initialStatusParam = searchParams.get("status") || "";
  const initialTypeParam = searchParams.get("type") || "";
  const initialOpenParam = searchParams.get("open") || "";

  const [statusFilter, setStatusFilter] = useState(
    ["new", "read", "done"].includes(initialStatusParam) ? initialStatusParam : ""
  );
  const [typeFilter, setTypeFilter] = useState(
    ["contact", "request"].includes(initialTypeParam) ? initialTypeParam : ""
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [messages, setMessages] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Active message selection
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Mobile detail view toggle
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Delete dialog
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    message: null,
    loading: false,
  });

  const loadMessages = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      const res = await getAdminMessages(
        {
          status: statusFilter || undefined,
          type: typeFilter || undefined,
          page,
          limit,
        },
        { signal }
      );
      if (signal?.aborted) return;

      if (res.error) {
        setMessages([]);
        setMeta(null);
        setError(res.error);
      } else {
        let list = Array.isArray(res.data) ? res.data : [];
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          list = list.filter(
            (m) =>
              m.name?.toLowerCase().includes(q) ||
              m.email?.toLowerCase().includes(q) ||
              m.message?.toLowerCase().includes(q)
          );
        }
        setMessages(list);
        setMeta(res.meta || null);

        // Select first message or matched message from URL
        if (list.length > 0) {
          if (initialOpenParam && /^[1-9]\d*$/.test(initialOpenParam)) {
            const match = list.find((m) => m.id === Number(initialOpenParam));
            if (match) setSelectedMessageId(match.id);
            else setSelectedMessageId(list[0].id);
          } else {
            setSelectedMessageId((prev) => (list.some((m) => m.id === prev) ? prev : list[0].id));
          }
        } else {
          setSelectedMessageId(null);
        }
      }
      setLoading(false);
    },
    [statusFilter, typeFilter, searchQuery, page, limit, initialOpenParam]
  );

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadMessages(controller.signal);
    return () => controller.abort();
  }, [loadMessages, reloadTick]);

  const activeMessage = useMemo(() => {
    return messages.find((m) => m.id === selectedMessageId) || null;
  }, [messages, selectedMessageId]);

  const activeIndex = useMemo(() => {
    if (!activeMessage) return -1;
    return messages.findIndex((m) => m.id === activeMessage.id);
  }, [messages, activeMessage]);

  // Summary counts from loaded messages
  const stats = useMemo(() => {
    const total = meta?.total ?? messages.length;
    const unreadCount = messages.filter((m) => m.status === "new").length;
    const doneCount = messages.filter((m) => m.status === "done").length;
    const requestCount = messages.filter((m) => m.type === "request").length;
    return { total, unreadCount, doneCount, requestCount };
  }, [messages, meta]);

  const activeMessageId = activeMessage?.id;
  const activeMessageStatus = activeMessage?.status;

  // When a message with status "new" is selected, mark it as read automatically
  useEffect(() => {
    if (!activeMessageId || activeMessageStatus !== "new") return;

    let isSubscribed = true;
    updateAdminMessageStatus(activeMessageId, "read").then((res) => {
      if (isSubscribed && !res.error) {
        setMessages((prev) =>
          prev.map((m) => (m.id === activeMessageId ? { ...m, status: "read" } : m))
        );
        notifyMessagesUpdated();
      }
    });

    return () => {
      isSubscribed = false;
    };
  }, [activeMessageId, activeMessageStatus]);

  // Keyboard navigation: j (next) and k (previous)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        deleteDialog.open
      ) {
        return;
      }

      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        if (!messages.length) return;
        const currentIdx = messages.findIndex((m) => m.id === selectedMessageId);
        if (currentIdx < messages.length - 1) {
          setSelectedMessageId(messages[currentIdx + 1].id);
        }
      } else if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!messages.length) return;
        const currentIdx = messages.findIndex((m) => m.id === selectedMessageId);
        if (currentIdx > 0) {
          setSelectedMessageId(messages[currentIdx - 1].id);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [messages, selectedMessageId, deleteDialog.open]);

  const handleSetStatus = async (msgId, nextStatus) => {
    if (updatingStatus) return;
    setUpdatingStatus(true);

    const res = await updateAdminMessageStatus(msgId, nextStatus);
    setUpdatingStatus(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, status: nextStatus } : m))
    );
    notifyMessagesUpdated();
    toast.success(`Message marked as ${nextStatus}.`);
  };

  const handleCopyEmail = async (emailText) => {
    if (!emailText) return;
    try {
      await navigator.clipboard.writeText(emailText);
      setCopiedEmail(true);
      toast.info("Email copied to clipboard.");
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error("Could not copy email.");
    }
  };

  const handleConfirmDelete = async () => {
    const target = deleteDialog.message;
    if (!target) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    const res = await deleteAdminMessage(target.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    toast.success("Message deleted.");
    setDeleteDialog({ open: false, message: null, loading: false });
    notifyMessagesUpdated();
    setMobileShowDetail(false);
    setReloadTick((t) => t + 1);
  };

  const hasActiveFilters = Boolean(statusFilter || typeFilter || searchQuery.trim());

  const resetAllFilters = () => {
    setStatusFilter("");
    setTypeFilter("");
    setSearchQuery("");
    setPage(1);
  };

  const totalPages =
    meta?.totalPages || Math.max(1, Math.ceil((meta?.total ?? messages.length) / limit));

  return (
    <div className="space-y-5">
      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        title="Delete this message?"
        message="Are you sure you want to delete this inquiry from the inbox? This cannot be undone."
        confirmText="Delete Message"
        danger
        loading={deleteDialog.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ open: false, message: null, loading: false })}
      />

      {/* Page Header + KPI Summary */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#12264F] text-[#F5B82E] flex items-center justify-center shadow-sm shrink-0">
              <Inbox className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
                Messages & Inquiries
              </h1>
              <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-0.5">
                Student note requests and feedback. Press{" "}
                <kbd className="font-mono text-[11px] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] px-1.5 py-0.5 rounded shadow-2xs">
                  j
                </kbd>{" "}
                /{" "}
                <kbd className="font-mono text-[11px] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] px-1.5 py-0.5 rounded shadow-2xs">
                  k
                </kbd>{" "}
                to move between conversations.
              </p>
            </div>
          </div>
        </div>

        {/* KPI Pills + Refresh */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-2xs">
            <Mail className="w-4 h-4 text-[#12264F] dark:text-sky-400" />
            <div className="leading-tight">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--admin-text-subtle)]">
                Total
              </p>
              <p className="text-sm font-extrabold text-[var(--admin-text-main)]">
                {stats.total}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-2xs">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <div className="leading-tight">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--admin-text-subtle)]">
                Unread
              </p>
              <p className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                {stats.unreadCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <div className="leading-tight">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--admin-text-subtle)]">
                Resolved
              </p>
              <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                {stats.doneCount}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setReloadTick((t) => t + 1)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh inbox"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Unified Filter & Search Toolbar */}
      <div className="rounded-2xl border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-3.5 shadow-[var(--admin-shadow-sm)] space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Segmented Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--admin-bg-page)] border border-[var(--admin-border-subtle)] w-fit">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab.value);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#12264F] text-white shadow-xs"
                      : "text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--admin-text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search sender, email, or message..."
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-page)] text-xs sm:text-sm text-[var(--admin-text-main)] placeholder:text-[var(--admin-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[#12264F]/20 focus:border-[#12264F]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Type Pills + Reset */}
        <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-[var(--admin-border-subtle)]/60">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-[var(--admin-text-subtle)] mr-1">
              Category:
            </span>
            {TYPE_PILLS.map((pill) => {
              const active = typeFilter === pill.value;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => {
                    setTypeFilter(pill.value);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer border ${
                    active
                      ? "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                      : "bg-[var(--admin-bg-page)] text-[var(--admin-text-subtle)] border-[var(--admin-border-subtle)] hover:text-[var(--admin-text-main)]"
                  }`}
                >
                  {pill.value === "request" && <FileQuestion className="w-3 h-3" />}
                  {pill.value === "contact" && <MessageSquare className="w-3 h-3" />}
                  <span>{pill.label}</span>
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Two-Pane Inbox Surface */}
      <div className="rounded-2xl border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] shadow-[var(--admin-shadow-sm)] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[600px]">
        {/* Left Pane: Messages List */}
        <div
          className={`md:col-span-5 lg:col-span-4 border-r border-[var(--admin-border-subtle)] flex flex-col bg-[var(--admin-bg-surface)] ${
            mobileShowDetail ? "hidden md:flex" : "flex"
          }`}
        >
          <div className="px-4 py-3 border-b border-[var(--admin-border-subtle)] bg-[var(--admin-bg-page)]/80 flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--admin-text-main)]">
              Conversations ({meta?.total ?? messages.length})
            </span>
            <span className="text-[11px] text-[var(--admin-text-subtle)]">
              {messages.length} shown
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--admin-border-subtle)]/70">
            {loading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 rounded-xl" />
                ))}
              </div>
            ) : error ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-xs font-semibold text-rose-500">{error}</p>
                <button
                  type="button"
                  onClick={() => setReloadTick((t) => t + 1)}
                  className="px-3 py-1.5 rounded-lg bg-[#12264F] text-white text-xs font-semibold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : messages.length === 0 ? (
              <div className="py-16 px-6 text-center text-xs text-[var(--admin-text-subtle)]">
                <div className="w-12 h-12 rounded-2xl bg-[var(--admin-bg-page)] border border-[var(--admin-border-subtle)] flex items-center justify-center mx-auto mb-3">
                  <Inbox className="w-6 h-6 opacity-50" />
                </div>
                <p className="font-bold text-sm text-[var(--admin-text-main)]">No messages found</p>
                <p className="text-[11px] mt-1 max-w-[220px] mx-auto">
                  {hasActiveFilters
                    ? "Try clearing your active filters or search query."
                    : "Inquiries submitted via contact or note request forms will appear here."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-3 px-3 py-1.5 rounded-lg bg-[#12264F] text-white text-xs font-semibold cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              messages.map((m) => {
                const isSelected = m.id === selectedMessageId;
                const isNew = m.status === "new";
                const isDone = m.status === "done";
                const isRequest = m.type === "request";
                const suspicious = hasSuspiciousMarkup(m);
                const initials = getInitials(m.name, m.email);

                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedMessageId(m.id);
                      setMobileShowDetail(true);
                    }}
                    className={`w-full p-3.5 cursor-pointer transition-all relative text-left flex items-start gap-3 ${
                      isSelected
                        ? "bg-[#12264F]/[0.05] dark:bg-sky-950/30 border-l-4 border-l-[#12264F] dark:border-l-[#F5B82E]"
                        : "hover:bg-[var(--admin-bg-page)]/80 border-l-4 border-l-transparent"
                    }`}
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0 mt-0.5">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold tracking-tight ${
                          isRequest
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            : "bg-[#12264F]/10 text-[#12264F] dark:bg-sky-900/50 dark:text-sky-200"
                        }`}
                      >
                        {initials}
                      </div>
                      {isNew && (
                        <span
                          className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#F5B82E] border-2 border-[var(--admin-bg-surface)]"
                          title="Unread message"
                        />
                      )}
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs truncate ${
                            isNew
                              ? "font-extrabold text-[var(--admin-text-main)]"
                              : "font-semibold text-[var(--admin-text-main)]"
                          }`}
                        >
                          {m.name || "Anonymous Student"}
                        </span>
                        <span className="text-[10px] text-[var(--admin-text-subtle)] shrink-0 font-medium">
                          {formatRelativeTime(m.createdAt)}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isRequest
                              ? "bg-amber-100/80 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {isRequest ? "Request" : "Contact"}
                        </span>

                        {isNew && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                            New
                          </span>
                        )}

                        {isDone && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <Check className="w-2.5 h-2.5" />
                            Done
                          </span>
                        )}

                        {suspicious && (
                          <span
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                            title="Contains raw HTML or script tags (safely escaped)"
                          >
                            <ShieldAlert className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>

                      <p
                        className={`text-[11px] line-clamp-2 mt-1.5 leading-snug ${
                          isNew
                            ? "text-[var(--admin-text-main)] font-medium"
                            : "text-[var(--admin-text-subtle)]"
                        }`}
                      >
                        {m.message}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Left Pane Pagination */}
          <div className="px-3.5 py-2.5 border-t border-[var(--admin-border-subtle)] bg-[var(--admin-bg-page)]/80 text-xs text-[var(--admin-text-subtle)] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <span>Show</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] rounded-lg px-2 py-1 text-xs text-[var(--admin-text-main)] font-semibold cursor-pointer"
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium">
                Page {page} of {totalPages}
              </span>
              <div className="inline-flex rounded-lg overflow-hidden border border-[var(--admin-border-subtle)]">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-2.5 py-1 border-l border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane: Selected Message Detail */}
        <div
          className={`md:col-span-7 lg:col-span-8 flex flex-col bg-[var(--admin-bg-surface)] ${
            !mobileShowDetail ? "hidden md:flex" : "flex"
          }`}
        >
          {activeMessage ? (
            <div className="flex flex-col h-full">
              {/* Top Detail Action Bar */}
              <div className="px-5 py-3.5 border-b border-[var(--admin-border-subtle)] flex items-center justify-between gap-3 flex-wrap bg-[var(--admin-bg-page)]/60">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setMobileShowDetail(false)}
                    className="md:hidden p-1.5 rounded-lg text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
                    aria-label="Back to list"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                      activeMessage.type === "request"
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {activeMessage.type === "request" ? (
                      <FileQuestion className="w-3.5 h-3.5" />
                    ) : (
                      <MessageSquare className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {activeMessage.type === "request"
                        ? "Study Material Request"
                        : "General Contact"}
                    </span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                      activeMessage.status === "done"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : activeMessage.status === "read"
                        ? "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    }`}
                  >
                    Status: {activeMessage.status}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Quick prev/next message arrows */}
                  <div className="hidden sm:inline-flex items-center rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] overflow-hidden mr-1">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() =>
                        activeIndex > 0 && setSelectedMessageId(messages[activeIndex - 1].id)
                      }
                      className="p-1.5 text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      title="Previous message (k)"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex < 0 || activeIndex >= messages.length - 1}
                      onClick={() =>
                        activeIndex < messages.length - 1 &&
                        setSelectedMessageId(messages[activeIndex + 1].id)
                      }
                      className="p-1.5 border-l border-[var(--admin-border-subtle)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      title="Next message (j)"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {activeMessage.status !== "done" ? (
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleSetStatus(activeMessage.id, "done")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Done</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleSetStatus(activeMessage.id, "read")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] text-[var(--admin-text-main)] text-xs font-semibold hover:bg-[var(--admin-bg-subtle)] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reopen</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setDeleteDialog({ open: true, message: activeMessage, loading: false })
                    }
                    className="p-2 rounded-xl text-[var(--admin-text-subtle)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-transparent hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer"
                    title="Delete message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Suspicious Content Security Banner (if raw HTML/script detected) */}
              {hasSuspiciousMarkup(activeMessage) && (
                <div className="mx-5 mt-4 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 flex items-center gap-2.5 text-xs text-rose-800 dark:text-rose-300">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>
                    <strong>Suspicious input detected:</strong> This submission contains raw HTML or script syntax. It is safely escaped and rendered as plain text.
                  </span>
                </div>
              )}

              {/* Sender Information Card */}
              <div className="px-6 py-5 border-b border-[var(--admin-border-subtle)]">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-extrabold shrink-0 ${
                        activeMessage.type === "request"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : "bg-[#12264F] text-[#F5B82E]"
                      }`}
                    >
                      {getInitials(activeMessage.name, activeMessage.email)}
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-extrabold text-[var(--admin-text-main)] break-words">
                        {activeMessage.name || "Anonymous Student"}
                      </h2>

                      <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--admin-bg-page)] border border-[var(--admin-border-subtle)] font-mono text-xs text-[var(--admin-text-main)]">
                          <Mail className="w-3 h-3 text-[var(--admin-text-subtle)]" />
                          <span>{activeMessage.email}</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => handleCopyEmail(activeMessage.email)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] text-xs font-semibold transition-colors cursor-pointer"
                          title="Copy email address"
                        >
                          {copiedEmail ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        {activeMessage.email && (
                          <a
                            href={`mailto:${activeMessage.email}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#12264F] hover:bg-[#1a366e] text-white text-xs font-semibold transition-colors"
                          >
                            <span>Reply</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[var(--admin-text-subtle)] font-medium bg-[var(--admin-bg-page)] px-3 py-1.5 rounded-lg border border-[var(--admin-border-subtle)]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatDateTime(activeMessage.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Message Body (Strictly Plain Text) */}
              <div className="p-6 flex-1 overflow-y-auto flex flex-col justify-between gap-4">
                <div className="rounded-2xl bg-[var(--admin-bg-page)] p-5 sm:p-6 border border-[var(--admin-border-subtle)] text-xs sm:text-sm text-[var(--admin-text-main)] leading-relaxed whitespace-pre-wrap break-words font-sans">
                  {activeMessage.message}
                </div>

                <div className="flex items-center justify-between text-[11px] text-[var(--admin-text-subtle)] pt-2">
                  <span>Inquiry ID #{activeMessage.id}</span>
                  <span>Plain-text safe rendering enabled</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[var(--admin-bg-page)] border border-[var(--admin-border-subtle)] flex items-center justify-center mb-3">
                <MessageSquare className="w-7 h-7 text-[var(--admin-text-subtle)] opacity-60" />
              </div>
              <p className="font-bold text-sm text-[var(--admin-text-main)]">
                Select a conversation
              </p>
              <p className="text-xs text-[var(--admin-text-subtle)] mt-1 max-w-xs">
                Choose an inquiry from the list on the left to read its full message, copy the student&apos;s email, or mark it resolved.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
