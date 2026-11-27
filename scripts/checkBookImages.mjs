import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Determine project root whether executed from repository root or from frontend/
let projectRoot = process.cwd();
if (fs.existsSync(path.join(projectRoot, 'content', 'tu', 'subjects-final.json'))) {
  // Already in project root
} else if (fs.existsSync(path.join(projectRoot, '..', 'content', 'tu', 'subjects-final.json'))) {
  projectRoot = path.resolve(projectRoot, '..');
} else {
  console.error('Error: Could not locate project root containing content/tu/subjects-final.json');
  process.exit(1);
}

const subjectsPath = path.join(projectRoot, 'content', 'tu', 'subjects-final.json');
const assignmentsPath = path.join(projectRoot, 'content', 'books', 'template-assignment.json');
const imagesDir = path.join(projectRoot, 'content', 'books', 'images');
const creditsPath = path.join(projectRoot, 'content', 'books', 'image-credits.csv');
const statusReportPath = path.join(projectRoot, 'content', 'books', 'images-status.md');

// Ensure images directory exists
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// 1. Load subjects and assignments
const subjectsData = JSON.parse(fs.readFileSync(subjectsPath, 'utf8'));
const subjects = subjectsData.subjects.filter(s => !s.excludeFromLibrary);
subjects.sort((a, b) => a.semester - b.semester || a.order - b.order);

let assignmentsMap = {};
if (fs.existsSync(assignmentsPath)) {
  const assignList = JSON.parse(fs.readFileSync(assignmentsPath, 'utf8'));
  for (const item of assignList) {
    assignmentsMap[item.slug] = item.template;
  }
}

// 2. Parse image credits CSV
const creditsMap = new Map();
if (fs.existsSync(creditsPath)) {
  const content = fs.readFileSync(creditsPath, 'utf8');
  const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length > 1) {
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim());
      const row = {};
      headers.forEach((h, idx) => {
        row[h] = parts[idx] || '';
      });
      if (row.slug) {
        creditsMap.set(row.slug, row);
      }
    }
  }
}

// 3. Binary Image Header Parser (PNG, JPEG, WebP)
function parseImageDimensions(buffer) {
  if (!buffer || buffer.length < 16) return null;

  // PNG: signature 89 50 4E 47 0D 0A 1A 0A
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
    if (buffer.length >= 24) {
      const width = buffer.readUInt32BE(16);
      const height = buffer.readUInt32BE(20);
      return { width, height, format: 'PNG' };
    }
  }

  // JPEG: starts with FF D8
  if (buffer[0] === 0xFF && buffer[1] === 0xD8) {
    let offset = 2;
    while (offset < buffer.length) {
      if (buffer[offset] !== 0xFF) break;
      while (buffer[offset] === 0xFF) offset++;
      const marker = buffer[offset++];
      if (marker === 0xD9 || marker === 0xDA) break; // EOI or SOS
      if (offset + 2 > buffer.length) break;
      const length = buffer.readUInt16BE(offset);
      // SOF markers
      if (
        (marker >= 0xC0 && marker <= 0xC3) ||
        (marker >= 0xC5 && marker <= 0xC7) ||
        (marker >= 0xC9 && marker <= 0xCB) ||
        (marker >= 0xCD && marker <= 0xCF)
      ) {
        if (offset + length <= buffer.length && length >= 7) {
          const height = buffer.readUInt16BE(offset + 3);
          const width = buffer.readUInt16BE(offset + 5);
          return { width, height, format: 'JPEG' };
        }
      }
      offset += length;
    }
  }

  // WebP: RIFF ... WEBP
  if (
    buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
    buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50
  ) {
    const chunk = buffer.toString('ascii', 12, 16);
    if (chunk === 'VP8 ') {
      if (buffer.length >= 30 && buffer[23] === 0x9D && buffer[24] === 0x01 && buffer[25] === 0x2A) {
        const width = (buffer[26] | (buffer[27] << 8)) & 0x3FFF;
        const height = (buffer[28] | (buffer[29] << 8)) & 0x3FFF;
        return { width, height, format: 'WebP (VP8)' };
      }
    } else if (chunk === 'VP8L') {
      if (buffer.length >= 25 && buffer[20] === 0x2F) {
        const b0 = buffer[21], b1 = buffer[22], b2 = buffer[23], b3 = buffer[24];
        const width = 1 + (((b1 & 0x3F) << 8) | b0);
        const height = 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6));
        return { width, height, format: 'WebP (VP8L)' };
      }
    } else if (chunk === 'VP8X') {
      if (buffer.length >= 30) {
        const width = 1 + buffer[24] + (buffer[25] << 8) + (buffer[26] << 16);
        const height = 1 + buffer[27] + (buffer[28] << 8) + (buffer[29] << 16);
        return { width, height, format: 'WebP (VP8X)' };
      }
    }
  }

  return null;
}

