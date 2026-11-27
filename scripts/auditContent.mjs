import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import { fileURLToPath } from 'node:url';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeSanitize from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import rehypeKatex from 'rehype-katex';
import { VFile } from 'vfile';
import sharp from 'sharp';

// Resolve project directories
const __filename = fileURLToPath(import.meta.url);
const scriptsDir = path.dirname(__filename);
const frontendDir = path.resolve(scriptsDir, '..');
const projectRoot = path.resolve(frontendDir, '..');
const publicDir = path.join(frontendDir, 'public');
const srcDir = path.join(frontendDir, 'src');
const contentDir = path.join(projectRoot, 'content');
const reportPath = path.join(contentDir, 'audit-report.md');

// Configuration
const API_BASE = process.env.API_URL || 'http://localhost:4000/api';
const SITE_BASE = process.env.SITE_URL || 'http://localhost:3000';
const CONCURRENCY = 5;
const TIMEOUT_MS = 10000;
const CHECK_EXTERNAL = process.argv.includes('--check-external');

// Concurrency limiter (max 5 parallel requests)
function createLimiter(concurrency = 5) {
  let active = 0;
  const queue = [];

  const next = () => {
    if (active < concurrency && queue.length > 0) {
      active++;
      const { fn, resolve, reject } = queue.shift();
      fn()
        .then(resolve, reject)
        .finally(() => {
          active--;
          next();
        });
    }
  };

  return (fn) =>
    new Promise((resolve, reject) => {
      queue.push({ fn, resolve, reject });
      next();
    });
}

const limiter = createLimiter(CONCURRENCY);

// Loopback IP rotator for local backend to prevent hitting Express IP rate limit
let loopbackIpIndex = 2;

function rawHttpRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const isLocalBackend =
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') &&
      parsed.port === '4000';

    // Bind distinct loopback IP for backend calls (127.0.0.2 to 127.0.0.11)
    const localAddress = isLocalBackend
      ? `127.0.0.${(loopbackIpIndex++ % 10) + 2}`
      : undefined;

    const protocol = parsed.protocol === 'https:' ? https : http;
    const reqOptions = {
      protocol: parsed.protocol,
      hostname: isLocalBackend ? '127.0.0.1' : parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method: options.method || 'GET',
      headers: {
        Host: parsed.host,
        ...(options.headers || {}),
      },
      localAddress,
      timeout: TIMEOUT_MS,
    };

    const req = protocol.request(reqOptions, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const bodyBuffer = Buffer.concat(chunks);
        const bodyText = bodyBuffer.toString('utf8');
        resolve({
          ok: res.statusCode >= 200 && res.statusCode < 300,
          status: res.statusCode,
          statusText: res.statusMessage,
          headers: {
            get: (name) => {
              const val = res.headers[name.toLowerCase()];
              return Array.isArray(val) ? val.join(', ') : val || null;
            },
          },
          text: async () => bodyText,
          json: async () => JSON.parse(bodyText),
        });
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`Request timed out after ${TIMEOUT_MS}ms`));
    });

    req.end();
  });
}

async function safeFetch(url, options = {}, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await rawHttpRequest(url, options);
    if (res.status === 429 && attempt < retries) {
      // If a bucket was briefly saturated, switch IP and retry
      await new Promise((r) => setTimeout(r, 200));
      continue;
    }
    return res;
  }
}

function fetchLimited(url, options = {}) {
  return limiter(() => safeFetch(url, options));
}

// Audit state
const CHECKS = {
  SUBJECTS_AND_UNITS: 'SUBJECTS AND UNITS',
  OUTLINE_VS_NOTES: 'OUTLINE VERSUS NOTES',
  LIBRARY: 'LIBRARY',
  COVERS: 'COVERS',
  PAPERS: 'PAPERS',
  RESOURCES: 'RESOURCES',
  SITE_PAGES: 'SITE PAGES',
};

const counts = {};
for (const key of Object.values(CHECKS)) {
  counts[key] = { pass: 0, warn: 0, error: 0 };
}

const problems = [];

function recordPass(checkName) {
  counts[checkName].pass++;
}

function recordWarn(checkName, target, reason) {
  counts[checkName].warn++;
  problems.push({ level: 'WARN', check: checkName, target, reason });
}

function recordError(checkName, target, reason) {
  counts[checkName].error++;
  problems.push({ level: 'ERROR', check: checkName, target, reason });
}

