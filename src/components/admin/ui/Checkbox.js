"use client";

export default function Checkbox({
  id,
  label,
  checked,
  onChange,
  disabled = false,
  error,
  className = "",
  ...props
}) {
  return (
    <div className={`flex items-start gap-2.5 ${className}`}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className="mt-0.5 w-4 h-4 rounded border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-primary)] focus:ring-[var(--admin-accent)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        {...props}
      />
      {label && (
        <label
          htmlFor={id}
          className={`text-xs font-medium text-[var(--admin-text-main)] cursor-pointer select-none ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {label}
        </label>
      )}
    </div>
  );
}
