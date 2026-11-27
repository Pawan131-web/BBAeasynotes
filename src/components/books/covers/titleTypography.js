/**
 * Title typography and container-query scaling calculations for book covers.
 * Guarantees that no words break (word-break: normal, overflow-wrap: normal, hyphens: none, text-wrap: balance).
 */

export function extractSemesterNumber(semester) {
  if (typeof semester === 'number') return semester;
  const match = String(semester || '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 1;
}

export function formatSpacedSemester(semester) {
  const num = extractSemesterNumber(semester);
  return `S E M E S T E R   ${num}`;
}

export function splitT1Title(title) {
  const clean = (title || "").trim();
  const knownPrefixes = [
    "Principles of",
    "Fundamentals of",
    "Foundation of",
    "Introduction to",
    "Essentials of",
    "Seminar on",
    "Seminar in",
    "Management of",
    "Theory of"
  ];

  for (const p of knownPrefixes) {
    if (clean.toLowerCase().startsWith(p.toLowerCase())) {
      const rest = clean.slice(p.length).trim();
      return { prefix: p, main: rest };
    }
  }

  // If title has multiple words and is long, split first 1-2 words as lead-in
  const words = clean.split(/\s+/);
  if (words.length >= 4) {
    return {
      prefix: words.slice(0, 2).join(" "),
      main: words.slice(2).join(" ")
    };
  }

  return { prefix: "", main: clean };
}

export function computeTitleTypography(title, template = 'T3') {
  const clean = (title || '').trim();
  const words = clean.split(/\s+/);
  let maxWordLen = 0;
  for (const w of words) {
    const letters = w.replace(/[^a-zA-Z]/g, '');
    if (letters.length > maxWordLen) maxWordLen = letters.length;
  }
  const totalLen = clean.length;

  let charFactor = 0.62;
  let minCqw = 4.2;
  let maxCqw = 10.0;
  let defaultTracking = '0.15em';

  if (template === 'T2') {
    charFactor = 0.48;
    maxCqw = 11.5;
    minCqw = 5.2;
    defaultTracking = '0.06em';
  } else if (template === 'T5') {
    charFactor = 0.66;
    maxCqw = 9.2;
    minCqw = 4.5;
    defaultTracking = '0.04em';
  } else if (template === 'T4') {
    charFactor = 0.72;
    maxCqw = 9.5;
    minCqw = 4.2;
    defaultTracking = '0.22em';
  } else if (template === 'T1') {
    charFactor = 0.54;
    maxCqw = 10.5;
    minCqw = 4.6;
    defaultTracking = 'tight';
  } else if (template === 'T6') {
    charFactor = 0.64;
    maxCqw = 9.8;
    minCqw = 4.4;
    defaultTracking = '0.18em';
  }

  // Constraint: Longest word must fit on a single line within available container width (~76cqw)
  const maxFontForWord = 76 / (Math.max(1, maxWordLen) * charFactor);

  let fontForLength = 8.5;
  if (totalLen <= 12) fontForLength = maxCqw;
  else if (totalLen <= 22) fontForLength = maxCqw * 0.85;
  else if (totalLen <= 32) fontForLength = maxCqw * 0.72;
  else if (totalLen <= 42) fontForLength = maxCqw * 0.60;
  else fontForLength = maxCqw * 0.50;

  const finalCqw = Math.max(minCqw, Math.min(fontForLength, maxFontForWord));

  return {
    fontSize: `${finalCqw.toFixed(2)}cqw`,
    lineHeight: totalLen > 35 ? '1.05' : '1.0',
    wordBreak: 'normal',
    overflowWrap: 'normal',
    hyphens: 'none',
    textWrap: 'balance',
    letterSpacing: totalLen > 30 ? (template === 'T4' ? '0.12em' : '0.04em') : defaultTracking
  };
}
