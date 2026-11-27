// src/lib/papersMerge.js
// Pure merge functions combining static manifest papers with database papers.
// Deduplication: if a database paper matches subject, category, and label of a static one, static wins.

/**
 * Normalizes subject slug for matching across static manifest and database.
 * Database subject slugs often have university prefixes like "tu-" or "pu-".
 */
export function normalizeSubjectSlug(slug) {
  if (!slug || typeof slug !== "string") return "";
  return slug
    .trim()
    .toLowerCase()
    .replace(
      /^(tu|pu|ku|purbanchal|tribhuvan-university|pokhara-university|kathmandu-university|purbanchal-university)-/,
      "",
    );
}

/**
 * Normalizes label for case-insensitive deduplication.
 */
export function normalizeLabel(label) {
  if (!label || typeof label !== "string") return "";
  return label.trim().toLowerCase();
}

/**
 * Merges a list of static subjects with database subjects for a specific category ("past" or "model").
 */
function mergeCategoryList(staticList = [], dbList = []) {
  const subjectsMap = new Map();
  const seenLabelsBySubject = new Map();

  // 1. Populate static subjects and record static labels
  if (Array.isArray(staticList)) {
    for (const staticSubj of staticList) {
      if (!staticSubj || !staticSubj.slug) continue;
      const matchKey = normalizeSubjectSlug(staticSubj.slug);
      const papers = Array.isArray(staticSubj.papers)
        ? staticSubj.papers.map((p) => ({
            ...p,
            pages: Array.isArray(p.pages) ? [...p.pages] : [],
          }))
        : [];

      const labelSet = new Set(papers.map((p) => normalizeLabel(p.label)));
      seenLabelsBySubject.set(matchKey, labelSet);

      subjectsMap.set(matchKey, {
        name: staticSubj.name,
        slug: staticSubj.slug,
        papers,
      });
    }
  }

  // 2. Merge database subjects
  if (Array.isArray(dbList)) {
    for (const dbSubjItem of dbList) {
      if (!dbSubjItem) continue;
      const dbSubj = dbSubjItem.subject || dbSubjItem;
      const dbSlug = dbSubj.slug || "";
      if (!dbSlug) continue;

      const matchKey = normalizeSubjectSlug(dbSlug);
      const dbPapers = Array.isArray(dbSubjItem.papers) ? dbSubjItem.papers : [];

      if (subjectsMap.has(matchKey)) {
        // Static subject exists. Add non-duplicate DB papers.
        const existingSubj = subjectsMap.get(matchKey);
        const existingLabels = seenLabelsBySubject.get(matchKey) || new Set();

        for (const dbPaper of dbPapers) {
          if (!dbPaper) continue;
          const normLabel = normalizeLabel(dbPaper.label);
          if (!existingLabels.has(normLabel)) {
            existingLabels.add(normLabel);
            existingSubj.papers.push({
              id: dbPaper.id,
              label: dbPaper.label,
              year: dbPaper.year,
              thumb: dbPaper.thumb,
              pages: Array.isArray(dbPaper.pages) ? [...dbPaper.pages] : [],
            });
          }
        }
      } else {
        // New DB-only subject.
        const labelSet = new Set();
        const acceptedPapers = [];

        for (const dbPaper of dbPapers) {
          if (!dbPaper) continue;
          const normLabel = normalizeLabel(dbPaper.label);
          if (!labelSet.has(normLabel)) {
            labelSet.add(normLabel);
            acceptedPapers.push({
              id: dbPaper.id,
              label: dbPaper.label,
              year: dbPaper.year,
              thumb: dbPaper.thumb,
              pages: Array.isArray(dbPaper.pages) ? [...dbPaper.pages] : [],
            });
          }
        }

        seenLabelsBySubject.set(matchKey, labelSet);
        subjectsMap.set(matchKey, {
          name: dbSubj.name || matchKey,
          slug: dbSubj.slug,
          papers: acceptedPapers,
        });
      }
    }
  }

  // 3. Sort papers within each subject: year descending then label ascending
  const mergedList = [];
  for (const subj of subjectsMap.values()) {
    if (!subj.papers || subj.papers.length === 0) continue;

    subj.papers.sort((a, b) => {
      const yearA = typeof a.year === "number" ? a.year : -Infinity;
      const yearB = typeof b.year === "number" ? b.year : -Infinity;
      if (yearB !== yearA) {
        return yearB - yearA;
      }
      const labelA = String(a.label || "");
      const labelB = String(b.label || "");
      return labelA.localeCompare(labelB, undefined, { numeric: true, sensitivity: "base" });
    });

    mergedList.push(subj);
  }

  return mergedList;
}

/**
 * Merges static semester data and database semester data for a single semester.
 * Returns { past, model, counts: { past, model, total } }
 */
export function mergeSemesterPapers(staticSemesterData, dbSemesterData) {
  const staticPast = staticSemesterData?.past || [];
  const staticModel = staticSemesterData?.model || [];

  const dbPast = dbSemesterData?.past || [];
  const dbModel = dbSemesterData?.model || [];

  const past = mergeCategoryList(staticPast, dbPast);
  const model = mergeCategoryList(staticModel, dbModel);

  const pastCount = past.reduce((sum, s) => sum + (s.papers?.length || 0), 0);
  const modelCount = model.reduce((sum, s) => sum + (s.papers?.length || 0), 0);

  return {
    past,
    model,
    counts: {
      past: pastCount,
      model: modelCount,
      total: pastCount + modelCount,
    },
  };
}

/**
 * Merges static university manifest counts with database summary counts for semesters 1-8.
 * Returns an object with keys "1" through "8", each { past, model, total }.
 */
export function mergeSummaryCounts(staticManifestUniData, dbSummaryData) {
  const result = {};

  for (let s = 1; s <= 8; s++) {
    const sKey = String(s);
    const staticSem = staticManifestUniData?.semesters?.[sKey];
    const staticPast =
      staticSem?.past?.reduce((sum, subj) => sum + (subj.papers?.length || 0), 0) || 0;
    const staticModel =
      staticSem?.model?.reduce((sum, subj) => sum + (subj.papers?.length || 0), 0) || 0;

    const dbSem =
      dbSummaryData?.semesters?.[sKey] || dbSummaryData?.semesters?.[s] || {};
    const dbPast = typeof dbSem.past === "number" ? dbSem.past : 0;
    const dbModel = typeof dbSem.model === "number" ? dbSem.model : 0;

    const past = staticPast + dbPast;
    const model = staticModel + dbModel;

    result[sKey] = {
      past,
      model,
      total: past + model,
    };
  }

  return result;
}
