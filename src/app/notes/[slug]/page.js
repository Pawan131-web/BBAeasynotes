import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubject } from "@/lib/api";
import SubjectDetailClient from "@/components/notes/SubjectDetailClient";
import ErrorState from "@/components/ErrorState";
import { buildPageMetadata, DEFAULT_DESCRIPTION } from "@/lib/metadata";

export const instant = false;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { data: subject, status } = await getSubject(slug);

  if (!subject) {
    const isMissing = status === 404 || status === 400;
    return buildPageMetadata({
      title: isMissing ? "Subject Not Found" : "Study Room",
      description: DEFAULT_DESCRIPTION,
      robots: isMissing ? { index: false, follow: false } : undefined,
    });
  }

  const uniShort = subject.university?.shortName?.trim();
  const uniName = subject.university?.name?.trim();
  const uniSuffix = uniShort ? ` (${uniShort})` : "";
  const pageTitle = `${subject.name} — Semester ${subject.semester}${uniSuffix}`;

  const hasDescription = Boolean(subject.description && subject.description.trim());
  const hasOutline = Array.isArray(subject.outline) && subject.outline.length > 0;
  const shouldIndex = hasDescription || hasOutline;

  const description = hasDescription
    ? subject.description.trim()
    : DEFAULT_DESCRIPTION;

  const canonicalPath = `/notes/${encodeURIComponent(subject.slug || slug)}`;

  return buildPageMetadata({
    title: pageTitle,
    description,
    path: canonicalPath,
    robots: shouldIndex ? undefined : { index: false, follow: true },
  });
}

export default async function SubjectDetailPage({ params }) {
  const { slug } = await params;
  const { data: subject, error, status } = await getSubject(slug);

  if (status === 404 || status === 400) {
    notFound();
  }

  if (error || !subject) {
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
          <ErrorState
            title="Could not load subject"
            message={error || "We could not load this subject right now. Please try again shortly."}
          />
        </div>
      </div>
    );
  }

  return <SubjectDetailClient subject={subject} />;
}
