"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateAdminPassword,
  adminLogoutAll,
} from "@/lib/adminApi";
import { useAdminTheme } from "@/components/admin/ThemeContext";
import FormField from "@/components/admin/ui/FormField";
import Input from "@/components/admin/ui/Input";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { useToast } from "@/components/admin/Toast";
import {
  ShieldCheck,
  KeyRound,
  LogOut,
  Sun,
  Moon,
  Laptop,
  Check,
  AlertCircle,
  Loader2,
  Lock,
} from "lucide-react";

export default function AdminAccountClient({ admin }) {
  const router = useRouter();
  const toast = useToast();
  const { theme, setTheme } = useAdminTheme();

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordFormError, setPasswordFormError] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Global logout confirmation dialog
  const [logoutAllDialog, setLogoutAllDialog] = useState({
    open: false,
    loading: false,
  });

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (changingPassword) return;

    const errors = {};
    if (!currentPassword) {
      errors.currentPassword = "Current password is required.";
    }
    if (!newPassword) {
      errors.newPassword = "New password is required.";
    } else if (newPassword.length < 12) {
      errors.newPassword = "New password must be at least 12 characters long.";
    } else if (newPassword === currentPassword) {
      errors.newPassword = "New password must differ from your current password.";
    }

    if (confirmPassword !== newPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      setPasswordFormError("Please fix the highlighted errors.");
      return;
    }

    setChangingPassword(true);
    setPasswordFormError("");
    setPasswordErrors({});

    const res = await updateAdminPassword({ currentPassword, newPassword });
    setChangingPassword(false);

    if (res.error) {
      if (res.fields) setPasswordErrors(res.fields);
      setPasswordFormError(res.error);
      toast.error(res.error);
      return;
    }

    toast.success("Password updated successfully. Please sign in with your new password.");
    router.replace("/admin/login");
    router.refresh();
  };

  const handleConfirmLogoutAll = async () => {
    setLogoutAllDialog((prev) => ({ ...prev, loading: true }));
    const res = await adminLogoutAll();

    if (res.error) {
      toast.error(res.error);
      setLogoutAllDialog({ open: false, loading: false });
      return;
    }

    toast.info("Logged out of all active devices and sessions.");
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <div className="max-w-4xl space-y-8">
      {/* Logout All Confirm Dialog */}
      <ConfirmDialog
        open={logoutAllDialog.open}
        title="Log out of all devices?"
        message="This will immediately invalidate all active admin sessions across all computers, browsers, and mobile devices. You will be redirected to sign in again."
        confirmText="Log Out Everywhere"
        danger
        loading={logoutAllDialog.loading}
        onConfirm={handleConfirmLogoutAll}
        onCancel={() => setLogoutAllDialog({ open: false, loading: false })}
      />

      {/* Page Header */}
      <div className="pb-2 border-b border-[var(--admin-border-subtle)]">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-[var(--admin-accent)]" />
          <span>Account & Security</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
          Manage your credentials, session tokens, and admin interface appearance.
        </p>
      </div>

      {/* 1. Account Identity Summary Card */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)]">
        <h2 className="text-sm font-bold text-[var(--admin-text-main)] mb-3">
          Administrator Profile
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-[11px] font-bold text-[var(--admin-text-subtle)] uppercase">
              Full Name
            </span>
            <p className="font-bold text-[var(--admin-text-main)] mt-0.5">
              {admin?.name || "Administrator"}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-bold text-[var(--admin-text-subtle)] uppercase">
              Email Address
            </span>
            <p className="font-bold text-[var(--admin-text-main)] mt-0.5 font-mono">
              {admin?.email || "bbaeasynotess@gmail.com"}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-bold text-[var(--admin-text-subtle)] uppercase">
              Role & Permissions
            </span>
            <p className="font-bold text-[var(--admin-text-main)] mt-0.5 capitalize">
              {admin?.role || "Super Admin"}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Appearance & Theme Selection Card */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--admin-text-main)]">
            Interface Appearance
          </h2>
          <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5">
            Choose your preferred dashboard color scheme or match your operating system.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: "light",
              title: "Light Mode",
              desc: "Clean high-contrast theme",
              icon: Sun,
            },
            {
              id: "dark",
              title: "Dark Mode",
              desc: "Low-light slate surface",
              icon: Moon,
            },
            {
              id: "system",
              title: "System Preference",
              desc: "Syncs with your device",
              icon: Laptop,
            },
          ].map((option) => {
            const isSelected = theme === option.id;
            const Icon = option.icon;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                className={`p-4 rounded-[var(--admin-radius-input)] border text-left flex items-start justify-between gap-3 transition-all cursor-pointer ${
                  isSelected
                    ? "border-[var(--admin-accent)] bg-[var(--admin-bg-subtle)] ring-1 ring-[var(--admin-accent)] shadow-xs"
                    : "border-[var(--admin-border-subtle)] hover:bg-[var(--admin-bg-page)]"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[var(--admin-text-main)]" />
                    <span className="text-xs font-bold text-[var(--admin-text-main)]">
                      {option.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--admin-text-subtle)]">
                    {option.desc}
                  </p>
                </div>

                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-[var(--admin-accent)] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Password Change Form Card */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--admin-text-main)] flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[var(--admin-accent)]" />
            <span>Change Password</span>
          </h2>
          <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5">
            Passwords must be at least 12 characters and differ from your current password.
          </p>
        </div>

        {passwordFormError && (
          <div className="flex items-start gap-2.5 p-3 rounded-[var(--admin-radius-input)] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 font-semibold">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{passwordFormError}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
          <FormField
            label="Current Password"
            htmlFor="current-password"
            required
            error={passwordErrors.currentPassword}
          >
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (passwordErrors.currentPassword) {
                  setPasswordErrors((prev) => ({ ...prev, currentPassword: undefined }));
                }
              }}
              placeholder="Enter existing password"
              hasError={Boolean(passwordErrors.currentPassword)}
              required
            />
          </FormField>

          <FormField
            label="New Password"
            htmlFor="new-password"
            required
            error={passwordErrors.newPassword}
            helpText="Minimum 12 characters required."
          >
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (passwordErrors.newPassword) {
                  setPasswordErrors((prev) => ({ ...prev, newPassword: undefined }));
                }
              }}
              placeholder="Minimum 12 characters"
              hasError={Boolean(passwordErrors.newPassword)}
              required
            />
          </FormField>

          <FormField
            label="Confirm New Password"
            htmlFor="confirm-password"
            required
            error={passwordErrors.confirmPassword}
          >
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (passwordErrors.confirmPassword) {
                  setPasswordErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              placeholder="Re-enter new password"
              hasError={Boolean(passwordErrors.confirmPassword)}
              required
            />
          </FormField>

          <div className="pt-2">
            <button
              type="submit"
              disabled={changingPassword}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] hover:opacity-90 text-white text-xs font-bold transition-colors shadow-xs disabled:opacity-60 cursor-pointer"
            >
              {changingPassword ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 4. Session Security & Logout Everywhere */}
      <div className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--admin-text-main)] flex items-center gap-2">
            <LogOut className="w-4 h-4 text-rose-500" />
            <span>Active Session Controls</span>
          </h2>
          <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5 max-w-lg leading-relaxed">
            If you suspect unauthorized access or logged in on a shared device, invalidate all active tokens across all machines.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLogoutAllDialog({ open: true, loading: false })}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-100 transition-colors shrink-0 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out of All Devices</span>
        </button>
      </div>
    </div>
  );
}
