// src/components/ErrorState.js
// Reusable error state in the existing slate/rose design language.

export default function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this right now. Please try again shortly.",
  onRetry = null,
  compact = false,
}) {
  return (
    <div
      role="alert"
      className={`w-full rounded-2xl border border-rose-200/80 bg-rose-50/60 text-center flex flex-col items-center justify-center ${
        compact ? "px-4 py-5" : "px-6 py-8 sm:py-10"
      }`}
    >
      <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
          />
        </svg>
      </div>
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-md leading-relaxed">
        {message}
      </p>
      {typeof onRetry === "function" && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 px-4 py-2 rounded-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
        >
          Try again
        </button>
      )}
    </div>
  );
}
