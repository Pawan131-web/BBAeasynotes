// src/lib/notesMedia.js
// Shared validator for /notes-media/ figures across Server and Client Components.

/**
 * Validates that an image source is a site-relative /notes-media/ path
 * ending in .svg, .webp, or .png only. Rejects all other image sources.
 *
 * @param {unknown} src
 * @returns {boolean}
 */
export function isAllowedNotesMediaImage(src) {
  if (typeof src !== "string") return false;
  const clean = src.trim();
  if (!clean.startsWith("/notes-media/")) return false;
  const pathname = clean.split(/[?#]/)[0];
  return /\.(svg|webp|png)$/i.test(pathname);
}
