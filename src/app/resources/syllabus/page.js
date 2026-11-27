import { Suspense } from "react";
import ResourceBrowser from "@/components/resources/ResourceBrowser";
import { getResources } from "@/lib/api";
import { resolvePageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolvePageMetadata("/resources/syllabus", {
    title: "BBA Syllabus — Course Outlines by Semester",
    description:
      "Explore official BBA course outlines, credit hour structures, lecture schemes, and semester marking guides across Nepali universities.",
  });
}

function SyllabusFallback() {
  return (
    <div className="bg-white min-h-screen py-10 sm:py-14 animate-pulse">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="h-6 bg-slate-100 rounded w-48" />
        <div className="h-4 bg-slate-100 rounded w-96 max-w-full" />
        <div className="h-96 bg-white rounded-2xl border border-slate-200/80 mt-6" />
      </div>
    </div>
  );
}

async function SyllabusLoader() {
  const { data: initialResources } = await getResources({
    type: "syllabus",
    limit: 50,
  });

  return (
    <ResourceBrowser
      type="syllabus"
      title="BBA Syllabus"
      description="Official university course outlines, credit hour structures, and semester marking schemes across TU, PU, KU, and PoU."
      itemLabel="Syllabus"
      initialResources={Array.isArray(initialResources) ? initialResources : []}
    />
  );
}

export default function SyllabusPage() {
  return (
    <Suspense fallback={<SyllabusFallback />}>
      <SyllabusLoader />
    </Suspense>
  );
}
