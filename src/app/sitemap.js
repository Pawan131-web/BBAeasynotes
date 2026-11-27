import { getSubjects, getSettings, getPapersSummary } from "@/lib/api";
import papersManifest from "@/data/papers.manifest.json";

export default async function sitemap() {
  const siteUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

  let noindexPaths = new Set();
  try {
    const settingsRes = await getSettings();
    const pages = settingsRes?.data?.seoPages?.pages;
    if (Array.isArray(pages)) {
      pages.forEach((p) => {
        if (p?.noindex && p?.path) {
          noindexPaths.add(p.path);
        }
      });
    }
  } catch {
    // Sitemap degrades gracefully if the API is unreachable at build time.
  }

  const staticRoutes = [
    { url: `${siteUrl}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${siteUrl}/notes`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/resources`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/resources/syllabus`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/resources/past-questions`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/universities`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/community`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/support`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/privacy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/terms`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/copyright`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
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

  const paperRoutes = [];
  if (papersManifest?.universities) {
    for (const [uni, uniData] of Object.entries(papersManifest.universities)) {
      for (const semKey of Object.keys(uniData.semesters || {})) {
        paperRoutes.push({
          url: `${siteUrl}/resources/past-questions/${encodeURIComponent(uni)}/semester-${encodeURIComponent(semKey)}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }
    }
  }

  // Include any semester pages that have published question papers in the database
  const knownPaperUrls = new Set(paperRoutes.map((r) => r.url));
  const UNIVERSITIES_TO_CHECK = [
    { slug: "tribhuvan-university", route: "tu" },
    { slug: "pokhara-university", route: "pu" },
    { slug: "kathmandu-university", route: "ku" },
    { slug: "purbanchal-university", route: "purbanchal" },
  ];

  try {
    const summaryResults = await Promise.allSettled(
      UNIVERSITIES_TO_CHECK.map((u) => getPapersSummary(u.slug).then((res) => ({ ...u, res }))),
    );

    for (const item of summaryResults) {
      if (item.status === "fulfilled" && item.value?.res?.data?.semesters) {
        const { route, res } = item.value;
        const sems = res.data.semesters;
        for (const [semKey, semVal] of Object.entries(sems)) {
          if (semVal?.total > 0 || semVal?.past > 0 || semVal?.model > 0) {
            const semUrl = `${siteUrl}/resources/past-questions/${encodeURIComponent(route)}/semester-${encodeURIComponent(semKey)}`;
            if (!knownPaperUrls.has(semUrl)) {
              knownPaperUrls.add(semUrl);
              paperRoutes.push({
                url: semUrl,
                lastModified: new Date(),
                changeFrequency: "weekly",
                priority: 0.8,
              });
            }
          }
        }
      }
    }
  } catch {
    // Sitemap degrades gracefully if the API is unreachable at build time.
  }

  const allRoutes = [...staticRoutes, ...subjectRoutes, ...paperRoutes];
  if (noindexPaths.size === 0) return allRoutes;

  return allRoutes.filter((r) => {
    try {
      const u = new URL(r.url);
      return !noindexPaths.has(u.pathname);
    } catch {
      return true;
    }
  });
}