// Custom Markdown Auditor
async function auditUnitMarkdown(content, targetUrl, unitLabel) {
  if (typeof content !== 'string' || !content.trim()) {
    recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: content is empty`);
    return;
  }

  const trimmed = content.trim();
  if (trimmed.length < 1500) {
    recordWarn(
      CHECKS.SUBJECTS_AND_UNITS,
      targetUrl,
      `${unitLabel}: content is under 1,500 characters (${trimmed.length} chars)`
    );
  } else {
    recordPass(CHECKS.SUBJECTS_AND_UNITS);
  }

  // Check for [VERIFY markers line by line
  const lines = content.split(/\r?\n/);
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (/\[VERIFY/i.test(line)) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${idx + 1} contains [VERIFY marker`);
    }
  }

  // Set up Reader unified pipeline
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeSlug)
    .use(rehypeKatex, { throwOnError: true });

  const vfile = new VFile(content);
  let mdast = null;
  let hast = null;

  try {
    mdast = processor.parse(vfile);
  } catch (err) {
    const line = err.line || err.position?.start?.line || 1;
    recordError(
      CHECKS.SUBJECTS_AND_UNITS,
      targetUrl,
      `${unitLabel}: Markdown parse error at line ${line}: ${err.message}`
    );
    return;
  }

  try {
    hast = await processor.run(mdast, vfile);
  } catch (err) {
    const line = err.line || err.position?.start?.line || 1;
    recordError(
      CHECKS.SUBJECTS_AND_UNITS,
      targetUrl,
      `${unitLabel}: KaTeX/rehype pipeline error at line ${line}: ${err.message}`
    );
  }

  // Check messages collected by vfile (KaTeX parse errors reported during run)
  for (const msg of vfile.messages) {
    const line = msg.line || msg.place?.start?.line || msg.position?.start?.line || 1;
    const causeMsg = msg.cause?.message || msg.reason || msg.message;
    recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: KaTeX error at line ${line}: ${causeMsg}`);
  }

  // Check unique heading IDs in hast and mdast
  if (hast) {
    const seenHeadingIds = new Map();
    function walkHastHeadings(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element' && /^h[1-6]$/i.test(node.tagName)) {
        const id = node.properties?.id;
        const line = node.position?.start?.line || '?';
        if (!id) {
          recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: heading <${node.tagName}> has no id`);
        } else if (seenHeadingIds.has(id)) {
          recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: duplicate heading id "${id}"`);
        } else {
          seenHeadingIds.set(id, line);
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) walkHastHeadings(child);
      }
    }
    walkHastHeadings(hast);
  }

  // Check table column counts consistency in mdast
  if (mdast) {
    function walkTables(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'table') {
        const rows = (node.children || []).filter((c) => c.type === 'tableRow');
        if (rows.length > 0) {
          const expectedCols = (rows[0].children || []).length;
          for (let r = 0; r < rows.length; r++) {
            const cols = (rows[r].children || []).length;
            const line = rows[r].position?.start?.line || '?';
            if (cols !== expectedCols) {
              recordError(
                CHECKS.SUBJECTS_AND_UNITS,
                targetUrl,
                `${unitLabel}: line ${line}: table row ${r + 1} has ${cols} columns, expected ${expectedCols}`
              );
            }
          }
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) walkTables(child);
      }
    }
    walkTables(mdast);
  }

  // Check that no raw HTML or script text survives in hast
  if (hast) {
    function walkHastScripts(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element' && (node.tagName === 'script' || node.tagName === 'style')) {
        recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: raw <${node.tagName}> survived sanitization`);
      }
      if (node.type === 'text' && typeof node.value === 'string') {
        if (/<script[\s>]/i.test(node.value)) {
          recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: raw script tag text survived sanitization`);
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) walkHastScripts(child);
      }
    }
    walkHastScripts(hast);
  }

  // Check every image in mdast
  if (mdast) {
    function walkImages(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'image') {
        const line = node.position?.start?.line || '?';
        const src = (node.url || '').trim();
        const alt = (node.alt || '').trim();

        if (!alt) {
          recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: image has empty alt text (${src})`);
        } else {
          recordPass(CHECKS.SUBJECTS_AND_UNITS);
        }

        if (!src.startsWith('/notes-media/')) {
          recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: image src does not start with /notes-media/ (${src})`);
        } else {
          recordPass(CHECKS.SUBJECTS_AND_UNITS);
          const relPath = src.split(/[?#]/)[0].replace(/^\//, '');
          const filePath = path.join(publicDir, relPath);

          if (!fs.existsSync(filePath)) {
            recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: image file missing at ${src}`);
          } else {
            recordPass(CHECKS.SUBJECTS_AND_UNITS);
            const stat = fs.statSync(filePath);
            if (stat.size > 30 * 1024) {
              recordError(
                CHECKS.SUBJECTS_AND_UNITS,
                targetUrl,
                `${unitLabel}: line ${line}: image "${src}" exceeds 30 KB (${(stat.size / 1024).toFixed(1)} KB)`
              );
            } else {
              recordPass(CHECKS.SUBJECTS_AND_UNITS);
            }

            try {
              const svgContent = fs.readFileSync(filePath, 'utf8');
              if (!svgContent.includes('<svg')) {
                recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: image "${src}" is not an SVG`);
              } else if (!/viewBox\s*=/i.test(svgContent)) {
                recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: SVG "${src}" is missing viewBox`);
              } else {
                recordPass(CHECKS.SUBJECTS_AND_UNITS);
              }

              if (/<script[\s>]/i.test(svgContent)) {
                recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: SVG "${src}" contains <script> tag`);
              }
              if (/(?:href|xlink:href)\s*=\s*["']https?:\/\//i.test(svgContent)) {
                recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: SVG "${src}" contains external URL reference`);
              }
            } catch (e) {
              recordError(CHECKS.SUBJECTS_AND_UNITS, targetUrl, `${unitLabel}: line ${line}: error reading SVG "${src}": ${e.message}`);
            }
          }
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) walkImages(child);
      }
    }
    walkImages(mdast);
  }
}

