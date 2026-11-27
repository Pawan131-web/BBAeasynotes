"use client";

import { adminInputClass } from "@/components/admin/FormField";

export default function Textarea({
  id,
  rows = 4,
  error,
  hasError,
  className = "",
  ...props
}) {
  const isError = Boolean(error || hasError);
  return (
    <textarea
      id={id}
      rows={rows}
      aria-invalid={isError}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`${adminInputClass(isError)} ${className}`}
      {...props}
    />
  );
}
