import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// Locate project root
let projectRoot = process.cwd();
if (fs.existsSync(path.join(projectRoot, 'content', 'tu', 'subjects-final.json'))) {
  // At project root
} else if (fs.existsSync(path.join(projectRoot, '..', 'content', 'tu', 'subjects-final.json'))) {
  projectRoot = path.resolve(projectRoot, '..');
} else {
  console.error('Error: Could not locate project root containing content/tu/subjects-final.json');
  process.exit(1);
}

// Try loading sharp from local or frontend/node_modules
let sharp;
try {
  sharp = require('sharp');
} catch (e1) {
  try {
    sharp = require(path.join(projectRoot, 'frontend', 'node_modules', 'sharp'));
  } catch (e2) {
    console.error('Error: sharp is not installed. Please run `npm --prefix frontend install -D sharp`');
    process.exit(1);
  }
}

const subjectsPath = path.join(projectRoot, 'content', 'tu', 'subjects-final.json');
const imagesDir = path.join(projectRoot, 'content', 'books', 'images');
const creditsPath = path.join(projectRoot, 'content', 'books', 'image-credits.csv');
const assignmentPath = path.join(projectRoot, 'content', 'books', 'template-assignment.json');

// Template assignment map
const templateMap = new Map();
if (fs.existsSync(assignmentPath)) {
  try {
    const assignments = JSON.parse(fs.readFileSync(assignmentPath, 'utf8'));
    for (const item of assignments) {
      if (item.slug) {
        templateMap.set(item.slug, item);
      }
    }
  } catch (e) {
    console.warn('Warning: Could not parse template-assignment.json:', e.message);
  }
}

// Focal point configs
let focusConfig = { default: { x: 0.5, y: 0.5 } };
const focusPaths = [
  path.join(projectRoot, 'frontend', 'src', 'constants', 'coverFocus.json'),
  path.join(projectRoot, 'src', 'constants', 'coverFocus.json')
];
for (const fp of focusPaths) {
  if (fs.existsSync(fp)) {
    try {
      focusConfig = JSON.parse(fs.readFileSync(fp, 'utf8'));
      break;
    } catch (e) {}
  }
}

// Destination directories
const outDirs = [
  path.join(projectRoot, 'public', 'covers'),
  path.join(projectRoot, 'frontend', 'public', 'covers')
];
for (const od of outDirs) {
  if (!fs.existsSync(od)) {
    fs.mkdirSync(od, { recursive: true });
  }
}

// Load credits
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

// Load subjects
const subjectsData = JSON.parse(fs.readFileSync(subjectsPath, 'utf8'));
const subjects = subjectsData.subjects.filter(s => !s.excludeFromLibrary);

console.log('='.repeat(72));
console.log('  BBA EASY NOTES — BUILD COVER IMAGES (WebP 600px Max 60 KB Optimization)');
console.log('='.repeat(72));
console.log(`Target: Standard 600x900 WebP <= 60 KB | T5 Lens: 600x600 Graded WebP <= 60 KB`);
console.log(`Subjects to process: ${subjects.length}`);
console.log('-'.repeat(72));

let successCount = 0;
let skippedCount = 0;
let errorCount = 0;

