import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Project paths
const frontendDir = path.resolve(__dirname, "..");
const projectRoot = path.resolve(frontendDir, "..");
const contentResourcesDir = path.resolve(projectRoot, "content", "resources");
const publicPapersDir = path.resolve(frontendDir, "public", "papers");
const manifestPath = path.resolve(frontendDir, "src", "data", "papers.manifest.json");
const stagedDir = path.resolve(frontendDir, ".staged_papers");
const stagedManifestPath = path.resolve(stagedDir, "staged_manifest.json");

const WATERMARK_TEXT = "bbaeasynotes.com";
const MAX_PAGE_WIDTH = 1100;
const THUMB_WIDTH = 360;
const MAX_BYTE_SIZE = 250 * 1024; // 250 KB

/**
 * Known metadata for paper1, paper2, paper3 from 8th sem examination headers
 */
const KNOWN_8TH_SEM_PAPERS = {
  paper1: {
    subject: "Corporate Financing Decision",
    subjectSlug: "corporate-financing-decision",
    session: "April 2026",
    year: 2026,
    category: "past",
  },
  paper2: {
    subject: "Strategic Management",
    subjectSlug: "strategic-management",
    session: "April 2026",
    year: 2026,
    category: "past",
  },
  paper3: {
    subject: "Financial Derivatives",
    subjectSlug: "financial-derivatives",
    session: "April 2026",
    year: 2026,
    category: "past",
  },
};

/**
 * Natural sort helper for page filenames (e.g. p1, p2, p10)
 */
function naturalSortPages(files) {
  return [...files].sort((a, b) => {
    return a.pageIndex - b.pageIndex;
  });
}

/**
 * Generates an SVG watermark overlay with diagonal tiled text and corner label
 */
function generateWatermarkSvg(width, height) {
  return `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="wm-pattern" width="340" height="220" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
          <text x="20" y="90" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="bold" fill="rgba(0,0,0,0.08)">${WATERMARK_TEXT}</text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wm-pattern)" />
      <text x="${width - 16}" y="${height - 16}" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="600" fill="rgba(0,0,0,0.35)">${WATERMARK_TEXT}</text>
    </svg>
  `.trim();
}

/**
 * Process a single image into optimized WebP under MAX_BYTE_SIZE
 */
