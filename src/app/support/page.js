import React from "react";
import { notFound } from "next/navigation";
import { resolvePageMetadata } from "@/lib/metadata";
import { getSettings } from "@/lib/api";
import { DEFAULT_PAGE_FLAGS } from "@/constants/launch";
import CookingComingSoon from "@/components/support/CookingComingSoon";

export async function generateMetadata() {
  return resolvePageMetadata("/support", {
    title: "Support Us • BBA Easy Notes",
    description:
      "We are cooking behind the scenes to bring this experience to life. Support BBA Easy Notes to help keep study notes, syllabus, and resources free forever.",
    robots: {
      index: true,
      follow: true,
    },
  });
}

export default async function SupportPage() {
  let pageFlags = DEFAULT_PAGE_FLAGS;
  try {
    const res = await getSettings();
    if (res?.data?.pageFlags) {
      pageFlags = res.data.pageFlags;
    }
  } catch {}

  if (pageFlags.support === false) {
    notFound();
  }

  return (
    <div className="w-full min-h-[calc(100vh-80px)] flex flex-col">
      <CookingComingSoon />
    </div>
  );
}
