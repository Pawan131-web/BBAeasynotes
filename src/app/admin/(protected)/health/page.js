import { redirect } from "next/navigation";

export default function HealthIndexPage() {
  redirect("/admin/health/content");
}
