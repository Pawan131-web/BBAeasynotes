import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubject, getUnit } from "@/lib/api";
import { extractMarkdownToc, computeReadingTimeMinutes } from "@/lib/markdown";
import MarkdownContent from "@/components/notes/MarkdownContent";
import UniversalNotesReader from "@/components/notes/UniversalNotesReader";
import ErrorState from "@/components/ErrorState";
import LoadingSkeleton from "@/components/LoadingSkeleton";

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
    return {
      title: "Unit Not Found — BBA Easy Notes",
      description: "The requested BBA study notes unit could not be found.",
    };
  }

  const { data: unit, status } = await getUnit(slug, unitNumber);

  if (!unit) {
    return {
      title:
        status === 404 || status === 400
          ? "Notes Not Found — BBA Easy Notes"
          : "Study Notes Reader — BBA Easy Notes",
      description: "Read structured BBA study notes for Nepali universities.",
    };
  }

  const subjectName = unit.subject?.name || "BBA Study Notes";
  const description =
    unit.summary ||
    `Read Unit ${unit.unitNumber}: ${unit.title} from ${subjectName} on BBA Easy Notes.`;

  return {
    title: `Unit ${unit.unitNumber}: ${unit.title} — ${subjectName} | BBA Easy Notes`,
    description,
  };
}

async function NotesReaderLoader({ params, searchParams }) {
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
  const toc = extractMarkdownToc(unit.content);
  const readingTimeMinutes = computeReadingTimeMinutes(unit.content);

  return (
    <UniversalNotesReader
      subject={subject}
      unit={unit}
      toc={toc}
      readingTimeMinutes={readingTimeMinutes}
    >
      <MarkdownContent content={unit.content} />
    </UniversalNotesReader>
  );
}

function NotesReaderFallback() {
  return (
    <div className="bg-white min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[260px_1fr_260px] gap-8">
        <div className="hidden lg:block space-y-3">
          <div className="h-6 w-32 rounded bg-slate-200/80 animate-pulse" />
          <div className="h-4 w-48 rounded bg-slate-200/60 animate-pulse" />
          <div className="h-4 w-44 rounded bg-slate-200/60 animate-pulse" />
          <div className="h-4 w-40 rounded bg-slate-200/60 animate-pulse" />
        </div>
        <div className="space-y-4 max-w-3xl w-full mx-auto">
          <div className="h-10 w-3/4 rounded-lg bg-slate-200/80 animate-pulse" />
          <div className="h-5 w-1/2 rounded bg-slate-200/60 animate-pulse" />
          <LoadingSkeleton variant="list" count={5} />
        </div>
        <div className="hidden xl:block space-y-4">
          <div className="h-44 rounded-xl bg-slate-100 border border-slate-200/80 animate-pulse" />
          <div className="h-36 rounded-xl bg-slate-100 border border-slate-200/80 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export default function NotesReaderPage({ params, searchParams }) {
  return (
    <Suspense fallback={<NotesReaderFallback />}>
      <NotesReaderLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
