import Link from "next/link";
import { notFound } from "next/navigation";
import "katex/dist/katex.min.css";
import { getSubject, getUnit } from "@/lib/api";
import { extractMarkdownToc, computeReadingTimeMinutes } from "@/lib/markdown";
import MarkdownContent from "@/components/notes/MarkdownContent";
import UniversalNotesReader from "@/components/notes/UniversalNotesReader";
import PdfNotesViewer from "@/components/notes/PdfNotesViewer";
import ErrorState from "@/components/ErrorState";
import { buildPageMetadata, DEFAULT_DESCRIPTION } from "@/lib/metadata";

export const instant = false;

/**
 * Parses the ?unit= query param.
 * - Missing or empty -> defaults to 1.
 * - Must be a positive integer string ("1", "2", ...); otherwise returns null (404).
 */
function parseUnitParam(raw) {
  if (raw === undefined || raw === null || raw === "") {
    return 1;
  }
  if (Array.isArray(raw) || typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) {
    return null;
  }
  const num = Number(trimmed);
  return Number.isSafeInteger(num) && num >= 1 ? num : null;
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const unitNumber = parseUnitParam(sp?.unit);

  if (unitNumber === null) {
    return buildPageMetadata({
      title: "Unit Not Found",
      description: DEFAULT_DESCRIPTION,
      robots: { index: false, follow: false },
    });
  }

  const { data: unit, status } = await getUnit(slug, unitNumber);

  if (!unit) {
    const isMissing = status === 404 || status === 400;
    return buildPageMetadata({
      title: isMissing ? "Notes Not Found" : "Study Notes Reader",
      description: DEFAULT_DESCRIPTION,
      robots: isMissing ? { index: false, follow: false } : undefined,
    });
  }

  const subjectName = unit.subject?.name?.trim();
  const subjectSemester = unit.subject?.semester;
  const unitLabel = `Unit ${unit.unitNumber}: ${unit.title}`;
  const pageTitle = subjectName ? `${unitLabel} — ${subjectName}` : unitLabel;

  let description = unit.summary?.trim();
  if (!description) {
    if (subjectName) {
      const semText = subjectSemester ? ` (Semester ${subjectSemester})` : "";
      description = `${unitLabel} — ${subjectName}${semText} on BBA Easy Notes.`;
    } else {
      description = `${unitLabel} on BBA Easy Notes.`;
    }
  }

  const canonicalPath = `/notes/${encodeURIComponent(
    unit.subject?.slug || slug
  )}/read?unit=${unit.unitNumber}`;

  return buildPageMetadata({
    title: pageTitle,
    description,
    path: canonicalPath,
  });
}

export default async function NotesReaderPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const unitNumber = parseUnitParam(sp?.unit);
  if (unitNumber === null) {
    notFound();
  }

  const [subjectRes, unitRes] = await Promise.all([
    getSubject(slug),
    getUnit(slug, unitNumber),
  ]);

  if (
    subjectRes.status === 404 ||
    subjectRes.status === 400 ||
    unitRes.status === 404 ||
    unitRes.status === 400
  ) {
    notFound();
  }

  if (subjectRes.error || !subjectRes.data || unitRes.error || !unitRes.data) {
    const errorMessage =
      unitRes.error ||
      subjectRes.error ||
      "We could not load these study notes right now. Please try again shortly.";

    return (
      <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
        <div className="max-w-xl mx-auto space-y-4">
          <Link
            href="/notes"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 text-xs font-bold text-slate-600 hover:text-navy transition-colors shadow-2xs"
          >
            <span>←</span>
            <span>Back to Library</span>
          </Link>
          <ErrorState title="Could not load unit notes" message={errorMessage} />
        </div>
      </div>
    );
  }

  const subject = subjectRes.data;
  const unit = unitRes.data;

  const isPdf =
    typeof unit.content === "string" &&
    (unit.content.startsWith("pdf:") ||
      unit.content.trim().startsWith("/notes-pdf/") ||
      unit.content.includes(".pdf"));

  let pdfUrl = "";
  if (isPdf) {
    if (unit.content.startsWith("pdf:")) {
      pdfUrl = unit.content.replace(/^pdf:/, "").trim();
    } else if (unit.content.trim().startsWith("/notes-pdf/")) {
      pdfUrl = unit.content.trim();
    } else {
      const match = unit.content.match(/(\/notes-pdf\/[^\s\)]+\.pdf)/);
      pdfUrl = match ? match[1] : unit.content.trim();
    }
  }

  const toc = isPdf ? [] : extractMarkdownToc(unit.content);
  const readingTimeMinutes = isPdf ? 15 : computeReadingTimeMinutes(unit.content);

  return (
    <UniversalNotesReader
      subject={subject}
      unit={unit}
      toc={toc}
      readingTimeMinutes={readingTimeMinutes}
    >
      {isPdf ? (
        <PdfNotesViewer
          pdfUrl={pdfUrl}
          title={unit.title}
          unitNumber={unit.unitNumber}
          subject={subject}
        />
      ) : (
        <MarkdownContent content={unit.content} />
      )}
    </UniversalNotesReader>
  );
}
