// src/components/admin/StatusBadge.js
// Reusable pill badge for admin entity statuses (published, draft, pending, approved, new, etc.).

const STATUS_MAP = {
  published: { label: "Published", variant: "success" },
  approved: { label: "Approved", variant: "success" },
  done: { label: "Done", variant: "success" },
  active: { label: "Active", variant: "success" },

  unpublished: { label: "Unpublished", variant: "neutral" },
  draft: { label: "Draft", variant: "neutral" },
  read: { label: "Read", variant: "neutral" },

  pending: { label: "Pending", variant: "warning" },
  pinned: { label: "Pinned", variant: "brand" },

  new: { label: "New", variant: "info" },
  notice: { label: "Notice", variant: "info" },
  story: { label: "Story", variant: "brand" },
  contact: { label: "Contact", variant: "neutral" },
  request: { label: "Request", variant: "warning" },

  university: { label: "University", variant: "info" },
  autonomous_college: { label: "Autonomous College", variant: "brand" },

  error: { label: "Error", variant: "danger" },
  rejected: { label: "Rejected", variant: "danger" },
};

const VARIANT_CLASSES = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  info: "bg-blue-50 text-[#12264F] border-blue-200",
  brand: "bg-[#F5B82E]/20 text-[#12264F] border-[#F5B82E]/60",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

const DOT_CLASSES = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  info: "bg-[#12264F]",
  brand: "bg-[#D99B0E]",
  danger: "bg-rose-500",
  neutral: "bg-slate-400",
};

export default function StatusBadge({
  status,
  label,
  variant,
  showDot = true,
  className = "",
}) {
  const key = typeof status === "string" ? status.toLowerCase().trim() : "";
  const preset = STATUS_MAP[key];
  const resolvedVariant = variant || preset?.variant || "neutral";
  const resolvedLabel = label || preset?.label || (status ? String(status) : "—");

  const badgeStyle = VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.neutral;
  const dotStyle = DOT_CLASSES[resolvedVariant] || DOT_CLASSES.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${badgeStyle} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotStyle}`} aria-hidden="true" />}
      <span>{resolvedLabel}</span>
    </span>
  );
}
