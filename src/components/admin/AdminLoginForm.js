"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { adminLogin, adminVerify2fa, adminResend2fa } from "@/lib/adminApi";
import {
  AlertCircle,
  Lock,
  Mail,
  Loader2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  ArrowLeft,
  RotateCw,
  CheckCircle2,
} from "lucide-react";

export default function AdminLoginForm() {
  const router = useRouter();

  // Authentication Flow State: 'credentials' | 'otp'
  const [step, setStep] = useState("credentials");

  // Credentials State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Two-Tier Verification State
  const [challengeToken, setChallengeToken] = useState("");
  const [otpStep, setOtpStep] = useState(1); // 1 = Primary, 2 = Master Authorization
  const [targetEmail, setTargetEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Status & Validation
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const otpInputRef = useRef(null);

  // Immediately strip any leaked query parameters from the browser address bar on mount
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Countdown timer for resend cooldown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Focus OTP input when transitioning to OTP step or switching tiers
  useEffect(() => {
    if (step === "otp" && otpInputRef.current) {
      setTimeout(() => {
        otpInputRef.current?.focus();
      }, 150);
    }
  }, [step, otpStep]);

  // Step 0: Submit Credentials & Initiate Step 1 OTP Dispatch
  const handleCredentialsSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
      e.stopPropagation();
    }
    if (submitting) return;

    const trimmedEmail = email.trim();
    const nextFieldErrors = {};
    if (!trimmedEmail) nextFieldErrors.email = "Email is required.";
    if (!password) nextFieldErrors.password = "Password is required.";

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setErrorMessage("");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    setInfoMessage("");
    setFieldErrors({});

    const res = await adminLogin({ email: trimmedEmail, password });

    if (res.error || !res.data) {
      setFieldErrors(res.fields || {});
      if (res.status === 429) {
        setErrorMessage(
          "Too many failed login attempts. Please wait a few minutes before trying again."
        );
      } else if (res.status === 401) {
        setErrorMessage("Invalid email or password.");
      } else if (res.status === 403) {
        setErrorMessage("Access denied. Administrator privileges required.");
      } else {
        setErrorMessage(res.error || "Sign in failed. Please try again.");
      }
      setSubmitting(false);
      return;
    }

    // Step 1: Primary 2FA code dispatched
    if (res.data.requires2FA) {
      setChallengeToken(res.data.challengeToken);
      setOtpStep(res.data.step || 1);
      setTargetEmail(res.data.targetEmail || res.data.email || trimmedEmail);
      setStep("otp");
      setOtpCode("");
      setResendCooldown(60);
      setInfoMessage(
        res.data.message ||
          `Step 1 of 2: A 6-digit verification code has been dispatched to ${trimmedEmail}.`
      );
      setSubmitting(false);
      return;
    }

    // Direct fallback (if 2FA was already completed)
    sessionStorage.setItem("admin_tab_session", "active");
    router.replace("/admin");
    router.refresh();
  };

  // Submit 6-Digit OTP Code (handles Step 1 -> Step 2 transition and Step 2 -> Completion)
  const handleOtpSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
      e.stopPropagation();
    }
    if (submitting) return;

    const cleanedCode = otpCode.replace(/\D/g, "");
    if (cleanedCode.length !== 6) {
      setErrorMessage("Please enter the complete 6-digit verification code.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    const res = await adminVerify2fa({
      challengeToken,
      code: cleanedCode,
    });

    if (res.error || !res.data) {
      setErrorMessage(
        res.error || "Invalid or expired verification code. Please check your email."
      );
      setSubmitting(false);
      return;
    }

    // Step 1 Verified! Backend moves to Step 2 (Master Authorization)
    if (res.data.requires2FA && res.data.step === 2) {
      setOtpStep(2);
      setTargetEmail(res.data.targetEmail);
      setOtpCode("");
      setResendCooldown(60);
      setInfoMessage(
        res.data.message ||
          `Step 1 approved! Step 2 of 2: Master security authorization code sent to ${res.data.targetEmail}.`
      );
      setSubmitting(false);
      return;
    }

    // Step 2 Verified! Full Authentication Complete
    sessionStorage.setItem("admin_tab_session", "active");
    router.replace("/admin");
    router.refresh();
  };

  // Resend Active Step Code (Step 1 or Step 2)
  const handleResend = async () => {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    setErrorMessage("");

    const res = await adminResend2fa({ challengeToken });
    setResending(false);

    if (res.error) {
      setErrorMessage(res.error || "Failed to resend verification code.");
      return;
    }

    setResendCooldown(60);
    setInfoMessage(
      res.data?.message ||
        `A fresh 6-digit verification code has been dispatched to ${targetEmail}.`
    );
  };

  return (
    <div className="w-full">
      {/* ========================================================================= */}
      {/* STEP 0: CREDENTIALS INPUT FORM                                            */}
      {/* ========================================================================= */}
      {step === "credentials" ? (
        <div>
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Sign in to Admin
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Enter your administrator credentials to access the console.
            </p>
          </div>

          {/* Error Message Alert */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs font-semibold text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
              <span className="flex-1">{errorMessage}</span>
            </div>
          )}

          <form
            method="POST"
            action="#"
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleCredentialsSubmit(e);
            }}
            noValidate
            className="space-y-4"
          >
            {/* Email Field - name attribute omitted to prevent URL query leaks */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1"
              >
                Email address<span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={submitting}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCredentialsSubmit(e);
                    }
                  }}
                  placeholder="bbaeasynotess@gmail.com"
                  className={`w-full rounded-xl border bg-white dark:bg-slate-800/60 pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.email
                      ? "border-rose-400 focus:ring-rose-400/30"
                      : "border-slate-200 dark:border-slate-700 focus:ring-orange-600 dark:focus:ring-orange-500"
                  }`}
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password Field - name attribute omitted to prevent URL query leaks */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1"
              >
                Password<span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={submitting}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((p) => ({ ...p, password: undefined }));
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCredentialsSubmit(e);
                    }
                  }}
                  placeholder="Enter your password"
                  className={`w-full rounded-xl border bg-white dark:bg-slate-800/60 pl-10 pr-10 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.password
                      ? "border-rose-400 focus:ring-rose-400/30"
                      : "border-slate-200 dark:border-slate-700 focus:ring-orange-600 dark:focus:ring-orange-500"
                  }`}
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleCredentialsSubmit}
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500 text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-orange-500/20 focus:outline-none focus:ring-2 focus:ring-orange-500/30 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials…</span>
                  </>
                ) : (
                  <span>Verify Credentials & Begin 2FA</span>
                )}
              </button>
            </div>
          </form>

          {/* Security Notice Footer */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Authorized administrative personnel only.
            <br />
            Sign-in requires sequential two-tier email verification codes.
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* TWO-TIER VERIFICATION CODE ENTRY (Step 1 or Step 2)                       */
        /* ========================================================================= */
        <div>
          {/* Progress Indicator */}
          <div className="flex items-center gap-2 mb-4">
            <div
              className={`flex-1 h-1.5 rounded-full transition-all ${
                otpStep >= 1 ? "bg-orange-500" : "bg-slate-200 dark:bg-slate-700"
              }`}
            />
            <div
              className={`flex-1 h-1.5 rounded-full transition-all ${
                otpStep >= 2 ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"
              }`}
            />
          </div>

          {/* Header */}
          <div className="mb-6">
            {otpStep === 1 ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-xs font-bold text-orange-700 dark:text-orange-300 mb-3">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Step 1 of 2 • Primary Account Verification</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Step 2 of 2 • Master Security Authorization</span>
              </div>
            )}

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {otpStep === 1 ? "Enter Primary Code" : "Enter Master Code"}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {otpStep === 1 ? (
                <>
                  We sent a 6-digit code to your account email{" "}
                  <strong className="text-slate-800 dark:text-slate-200">{targetEmail}</strong>.
                </>
              ) : (
                <>
                  Step 1 verified! To grant access, enter the 6-digit master security code sent to{" "}
                  <strong className="text-slate-800 dark:text-slate-200">{targetEmail}</strong>.
                </>
              )}
            </p>
          </div>

          {/* Info / Success Alert */}
          {infoMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <span className="flex-1">{infoMessage}</span>
            </div>
          )}

          {/* Error Message Alert */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs font-semibold text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
              <span className="flex-1">{errorMessage}</span>
            </div>
          )}

          <form
            method="POST"
            action="#"
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleOtpSubmit(e);
            }}
            noValidate
            className="space-y-4"
          >
            {/* 6-Digit Code Input */}
            <div>
              <label
                htmlFor="admin-otp-code"
                className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {otpStep === 1 ? "Step 1 Verification Code" : "Step 2 Master Authorization Code"}
                <span className="text-rose-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <input
                  ref={otpInputRef}
                  id="admin-otp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  disabled={submitting}
                  value={otpCode}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setOtpCode(val);
                    if (errorMessage) setErrorMessage("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleOtpSubmit(e);
                    }
                  }}
                  placeholder="• • • • • •"
                  className="w-full text-center text-2xl font-mono font-bold tracking-[0.4em] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 py-3.5 px-4 text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-orange-600 dark:focus:ring-orange-500 transition-all shadow-inner"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400 text-center">
                Code expires in 10 minutes. Check your spam folder if not in inbox.
              </p>
            </div>

            {/* Confirm Code Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleOtpSubmit}
                disabled={submitting || otpCode.length !== 6}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500 text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-orange-500/20 focus:outline-none focus:ring-2 focus:ring-orange-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Code…</span>
                  </>
                ) : otpStep === 1 ? (
                  <span>Verify Step 1 Code →</span>
                ) : (
                  <span>Verify Master Code & Enter Console 🔐</span>
                )}
              </button>
            </div>

            {/* Resend & Back Controls */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || resendCooldown > 0}
                className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 hover:text-orange-600 dark:hover:text-amber-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <RotateCw className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`} />
                <span>
                  {resendCooldown > 0
                    ? `Resend Code in ${resendCooldown}s`
                    : `Resend Step ${otpStep} Code`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("credentials");
                  setOtpStep(1);
                  setErrorMessage("");
                  setInfoMessage("");
                  setOtpCode("");
                }}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change Email / Password</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Return to Public Website */}
      <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-orange-600 dark:hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to BBA Easy Notes website</span>
        </Link>
      </div>
    </div>
  );
}
