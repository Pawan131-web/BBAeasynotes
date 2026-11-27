// src/constants/legacyCovers.js
// Maps subject slugs to their original bespoke 3D cover components
// for subjects whose names match the original four designs (see L1 report).

import CoverB from "@/components/books/covers/CoverB";
import CoverD from "@/components/books/covers/CoverD";

export const LEGACY_COVERS = {
  // Financial Accounting (Sem 2) matches Cover B exactly by name
  "tu-financial-accounting": CoverB,
  // E-Commerce (Sem 6) matches Cover D exactly by name
  "tu-e-commerce": CoverD,
};

export function getLegacyCover(slug) {
  if (!slug) return null;
  return LEGACY_COVERS[slug] || null;
}
