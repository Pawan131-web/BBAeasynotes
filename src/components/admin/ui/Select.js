"use client";

import { adminInputClass } from "@/components/admin/FormField";

export default function Select({
  id,
  options = [],
  error,
  hasError,
  children,
  className = "",
  ...props
}) {
  const isError = Boolean(error || hasError);
  return (
    <select
      id={id}
      aria-invalid={isError}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`${adminInputClass(isError)} ${className}`}
      {...props}
    >
      {options && options.length > 0
        ? options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))
        : children}
    </select>
  );
}