async function processImageToWebP(inputPath, outputPath, isFullSize = true) {
  const fileBuffer = fs.readFileSync(inputPath);
  let image = sharp(fileBuffer).rotate(); // auto-rotate using EXIF

  const meta = await image.metadata();
  const originalWidth = meta.width || 1000;

  const targetWidth = isFullSize
    ? Math.min(originalWidth, MAX_PAGE_WIDTH)
    : Math.min(originalWidth, THUMB_WIDTH);

  // First resize to buffer to obtain exact pixel dimensions
  const resizedBuffer = await image
    .resize({ width: targetWidth, withoutEnlargement: true })
    .toBuffer();

  let processed = sharp(resizedBuffer);
  const resizedMeta = await processed.metadata();
  const finalW = resizedMeta.width || targetWidth;
  const finalH = resizedMeta.height || 1400;

  if (isFullSize) {
    const svgWatermark = Buffer.from(generateWatermarkSvg(finalW, finalH));
    processed = processed.composite([
      {
        input: svgWatermark,
        top: 0,
        left: 0,
      },
    ]);
  }

  // Strip metadata and attempt quality 78, stepping down if exceeds 250KB
  let quality = 78;
  let outBuffer = await processed.clone().webp({ quality }).toBuffer();

  while (isFullSize && outBuffer.length > MAX_BYTE_SIZE && quality > 45) {
    quality -= 6;
    outBuffer = await processed.clone().webp({ quality }).toBuffer();
  }

  // Ensure parent directory exists
  const parentDir = path.dirname(outputPath);
  if (!fs.existsSync(parentDir)) {
    fs.mkdirSync(parentDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, outBuffer);

  const finalMeta = await sharp(outBuffer).metadata();
  return {
    width: finalMeta.width,
    height: finalMeta.height,
    size: outBuffer.length,
    originalSize: fileBuffer.length,
    isLandscape: (finalMeta.width || 0) > (finalMeta.height || 0),
  };
}

/**
 * Main Build Function
 */
async function buildPapers() {
  console.log("=== BBA Easy Notes: Past & Model Papers Optimizer ===");
  console.log(`Source directory: ${contentResourcesDir}`);
  console.log(`Output directory: ${publicPapersDir}`);

  if (!fs.existsSync(contentResourcesDir)) {
    console.error(`Error: Content resources directory not found at ${contentResourcesDir}`);
    process.exit(1);
  }

  // Step 1: Check if staged manifest exists, else run Python extraction script
  if (!fs.existsSync(stagedManifestPath)) {
    console.log("\nRunning PDF extraction & sanitization script (scripts/extract_pdf_pages.py)...");
    const pythonScript = path.resolve(__dirname, "extract_pdf_pages.py");
    try {
      execSync(`python "${pythonScript}"`, { stdio: "inherit" });
    } catch (err) {
      console.error("Failed to run extract_pdf_pages.py:", err);
      process.exit(1);
    }
  }

  // Ensure output dir exists
  if (!fs.existsSync(publicPapersDir)) {
    fs.mkdirSync(publicPapersDir, { recursive: true });
  }

  const manifest = {
    universities: {
      tu: {
        semesters: {},
      },
    },
  };

  // Pre-initialize all 8 semesters
  for (let s = 1; s <= 8; s++) {
    manifest.universities.tu.semesters[String(s)] = {
      past: [],
      model: [],
    };
  }

  let totalPapers = 0;
  let totalPages = 0;
  let totalOriginalBytes = 0;
  let totalOptimizedBytes = 0;
  const landscapeImages = [];
  const unparsedFiles = [];

  // =========================================================================
  // STEP 2: Process Staged PDF Papers (Sem 1 Past + Sem 1-8 Model Questions)
  // =========================================================================
  if (fs.existsSync(stagedManifestPath)) {
    const stagedPapers = JSON.parse(fs.readFileSync(stagedManifestPath, "utf8"));
    console.log(`\nProcessing ${stagedPapers.length} staged PDF papers into optimized WebP...`);

    for (let idx = 0; idx < stagedPapers.length; idx++) {
      const paper = stagedPapers[idx];
      const semKey = String(paper.semester);
      const catKey = paper.category; // "past" | "model"
      const subSlug = paper.subjectSlug;
      const paperId = paper.paperId;

      const targetDir = path.join(publicPapersDir, "tu", `semester-${semKey}`, catKey, subSlug);
      const manifestPages = [];
      let firstPageOutput = null;

      console.log(` [${idx + 1}/${stagedPapers.length}] Sem ${semKey} (${catKey}): ${paper.subjectName} - ${paper.label} (${paper.pages.length} pages)`);

      for (let p = 0; p < paper.pages.length; p++) {
        const pageSrcPath = paper.pages[p];
        const pageNum = p + 1;
        const outFileName = `${paperId}-p${pageNum}.webp`;
        const outFilePath = path.join(targetDir, outFileName);

        const result = await processImageToWebP(pageSrcPath, outFilePath, true);

        totalOriginalBytes += result.originalSize;
        totalOptimizedBytes += result.size;
        totalPages++;

        if (result.isLandscape) {
          landscapeImages.push(`${paperId}-p${pageNum} (${result.width}x${result.height})`);
        }

        const publicSrc = `/papers/tu/semester-${semKey}/${catKey}/${subSlug}/${outFileName}`;
        manifestPages.push({
          src: publicSrc,
          width: result.width,
          height: result.height,
        });

        if (p === 0) {
          firstPageOutput = pageSrcPath;
        }
      }

      // Generate 360px thumbnail from the first page
      const thumbFileName = `${paperId}-thumb.webp`;
      const thumbFilePath = path.join(targetDir, thumbFileName);
      if (firstPageOutput) {
        const thumbResult = await processImageToWebP(firstPageOutput, thumbFilePath, false);
        totalOptimizedBytes += thumbResult.size;
      }
      const publicThumb = `/papers/tu/semester-${semKey}/${catKey}/${subSlug}/${thumbFileName}`;

      // Build Manifest Entry
      let subjectEntry = manifest.universities.tu.semesters[semKey][catKey].find(
        (s) => s.slug === subSlug,
      );

      if (!subjectEntry) {
        subjectEntry = {
          name: paper.subjectName,
          slug: subSlug,
          papers: [],
        };
        manifest.universities.tu.semesters[semKey][catKey].push(subjectEntry);
      }

      subjectEntry.papers.push({
        id: paperId,
        label: paper.label,
        year: paper.year,
        pages: manifestPages,
        thumb: publicThumb,
      });

      totalPapers++;
    }
  }

  // =========================================================================
  // STEP 3: Process 8th Semester Past Questions (JPG files)
  // =========================================================================
  const sem8Dir = path.join(contentResourcesDir, "q paper", "TU", "8 sem");

  if (fs.existsSync(sem8Dir)) {
    const sem8Files = fs.readdirSync(sem8Dir);
    const paperGroups = {};

    for (const file of sem8Files) {
      if (file.toLowerCase().endsWith(".pdf")) {
        continue; // Handled in staged PDFs
      }

      const paperMatch = file.match(/^paper(\d+)(?:\.(\d+))?\.jpe?g$/i);
      if (paperMatch) {
        const paperKey = `paper${paperMatch[1]}`;
        const subPage = paperMatch[2] ? parseInt(paperMatch[2], 10) + 1 : 1;

        if (!paperGroups[paperKey]) {
          paperGroups[paperKey] = [];
        }

        paperGroups[paperKey].push({
          fileName: file,
          filePath: path.join(sem8Dir, file),
          pageIndex: subPage,
          paperKey,
        });
      } else {
        unparsedFiles.push(path.join("content/resources/q paper/TU/8 sem", file));
      }
    }

    console.log(`\nProcessing ${Object.keys(paperGroups).length} Semester 8 JPG paper groups...`);

    for (const [paperKey, rawPages] of Object.entries(paperGroups)) {
      const known = KNOWN_8TH_SEM_PAPERS[paperKey];
      if (!known) {
        console.warn(`Skipping unknown paper group: ${paperKey}`);
        continue;
      }

      const sortedPages = naturalSortPages(rawPages);
      const semKey = "8";
      const catKey = known.category; // "past"
      const subSlug = known.subjectSlug;
      const paperId = `${subSlug}-${known.year}`;

      const targetDir = path.join(publicPapersDir, "tu", `semester-${semKey}`, catKey, subSlug);
      const manifestPages = [];
      let firstPageOutput = null;

      for (let i = 0; i < sortedPages.length; i++) {
        const pageItem = sortedPages[i];
        const pageNum = i + 1;
        const outFileName = `${paperId}-p${pageNum}.webp`;
        const outFilePath = path.join(targetDir, outFileName);

        const result = await processImageToWebP(pageItem.filePath, outFilePath, true);

        totalOriginalBytes += result.originalSize;
        totalOptimizedBytes += result.size;
        totalPages++;

        if (result.isLandscape) {
          landscapeImages.push(`${pageItem.fileName} (${result.width}x${result.height})`);
        }

        const publicSrc = `/papers/tu/semester-${semKey}/${catKey}/${subSlug}/${outFileName}`;
        manifestPages.push({
          src: publicSrc,
          width: result.width,
          height: result.height,
        });

        if (i === 0) {
          firstPageOutput = pageItem.filePath;
        }
      }

      // Generate 360px thumbnail from the first page
      const thumbFileName = `${paperId}-thumb.webp`;
      const thumbFilePath = path.join(targetDir, thumbFileName);
      if (firstPageOutput) {
        const thumbResult = await processImageToWebP(firstPageOutput, thumbFilePath, false);
        totalOptimizedBytes += thumbResult.size;
      }
      const publicThumb = `/papers/tu/semester-${semKey}/${catKey}/${subSlug}/${thumbFileName}`;

      let subjectEntry = manifest.universities.tu.semesters[semKey][catKey].find(
        (s) => s.slug === subSlug,
      );

      if (!subjectEntry) {
        subjectEntry = {
          name: known.subject,
          slug: subSlug,
          papers: [],
        };
        manifest.universities.tu.semesters[semKey][catKey].push(subjectEntry);
      }

      subjectEntry.papers.push({
        id: paperId,
        label: known.session,
        year: known.year,
        pages: manifestPages,
        thumb: publicThumb,
      });

      totalPapers++;
    }
  }

  // =========================================================================
  // STEP 4: Sort papers in all semesters descending by year
  // =========================================================================
  for (let s = 1; s <= 8; s++) {
    const sKey = String(s);
    for (const cat of ["past", "model"]) {
      if (manifest.universities.tu.semesters[sKey]?.[cat]) {
        for (const sub of manifest.universities.tu.semesters[sKey][cat]) {
          sub.papers.sort((a, b) => b.year - a.year);
        }
        // Also sort subjects alphabetically by name
        manifest.universities.tu.semesters[sKey][cat].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
      }
    }
  }

  // Ensure manifest parent directory exists
  const manifestDir = path.dirname(manifestPath);
  if (!fs.existsSync(manifestDir)) {
    fs.mkdirSync(manifestDir, { recursive: true });
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  console.log(`\nManifest written to: ${manifestPath}`);

  // Summary statistics
  const origMB = (totalOriginalBytes / (1024 * 1024)).toFixed(2);
  const optMB = (totalOptimizedBytes / (1024 * 1024)).toFixed(2);
  const savingsPct =
    totalOriginalBytes > 0
      ? (((totalOriginalBytes - totalOptimizedBytes) / totalOriginalBytes) * 100).toFixed(1)
      : 0;

  console.log("\n=== BUILD TOTALS ===");
  console.log(`Total Papers Processed: ${totalPapers}`);
  console.log(`Total Pages Processed:  ${totalPages}`);
  console.log(`Original Total Size:    ${origMB} MB`);
  console.log(`Optimized Total Size:   ${optMB} MB (${savingsPct}% saved)`);

  if (totalOptimizedBytes > 300 * 1024 * 1024) {
    console.warn("WARNING: Optimized total size exceeds 300 MB!");
  } else {
    console.log("Optimized total is safely under 300 MB.");
  }

  if (landscapeImages.length > 0) {
    console.log(`\nLandscape Images Detected (${landscapeImages.length}):`);
    landscapeImages.forEach((img) => console.log(` - ${img}`));
  } else {
    console.log("\nLandscape Images: None detected (all pages portrait).");
  }

  if (unparsedFiles.length > 0) {
    console.log(`\nUnparsed Files (${unparsedFiles.length}):`);
    unparsedFiles.forEach((f) => console.log(` - ${f}`));
  }
}

buildPapers().catch((err) => {
  console.error("buildPapers failed:", err);
  process.exit(1);
});
