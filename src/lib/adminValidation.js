// src/lib/adminValidation.js
// Client-side validation matching backend Zod schemas in
// backend/src/middleware/schemas/admin.subject.schema.js & admin.unit.schema.js,
// plus shared helpers for slugifying, word count, and "[VERIFY" marker checks.

import { getAdminSubject, getAdminUnit } from "@/lib/adminApi";

export const SLUG_REGEX = /^[a-z0-9-]+$/;

/**
 * Generates a URL-safe slug (lowercase letters, digits, hyphens, max 80 chars)
 * from a subject name.
 */
export function slugifySubjectName(name) {
  if (typeof name !== "string") return "";
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/**
 * Counts words in Markdown text (strips basic Markdown syntax tokens).
 */
export function countWords(text) {
  if (typeof text !== "string" || !text.trim()) return 0;
  const cleaned = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|]/g, " ");
  const words = cleaned.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

/**
 * Counts occurrences of "[VERIFY" markers in unit Markdown content.
 */
export function countVerifyMarkers(content) {
  if (typeof content !== "string" || !content) return 0;
  return content.split("[VERIFY").length - 1;
}

/**
 * Checks whether a string is a valid http:// or https:// URL (max 500 chars).
 */
export function isValidAdminHttpUrl(raw) {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function parseOptionalIntField(raw, { label, min, max }) {
  const str = raw === null || raw === undefined ? "" : String(raw).trim();
  if (str === "") {
    return { value: null, error: null };
  }
  if (!/^-?\d+$/.test(str)) {
    return { value: null, error: `${label} must be a whole number.` };
  }
  const num = Number(str);
  if (!Number.isSafeInteger(num)) {
    return { value: null, error: `${label} must be a valid integer.` };
  }
  if (num < min) {
    return { value: null, error: `${label} must be at least ${min}.` };
  }
  if (num > max) {
    return { value: null, error: `${label} must be ${max} or fewer.` };
  }
  return { value: num, error: null };
}

/**
 * Validates subject form fields with the exact same rules as backend createSubjectSchema / updateSubjectSchema.
 * Returns { errors, payload }.
 */
export function validateSubjectForm(values) {
  const errors = {};

  // universityId (required positive integer)
  const uniStr = String(values.universityId ?? "").trim();
  let universityId = null;
  if (!uniStr || !/^[1-9]\d*$/.test(uniStr)) {
    errors.universityId = "Please select a university.";
  } else {
    universityId = Number(uniStr);
  }

  // semester (required integer 1..8)
  const semStr = String(values.semester ?? "").trim();
  let semester = null;
  if (!semStr || !/^[1-8]$/.test(semStr)) {
    errors.semester = "Semester must be an integer between 1 and 8.";
  } else {
    semester = Number(semStr);
  }

  // name (required trimmed 1..200)
  const name = String(values.name ?? "").trim();
  if (!name) {
    errors.name = "Subject name is required.";
  } else if (name.length > 200) {
    errors.name = "Subject name must be 200 characters or fewer.";
  }

  // slug (required trimmed 3..80, [a-z0-9-])
  const slug = String(values.slug ?? "").trim();
  if (!slug) {
    errors.slug = "Slug is required.";
  } else if (slug.length < 3) {
    errors.slug = "Slug must be at least 3 characters.";
  } else if (slug.length > 80) {
    errors.slug = "Slug must be 80 characters or fewer.";
  } else if (!SLUG_REGEX.test(slug)) {
    errors.slug = "Slug may only contain lowercase letters, digits, and hyphens.";
  }

  // courseCode (optional nullable, max 50)
  const courseCodeRaw = String(values.courseCode ?? "").trim();
  let courseCode = null;
  if (courseCodeRaw) {
    if (courseCodeRaw.length > 50) {
      errors.courseCode = "Course code must be 50 characters or fewer.";
    } else {
      courseCode = courseCodeRaw;
    }
  }

  // creditHours (optional nullable integer 1..20)
  const creditHoursParsed = parseOptionalIntField(values.creditHours, {
    label: "Credit hours",
    min: 1,
    max: 20,
  });
  if (creditHoursParsed.error) errors.creditHours = creditHoursParsed.error;

  // internalMarks (optional nullable integer 0..500)
  const internalMarksParsed = parseOptionalIntField(values.internalMarks, {
    label: "Internal marks",
    min: 0,
    max: 500,
  });
  if (internalMarksParsed.error) errors.internalMarks = internalMarksParsed.error;

  // boardMarks (optional nullable integer 0..500)
  const boardMarksParsed = parseOptionalIntField(values.boardMarks, {
    label: "Board marks",
    min: 0,
    max: 500,
  });
  if (boardMarksParsed.error) errors.boardMarks = boardMarksParsed.error;

  // domain (optional nullable, max 100)
  const domainRaw = String(values.domain ?? "").trim();
  let domain = null;
  if (domainRaw) {
    if (domainRaw.length > 100) {
      errors.domain = "Domain must be 100 characters or fewer.";
    } else {
      domain = domainRaw;
    }
  }

  // description (optional nullable, max 2000)
  const descriptionRaw = String(values.description ?? "").trim();
  let description = null;
  if (descriptionRaw) {
    if (descriptionRaw.length > 2000) {
      errors.description = "Description must be 2000 characters or fewer.";
    } else {
      description = descriptionRaw;
    }
  }

  // coverImageUrl (optional nullable valid http/https URL, max 500)
  const coverImageUrlRaw = String(values.coverImageUrl ?? "").trim();
  let coverImageUrl = null;
  if (coverImageUrlRaw) {
    if (coverImageUrlRaw.length > 500) {
      errors.coverImageUrl = "Cover image URL must be 500 characters or fewer.";
    } else if (!isValidAdminHttpUrl(coverImageUrlRaw)) {
      errors.coverImageUrl = "Cover image URL must start with http:// or https:// and be a valid URL.";
    } else {
      coverImageUrl = coverImageUrlRaw;
    }
  }

  const payload = {
    universityId,
    semester,
    name,
    slug,
    courseCode,
    creditHours: creditHoursParsed.value,
    internalMarks: internalMarksParsed.value,
    boardMarks: boardMarksParsed.value,
    domain,
    description,
    coverImageUrl,
    isPublished: Boolean(values.isPublished),
  };

  return { errors, payload };
}

/**
 * Validates unit form fields with the exact same rules as backend createUnitSchema / updateUnitSchema.
 * Note: `content` is preserved as-is (not trimmed), matching backend storage rules.
 */
export function validateUnitForm(values) {
  const errors = {};

  // unitNumber (required positive integer >= 1)
  const numStr = String(values.unitNumber ?? "").trim();
  let unitNumber = null;
  if (!numStr || !/^[1-9]\d*$/.test(numStr)) {
    errors.unitNumber = "Unit number must be a positive integer (1 or greater).";
  } else {
    const parsed = Number(numStr);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      errors.unitNumber = "Unit number must be a positive integer.";
    } else {
      unitNumber = parsed;
    }
  }

  // title (required trimmed 1..200)
  const title = String(values.title ?? "").trim();
  if (!title) {
    errors.title = "Unit title is required.";
  } else if (title.length > 200) {
    errors.title = "Unit title must be 200 characters or fewer.";
  }

  // summary (optional nullable trimmed, max 1000)
  const summaryRaw = String(values.summary ?? "").trim();
  let summary = null;
  if (summaryRaw) {
    if (summaryRaw.length > 1000) {
      errors.summary = "Summary must be 1000 characters or fewer.";
    } else {
      summary = summaryRaw;
    }
  }

  // content (required, non-blank, max 200000, NOT trimmed)
  const content = typeof values.content === "string" ? values.content : "";
  if (!content.trim()) {
    errors.content = "Unit Markdown content is required.";
  } else if (content.length > 200000) {
    errors.content = "Content must be 200,000 characters or fewer.";
  }

  let publishAt = undefined;
  if (values.publishAt !== undefined) {
    if (values.publishAt === null || values.publishAt === "") {
      publishAt = null;
    } else {
      const parsedDate = new Date(values.publishAt);
      if (isNaN(parsedDate.getTime())) {
        errors.publishAt = "Invalid scheduled publication date and time.";
      } else {
        publishAt = parsedDate.toISOString();
      }
    }
  }

  const payload = {
    unitNumber,
    title,
    summary,
    content,
    ...(values.isPublished !== undefined ? { isPublished: Boolean(values.isPublished) } : {}),
    ...(publishAt !== undefined ? { publishAt } : {}),
  };

  return { errors, payload };
}

