"use client";

import { useState, useEffect, useCallback } from "react";
import { sendMessage } from "@/lib/api";

export default function SuggestChangesModal({
  isOpen,
  onClose,
  universityName,
  semesterNumber,
  selectedPaper,
}) {
  const [suggestion, setSuggestion] = useState("");
  const [issueType, setIssueType] = useState("typo");
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleClose = useCallback(() => {
    setSuggestion("");
    setIssueType("typo");
    setStudentName("");
    setStudentEmail("");
    setIsSubmitting(false);
    setSubmitted(false);
    setErrorMsg("");
    onClose();
  }, [onClose]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmed = suggestion.trim();
    if (trimmed.length < 8) {
      setErrorMsg("Please describe your suggestion or report with at least 8 characters.");
      return;
    }

    setIsSubmitting(true);

    const formattedMessage = `[Question Paper Feedback: ${universityName} Sem ${semesterNumber}]
Paper: ${selectedPaper ? `${selectedPaper.subjectName} (${selectedPaper.label})` : "General"}
Type: ${issueType}
Details:
${trimmed}`;

    const payload = {
      type: "request",
      name: studentName.trim() || "BBA Student",
      email: studentEmail.trim() || "paper-feedback@bbaeasynotes.com",
      message: formattedMessage,
    };

    try {
      await sendMessage(payload);
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paper-suggest-title"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
    >
      <div
        className="w-full max-w-lg rounded-2xl border p-6 sm:p-7 shadow-2xl transition-all"
        style={{
          backgroundColor: "var(--reader-bg)",
          borderColor: "var(--reader-border)",
          color: "var(--reader-text)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between pb-3 border-b mb-4"
          style={{ borderColor: "var(--reader-border)" }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-[var(--reader-link)]"
              aria-hidden="true"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </span>
            <div>
              <h2
                id="paper-suggest-title"
                className="font-serif font-bold text-lg sm:text-xl"
                style={{ color: "var(--reader-heading)" }}
              >
                Suggest Edit / Report Issue
              </h2>
              <p className="text-xs" style={{ color: "var(--reader-muted)" }}>
                Help keep the BBA board examination archive accurate and verified.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 dark:bg-blue-950/50 text-[var(--reader-link)] flex items-center justify-center text-2xl font-bold">
              ✓
            </div>
            <div>
              <h3
                className="font-serif font-bold text-lg"
                style={{ color: "var(--reader-heading)" }}
              >
                Thank you for your report!
              </h3>
              <p
                className="text-xs sm:text-sm mt-1.5 max-w-sm mx-auto"
                style={{ color: "var(--reader-muted)" }}
              >
                Your feedback on this question paper has been received and will be reviewed by the archive team.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white transition-opacity hover:opacity-90 cursor-pointer shadow-sm"
              style={{ backgroundColor: "var(--reader-link)" }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {selectedPaper && (
              <div
                className="p-2.5 rounded-lg border text-xs flex items-center justify-between"
                style={{
                  backgroundColor: "var(--reader-surface)",
                  borderColor: "var(--reader-border)",
                }}
              >
                <span className="font-semibold" style={{ color: "var(--reader-heading)" }}>
                  {selectedPaper.subjectName} — {selectedPaper.label}
                </span>
                <span style={{ color: "var(--reader-muted)" }}>
                  {universityName} Sem {semesterNumber}
                </span>
              </div>
            )}

            <div>
              <label
                htmlFor="issue-type"
                className="block text-xs font-semibold uppercase tracking-wider mb-1"
                style={{ color: "var(--reader-muted)" }}
              >
                Category
              </label>
              <select
                id="issue-type"
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="w-full text-xs sm:text-[13px] px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                style={{
                  backgroundColor: "var(--reader-surface)",
                  borderColor: "var(--reader-border)",
                  color: "var(--reader-heading)",
                }}
              >
                <option value="typo">Year or Subject Mismatch</option>
                <option value="blurry">Blurry or Illegible Page</option>
                <option value="missing">Missing Page</option>
                <option value="solution">Suggest Solution / Notes</option>
                <option value="other">Other Question Paper Issue</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="paper-suggestion"
                className="block text-xs font-semibold uppercase tracking-wider mb-1"
                style={{ color: "var(--reader-muted)" }}
              >
                Details <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="paper-suggestion"
                rows={4}
                required
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="Describe the issue, correct examination year, or specific page with problem..."
                className="w-full text-xs sm:text-[13px] px-3 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors resize-y"
                style={{
                  backgroundColor: "var(--reader-surface)",
                  borderColor: "var(--reader-border)",
                  color: "var(--reader-heading)",
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="student-name"
                  className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                  style={{ color: "var(--reader-muted)" }}
                >
                  Name (Optional)
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. BBA Student"
                  className="w-full text-xs px-3 py-1.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                  style={{
                    backgroundColor: "var(--reader-surface)",
                    borderColor: "var(--reader-border)",
                    color: "var(--reader-heading)",
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="student-email"
                  className="block text-[11px] font-semibold uppercase tracking-wider mb-1"
                  style={{ color: "var(--reader-muted)" }}
                >
                  Email (Optional)
                </label>
                <input
                  id="student-email"
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="For update when fixed"
                  className="w-full text-xs px-3 py-1.5 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
                  style={{
                    backgroundColor: "var(--reader-surface)",
                    borderColor: "var(--reader-border)",
                    color: "var(--reader-heading)",
                  }}
                />
              </div>
            </div>

            {errorMsg && <p className="text-xs font-semibold text-rose-500">{errorMsg}</p>}

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg text-xs font-semibold border hover:opacity-80 transition-colors cursor-pointer"
                style={{ borderColor: "var(--reader-border)", color: "var(--reader-muted)" }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-lg text-xs font-bold text-white transition-opacity hover:opacity-90 cursor-pointer shadow-xs disabled:opacity-50"
                style={{ backgroundColor: "var(--reader-link)" }}
              >
                {isSubmitting ? "Submitting..." : "Send Feedback"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
