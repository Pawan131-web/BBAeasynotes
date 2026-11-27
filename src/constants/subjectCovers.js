import { isSafeHttpUrl } from "@/lib/api";

// Bespoke 3D editorial book cover matchers (original designs from bde75d2)
const BESPOKE_MATCHERS = [
  {
    key: "pom",
    pattern: /\b(pom|principles[\s-]+of[\s-]+management)\b/i,
    cover: "/subjects/pom.jpg",
  },
  {
    key: "fa",
    pattern: /\b(fa|financial[\s-]+accounting)\b/i,
    cover: "/subjects/fa-double-exposure-v1.jpg",
  },
  {
    key: "mm",
    pattern: /\b(mm|marketing[\s-]+management|principles[\s-]+of[\s-]+marketing)\b/i,
    cover: "/subjects/mm-dark-v1.jpg",
  },
  {
    key: "e-com",
    pattern: /\b(e[\s-]*com|e[\s-]*commerce|digital[\s-]+business)\b/i,
    cover: "/subjects/ecom-cover-v1.jpg",
  },
  {
    key: "bl",
    pattern: /\b(bl|business[\s-]+law)\b/i,
    cover: "/subjects/bl-editorial-cover.jpg",
  },
];

// Local artwork in public/subjects/ for standard 3D book cards
const LOCAL_SUBJECT_ARTWORK = [
  { pattern: /\b(principles[\s-]+of[\s-]+management|pom)\b/i, src: "/subjects/pom.jpg" },
  { pattern: /\b(financial[\s-]+accounting|fa)\b/i, src: "/subjects/fa.jpg" },
  { pattern: /\b(marketing[\s-]+management|marketing|mm)\b/i, src: "/subjects/mm.jpg" },
  { pattern: /\b(organizational[\s-]+behaviou?r|ob)\b/i, src: "/subjects/ob.jpg" },
  { pattern: /\b(business[\s-]+law|bl)\b/i, src: "/subjects/bl.jpg" },
  { pattern: /\b(human[\s-]+resource|hrm)\b/i, src: "/subjects/hrm.jpg" },
  { pattern: /\b(microeconomics|macroeconomics|economics|micro)\b/i, src: "/subjects/micro.jpg" },
  { pattern: /\b(business[\s-]+statistics|statistics|stats)\b/i, src: "/subjects/stats.jpg" },
  { pattern: /\b(financial[\s-]+management|corporate[\s-]+finance|fm)\b/i, src: "/subjects/fm.jpg" },
  { pattern: /\b(cost[\s&-]+management[\s-]+accounting|cost[\s-]+accounting|cma)\b/i, src: "/subjects/cma.jpg" },
  { pattern: /\b(business[\s-]+communication|communication|bc)\b/i, src: "/subjects/bc.jpg" },
  { pattern: /\b(management[\s-]+information|information[\s-]+system|mis)\b/i, src: "/subjects/mis.jpg" },
  { pattern: /\b(strategic[\s-]+management|strategy|sm)\b/i, src: "/subjects/sm.jpg" },
  { pattern: /\b(taxation|auditing|tax)\b/i, src: "/subjects/tax.jpg" },
  { pattern: /\b(supply[\s-]+chain|operations[\s-]+management|scm)\b/i, src: "/subjects/scm.jpg" },
  { pattern: /\b(e[\s-]*commerce|digital[\s-]+business|e[\s-]*com)\b/i, src: "/subjects/e-com.jpg" },
  { pattern: /\b(investment|portfolio|inv)\b/i, src: "/subjects/inv.jpg" },
  { pattern: /\b(entrepreneurship|innovation|ent)\b/i, src: "/subjects/ent.jpg" },
  { pattern: /\b(international[\s-]+business|international[\s-]+trade|ir)\b/i, src: "/subjects/ir.jpg" },
];

export function isSafeLocalImagePath(url) {
  return (
    typeof url === "string" &&
    url.startsWith("/") &&
    !url.startsWith("//") &&
    !url.includes("..")
  );
}

/**
 * Returns the bespoke 3D cover key ('pom' | 'fa' | 'mm' | 'e-com' | 'bl') or null.
 */
export function getBespokeCoverKey(subject) {
  if (!subject) return null;
  const hay = `${subject.slug || ""} ${subject.name || subject.title || ""}`;
  for (const matcher of BESPOKE_MATCHERS) {
    if (matcher.pattern.test(hay)) {
      return matcher.key;
    }
  }
  return null;
}

/**
 * Resolves cover artwork for a subject:
 * 1. Explicit safe coverImageUrl from API (http/https or local /subjects/...)
 * 2. Bespoke editorial cover (when preferBespoke is true)
 * 3. Matching local artwork in public/subjects/
 * Returns { src, isLocal } or null.
 */
export function resolveSubjectCoverImage(subject, { preferBespoke = false } = {}) {
  if (!subject) return null;

  if (isSafeHttpUrl(subject.coverImageUrl)) {
    return { src: subject.coverImageUrl, isLocal: false };
  }
  if (isSafeLocalImagePath(subject.coverImageUrl)) {
    return { src: subject.coverImageUrl, isLocal: true };
  }

  const hay = `${subject.slug || ""} ${subject.name || subject.title || ""}`;

  if (preferBespoke) {
    for (const matcher of BESPOKE_MATCHERS) {
      if (matcher.pattern.test(hay)) {
        return { src: matcher.cover, isLocal: true };
      }
    }
  }

  for (const entry of LOCAL_SUBJECT_ARTWORK) {
    if (entry.pattern.test(hay)) {
      return { src: entry.src, isLocal: true };
    }
  }

  return null;
}