/**
 * Loads all units of a subject and inspects their Markdown content for "[VERIFY" markers.
 * Used before publishing a subject so the admin receives a warning listing any unverified units.
 */
export async function inspectSubjectUnitsForVerify(subjectId) {
  const subjectRes = await getAdminSubject(subjectId);
  if (subjectRes.error || !subjectRes.data) {
    return {
      unitsWithVerify: [],
      error: subjectRes.error || "Could not inspect subject units.",
      status: subjectRes.status,
    };
  }

  const units = Array.isArray(subjectRes.data.units) ? subjectRes.data.units : [];
  if (units.length === 0) {
    return { unitsWithVerify: [], error: null, status: 200 };
  }

  const detailResults = await Promise.all(
    units.map(async (u) => {
      const res = await getAdminUnit(u.id);
      const content = res.data?.content || "";
      return {
        id: u.id,
        unitNumber: u.unitNumber,
        title: u.title,
        verifyCount: countVerifyMarkers(content),
        error: res.error,
      };
    })
  );

  const unitsWithVerify = detailResults
    .filter((item) => item.verifyCount > 0)
    .sort((a, b) => a.unitNumber - b.unitNumber);

  return {
    unitsWithVerify,
    error: null,
    status: 200,
  };
}

export const RESOURCE_TYPES = [
  { value: "syllabus", label: "Syllabus" },
  { value: "past_paper", label: "Past Paper" },
  { value: "model_paper", label: "Model Paper" },
  { value: "student_note", label: "Student Note" },
];

