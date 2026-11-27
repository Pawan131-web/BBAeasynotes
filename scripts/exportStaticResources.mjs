#!/usr/bin/env node
// frontend/scripts/exportStaticResources.mjs
// Exports static resource catalogs to content/static-resources.json

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

const RESOURCE_BROWSER_PATH = path.resolve(
  REPO_ROOT,
  "frontend/src/components/resources/ResourceBrowser.js"
);
const OUTPUT_PATH = path.resolve(REPO_ROOT, "content/static-resources.json");

function extractCatalogs(sourceCode) {
  // Extract TU_SEMESTER_SYLLABUS_CATALOG
  const syllabusMatch = sourceCode.match(/const\s+TU_SEMESTER_SYLLABUS_CATALOG\s*=\s*(\[[^;]+?\]);/s);
  if (!syllabusMatch) {
    throw new Error("Could not find TU_SEMESTER_SYLLABUS_CATALOG in ResourceBrowser.js");
  }

  // Extract TU_SEMESTER_PAST_QUESTIONS_CATALOG
  const pqMatch = sourceCode.match(/const\s+TU_SEMESTER_PAST_QUESTIONS_CATALOG\s*=\s*(\[[^;]+?\]);/s);
  if (!pqMatch) {
    throw new Error("Could not find TU_SEMESTER_PAST_QUESTIONS_CATALOG in ResourceBrowser.js");
  }

  const context = {};
  vm.createContext(context);
  const syllabusCatalog = vm.runInContext(syllabusMatch[1], context);
  const pqCatalog = vm.runInContext(pqMatch[1], context);

  return { syllabusCatalog, pqCatalog };
}

function main() {
  if (!fs.existsSync(RESOURCE_BROWSER_PATH)) {
    console.error(`Error: ResourceBrowser.js not found at ${RESOURCE_BROWSER_PATH}`);
    process.exit(1);
  }

  const fileContent = fs.readFileSync(RESOURCE_BROWSER_PATH, "utf8");
  const { syllabusCatalog, pqCatalog } = extractCatalogs(fileContent);

  const exportedResources = [];

  // Export Syllabus catalog (scope: semester)
  for (const item of syllabusCatalog) {
    exportedResources.push({
      universitySlug: "tribhuvan-university",
      semester: item.semester,
      subjectName: null,
      type: "syllabus",
      title: `TU BBA Semester ${item.semester} Syllabus`,
      url: item.url,
      year: null,
      scope: "semester",
    });
  }

  // Export Past Questions catalog (scope: semester)
  for (const item of pqCatalog) {
    exportedResources.push({
      universitySlug: "tribhuvan-university",
      semester: item.semester,
      subjectName: null,
      type: "past_paper",
      title: `TU BBA Semester ${item.semester} Past Questions`,
      url: item.url,
      year: null,
      scope: "semester",
    });
  }

  // Ensure content directory exists
  const contentDir = path.dirname(OUTPUT_PATH);
  if (!fs.existsSync(contentDir)) {
    fs.mkdirSync(contentDir, { recursive: true });
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(exportedResources, null, 2) + "\n", "utf8");

  // Print counts per type and semester
  console.log("=== Static Resources Export Summary ===");
  console.log(`Destination: ${OUTPUT_PATH}`);
  console.log(`Total exported entries: ${exportedResources.length}\n`);

  const countsByTypeAndSem = {};
  for (const r of exportedResources) {
    if (!countsByTypeAndSem[r.type]) {
      countsByTypeAndSem[r.type] = {};
    }
    countsByTypeAndSem[r.type][r.semester] = (countsByTypeAndSem[r.type][r.semester] || 0) + 1;
  }

  for (const [type, semMap] of Object.entries(countsByTypeAndSem)) {
    console.log(`Type: ${type}`);
    const sortedSemesters = Object.keys(semMap).map(Number).sort((a, b) => a - b);
    for (const sem of sortedSemesters) {
      console.log(`  Semester ${sem}: ${semMap[sem]}`);
    }
    const typeTotal = Object.values(semMap).reduce((a, b) => a + b, 0);
    console.log(`  Subtotal (${type}): ${typeTotal}\n`);
  }
}

main();