for (const s of subjects) {
  const slug = s.slug;
  const inPath = path.join(imagesDir, `${slug}.jpg`);

  if (!fs.existsSync(inPath)) {
    console.warn(`[SKIP] Missing source image: content/books/images/${slug}.jpg`);
    skippedCount++;
    continue;
  }

  // Credit verification
  const credit = creditsMap.get(slug);
  if (!credit || !credit.source || !credit.license) {
    console.error(`[ERROR] Uncredited image skipped: ${slug} (missing in image-credits.csv)`);
    errorCount++;
    continue;
  }

  try {
    const srcBuffer = fs.readFileSync(inPath);
    const meta = await sharp(srcBuffer).metadata();
    const assignment = templateMap.get(slug);
    const isT5 = assignment && assignment.template === 'T5' && !assignment.isOriginal;

    let webpBuffer;
    let q = 75;

    if (isT5) {
      // Problem 3: Yellow cover template integration (DBMS, IT & App, HRM & Tech, BIS)
      // Crop square around subject, warm amber duotone tint + contrast boost, circular feathered alpha mask
      const size = 600;
      const svgMask = Buffer.from(`
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
          <defs>
            <radialGradient id="feather" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff" stop-opacity="1" />
              <stop offset="68%" stop-color="#fff" stop-opacity="1" />
              <stop offset="90%" stop-color="#fff" stop-opacity="0.65" />
              <stop offset="100%" stop-color="#fff" stop-opacity="0" />
            </radialGradient>
          </defs>
          <circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="url(#feather)" />
        </svg>
      `);

      webpBuffer = await sharp(srcBuffer)
        .resize(size, size, { fit: 'cover' })
        .modulate({ brightness: 1.05, saturation: 1.2 })
        .tint({ r: 245, g: 180, b: 25 })
        .composite([{ input: svgMask, blend: 'dest-in' }])
        .webp({ quality: q, effort: 6 })
        .toBuffer();

      while (webpBuffer.length > 60 * 1024 && q > 25) {
        q -= 5;
        webpBuffer = await sharp(srcBuffer)
          .resize(size, size, { fit: 'cover' })
          .modulate({ brightness: 1.05, saturation: 1.2 })
          .tint({ r: 245, g: 180, b: 25 })
          .composite([{ input: svgMask, blend: 'dest-in' }])
          .webp({ quality: q, effort: 6 })
          .toBuffer();
      }
    } else {
      // Standard 600x900 ratio (2:3) for T1, T2, T3, T4
      const targetW = 600;
      const targetH = 900;
      const targetRatio = targetW / targetH; // 2/3
      const srcRatio = meta.width / meta.height;

      const focal = focusConfig[slug] || focusConfig.default || { x: 0.5, y: 0.5 };
      const fx = typeof focal.x === 'number' ? focal.x : 0.5;
      const fy = typeof focal.y === 'number' ? focal.y : 0.5;

      let cropW, cropH, left, top;
      if (srcRatio > targetRatio) {
        cropH = meta.height;
        cropW = Math.round(meta.height * targetRatio);
        left = Math.max(0, Math.min(meta.width - cropW, Math.round(meta.width * fx - cropW / 2)));
        top = 0;
      } else {
        cropW = meta.width;
        cropH = Math.round(meta.width / targetRatio);
        top = Math.max(0, Math.min(meta.height - cropH, Math.round(meta.height * fy - cropH / 2)));
        left = 0;
      }

      webpBuffer = await sharp(srcBuffer)
        .extract({ left, top, width: cropW, height: cropH })
        .resize(targetW, targetH, { fit: 'fill' })
        .webp({ quality: q, effort: 6 })
        .toBuffer();

      // Ensure at most 60 KB
      while (webpBuffer.length > 60 * 1024 && q > 20) {
        q -= 5;
        webpBuffer = await sharp(srcBuffer)
          .extract({ left, top, width: cropW, height: cropH })
          .resize(targetW, targetH, { fit: 'fill' })
          .webp({ quality: q, effort: 6 })
          .toBuffer();
      }
    }

    const kb = (webpBuffer.length / 1024).toFixed(1);

    // Save to all target public directories
    for (const od of outDirs) {
      const outFilePath = path.join(od, `${slug}.webp`);
      fs.writeFileSync(outFilePath, webpBuffer);
    }

    console.log(`[OK] ${slug}.webp -> ${isT5 ? '600x600 (T5 lens)' : '600x900'}, Q:${q}, ${kb} KB (Credit: ${credit.source})`);
    successCount++;
  } catch (err) {
    console.error(`[FAIL] Error processing ${slug}:`, err.message);
    errorCount++;
  }
}

console.log('='.repeat(72));
console.log(`Completed: ${successCount} built successfully | ${skippedCount} skipped | ${errorCount} errors`);
console.log('='.repeat(72));