// -----------------------------------------------------------------------------
// MAIN AUDIT RUNNER
// -----------------------------------------------------------------------------
async function runAudit() {
  console.log('Starting BBA Easy Notes Content Audit...\n');

  // ---------------------------------------------------------------------------
  // 1. SUBJECTS AND UNITS
  // ---------------------------------------------------------------------------
  console.log('Auditing SUBJECTS AND UNITS...');
  const allSubjects = [];
  let page = 1;
  const limit = 20;
  let metaTotal = 0;
  let totalPageCountSum = 0;

  while (true) {
    const url = `${API_BASE}/subjects?page=${page}&limit=${limit}`;
    let res;
    try {
      res = await fetchLimited(url);
    } catch (e) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, url, `Failed to fetch subjects page ${page}: ${e.message}`);
      break;
    }

    if (!res.ok) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, url, `GET /api/subjects returned status ${res.status}`);
      break;
    }

    const body = await res.json();
    const data = body.data || [];
    metaTotal = body.meta?.total || metaTotal;
    totalPageCountSum += data.length;
    allSubjects.push(...data);

    if (data.length === 0 || allSubjects.length >= metaTotal) {
      break;
    }
    page++;
  }

  if (totalPageCountSum === metaTotal && metaTotal > 0) {
    recordPass(CHECKS.SUBJECTS_AND_UNITS);
  } else {
    recordError(
      CHECKS.SUBJECTS_AND_UNITS,
      `${API_BASE}/subjects`,
      `Sum of pages (${totalPageCountSum}) does not equal meta.total (${metaTotal})`
    );
  }

  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  // Audit each subject and its units
  const subjectUnitTasks = allSubjects.map((subject) => async () => {
    // Subject validation
    const subUrl = `${API_BASE}/subjects/${subject.slug}`;
    if (!slugRegex.test(subject.slug || '')) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, subUrl, `Invalid subject slug pattern: "${subject.slug}"`);
    } else {
      recordPass(CHECKS.SUBJECTS_AND_UNITS);
    }

    if (typeof subject.name !== 'string' || !subject.name.trim()) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, subUrl, `Subject has empty or missing name: "${subject.slug}"`);
    } else {
      recordPass(CHECKS.SUBJECTS_AND_UNITS);
    }

    if (!Number.isInteger(subject.semester) || subject.semester < 1 || subject.semester > 8) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, subUrl, `Subject "${subject.slug}" semester is ${subject.semester} (expected 1 to 8)`);
    } else {
      recordPass(CHECKS.SUBJECTS_AND_UNITS);
    }

    // Public site page /notes/<slug> returns 200
    const notesPageUrl = `${SITE_BASE}/notes/${subject.slug}`;
    try {
      const pageRes = await fetchLimited(notesPageUrl);
      if (pageRes.status === 200) {
        recordPass(CHECKS.SUBJECTS_AND_UNITS);
      } else {
        recordError(CHECKS.SUBJECTS_AND_UNITS, notesPageUrl, `/notes/${subject.slug} returned status ${pageRes.status}`);
      }
    } catch (e) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, notesPageUrl, `Failed to load /notes/${subject.slug}: ${e.message}`);
    }

    // Fetch subject detail to get full unit list and outline
    let detailRes;
    try {
      detailRes = await fetchLimited(subUrl);
    } catch (e) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, subUrl, `Failed to fetch subject detail: ${e.message}`);
      return;
    }

    if (!detailRes.ok) {
      recordError(CHECKS.SUBJECTS_AND_UNITS, subUrl, `GET returned status ${detailRes.status}`);
      return;
    }

    const detailBody = await detailRes.json();
    const subData = detailBody.data || detailBody;
    subject.fullDetail = subData;
    const units = subData.units || [];

    // Sort units ascending by unitNumber
    const sortedUnits = [...units].sort((a, b) => a.unitNumber - b.unitNumber);

    for (let i = 0; i < sortedUnits.length; i++) {
      const u = sortedUnits[i];
      const unitNum = u.unitNumber;
      const unitUrl = `${API_BASE}/subjects/${subject.slug}/units/${unitNum}`;
      const unitLabel = `${subject.slug} Unit ${unitNum}`;

      // Check unit consistency with neighbors
      let unitDetail;
      try {
        const uRes = await fetchLimited(unitUrl);
        if (uRes.ok) {
          const uBody = await uRes.json();
          unitDetail = uBody.data || uBody;
        } else {
          recordError(CHECKS.SUBJECTS_AND_UNITS, unitUrl, `${unitLabel}: GET returned status ${uRes.status}`);
        }
      } catch (e) {
        recordError(CHECKS.SUBJECTS_AND_UNITS, unitUrl, `${unitLabel}: fetch error: ${e.message}`);
      }

      if (unitDetail) {
        const expectedPrev = i === 0 ? null : sortedUnits[i - 1].unitNumber;
        const expectedNext = i === sortedUnits.length - 1 ? null : sortedUnits[i + 1].unitNumber;

        if (unitDetail.previousUnitNumber !== expectedPrev) {
          recordError(
            CHECKS.SUBJECTS_AND_UNITS,
            unitUrl,
            `${unitLabel}: previousUnitNumber is ${unitDetail.previousUnitNumber}, expected ${expectedPrev}`
          );
        } else {
          recordPass(CHECKS.SUBJECTS_AND_UNITS);
        }

        if (unitDetail.nextUnitNumber !== expectedNext) {
          recordError(
            CHECKS.SUBJECTS_AND_UNITS,
            unitUrl,
            `${unitLabel}: nextUnitNumber is ${unitDetail.nextUnitNumber}, expected ${expectedNext}`
          );
        } else {
          recordPass(CHECKS.SUBJECTS_AND_UNITS);
        }

        // Audit unit markdown content
        await auditUnitMarkdown(unitDetail.content, unitUrl, unitLabel);
      }

      // Public site reader /notes/<slug>/read?unit=<n> returns 200 and not "being prepared"
      const readUrl = `${SITE_BASE}/notes/${subject.slug}/read?unit=${unitNum}`;
      try {
        const readRes = await fetchLimited(readUrl);
        if (readRes.status !== 200) {
          recordError(CHECKS.SUBJECTS_AND_UNITS, readUrl, `${unitLabel}: reader returned status ${readRes.status}`);
        } else {
          recordPass(CHECKS.SUBJECTS_AND_UNITS);
          const readHtml = await readRes.text();
          if (readHtml.toLowerCase().includes('being prepared')) {
            recordError(CHECKS.SUBJECTS_AND_UNITS, readUrl, `${unitLabel}: reader page contains text "being prepared"`);
          } else {
            recordPass(CHECKS.SUBJECTS_AND_UNITS);
          }
        }
      } catch (e) {
        recordError(CHECKS.SUBJECTS_AND_UNITS, readUrl, `${unitLabel}: failed to fetch reader page: ${e.message}`);
      }
    }
  });

  await Promise.all(subjectUnitTasks.map((t) => t()));

  // ---------------------------------------------------------------------------
  // 2. OUTLINE VERSUS NOTES
  // ---------------------------------------------------------------------------
  console.log('Auditing OUTLINE VERSUS NOTES...');
  for (const s of allSubjects) {
    const detail = s.fullDetail || {};
    const outline = detail.outline || [];
    const units = detail.units || [];
    const desc = detail.description ? detail.description.trim() : '';

    if (units.length > 0 && !desc) {
      recordWarn(
        CHECKS.OUTLINE_VS_NOTES,
        `${API_BASE}/subjects/${s.slug}`,
        `Subject has ${units.length} published units but empty description/overview`
      );
    } else {
      recordPass(CHECKS.OUTLINE_VS_NOTES);
    }

    const unitNums = new Set(units.map((u) => u.unitNumber));
    const outlineNums = new Set(outline.map((o) => o.unitNumber));

    for (const o of outline) {
      if (!unitNums.has(o.unitNumber)) {
        recordWarn(
          CHECKS.OUTLINE_VS_NOTES,
          `${API_BASE}/subjects/${s.slug}`,
          `Outline Unit ${o.unitNumber} (${o.title || 'Untitled'}) has no published notes`
        );
      } else {
        recordPass(CHECKS.OUTLINE_VS_NOTES);
      }
    }

    for (const u of units) {
      if (!outlineNums.has(u.unitNumber)) {
        recordWarn(
          CHECKS.OUTLINE_VS_NOTES,
          `${API_BASE}/subjects/${s.slug}`,
          `Published Unit ${u.unitNumber} (${u.title || 'Untitled'}) is not in the syllabus outline`
        );
      } else {
        recordPass(CHECKS.OUTLINE_VS_NOTES);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. LIBRARY
  // ---------------------------------------------------------------------------
  console.log('Auditing LIBRARY...');
  let universities = [];
  const universitiesPath = path.join(srcDir, 'constants', 'universities.js');
  if (fs.existsSync(universitiesPath)) {
    const code = fs.readFileSync(universitiesPath, 'utf8');
    const m = code.match(/export\s+const\s+UNIVERSITIES\s*=\s*(\[[\s\S]*?\n\];)/);
    if (m) {
      try {
        universities = new Function('return ' + m[1])();
      } catch (e) {
        recordWarn(CHECKS.LIBRARY, universitiesPath, `Could not parse universities.js: ${e.message}`);
      }
    }
  }

  let domains = [];
  const domainsPath = path.join(srcDir, 'constants', 'domains.js');
  if (fs.existsSync(domainsPath)) {
    const code = fs.readFileSync(domainsPath, 'utf8');
    const m = code.match(/export\s+const\s+SUBJECT_DOMAINS\s*=\s*(\[[\s\S]*?\n\];)/);
    if (m) {
      try {
        domains = new Function('return ' + m[1])();
      } catch (e) {
        recordWarn(CHECKS.LIBRARY, domainsPath, `Could not parse domains.js: ${e.message}`);
      }
    }
  }

  // Check each university filter
  for (const uni of universities) {
    const url = `${API_BASE}/subjects?university=${encodeURIComponent(uni.slug)}`;
    try {
      const res = await fetchLimited(url);
      if (res.ok) {
        const body = await res.json();
        const data = body.data || [];
        const invalid = data.filter((s) => s.university?.slug !== uni.slug);
        if (invalid.length > 0) {
          recordError(CHECKS.LIBRARY, url, `Results contain subjects not belonging to university "${uni.slug}"`);
        } else {
          recordPass(CHECKS.LIBRARY);
        }
      } else {
        recordError(CHECKS.LIBRARY, url, `Filter request returned status ${res.status}`);
      }
    } catch (e) {
      recordError(CHECKS.LIBRARY, url, `University filter error: ${e.message}`);
    }
  }

  // Check each semester 1 to 8 filter
  for (let sem = 1; sem <= 8; sem++) {
    const url = `${API_BASE}/subjects?semester=${sem}`;
    try {
      const res = await fetchLimited(url);
      if (res.ok) {
        const body = await res.json();
        const data = body.data || [];
        const invalid = data.filter((s) => s.semester !== sem);
        if (invalid.length > 0) {
          recordError(CHECKS.LIBRARY, url, `Results contain subjects not belonging to semester ${sem}`);
        } else {
          recordPass(CHECKS.LIBRARY);
        }
      } else {
        recordError(CHECKS.LIBRARY, url, `Filter request returned status ${res.status}`);
      }
    } catch (e) {
      recordError(CHECKS.LIBRARY, url, `Semester filter error: ${e.message}`);
    }
  }

  // Check each domain filter
  for (const dom of domains) {
    const url = `${API_BASE}/subjects?domain=${encodeURIComponent(dom)}`;
    try {
      const res = await fetchLimited(url);
      if (res.ok) {
        const body = await res.json();
        const data = body.data || [];
        const invalid = data.filter((s) => s.domain !== dom);
        if (invalid.length > 0) {
          recordError(CHECKS.LIBRARY, url, `Results contain subjects not belonging to domain "${dom}"`);
        } else {
          recordPass(CHECKS.LIBRARY);
        }
      } else {
        recordError(CHECKS.LIBRARY, url, `Filter request returned status ${res.status}`);
      }
    } catch (e) {
      recordError(CHECKS.LIBRARY, url, `Domain filter error: ${e.message}`);
    }
  }

  // Check sort=recommended: semester ascending, then sortOrder ascending
  const sortUrl = `${API_BASE}/subjects?sort=recommended&limit=50`;
  try {
    const sortRes = await fetchLimited(sortUrl);
    if (sortRes.ok) {
      const body = await sortRes.json();
      const list = body.data || [];
      let sortOk = true;
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i];
        const b = list[i + 1];
        if (a.semester > b.semester || (a.semester === b.semester && a.sortOrder > b.sortOrder)) {
          sortOk = false;
          recordError(
            CHECKS.LIBRARY,
            sortUrl,
            `Sort order mismatch: "${a.name}" (sem ${a.semester}, order ${a.sortOrder}) before "${b.name}" (sem ${b.semester}, order ${b.sortOrder})`
          );
          break;
        }
      }
      if (sortOk) recordPass(CHECKS.LIBRARY);
    } else {
      recordError(CHECKS.LIBRARY, sortUrl, `Sort query returned status ${sortRes.status}`);
    }
  } catch (e) {
    recordError(CHECKS.LIBRARY, sortUrl, `Sort query failed: ${e.message}`);
  }

  // Check page 2 does not repeat page 1
  const p1Url = `${API_BASE}/subjects?page=1&limit=20`;
  const p2Url = `${API_BASE}/subjects?page=2&limit=20`;
  try {
    const [p1Res, p2Res] = await Promise.all([fetchLimited(p1Url), fetchLimited(p2Url)]);
    if (p1Res.ok && p2Res.ok) {
      const p1Data = (await p1Res.json()).data || [];
      const p2Data = (await p2Res.json()).data || [];
      const p1Ids = new Set(p1Data.map((s) => s.id));
      const repeated = p2Data.filter((s) => p1Ids.has(s.id));
      if (repeated.length > 0) {
        recordError(
          CHECKS.LIBRARY,
          p2Url,
          `Page 2 repeats ${repeated.length} items from page 1: ${repeated.map((r) => r.slug).join(', ')}`
        );
      } else {
        recordPass(CHECKS.LIBRARY);
      }
    }
  } catch (e) {
    recordError(CHECKS.LIBRARY, p2Url, `Pagination test error: ${e.message}`);
  }

  // Search for three real subject names
  const realSubjectNames = allSubjects.slice(0, 3).map((s) => s.name).filter(Boolean);
  for (const name of realSubjectNames) {
    const searchUrl = `${API_BASE}/subjects?search=${encodeURIComponent(name)}`;
    try {
      const searchRes = await fetchLimited(searchUrl);
      if (searchRes.ok) {
        const sBody = await searchRes.json();
        const results = sBody.data || [];
        const found = results.some((item) => item.name.toLowerCase() === name.toLowerCase());
        if (found) {
          recordPass(CHECKS.LIBRARY);
        } else {
          recordError(CHECKS.LIBRARY, searchUrl, `Search for "${name}" did not return the subject`);
        }
      } else {
        recordError(CHECKS.LIBRARY, searchUrl, `Search query returned status ${searchRes.status}`);
      }
    } catch (e) {
      recordError(CHECKS.LIBRARY, searchUrl, `Search error for "${name}": ${e.message}`);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. COVERS
  // ---------------------------------------------------------------------------
  console.log('Auditing COVERS...');
  let coverSelection = {};
  const coverSelectionPath = path.join(srcDir, 'constants', 'bookCoverSelection.js');
  if (fs.existsSync(coverSelectionPath)) {
    const selectionCode = fs.readFileSync(coverSelectionPath, 'utf8');
    const m = selectionCode.match(/export\s+const\s+BOOK_COVER_SELECTION\s*=\s*(\{[\s\S]*?\n\};)/);
    if (m) {
      try {
        coverSelection = new Function('return ' + m[1])();
      } catch (e) {
        recordWarn(CHECKS.COVERS, coverSelectionPath, `Could not parse BOOK_COVER_SELECTION: ${e.message}`);
      }
    }
  }

  let countImageCovers = 0;
  let countFallbackCovers = 0;

  for (const subject of allSubjects) {
    const config = coverSelection[subject.slug];
    const isBrandFallback = !config || config.isFallbackT6 || !config.image;

    if (isBrandFallback) {
      countFallbackCovers++;
      recordPass(CHECKS.COVERS);
    } else {
      countImageCovers++;
      const imgRel = config.image.replace(/^\//, '');
      const imgPath = path.join(publicDir, imgRel);

      if (!fs.existsSync(imgPath)) {
        recordError(CHECKS.COVERS, config.image, `Subject "${subject.slug}" cover image missing at ${imgPath}`);
      } else {
        recordPass(CHECKS.COVERS);
        const stat = fs.statSync(imgPath);
        if (stat.size > 250 * 1024) {
          recordError(
            CHECKS.COVERS,
            config.image,
            `Subject "${subject.slug}" cover image exceeds 250 KB (${(stat.size / 1024).toFixed(1)} KB)`
          );
        } else {
          recordPass(CHECKS.COVERS);
        }

        try {
          const meta = await sharp(imgPath).metadata();
          if (meta.width > meta.height) {
            recordError(
              CHECKS.COVERS,
              config.image,
              `Subject "${subject.slug}" cover image is wider than tall (${meta.width}x${meta.height})`
            );
          } else {
            recordPass(CHECKS.COVERS);
          }
        } catch (e) {
          recordError(CHECKS.COVERS, config.image, `Error reading cover image "${imgPath}": ${e.message}`);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. PAPERS
  // ---------------------------------------------------------------------------
  console.log('Auditing PAPERS...');
  const manifestPath = path.join(srcDir, 'data', 'papers.manifest.json');
  let papersManifest = { universities: {} };
  if (fs.existsSync(manifestPath)) {
    try {
      papersManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      recordPass(CHECKS.PAPERS);
    } catch (e) {
      recordError(CHECKS.PAPERS, manifestPath, `Failed to parse papers.manifest.json: ${e.message}`);
    }
  } else {
    recordError(CHECKS.PAPERS, manifestPath, 'papers.manifest.json not found');
  }

  const seenPaperIds = new Set();
  const papersTotals = {};
  const paperFirstPageImages = [];

  for (const [uniSlug, uniData] of Object.entries(papersManifest.universities || {})) {
    papersTotals[uniSlug] = {};
    for (const [semKey, catMap] of Object.entries(uniData.semesters || {})) {
      papersTotals[uniSlug][semKey] = {};

      // Check route /resources/past-questions/<university>/<semester> returns 200
      const pastQuestionRoute = `${SITE_BASE}/resources/past-questions/${uniSlug}/${semKey}`;
      try {
        const routeRes = await fetchLimited(pastQuestionRoute);
        if (routeRes.status === 200) {
          recordPass(CHECKS.PAPERS);
        } else {
          recordError(CHECKS.PAPERS, pastQuestionRoute, `Route returned status ${routeRes.status}`);
        }
      } catch (e) {
        recordError(CHECKS.PAPERS, pastQuestionRoute, `Failed to load route: ${e.message}`);
      }

      for (const [category, subjectsList] of Object.entries(catMap || {})) {
        papersTotals[uniSlug][semKey][category] = 0;

        for (const subj of subjectsList || []) {
          for (const paper of subj.papers || []) {
            papersTotals[uniSlug][semKey][category]++;

            // Paper label
            if (typeof paper.label !== 'string' || !paper.label.trim()) {
              recordError(CHECKS.PAPERS, paper.id || 'unknown', 'Paper is missing label');
            } else {
              recordPass(CHECKS.PAPERS);
            }

            // Duplicate ID check
            if (!paper.id) {
              recordError(CHECKS.PAPERS, 'manifest', 'Paper has no id');
            } else if (seenPaperIds.has(paper.id)) {
              recordError(CHECKS.PAPERS, paper.id, `Duplicate paper id: "${paper.id}"`);
            } else {
              seenPaperIds.add(paper.id);
              recordPass(CHECKS.PAPERS);
            }

            // Thumbnail existence
            if (paper.thumb) {
              const thumbPath = path.join(publicDir, paper.thumb.replace(/^\//, ''));
              if (!fs.existsSync(thumbPath)) {
                recordError(CHECKS.PAPERS, paper.thumb, `Thumbnail file missing at ${thumbPath}`);
              } else {
                recordPass(CHECKS.PAPERS);
              }
            }

            // Pages checks
            const pages = paper.pages || [];
            if (pages.length > 6) {
              recordWarn(CHECKS.PAPERS, paper.id, `Paper has ${pages.length} pages (more than 6 pages)`);
            }

            for (let pIdx = 0; pIdx < pages.length; pIdx++) {
              const pageItem = pages[pIdx];
              const pageSrc = pageItem.src || '';
              const pageRel = pageSrc.replace(/^\//, '');
              const pagePath = path.join(publicDir, pageRel);

              if (pIdx === 0 && pageSrc) {
                paperFirstPageImages.push({ id: paper.id, src: pageSrc });
              }

              if (!fs.existsSync(pagePath)) {
                recordError(CHECKS.PAPERS, pageSrc, `Page file missing: ${pagePath}`);
              } else {
                recordPass(CHECKS.PAPERS);
                const stat = fs.statSync(pagePath);
                if (stat.size > 300 * 1024) {
                  recordWarn(
                    CHECKS.PAPERS,
                    pageSrc,
                    `Page ${pIdx + 1} of paper "${paper.id}" exceeds 300 KB (${(stat.size / 1024).toFixed(1)} KB)`
                  );
                }

                if (pageItem.height && pageItem.width && pageItem.height <= pageItem.width) {
                  recordError(
                    CHECKS.PAPERS,
                    pageSrc,
                    `Page ${pIdx + 1} of paper "${paper.id}" is not portrait (${pageItem.width}x${pageItem.height})`
                  );
                } else {
                  recordPass(CHECKS.PAPERS);
                }
              }
            }
          }
        }
      }
    }
  }

  // HEAD first page image of each paper
  for (const item of paperFirstPageImages) {
    const headUrl = `${SITE_BASE}${item.src}`;
    try {
      const headRes = await fetchLimited(headUrl, { method: 'HEAD' });
      if (headRes.status === 200) {
        const ct = headRes.headers.get('content-type') || '';
        if (ct.startsWith('image/')) {
          recordPass(CHECKS.PAPERS);
        } else {
          recordError(CHECKS.PAPERS, headUrl, `First page image returned non-image content-type: "${ct}"`);
        }
      } else {
        recordError(CHECKS.PAPERS, headUrl, `HEAD returned status ${headRes.status}`);
      }
    } catch (e) {
      recordError(CHECKS.PAPERS, headUrl, `HEAD request failed: ${e.message}`);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. RESOURCES
  // ---------------------------------------------------------------------------
  console.log('Auditing RESOURCES...');
  const seenResourceUrls = new Set();
  const allResources = [];

  for (const subject of allSubjects) {
    const resList = subject.fullDetail?.resources || [];
    for (const r of resList) {
      allResources.push({ subject: subject.slug, ...r });
      const rawUrl = (r.url || '').trim();

      if (!/^https?:\/\//i.test(rawUrl)) {
        recordError(CHECKS.RESOURCES, rawUrl || 'empty', `Resource URL in ${subject.slug} must be http or https`);
      } else {
        recordPass(CHECKS.RESOURCES);
      }

      if (seenResourceUrls.has(rawUrl)) {
        recordError(CHECKS.RESOURCES, rawUrl, `Duplicate resource URL across subjects: "${rawUrl}"`);
      } else if (rawUrl) {
        seenResourceUrls.add(rawUrl);
        recordPass(CHECKS.RESOURCES);
      }

      if (CHECK_EXTERNAL && rawUrl && /^https?:\/\//i.test(rawUrl)) {
        try {
          const headRes = await fetchLimited(rawUrl, { method: 'HEAD' });
          if (headRes.ok || headRes.status === 302 || headRes.status === 403) {
            recordPass(CHECKS.RESOURCES);
          } else {
            recordWarn(CHECKS.RESOURCES, rawUrl, `HEAD request returned status ${headRes.status}`);
          }
        } catch (e) {
          recordWarn(CHECKS.RESOURCES, rawUrl, `HEAD request failed: ${e.message}`);
        }
      }
    }
  }

  if (allResources.length === 0) {
    recordPass(CHECKS.RESOURCES);
  }

  // ---------------------------------------------------------------------------
  // 7. SITE PAGES
  // ---------------------------------------------------------------------------
  console.log('Auditing SITE PAGES...');
  const sitemapUrl = `${SITE_BASE}/sitemap.xml`;
  let sitemapLocs = [];

  try {
    const smRes = await fetchLimited(sitemapUrl);
    if (smRes.ok) {
      recordPass(CHECKS.SITE_PAGES);
      const smText = await smRes.text();
      sitemapLocs = [...smText.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());

      for (const loc of sitemapLocs) {
        if (loc.includes('/admin') || loc.includes('/dev')) {
          recordError(CHECKS.SITE_PAGES, loc, `Sitemap contains forbidden admin/dev URL: "${loc}"`);
        } else {
          recordPass(CHECKS.SITE_PAGES);
        }
      }
    } else {
      recordError(CHECKS.SITE_PAGES, sitemapUrl, `sitemap.xml returned status ${smRes.status}`);
    }
  } catch (e) {
    recordError(CHECKS.SITE_PAGES, sitemapUrl, `Failed to fetch sitemap.xml: ${e.message}`);
  }

  // Audit robots.txt
  const robotsUrl = `${SITE_BASE}/robots.txt`;
  try {
    const robRes = await fetchLimited(robotsUrl);
    if (robRes.ok) {
      recordPass(CHECKS.SITE_PAGES);
      const robText = await robRes.text();
      if (robText.includes('/admin')) {
        recordError(CHECKS.SITE_PAGES, robotsUrl, `robots.txt contains "/admin" paths`);
      } else {
        recordPass(CHECKS.SITE_PAGES);
      }
    } else {
      recordError(CHECKS.SITE_PAGES, robotsUrl, `robots.txt returned status ${robRes.status}`);
    }
  } catch (e) {
    recordError(CHECKS.SITE_PAGES, robotsUrl, `Failed to fetch robots.txt: ${e.message}`);
  }

  // Audit friendly 404 pages
  const nonExistentUrls = [
    `${SITE_BASE}/nonexistent-page`,
    `${SITE_BASE}/notes/nonexistent-subject-slug-xyz`,
  ];
  for (const badUrl of nonExistentUrls) {
    try {
      const res404 = await fetchLimited(badUrl);
      const text404 = await res404.text();
      const has404Indicator =
        res404.status === 404 ||
        /404|not found|page not found|could not find/i.test(text404);

      if (has404Indicator) {
        recordPass(CHECKS.SITE_PAGES);
      } else {
        recordError(CHECKS.SITE_PAGES, badUrl, `Friendly 404 test failed (status ${res404.status}, no 404 content)`);
      }
    } catch (e) {
      recordError(CHECKS.SITE_PAGES, badUrl, `Failed to load 404 test page: ${e.message}`);
    }
  }

  // Fetch every URL in sitemap and check: 200, exactly one h1, title, meta description, canonical link
  const sitemapTasks = sitemapLocs.map((loc) => async () => {
    try {
      const res = await fetchLimited(loc);
      if (res.status !== 200) {
        recordError(CHECKS.SITE_PAGES, loc, `Page returned status ${res.status}`);
        return;
      }
      recordPass(CHECKS.SITE_PAGES);

      const html = await res.text();

      // Exactly one h1
      const h1Matches = html.match(/<h1[\s>]/gi) || [];
      if (h1Matches.length !== 1) {
        recordError(CHECKS.SITE_PAGES, loc, `Page has ${h1Matches.length} <h1> tags (expected exactly 1)`);
      } else {
        recordPass(CHECKS.SITE_PAGES);
      }

      // Title
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const titleText = titleMatch ? titleMatch[1].trim() : '';
      if (!titleText) {
        recordError(CHECKS.SITE_PAGES, loc, 'Page has empty or missing <title>');
      } else {
        recordPass(CHECKS.SITE_PAGES);
      }

      // Meta description
      const descMatch =
        html.match(/<meta[^>]+(?:name=["']description["'][^>]+content=["']([^"']*)["']|content=["']([^"']*)["'][^>]+name=["']description["'])[^>]*>/i);
      const descText = descMatch ? (descMatch[1] || descMatch[2] || '').trim() : '';
      if (!descText) {
        recordError(CHECKS.SITE_PAGES, loc, 'Page has empty or missing meta description');
      } else {
        recordPass(CHECKS.SITE_PAGES);
      }

      // Canonical link
      const canonicalMatch =
        html.match(/<link[^>]+(?:rel=["']canonical["'][^>]+href=["']([^"']*)["']|href=["']([^"']*)["'][^>]+rel=["']canonical["'])[^>]*>/i);
      const canonicalHref = canonicalMatch ? (canonicalMatch[1] || canonicalMatch[2] || '').trim() : '';
      if (!canonicalHref) {
        recordError(CHECKS.SITE_PAGES, loc, 'Page is missing canonical <link>');
      } else {
        recordPass(CHECKS.SITE_PAGES);
      }
    } catch (e) {
      recordError(CHECKS.SITE_PAGES, loc, `Error loading sitemap page: ${e.message}`);
    }
  });

  await Promise.all(sitemapTasks.map((t) => t()));

  // ---------------------------------------------------------------------------
  // GENERATE REPORT & PRINT SUMMARY
  // ---------------------------------------------------------------------------
  let totalPass = 0;
  let totalWarn = 0;
  let totalError = 0;
  for (const c of Object.values(counts)) {
    totalPass += c.pass;
    totalWarn += c.warn;
    totalError += c.error;
  }

  // Ensure content directory exists
  if (!fs.existsSync(contentDir)) {
    fs.mkdirSync(contentDir, { recursive: true });
  }

  // Construct Markdown Report
  let md = `# Content Audit Report\n\n`;
  md += `**Date:** ${new Date().toISOString()}\n`;
  md += `**Public API:** ${API_BASE}\n`;
  md += `**Public Site:** ${SITE_BASE}\n\n`;

  md += `## Summary\n\n`;
  md += `| Check | PASS | WARN | ERROR |\n`;
  md += `| :--- | :---: | :---: | :---: |\n`;
  for (const [checkName, st] of Object.entries(counts)) {
    md += `| ${checkName} | ${st.pass} | ${st.warn} | ${st.error} |\n`;
  }
  md += `| **TOTAL** | **${totalPass}** | **${totalWarn}** | **${totalError}** |\n\n`;

  md += `## Audit Details\n\n`;
  md += `### Cover Statistics\n`;
  md += `- Total Published Subjects: ${allSubjects.length}\n`;
  md += `- Custom Image Covers: ${countImageCovers}\n`;
  md += `- Brand Fallback Covers: ${countFallbackCovers}\n\n`;

  md += `### Past Papers Statistics\n`;
  for (const [u, semMap] of Object.entries(papersTotals)) {
    md += `#### University: ${u.toUpperCase()}\n`;
    for (const [sem, cats] of Object.entries(semMap)) {
      const catSummary = Object.entries(cats).map(([k, v]) => `${k}: ${v}`).join(', ');
      md += `- Semester ${sem}: ${catSummary || 'none'}\n`;
    }
  }
  md += `\n`;

  md += `## Problems (${problems.length})\n\n`;
  if (problems.length === 0) {
    md += `No warnings or errors found. All checks passed!\n`;
  } else {
    md += `| # | Level | Check | File / URL | Reason |\n`;
    md += `| :--- | :--- | :--- | :--- | :--- |\n`;
    problems.forEach((p, idx) => {
      const cleanTarget = String(p.target).replace(/\|/g, '\\|');
      const cleanReason = String(p.reason).replace(/\|/g, '\\|');
      md += `| ${idx + 1} | **${p.level}** | ${p.check} | \`${cleanTarget}\` | ${cleanReason} |\n`;
    });
    md += `\n`;
  }

  fs.writeFileSync(reportPath, md, 'utf8');
  console.log(`\nAudit report written to: ${reportPath}\n`);

  // Print Summary Table to stdout
  console.log('='.repeat(78));
  console.log('AUDIT SUMMARY');
  console.log('='.repeat(78));
  console.log(`${'Check'.padEnd(30)} | ${'PASS'.padStart(8)} | ${'WARN'.padStart(8)} | ${'ERROR'.padStart(8)}`);
  console.log('-'.repeat(78));
  for (const [checkName, st] of Object.entries(counts)) {
    console.log(
      `${checkName.padEnd(30)} | ${String(st.pass).padStart(8)} | ${String(st.warn).padStart(8)} | ${String(st.error).padStart(8)}`
    );
  }
  console.log('-'.repeat(78));
  console.log(
    `${'TOTAL'.padEnd(30)} | ${String(totalPass).padStart(8)} | ${String(totalWarn).padStart(8)} | ${String(totalError).padStart(8)}`
  );
  console.log('='.repeat(78));

  // Print first 30 problems
  console.log(`\nFIRST ${Math.min(30, problems.length)} PROBLEMS (Total: ${problems.length}):\n`);
  const first30 = problems.slice(0, 30);
  first30.forEach((p, i) => {
    console.log(`[${i + 1}] [${p.level}] [${p.check}]`);
    console.log(`    Target: ${p.target}`);
    console.log(`    Reason: ${p.reason}\n`);
  });

  if (problems.length > 30) {
    console.log(`... and ${problems.length - 30} more problems recorded in content/audit-report.md.\n`);
  }

  // Exit non-zero on any error
  if (totalError > 0) {
    console.error(`\nAudit failed with ${totalError} ERROR(s).`);
    process.exit(1);
  } else {
    console.log('\nAudit completed with 0 errors.');
    process.exit(0);
  }
}

runAudit().catch((err) => {
  console.error('Fatal audit failure:', err);
  process.exit(1);
});
