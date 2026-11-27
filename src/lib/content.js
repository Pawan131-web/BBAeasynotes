// src/lib/content.js
// Safe merging of saved content blocks with built-in defaults.

import { getContent } from "@/lib/api";
import {
  DEFAULT_HERO_CONTENT,
  DEFAULT_STUDY_RESOURCES_CONTENT,
  DEFAULT_BBA_GLANCE_CONTENT,
  DEFAULT_BEFORE_YOU_START_CONTENT,
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_CTA_CONTENT,
  DEFAULT_PRACTICE_TESTS_CONTENT,
  DEFAULT_FOOTER_CONTENT,
  DEFAULT_BBA_INFO_CONTENT,
  CONTENT_DEFAULTS_MAP,
} from "@/constants/contentDefaults";

export { CONTENT_DEFAULTS_MAP };

function isObject(val) {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

/**
 * Merges a saved block value with its default.
 * Falls back to default values for missing or invalid fields.
 */
export function mergeContentBlock(key, saved) {
  const normKey = key.replace(/^content\./, "");
  const def = CONTENT_DEFAULTS_MAP[normKey] || CONTENT_DEFAULTS_MAP[key] || {};

  if (!isObject(saved)) {
    return def;
  }

  const merged = { ...def };

  for (const field of Object.keys(def)) {
    const savedVal = saved[field];
    const defVal = def[field];

    if (savedVal === undefined || savedVal === null) {
      merged[field] = defVal;
    } else if (Array.isArray(defVal)) {
      if (Array.isArray(savedVal) && savedVal.length > 0) {
        merged[field] = savedVal;
      } else {
        merged[field] = defVal;
      }
    } else if (isObject(defVal)) {
      if (isObject(savedVal)) {
        merged[field] = { ...defVal, ...savedVal };
      } else {
        merged[field] = defVal;
      }
    } else if (typeof defVal === "string") {
      if (typeof savedVal === "string" && savedVal.trim().length > 0) {
        merged[field] = savedVal;
      } else {
        merged[field] = defVal;
      }
    } else if (typeof defVal === "boolean") {
      merged[field] = typeof savedVal === "boolean" ? savedVal : defVal;
    } else {
      merged[field] = savedVal !== undefined ? savedVal : defVal;
    }
  }

  return merged;
}

/**
 * Returns all content blocks merged with defaults from a content API response map.
 */
export function getMergedContent(rawMap = {}) {
  const map = isObject(rawMap) ? rawMap : {};

  return {
    hero: mergeContentBlock("hero", map["content.hero"] || map.hero),
    studyResources: mergeContentBlock("studyResources", map["content.studyResources"] || map.studyResources),
    bbaGlance: mergeContentBlock("bbaGlance", map["content.bbaGlance"] || map.bbaGlance),
    beforeYouStart: mergeContentBlock("beforeYouStart", map["content.beforeYouStart"] || map.beforeYouStart),
    about: mergeContentBlock("about", map["content.about"] || map.about),
    cta: mergeContentBlock("cta", map["content.cta"] || map.cta),
    practiceTests: mergeContentBlock("practiceTests", map["content.practiceTests"] || map.practiceTests),
    footer: mergeContentBlock("footer", map["content.footer"] || map.footer),
    bbaInfo: mergeContentBlock("bbaInfo", map["content.bbaInfo"] || map.bbaInfo),
  };
}

/**
 * Fetches content from the backend (cached 60s) and returns all blocks merged with defaults.
 * Never throws.
 */
export async function getResolvedContent() {
  try {
    const res = await getContent();
    return getMergedContent(res?.data || {});
  } catch {
    return getMergedContent({});
  }
}
