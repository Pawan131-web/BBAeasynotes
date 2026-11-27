"use client";

import React, { useState } from "react";
import { sendMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";

/**
 * ResultsNotifyForm
 * Enables BBA students across Nepal to subscribe for verified email alerts
 * when their university and semester exam results are announced.
 * Features:
 * - Clean editorial styling inspired by About Us
 * - University & Semester selector for targeted notifications
 * - Anti-spam honeypot and client-side validation
 * - Submits via sendMessage API (type: "contact")
 */
export default function ResultsNotifyForm({
  contactFormEnabled = true,
  className = "",
}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    university: "Tribhuvan University (TU)",
    semester: "Semester 1",
    website: "", // Honeypot field
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: null, message: null });

  if (!contactFormEnabled) {
    return null;
  }

  const validate = () => {
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (trimmedName.length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
    if (trimmedName.length > 80) {
      return "Name must be 80 characters or fewer.";
    }
    if (
      !trimmedEmail ||
      trimmedEmail.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      return "Please enter a valid email address.";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: null, message: null });

    const error = validate();
    if (error) {
      setStatus({ type: "error", message: error });
      return;
    }

    setLoading(true);

    try {
      const res = await sendMessage({
        type: "contact",
        name: formData.name.trim(),
        email: formData.email.trim(),
        message: `BBA Result Notification Request: ${formData.university} — ${formData.semester}`,
        website: formData.website,
      });

      if (res.success) {
        setStatus({
          type: "success",
          message: `You're registered! We will send an email alert to ${formData.email.trim()} as soon as official ${formData.university} ${formData.semester} results are verified.`,
        });
        setFormData({
          name: "",
          email: "",
          university: "Tribhuvan University (TU)",
          semester: "Semester 1",
          website: "",
        });
      } else {
        setStatus({
          type: "error",
          message:
            res.error?.message ||
            "Unable to register your alert request right now. Please try again shortly.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message:
          "Network connection error. Please verify your internet connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs text-slate-900 ${className}`.trim()}
    >
      <div className="border-b border-slate-100 pb-4 mb-6">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            DIRECT NOTIFICATION SERVICE
          </span>
        </div>
        <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
          Subscribe for Instant Result Alerts
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
          Be informed the moment your official university dean office releases
          the BBA examination gazette and roll-number ledger.
        </p>
      </div>

      {status.type === "success" ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center space-y-2.5">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center font-bold text-lg">
            ✓
          </div>
          <h4 className="text-sm font-bold text-slate-900">Subscription Confirmed</h4>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
            {status.message}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setStatus({ type: null, message: null })}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 underline cursor-pointer"
            >
              Subscribe for another semester or student
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot field for anti-spam */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="results-form-website">Leave this field blank</label>
            <input
              id="results-form-website"
              type="text"
              name="website"
              value={formData.website}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, website: e.target.value }))
              }
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Student Name */}
            <div>
              <label
                htmlFor="notify-name"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1"
              >
                Your Name
              </label>
              <input
                id="notify-name"
                type="text"
                required
                maxLength={80}
                placeholder="e.g. Aayush Sharma"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
              />
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="notify-email"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1"
              >
                Email Address
              </label>
              <input
                id="notify-email"
                type="email"
                required
                maxLength={120}
                placeholder="e.g. aayush@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* University Selection */}
            <div>
              <label
                htmlFor="notify-university"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1"
              >
                University Board
              </label>
              <select
                id="notify-university"
                value={formData.university}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, university: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition cursor-pointer"
              >
                <option value="Tribhuvan University (TU)">Tribhuvan University (TU)</option>
                <option value="Pokhara University (PU)">Pokhara University (PU)</option>
                <option value="Kathmandu University (KU)">Kathmandu University (KU)</option>
                <option value="Purbanchal University">Purbanchal University</option>
              </select>
            </div>

            {/* Semester Selection */}
            <div>
              <label
                htmlFor="notify-semester"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1"
              >
                Semester Level
              </label>
              <select
                id="notify-semester"
                value={formData.semester}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, semester: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition cursor-pointer"
              >
                {Array.from({ length: 8 }, (_, i) => (
                  <option key={i + 1} value={`Semester ${i + 1}`}>
                    Semester {i + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {status.type === "error" && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {status.message}
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-[11px] text-slate-500 leading-tight">
              🔒 We respect your privacy. No spam, ever. Alerts are only sent when official results publish.
            </p>
            <Button
              type="submit"
              variant="push"
              color="navy"
              size="md"
              loading={loading}
              disabled={loading}
              className="shrink-0 w-full sm:w-auto"
            >
              {loading ? "Registering..." : "Activate Alert"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