// 4. Scan disk directory for files
const dirFiles = fs.readdirSync(imagesDir);
const validSlugs = new Set(subjects.map(s => s.slug));
const unrecognizedFiles = [];
const imageMap = new Map();

for (const file of dirFiles) {
  if (file === 'README.md' || file === '.gitkeep') continue;
  const parsed = path.parse(file);
  const ext = parsed.ext.toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
    if (validSlugs.has(parsed.name)) {
      imageMap.set(parsed.name, file);
    } else {
      unrecognizedFiles.push(file);
    }
  } else {
    unrecognizedFiles.push(file);
  }
}

// 5. Audit all 76 subjects
const results = [];
const hashMap = new Map(); // hash -> slug

let totalFound = 0;
let totalMissing = 0;
let totalErrors = 0;
let totalWarnings = 0;

for (const s of subjects) {
  const template = assignmentsMap[s.slug] || 'T?';
  const foundFile = imageMap.get(s.slug);

  const res = {
    slug: s.slug,
    name: s.name,
    semester: s.semester,
    courseCode: s.courseCode,
    template,
    found: false,
    file: null,
    format: null,
    width: 0,
    height: 0,
    aspectRatio: null,
    sizeBytes: 0,
    errors: [],
    warnings: []
  };

  if (!foundFile) {
    res.found = false;
    totalMissing++;
  } else {
    res.found = true;
    res.file = foundFile;
    totalFound++;

    const filePath = path.join(imagesDir, foundFile);
    const stats = fs.statSync(filePath);
    res.sizeBytes = stats.size;

    // Check file size warning (> 1.5MB)
    if (stats.size > 1.5 * 1024 * 1024) {
      const mb = (stats.size / (1024 * 1024)).toFixed(2);
      res.warnings.push(`File size ${mb}MB exceeds 1.5MB warning threshold`);
      totalWarnings++;
    }

    // Read file buffer for hash and header inspection
    const buffer = fs.readFileSync(filePath);

    // Duplicate detection (SHA-256)
    const hash = crypto.createHash('sha256').update(buffer).digest('hex');
    if (hashMap.has(hash)) {
      const existingSlug = hashMap.get(hash);
      res.errors.push(`Exact duplicate image content with '${existingSlug}'`);
      totalErrors++;
    } else {
      hashMap.set(hash, s.slug);
    }

    // Dimension inspection
    const dims = parseImageDimensions(buffer);
    if (!dims) {
      res.errors.push('Could not decode image header for width and height');
      totalErrors++;
    } else {
      res.width = dims.width;
      res.height = dims.height;
      res.format = dims.format;

      const ratio = dims.width / dims.height;
      res.aspectRatio = ratio;

      // Landscape check (error)
      if (dims.width > dims.height || ratio > 1.0) {
        res.errors.push(`Landscape orientation detected (${dims.width}x${dims.height}, ratio: ${ratio.toFixed(2)}); portrait required`);
        totalErrors++;
      } else if (ratio < 0.55 || ratio > 0.75) {
        res.warnings.push(`Aspect ratio ${ratio.toFixed(2)} outside recommended 0.55–0.75 range (portrait 2:3 = 0.67)`);
        totalWarnings++;
      }

      // Minimum width check (< 800)
      if (dims.width < 800) {
        res.warnings.push(`Width ${dims.width}px is under recommended 800px threshold`);
        totalWarnings++;
      }
    }

    // Check image credits
    const credit = creditsMap.get(s.slug);
    if (!credit) {
      res.errors.push(`Missing entry in content/books/image-credits.csv`);
      totalErrors++;
    } else if (!credit.source || !credit.license) {
      res.errors.push(`Incomplete credit row in image-credits.csv (source and license must be specified)`);
      totalErrors++;
    }
  }

  results.push(res);
}

