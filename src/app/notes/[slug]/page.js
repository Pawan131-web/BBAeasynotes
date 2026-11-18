import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubject } from "@/lib/api";
import SubjectDetailClient from "@/components/notes/SubjectDetailClient";
import ErrorState from "@/components/ErrorState";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export const instant = false;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { data: subject, status } = await getSubject(slug);

  if (!subject) {
    return {
      title:
        status === 404 || status === 400
          ? "Subject Not Found — BBA Easy Notes"
          : "Study Room — BBA Easy Notes",
      description: "BBA study notes, syllabus, and exam resources for Nepali universities.",
    };
  }

  const uniSuffix = subject.university?.shortName
    ? ` (${subject.university.shortName})`
    : "";
  const description =
    subject.description ||
    `${subject.name} — Semester ${subject.semester} BBA study notes, syllabus, and exam resources${uniSuffix}.`;

  const hasNoUnits = (subject.units?.length ?? 0) === 0;
  const hasNoResources = (subject.resources?.length ?? 0) === 0;

  return {
    title: `${subject.name} (Semester ${subject.semester}) — BBA Easy Notes`,
    description,
    ...(hasNoUnits && hasNoResources
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}

async function SubjectDetailLoader({ slug }) {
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

function SubjectDetailFallback() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-8 px-4 sm:px-6">
      <div className="max-w-[1440px] mx-auto space-y-6">
        <div className="h-32 rounded-2xl bg-white border border-slate-200/90 animate-pulse" />
        <LoadingSkeleton variant="cards" count={3} />
      </div>
    </div>
  );
}

export default async function SubjectDetailPage({ params }) {
  const { slug } = await params;

  return (
    <Suspense fallback={<SubjectDetailFallback />}>
      <SubjectDetailLoader slug={slug} />
    </Suspense>
  );
}
