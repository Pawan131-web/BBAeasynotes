"use client";

import { adminInputClass } from "@/components/admin/FormField";

export default function Input({
  id,
  type = "text",
  error,
  hasError,
  className = "",
  ...props
}) {
  const isError = Boolean(error || hasError);
  return (
    <input
      id={id}
      type={type}
      aria-invalid={isError}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`${adminInputClass(isError)} ${className}`}
      {...props}
    />
  );
}
