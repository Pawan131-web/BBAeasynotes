// frontend/scripts/testResourceMerge.mjs
// Verifies PART 0 resource merge logic:
// 1. Current state: 0 database resources -> 8 static resources (unchanged)
// 2. 1 test resource (new URL) -> 9 resources (1 DB + all 8 static intact)
// 3. 1 test resource (duplicate URL) -> 8 resources (DB replaces static, 7 remaining static intact)

import { normalizeResourceUrl } from "../src/lib/api.js";

const TU_SEMESTER_SYLLABUS_CATALOG = [
  { id: "tu-syllabus-sem-1", name: "Semester 1", semester: 1, url: "https://drive.google.com/file/d/1SXvcPO7Kh3Nk0TxNs0kXJWXHLhGk0gUe/view?usp=drivesdk" },
  { id: "tu-syllabus-sem-2", name: "Semester 2", semester: 2, url: "https://drive.google.com/file/d/1XumJZ3l1LqeQ750YiGVJYwIm57fzOocv/view?usp=drivesdk" },
  { id: "tu-syllabus-sem-3", name: "Semester 3", semester: 3, url: "https://drive.google.com/file/d/11DVMq-AIyBb3zOAVeyKHpn6Rmn-FC_TQ/view?usp=drive_link" },
  { id: "tu-syllabus-sem-4", name: "Semester 4", semester: 4, url: "https://drive.google.com/file/d/1yC3oQzak2HY8M4PrCuAVKplq_2aFQsBA/view?usp=drivesdk" },
  { id: "tu-syllabus-sem-5", name: "Semester 5", semester: 5, url: "https://drive.google.com/file/d/1TwxI6Y-zSr7fKVG0Lb1e1HO1c5Xfr7wy/view?usp=drivesdk" },
  { id: "tu-syllabus-sem-6", name: "Semester 6", semester: 6, url: "https://drive.google.com/file/d/1oZ5kSlWPFmv9eiUQY7qrwledJV1DSJ_F/view?usp=drivesdk" },
  { id: "tu-syllabus-sem-7", name: "Semester 7", semester: 7, url: "https://drive.google.com/file/d/11keoSS4qSVqadcJ98EPziR2Wu92sBWed/view?usp=drivesdk" },
  { id: "tu-syllabus-sem-8", name: "Semester 8", semester: 8, url: "https://drive.google.com/file/d/1oEphm-2quiRAXDSXyhJr-yA7l_sfnixS/view?usp=drivesdk" },
];

function simulateDisplayedItems(apiResources, baseCatalog = TU_SEMESTER_SYLLABUS_CATALOG, selectedUni = null, selectedSem = "", search = "") {
  // 1. Format database resources and apply active semester & search filters
  const dbItems = (apiResources || [])
    .map((item) => {
      const sem = item.subject?.semester || item.semester || 1;
      return {
        id: String(item.id),
        name: item.title || `Semester ${sem}`,
        semester: sem,
        url: item.url,
        isFromDb: true,
      };
    })
    .filter((item) => {
      if (selectedSem && String(item.semester) !== selectedSem) return false;
      if (search) {
        const q = search.toLowerCase().trim();
        const numMatch = q.match(/\b([1-8])\b/) || q.match(/([1-8])/);
        const targetNum = numMatch ? parseInt(numMatch[1], 10) : null;
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesNum = targetNum !== null && item.semester === targetNum;
        if (!matchesName && !matchesNum) return false;
      }
      return true;
    });

  // 2. Set of normalized URLs from the database (database wins)
  const dbNormalizedUrls = new Set(
    dbItems.map((item) => normalizeResourceUrl(item.url)).filter(Boolean)
  );

  // 3. Static catalog entries
  let staticItems = [];
  if (!selectedUni || selectedUni === "tribhuvan-university") {
    staticItems = baseCatalog
      .filter((item) => {
        if (selectedSem && String(item.semester) !== selectedSem) return false;
        if (search) {
          const q = search.toLowerCase().trim();
          const numMatch = q.match(/\b([1-8])\b/) || q.match(/([1-8])/);
          const targetNum = numMatch ? parseInt(numMatch[1], 10) : null;
          const matchesName = item.name.toLowerCase().includes(q);
          const matchesNum = targetNum !== null && item.semester === targetNum;
          if (!matchesName && !matchesNum) return false;
        }
        return true;
      })
      .filter((item) => !dbNormalizedUrls.has(normalizeResourceUrl(item.url)));
  }

  const merged = [...dbItems, ...staticItems];
  merged.sort((a, b) => {
    if (a.semester !== b.semester) return a.semester - b.semester;
    return (a.name || "").localeCompare(b.name || "");
  });

  return merged;
}

console.log("=== RUNNING MERGE LOGIC VERIFICATION ===");

// TEST 1: Current DB state (0 resources)
const test0 = simulateDisplayedItems([]);
console.log(`Test 1 (0 DB resources): Total items = ${test0.length} (Expected 8)`);
if (test0.length !== 8) throw new Error("Test 1 failed: Expected 8 items with 0 DB resources");
const allFromStatic = test0.every(item => !item.isFromDb);
console.log(`Test 1 verification: all 8 items come from static catalog = ${allFromStatic}`);

// TEST 2: 1 DB resource with a unique URL
const mockDbResource1 = {
  id: 999,
  title: "Special TU Syllabus Addendum",
  semester: 3,
  url: "https://example.com/syllabus-addendum.pdf",
};
const test1 = simulateDisplayedItems([mockDbResource1]);
console.log(`Test 2 (1 test resource with new URL): Total items = ${test1.length} (Expected 9)`);
if (test1.length !== 9) throw new Error("Test 2 failed: Expected 9 items");
const staticKeptCount = test1.filter(item => !item.isFromDb).length;
console.log(`Test 2 verification: static items kept = ${staticKeptCount} (all 8 intact)`);
if (staticKeptCount !== 8) throw new Error("Test 2 failed: Static list was not complete");

// TEST 3: 1 DB resource with duplicate URL (same Google Drive file ID with different query params)
const mockDbResourceDuplicate = {
  id: 1001,
  title: "Admin Managed TU BBA Sem 1 Syllabus",
  semester: 1,
  url: "https://drive.google.com/file/d/1SXvcPO7Kh3Nk0TxNs0kXJWXHLhGk0gUe/preview", // same file ID as sem 1
};
const test3 = simulateDisplayedItems([mockDbResourceDuplicate]);
console.log(`Test 3 (1 duplicate DB resource): Total items = ${test3.length} (Expected 8)`);
if (test3.length !== 8) throw new Error("Test 3 failed: Expected 8 items");
const dbItemInTest3 = test3.find(item => item.isFromDb);
console.log(`Test 3 verification: DB item took precedence = ${Boolean(dbItemInTest3)} (ID: ${dbItemInTest3?.id}, Title: "${dbItemInTest3?.name}")`);

// TEST 4: Filter checks with merged items
const testSem3 = simulateDisplayedItems([mockDbResource1], TU_SEMESTER_SYLLABUS_CATALOG, null, "3");
console.log(`Test 4 (Filter Semester 3 with 1 DB item in Sem 3): Total items = ${testSem3.length} (Expected 2: static Sem 3 + DB Sem 3)`);
if (testSem3.length !== 2) throw new Error("Test 4 failed: Expected 2 items for semester 3");

console.log("ALL TESTS PASSED SUCCESSFULLY!");
