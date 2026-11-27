"use client";

import { useState, useEffect } from "react";
import { useToast } from "./Toast";

export default function Switch({
  checked = false,
  onChange,
  disabled = false,
  label,
  id,
  ariaLabel,
}) {
  const toast = useToast();
  const [optimisticChecked, setOptimisticChecked] = useState(checked);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setOptimisticChecked(checked);
  }, [checked]);

  const handleToggle = async () => {
    if (disabled || loading) return;

    const previousValue = optimisticChecked;
    const nextValue = !optimisticChecked;

    // Optimistic update
    setOptimisticChecked(nextValue);

    if (!onChange) return;

    setLoading(true);
    try {
      const res = await onChange(nextValue);
      if (res && res.error) {
        // Rollback
        setOptimisticChecked(previousValue);
        toast.error(res.error || "Update failed. Changes rolled back.");
      }
    } catch (err) {
      // Rollback on throw
      setOptimisticChecked(previousValue);
      toast.error(err?.message || "Failed to update switch. Changes rolled back.");
    } finally {
      setLoading(false);
    }
  };

  const switchId = id || (label ? `switch-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

  return (
    <div className="inline-flex items-center gap-2.5">
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={optimisticChecked}
        aria-label={ariaLabel || label}
        disabled={disabled || loading}
        onClick={handleToggle}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:ring-offset-2 ${
          optimisticChecked
            ? "bg-[var(--admin-success)]"
            : "bg-[var(--admin-border-hover)]"
        } ${disabled || loading ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
            optimisticChecked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>

      {label && (
        <label
          htmlFor={switchId}
          onClick={handleToggle}
          className={`text-xs font-medium cursor-pointer text-[var(--admin-text-main)] ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {label}
        </label>
      )}
    </div>
  );
}
