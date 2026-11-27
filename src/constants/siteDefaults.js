// src/constants/siteDefaults.js
// Baseline default values from commit "Before connecting the API" (bde75d2).
// Used as fallbacks when GET /api/settings fails or values are unset.

import {
  DEFAULT_PAGE_FLAGS,
  DEFAULT_MAINTENANCE,
  DEFAULT_BANNER,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_NAVIGATION,
  DEFAULT_SEO_PAGES,
} from "./launch";

export {
  DEFAULT_PAGE_FLAGS,
  DEFAULT_MAINTENANCE,
  DEFAULT_BANNER,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_NAVIGATION,
  DEFAULT_SEO_PAGES,
};

export const DEFAULT_ANNOUNCEMENT = {
  enabled: true,
  text: "New: Sem 5 question papers added",
  linkUrl: "/past-questions?sem=5",
};

export const DEFAULT_CONTACT = {
  email: "bbaeasynotess@gmail.com",
  telegramUrl: "https://t.me/bbaeasynotes",
  whatsappUrl: null,
  facebookUrl: null,
  instagramUrl: "https://instagram.com",
  youtubeUrl: "https://youtube.com",
};

export const DEFAULT_FEATURE_FLAGS = {
  contactFormEnabled: true,
  requestFormEnabled: true,
  analyticsEnabled: true,
};

export const DEFAULT_SETTINGS = {
  announcement: DEFAULT_ANNOUNCEMENT,
  contact: DEFAULT_CONTACT,
  featureFlags: DEFAULT_FEATURE_FLAGS,
  pageFlags: DEFAULT_PAGE_FLAGS,
  maintenance: DEFAULT_MAINTENANCE,
  banner: DEFAULT_BANNER,
  homeSections: DEFAULT_HOME_SECTIONS,
  navigation: DEFAULT_NAVIGATION,
  seoPages: DEFAULT_SEO_PAGES,
};
