import { redirect } from "next/navigation";

export default function LegacySeoRedirect() {
  redirect("/admin/site/pages");
}
