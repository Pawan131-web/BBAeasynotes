import "./globals.css";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingNoticeBoard from "@/components/home/FloatingNoticeBoard";
import PublicShell from "@/components/PublicShell";
import { getSettings, getContent } from "@/lib/api";
import { getMergedContent } from "@/lib/content";
import { DEFAULT_SETTINGS } from "@/constants/siteDefaults";
import {
  SITE_NAME,
  DEFAULT_TITLE,
  TITLE_TEMPLATE,
  DEFAULT_DESCRIPTION,
  SOCIAL_IMAGE,
  getMetadataBase,
} from "@/lib/metadata";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#12264F",
};

export const metadata = {
  metadataBase: getMetadataBase(),
  applicationName: SITE_NAME,
  title: {
    default: DEFAULT_TITLE,
    template: TITLE_TEMPLATE,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/",
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [SOCIAL_IMAGE.url],
  },
};

export default async function RootLayout({ children }) {
  let settings = DEFAULT_SETTINGS;
  let content = null;
  try {
    const [settingsRes, contentRes] = await Promise.all([
      getSettings(),
      getContent(),
    ]);
    if (settingsRes?.data) {
      settings = settingsRes.data;
    }
    content = getMergedContent(contentRes?.data || {});
  } catch {
    content = getMergedContent({});
  }

  if (!content) {
    content = getMergedContent({});
  }

  const maintenance = settings?.maintenance || DEFAULT_SETTINGS.maintenance;

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        <PublicShell
          announcementBar={<AnnouncementBar />}
          header={<Header />}
          footer={<Footer content={content.footer} />}
          floatingNoticeBoard={<FloatingNoticeBoard />}
          maintenance={maintenance}
        >
          {children}
        </PublicShell>
      </body>
    </html>
  );
}