// 6. Aggregate stats per template and semester
const templateStats = {
  T1: { total: 0, found: 0, missing: 0, problems: 0 },
  T2: { total: 0, found: 0, missing: 0, problems: 0 },
  T3: { total: 0, found: 0, missing: 0, problems: 0 },
  T4: { total: 0, found: 0, missing: 0, problems: 0 },
  T5: { total: 0, found: 0, missing: 0, problems: 0 }
};

const semesterStats = {};
for (let sem = 1; sem <= 8; sem++) {
  semesterStats[sem] = { total: 0, found: 0, missing: 0, problems: 0 };
}

for (const r of results) {
  if (templateStats[r.template]) {
    templateStats[r.template].total++;
    if (r.found) {
      templateStats[r.template].found++;
      if (r.errors.length > 0 || r.warnings.length > 0) {
        templateStats[r.template].problems++;
      }
    } else {
      templateStats[r.template].missing++;
    }
  }

  if (semesterStats[r.semester]) {
    semesterStats[r.semester].total++;
    if (r.found) {
      semesterStats[r.semester].found++;
      if (r.errors.length > 0 || r.warnings.length > 0) {
        semesterStats[r.semester].problems++;
      }
    } else {
      semesterStats[r.semester].missing++;
    }
  }
}

// 7. Generate content/books/images-status.md
let md = `# BBA Easy Notes — Book Cover Images Intake Status

**Report Generated:** ${new Date().toISOString()}  
**Scope:** Intake verification and compliance audit for all 76 active academic subjects in \`content/tu/subjects-final.json\`.

---

## 1. Executive Summary

| Metric | Count | Percentage |
|:---|:---:|:---:|
| **Total Non-Excluded Subjects** | **76** | 100.0% |
| **Images Found in Intake** | ${totalFound} | ${((totalFound / 76) * 100).toFixed(1)}% |
| **Images Missing (Pending Commission)** | ${totalMissing} | ${((totalMissing / 76) * 100).toFixed(1)}% |
| **Validation Errors** | ${totalErrors} | — |
| **Validation Warnings** | ${totalWarnings} | — |
| **Unrecognized Files in Directory** | ${unrecognizedFiles.length} | — |

---

## 2. Status Breakdown by Template

| Template | Style Description | Total Subjects | Found | Missing | Problems (Errors/Warns) |
|:---:|:---|:---:|:---:|:---:|:---:|
| **T1** | Warm Cinematic Literary Cover | ${templateStats.T1.total} | ${templateStats.T1.found} | ${templateStats.T1.missing} | ${templateStats.T1.problems} |
| **T2** | Double-Exposure Chrome Silhouette | ${templateStats.T2.total} | ${templateStats.T2.found} | ${templateStats.T2.missing} | ${templateStats.T2.problems} |
| **T3** | Classic Editorial Noir with Star Flourish | ${templateStats.T3.total} | ${templateStats.T3.found} | ${templateStats.T3.missing} | ${templateStats.T3.problems} |
| **T4** | Monumental Roman Editorial | ${templateStats.T4.total} | ${templateStats.T4.found} | ${templateStats.T4.missing} | ${templateStats.T4.problems} |
| **T5** | High-Tech Cyber HUD | ${templateStats.T5.total} | ${templateStats.T5.found} | ${templateStats.T5.missing} | ${templateStats.T5.problems} |
| **TOTAL** | — | **76** | **${totalFound}** | **${totalMissing}** | **${templateStats.T1.problems + templateStats.T2.problems + templateStats.T3.problems + templateStats.T4.problems + templateStats.T5.problems}** |

---

## 3. Status Breakdown by Semester

| Semester | Total Subjects | Found | Missing | Problems |
|:---:|:---:|:---:|:---:|:---:|
`;

