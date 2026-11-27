import React from "react";
import {
  CoverA,
  CoverB,
  CoverC,
  CoverD,
  CoverE,
  CoverF,
  CoverG,
  CoverH,
} from "@/components/books/covers";

/**
 * Registry mapping each template ID (A to H) to its component,
 * display name, and a one-line note on the subject discipline it suits.
 */
export const BOOK_COVER_TEMPLATES = {
  A: {
    id: "A",
    component: CoverA,
    name: "Cinematic Novel",
    note: "Warm literary cover with script accents and amber radial glow; suits core management and foundational theory.",
  },
  B: {
    id: "B",
    component: CoverB,
    name: "Double-Exposure Chrome",
    note: "High-contrast metallic chrome title with horizontal lens flare; suits quantitative finance, accounting, and economics.",
  },
  C: {
    id: "C",
    component: CoverC,
    name: "Editorial Classic Dark",
    note: "Nocturnal lapidary serif with star ornament and scholar quote; suits marketing, ethics, and strategic planning.",
  },
  D: {
    id: "D",
    component: CoverD,
    name: "Cyberpunk Telemetry HUD",
    note: "Vibrant yellow cover with vector radar crosshairs and telemetry data; suits IT, e-commerce, and database systems.",
  },
  E: {
    id: "E",
    component: CoverE,
    name: "Monumental Editorial Noir",
    note: "Pure obsidian black spine with top monumental Roman serif and cyan badge (inspired by Olivia Wilson's Space); suits Business Law and legal frameworks.",
  },
  F: {
    id: "F",
    component: CoverF,
    name: "Atmospheric Rainlit",
    note: "Backlit umbrella radiance in nocturnal rain with expressive brush script (inspired by Beautiful Lies); suits communication, psychology, and consumer behavior.",
  },
  G: {
    id: "G",
    component: CoverG,
    name: "Modern Glassmorphic Catalog",
    note: "Contemporary frosted acrylic container with carousel dots and pill action button (inspired by image copy 5); suits operations, services, and practical modern business.",
  },
  H: {
    id: "H",
    component: CoverH,
    name: "Minimal Emblem Crest",
    note: "Prestigious gold foil medallion with double hairline perimeter border; suits corporate governance, banking, and strategy.",
  },
};

/**
 * Returns the component class for a given style ID, falling back to CoverA if unknown.
 */
export function getCoverComponent(styleId) {
  if (!styleId) return CoverA;
  const key = String(styleId).trim().toUpperCase().replace(/^COVER/, "");
  return BOOK_COVER_TEMPLATES[key]?.component || CoverA;
}

/**
 * Helper to render a book cover template by ID, falling back to a default template if unknown.
 * Usage: getCover("B", { title: "Cost Accounting", semester: 3 })
 */
export function getCover(styleId, props = {}) {
  const Component = getCoverComponent(styleId);
  return <Component {...props} />;
}
