// src/components/admin/FormField.js
// Accessible form field wrapper with inline error display for admin forms.

export function adminInputClass(hasError = false) {
  return [
    "w-full rounded-[var(--admin-radius-input)] border bg-[var(--admin-bg-surface)] px-3.5 py-2 text-sm text-[var(--admin-text-main)] placeholder:text-[var(--admin-text-subtle)]",
    "transition-colors focus:outline-none focus:ring-2",
    hasError
      ? "border-[var(--admin-danger)] focus:border-[var(--admin-danger)] focus:ring-[var(--admin-danger)]/30"
      : "border-[var(--admin-border)] focus:border-[var(--admin-primary)] focus:ring-[var(--admin-accent)]",
    "disabled:bg-[var(--admin-bg-subtle)] disabled:text-[var(--admin-text-muted)] disabled:cursor-not-allowed",
  ].join(" ");
}

export default function FormField({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
  className = "",
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-xs font-bold text-[var(--admin-text-main)] tracking-tight"
        >
          {label}
          {required && (
            <span className="ml-1 text-[var(--admin-danger)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--admin-danger)]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[var(--admin-text-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