for (let sem = 1; sem <= 8; sem++) {
  const st = semesterStats[sem];
  md += `| Semester ${sem} | ${st.total} | ${st.found} | ${st.missing} | ${st.problems} |\n`;
}

md += `| **TOTAL** | **76** | **${totalFound}** | **${totalMissing}** | **${Object.values(semesterStats).reduce((a, b) => a + b.problems, 0)}** |\n\n`;

if (unrecognizedFiles.length > 0) {
  md += `---\n\n## 4. Unrecognized Files in \`content/books/images/\`\n\n`;
  md += `> [!WARNING] The following files do not match any recognized subject slug:\n\n`;
  unrecognizedFiles.forEach(f => {
    md += `- \`${f}\`\n`;
  });
  md += `\n`;
}

md += `---\n\n## 5. Master Book Inventory & Validation Details\n\n`;
md += `| Sem | Code | Slug | Template | Status | Dimensions | Ratio | Size | Issues |\n`;
md += `|:---:|:---:|:---|:---:|:---:|:---:|:---:|:---:|:---|\n`;

results.forEach(r => {
  const statusStr = r.found ? (r.errors.length > 0 ? '❌ Error' : r.warnings.length > 0 ? '⚠️ Warning' : '✅ OK') : '⬜ Missing';
  const dimsStr = r.found && r.width ? `${r.width}x${r.height}` : '—';
  const ratioStr = r.aspectRatio ? r.aspectRatio.toFixed(2) : '—';
  const sizeStr = r.sizeBytes ? `${(r.sizeBytes / 1024).toFixed(0)} KB` : '—';
  const issues = [...r.errors.map(e => `❌ ${e}`), ...r.warnings.map(w => `⚠️ ${w}`)].join('<br/>') || '—';

  md += `| ${r.semester} | \`${r.courseCode}\` | \`${r.slug}\` | **${r.template}** | ${statusStr} | ${dimsStr} | ${ratioStr} | ${sizeStr} | ${issues} |\n`;
});

fs.writeFileSync(statusReportPath, md, 'utf8');

// 8. Console Output
console.log('='.repeat(72));
console.log('  BBA EASY NOTES — BOOK COVER IMAGES INTAKE AUDIT');
console.log('='.repeat(72));
console.log(`Audited: 76 subjects across Semesters 1 to 8`);
console.log(`Images Found:   ${totalFound} / 76 (${((totalFound / 76) * 100).toFixed(1)}%)`);
console.log(`Images Missing: ${totalMissing} / 76 (${((totalMissing / 76) * 100).toFixed(1)}%)`);
console.log(`Total Errors:   ${totalErrors}`);
console.log(`Total Warnings: ${totalWarnings}`);
if (unrecognizedFiles.length > 0) {
  console.log(`Unrecognized Files: ${unrecognizedFiles.length} (${unrecognizedFiles.join(', ')})`);
}
console.log('-'.repeat(72));
console.log('BREAKDOWN BY TEMPLATE:');
for (const [tpl, st] of Object.entries(templateStats)) {
  console.log(`  ${tpl}: Total ${st.total} | Found: ${st.found} | Missing: ${st.missing} | Problems: ${st.problems}`);
}
console.log('-'.repeat(72));
console.log(`Status Report saved to: content/books/images-status.md`);
console.log('='.repeat(72));
