import { getSubjects } from "@/lib/api";

export default async function sitemap() {
  const siteUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

  const staticRoutes = [
    { url: `${siteUrl}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${siteUrl}/notes`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/universities`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  ];

  let subjects = [];
  try {
    const first = await getSubjects({ limit: "50", page: "1" });
    if (Array.isArray(first?.data)) {
      subjects = first.data;
      const total = first?.meta?.total ?? 0;
      if (total > 50) {
        const totalPages = Math.ceil(total / 50);
        for (let page = 2; page <= totalPages; page++) {
          const next = await getSubjects({ limit: "50", page: String(page) });
          if (Array.isArray(next?.data)) subjects = [...subjects, ...next.data];
        }
      }
    }
  } catch {
    // Sitemap degrades gracefully if the API is unreachable at build time.
  }

  const subjectRoutes = subjects
    .filter((s) => (s.unitCount ?? 0) > 0 || (s.resourceCount ?? 0) > 0)
    .map((s) => ({
      url: `${siteUrl}/notes/${encodeURIComponent(s.slug)}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  return [...staticRoutes, ...subjectRoutes];
}
