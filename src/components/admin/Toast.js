"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const TYPE_CONFIG = {
  success: {
    container: "bg-[var(--admin-bg-surface)] border-[var(--admin-success)]/40 text-[var(--admin-text-main)]",
    icon: <CheckCircle2 className="w-4 h-4 text-[var(--admin-success)]" />,
  },
  error: {
    container: "bg-[var(--admin-bg-surface)] border-[var(--admin-danger)]/40 text-[var(--admin-text-main)]",
    icon: <AlertCircle className="w-4 h-4 text-[var(--admin-danger)]" />,
  },
  warning: {
    container: "bg-[var(--admin-bg-surface)] border-[var(--admin-warning)]/40 text-[var(--admin-text-main)]",
    icon: <AlertTriangle className="w-4 h-4 text-[var(--admin-warning)]" />,
  },
  info: {
    container: "bg-[var(--admin-bg-surface)] border-[var(--admin-info)]/40 text-[var(--admin-text-main)]",
    icon: <Info className="w-4 h-4 text-[var(--admin-info)]" />,
  },
};

export function ToastBanner({ type = "success", message, onDismiss }) {
  if (!message) return null;
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.success;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-[var(--admin-radius-card)] border p-4 shadow-[var(--admin-shadow-lg)] text-xs animate-in slide-in-from-bottom-2 fade-in duration-200 ${config.container}`}
    >
      <span className="mt-0.5 shrink-0" aria-hidden="true">
        {config.icon}
      </span>
      <p className="flex-1 font-medium leading-relaxed">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="shrink-0 rounded p-1 text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = "success", message, durationMs = 4500 }) => {
      if (!message) return null;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      if (durationMs > 0) {
        const timer = setTimeout(() => dismiss(id), durationMs);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [dismiss]
  );

  const success = useCallback(
    (message, durationMs) => showToast({ type: "success", message, durationMs }),
    [showToast]
  );

  const error = useCallback(
    (message, durationMs) => showToast({ type: "error", message, durationMs }),
    [showToast]
  );

  const warning = useCallback(
    (message, durationMs) => showToast({ type: "warning", message, durationMs }),
    [showToast]
  );

  const info = useCallback(
    (message, durationMs) => showToast({ type: "info", message, durationMs }),
    [showToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning, info, dismiss }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 w-full max-w-sm px-4 sm:px-0 pointer-events-none"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastBanner
              type={t.type}
              message={t.message}
              onDismiss={() => dismiss(t.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => null,
      success: () => null,
      error: () => null,
      warning: () => null,
      info: () => null,
      dismiss: () => {},
    };
  }
  return ctx;
}
