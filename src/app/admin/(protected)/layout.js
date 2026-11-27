import Link from "next/link";
import { requireAdminSession } from "@/lib/adminServer";
import AdminShell from "@/components/admin/AdminShell";

export const instant = false;

export default async function ProtectedAdminLayout({ children }) {
  const { user, error } = await requireAdminSession();

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FB] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-bold text-[#12264F]">
            Could not verify admin session
          </h1>
          <p className="mt-2 text-sm text-[#55607A]">
            {error || "The backend server could not be reached. Please try again."}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Link
              href="/admin"
              className="px-4 py-2 rounded-lg bg-[#12264F] text-white text-sm font-semibold hover:bg-[#0E1E45] transition-colors"
            >
              Retry
            </Link>
            <Link
              href="/admin/login"
              className="px-4 py-2 rounded-lg border border-[#E4E8F1] bg-white text-sm font-semibold text-[#1B2440] hover:bg-[#F5F7FB] transition-colors"
            >
              Go to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <AdminShell admin={user}>{children}</AdminShell>;
}

