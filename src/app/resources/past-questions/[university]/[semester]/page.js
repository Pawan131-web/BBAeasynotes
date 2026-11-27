import { Suspense } from "react";
import { notFound } from "next/navigation";
import PaperReaderClient from "@/components/resources/PaperReaderClient";
import papersManifest from "@/data/papers.manifest.json";
import { getPapersSemester } from "@/lib/api";
import { mergeSemesterPapers } from "@/lib/papersMerge";
import { buildPageMetadata } from "@/lib/metadata";

export const instant = false;

const UNIVERSITY_MAP = {
  tu: { name: "Tribhuvan University", shortCode: "TU", dbSlug: "tribhuvan-university", manifestKey: "tu" },
  "tribhuvan-university": { name: "Tribhuvan University", shortCode: "TU", dbSlug: "tribhuvan-university", manifestKey: "tu" },
  pu: { name: "Pokhara University", shortCode: "PU", dbSlug: "pokhara-university", manifestKey: "pu" },
  "pokhara-university": { name: "Pokhara University", shortCode: "PU", dbSlug: "pokhara-university", manifestKey: "pu" },
  ku: { name: "Kathmandu University", shortCode: "KU", dbSlug: "kathmandu-university", manifestKey: "ku" },
  "kathmandu-university": { name: "Kathmandu University", shortCode: "KU", dbSlug: "kathmandu-university", manifestKey: "ku" },
  purbanchal: { name: "Purbanchal University", shortCode: "PuU", dbSlug: "purbanchal-university", manifestKey: "purbanchal" },
  "pu-east": { name: "Purbanchal University", shortCode: "PuU", dbSlug: "purbanchal-university", manifestKey: "purbanchal" },
  "purbanchal-university": { name: "Purbanchal University", shortCode: "PuU", dbSlug: "purbanchal-university", manifestKey: "purbanchal" },
};

/**
 * Normalizes semester route parameter ("semester-8" or "8") to integer number (8).
 */
function parseSemesterParam(param) {
  if (!param) return null;
  const cleaned = String(param).toLowerCase().replace(/^semester-?/, "");
  const num = parseInt(cleaned, 10);
  return Number.isInteger(num) && num >= 1 && num <= 8 ? num : null;
}

export async function generateStaticParams() {
  const params = [];
  const universities = papersManifest?.universities || {};

  for (const [uniSlug, uniData] of Object.entries(universities)) {
    const semesters = uniData.semesters || {};
    for (const semKey of Object.keys(semesters)) {
      params.push({
        university: uniSlug,
        semester: `semester-${semKey}`,
      });
    }
  }

  return params;
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const uni = resolvedParams?.university?.toLowerCase() || "tu";
  const semNum = parseSemesterParam(resolvedParams?.semester);

  const uniConfig = UNIVERSITY_MAP[uni];
  const uniName = uniConfig?.name || "Tribhuvan University";
  const uniCode = uniConfig?.shortCode || "TU";
  const semTitle = semNum ? `Semester ${semNum}` : "Curriculum";

  return buildPageMetadata({
    title: `${uniCode} BBA ${semTitle} Questions and Model Papers | BBA Easy Notes`,
    description: `Access verified previous examination papers and model questions for ${uniName} BBA ${semTitle}. Handcrafted reading experience on BBA Easy Notes.`,
    path: `/resources/past-questions/${encodeURIComponent(uni)}/semester-${semNum || 8}`,
  });
}

function ReaderFallback() {
  return (
    <div className="bg-white min-h-screen py-10 sm:py-14 animate-pulse">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="h-6 bg-slate-100 rounded w-48" />
        <div className="h-8 bg-slate-100 rounded w-96 max-w-full" />
        <div className="h-96 bg-white rounded-2xl border border-slate-200/80 mt-6" />
      </div>
    </div>
  );
}

export default async function PaperReaderPage({ params }) {
  const resolvedParams = await params;
  const uni = resolvedParams?.university?.toLowerCase() || "";
  const semNum = parseSemesterParam(resolvedParams?.semester);

  if (!uni || !semNum) {
    notFound();
  }

  const uniConfig = UNIVERSITY_MAP[uni];
  if (!uniConfig) {
    notFound();
  }

  // 1. Static source from papers.manifest.json
  const staticUniData =
    papersManifest?.universities?.[uniConfig.manifestKey] ||
    papersManifest?.universities?.[uni];
  const staticSemesterData = staticUniData?.semesters?.[String(semNum)] || null;

  // 2. Database source from getPapersSemester (cached 60s, never throws)
  const { data: dbSemesterData } = await getPapersSemester(uniConfig.dbSlug, semNum);

  // 3. Merge both sources (deduped by subject, category, label; static wins; sorted year desc then label)
  const mergedSemesterData = mergeSemesterPapers(staticSemesterData, dbSemesterData);

  const totalPapers =
    mergedSemesterData?.counts?.total ??
    (mergedSemesterData?.past?.length || 0) + (mergedSemesterData?.model?.length || 0);

  // If neither static nor database has any papers for this university/semester, return 404
  if (totalPapers === 0) {
    notFound();
  }

  return (
    <Suspense fallback={<ReaderFallback />}>
      <PaperReaderClient
        universitySlug={uni}
        universityName={uniConfig.name}
        semesterNumber={semNum}
        semesterData={mergedSemesterData}
      />
    </Suspense>
  );
}
