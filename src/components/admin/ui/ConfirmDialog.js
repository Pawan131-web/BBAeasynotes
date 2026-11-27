"use client";

import { useState, useEffect } from "react";
import Modal from "./Modal";
import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({
  isOpen,
  open,
  onClose,
  onCancel,
  onConfirm,
  title = "Are you sure?",
  message,
  description,
  confirmText,
  confirmKeyword,
  confirmLabel,
  danger = true,
  loading = false,
}) {
  const activeOpen = isOpen !== undefined ? isOpen : Boolean(open);
  const activeClose = onClose || onCancel;
  const activeMessage = message || description || "This action cannot be undone.";
  const activeKeyword = confirmKeyword || (confirmText && confirmText !== "Confirm" && confirmText !== "Delete" ? confirmText : "");
  const activeLabel = confirmLabel || (confirmText && !confirmKeyword ? confirmText : "Confirm");

  const [typedInput, setTypedInput] = useState("");

  useEffect(() => {
    if (activeOpen) {
      setTypedInput("");
    }
  }, [activeOpen]);

  const canConfirm = !activeKeyword || typedInput.trim() === activeKeyword.trim();

  const handleConfirm = async () => {
    if (!canConfirm || loading) return;
    await onConfirm?.();
  };

  return (
    <Modal
      isOpen={activeOpen}
      onClose={activeClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            disabled={loading}
            onClick={activeClose}
            className="px-3.5 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canConfirm || loading}
            onClick={handleConfirm}
            className={`px-4 py-2 rounded-[var(--admin-radius-input)] text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
              danger
                ? "bg-[var(--admin-danger)] text-white hover:bg-rose-700"
                : "bg-[var(--admin-primary)] text-white hover:opacity-90"
            }`}
          >
            {loading ? "Processing…" : activeLabel}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          {danger && (
            <div className="w-9 h-9 rounded-full bg-[var(--admin-danger-subtle)] text-[var(--admin-danger)] flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
          )}
          <p className="text-xs text-[var(--admin-text-subtle)] leading-relaxed flex-1">
            {activeMessage}
          </p>
        </div>

        {activeKeyword && (
          <div className="space-y-2 pt-2 border-t border-[var(--admin-border-subtle)]">
            <p className="text-[11px] font-semibold text-[var(--admin-text-subtle)]">
              Please type <strong className="text-[var(--admin-text-main)] font-mono select-all font-bold">"{activeKeyword}"</strong> to confirm:
            </p>
            <input
              type="text"
              autoFocus
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              placeholder={activeKeyword}
              className="w-full px-3 py-2 text-xs rounded-[var(--admin-radius-input)] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] font-mono"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
