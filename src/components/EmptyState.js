// src/components/EmptyState.js
// Reusable empty state in the existing slate/blue design language.

export default function EmptyState({
  title = "Nothing here yet",
  message = "Content will appear here once it is published.",
  action = null,
  compact = false,
}) {
  return (
    <div
      className={`w-full rounded-2xl border border-slate-200/80 bg-slate-50/70 text-center flex flex-col items-center justify-center ${
        compact ? "px-4 py-5" : "px-6 py-8 sm:py-10"
      }`}
    >
      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 text-slate-400 flex items-center justify-center mb-3 shadow-2xs">
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
          />
        </svg>
      </div>
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md leading-relaxed">
        {message}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
