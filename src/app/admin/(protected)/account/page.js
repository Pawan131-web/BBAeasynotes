import { getAdminCookieHeader } from "@/lib/adminServer";
import { getAdminMe } from "@/lib/adminApi";
import AdminAccountClient from "@/components/admin/AdminAccountClient";

export const instant = false;

export const metadata = {
  title: "Account Security | Admin | BBA Easy Notes",
};

export default async function AccountPage() {
  const cookieHeader = await getAdminCookieHeader();
  const res = await getAdminMe({ cookieHeader, redirectOnAuthError: false });

  return <AdminAccountClient admin={res.data || null} />;
}
