import { Suspense } from "react";
import { getSettings } from "@/lib/api";
import { DEFAULT_ANNOUNCEMENT } from "@/constants/siteDefaults";
import AnnouncementBarClient from "./AnnouncementBarClient";

async function AnnouncementBarContent() {
  let announcement = DEFAULT_ANNOUNCEMENT;

  try {
    const res = await getSettings();
    if (res?.data) {
      if (res.data.banner?.enabled && res.data.banner.text) {
        announcement = {
          enabled: true,
          text: res.data.banner.text,
          linkUrl: res.data.banner.linkUrl || null,
          tone: res.data.banner.tone || "info",
        };
      } else if (res.data.announcement) {
        announcement = {
          enabled: res.data.announcement.enabled ?? DEFAULT_ANNOUNCEMENT.enabled,
          text: res.data.announcement.text || DEFAULT_ANNOUNCEMENT.text,
          linkUrl: res.data.announcement.linkUrl || DEFAULT_ANNOUNCEMENT.linkUrl,
          tone: res.data.banner?.tone || res.data.announcement.tone || "info",
        };
      }
    }
  } catch {
    announcement = DEFAULT_ANNOUNCEMENT;
  }

  // If disabled, render nothing
  if (announcement.enabled === false) {
    return null;
  }

  return <AnnouncementBarClient announcement={announcement} />;
}

export default function AnnouncementBar() {
  return (
    <Suspense fallback={null}>
      <AnnouncementBarContent />
    </Suspense>
  );
}