const ALLOWED_RESOURCE_TYPES = new Set(RESOURCE_TYPES.map((t) => t.value));

/**
 * Validates resource form fields with the exact same rules as backend
 * createResourceSchema / updateResourceSchema.
 */
export function validateResourceForm(values) {
  const errors = {};

  const type = String(values.type ?? "").trim();
  if (!ALLOWED_RESOURCE_TYPES.has(type)) {
    errors.type = "Please select a valid resource type.";
  }

  const title = String(values.title ?? "").trim();
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length < 3) {
    errors.title = "Title must be at least 3 characters.";
  } else if (title.length > 200) {
    errors.title = "Title must be 200 characters or fewer.";
  }

  const url = String(values.url ?? "").trim();
  if (!url) {
    errors.url = "URL is required.";
  } else if (url.length > 500) {
    errors.url = "URL must be 500 characters or fewer.";
  } else if (!isValidAdminHttpUrl(url)) {
    errors.url = "URL must start with http:// or https:// and be a valid URL.";
  }

  const yearParsed = parseOptionalIntField(values.year, {
    label: "Year",
    min: 1900,
    max: 2200,
  });
  if (yearParsed.error) errors.year = yearParsed.error;

  const sharedByRaw = String(values.sharedBy ?? "").trim();
  let sharedBy = null;
  if (sharedByRaw) {
    if (sharedByRaw.length > 100) {
      errors.sharedBy = "Shared by must be 100 characters or fewer.";
    } else {
      sharedBy = sharedByRaw;
    }
  }

  const payload = {
    type,
    title,
    url,
    year: yearParsed.value,
    sharedBy,
    isApproved: Boolean(values.isApproved),
  };

  return { errors, payload };
}

export const NOTICE_TYPES = [
  { value: "notice", label: "Notice" },
  { value: "story", label: "Story" },
];

const ALLOWED_NOTICE_TYPES = new Set(NOTICE_TYPES.map((t) => t.value));

/**
 * Validates notice form fields with the exact same rules as backend
 * createNoticeSchema / updateNoticeSchema.
 */
export function validateNoticeForm(values) {
  const errors = {};

  const title = String(values.title ?? "").trim();
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 200) {
    errors.title = "Title must be 200 characters or fewer.";
  }

  const bodyRaw = String(values.body ?? "").trim();
  let body = null;
  if (bodyRaw) {
    if (bodyRaw.length > 5000) {
      errors.body = "Body must be 5,000 characters or fewer.";
    } else {
      body = bodyRaw;
    }
  }

  const imageUrlRaw = String(values.imageUrl ?? "").trim();
  let imageUrl = null;
  if (imageUrlRaw) {
    if (imageUrlRaw.length > 500) {
      errors.imageUrl = "Image URL must be 500 characters or fewer.";
    } else if (!isValidAdminHttpUrl(imageUrlRaw)) {
      errors.imageUrl =
        "Image URL must start with http:// or https:// and be a valid URL.";
    } else {
      imageUrl = imageUrlRaw;
    }
  }

  const videoUrlRaw = String(values.videoUrl ?? "").trim();
  let videoUrl = null;
  if (videoUrlRaw) {
    if (videoUrlRaw.length > 500) {
      errors.videoUrl = "Video URL must be 500 characters or fewer.";
    } else if (!isValidAdminHttpUrl(videoUrlRaw)) {
      errors.videoUrl =
        "Video URL must start with http:// or https:// and be a valid URL.";
    } else {
      videoUrl = videoUrlRaw;
    }
  }

  const type = String(values.type ?? "notice").trim();
  if (!ALLOWED_NOTICE_TYPES.has(type)) {
    errors.type = 'Type must be "notice" or "story".';
  }

  const payload = {
    title,
    body,
    imageUrl,
    videoUrl,
    type,
    isPinned: Boolean(values.isPinned),
    isPublished: Boolean(values.isPublished),
  };

  return { errors, payload };
}
