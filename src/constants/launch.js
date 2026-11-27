// src/constants/launch.js
// Safe baseline launch configuration and defaults for public site wiring.
// Used as fallbacks when GET /api/settings fails, ensuring the site is never closed.

export const DEFAULT_PAGE_FLAGS = {
  community: true,
  support: false,
  results: true,
  noticeBoard: true,
};

export const DEFAULT_MAINTENANCE = {
  enabled: false,
  message: "We are currently updating BBA Easy Notes. Please check back shortly.",
  eta: null,
};

export const DEFAULT_BANNER = {
  enabled: false,
  text: "",
  linkUrl: null,
  tone: "info",
};

export const DEFAULT_HOME_SECTIONS = {
  items: [
    { id: "hero", visible: true, order: 1 },
    { id: "universities", visible: true, order: 2 },
    { id: "studyResources", visible: true, order: 3 },
    { id: "noticeBoard", visible: true, order: 4 },
    { id: "practiceTests", visible: true, order: 5 },
    { id: "bbaGlance", visible: true, order: 6 },
    { id: "beforeYouStart", visible: true, order: 7 },
    { id: "about", visible: true, order: 8 },
    { id: "cta", visible: false, order: 9 },
  ],
};

export const DEFAULT_NAVIGATION = {
  hidden: [],
};

export const DEFAULT_SEO_PAGES = {
  pages: [],
};
