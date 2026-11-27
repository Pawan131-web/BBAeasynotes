// src/components/admin/papers/papersUtils.js
// Utility helpers for admin question papers.

/**
 * Format bytes into human-readable string (KB, MB, GB).
 */
export function formatBytes(bytes) {
  if (bytes === undefined || bytes === null || isNaN(bytes)) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

/**
 * Natural filename sorting helper.
 */
export function naturalSortFiles(files) {
  return [...files].sort((a, b) =>
    (a.name || "").localeCompare(b.name || "", undefined, {
      numeric: true,
      sensitivity: "base",
    })
  );
}

/**
 * Generates the public site URL for a published paper.
 */
export function getPaperPublicUrl(paper) {
  if (!paper || !paper.isPublished) return null;
  const uniSlug = paper.subject?.university?.slug || "tribhuvan-university";
  const sem = paper.subject?.semester || 1;
  return `/resources/past-questions/${uniSlug}/semester-${sem}`;
}

/**
 * Clean date formatter.
 */
export function formatPaperDate(dateString) {
  if (!dateString) return "—";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}
