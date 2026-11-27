import { Suspense } from "react";
import ResourceBrowser from "@/components/resources/ResourceBrowser";
import { getResources, getPapersSummary } from "@/lib/api";
import { resolvePageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolvePageMetadata("/resources/past-questions", {
    title: "BBA Questions — Board Exam Question Papers",
    description:
      "Practice authentic BBA board examination question papers organized by semester and year across Tribhuvan, Pokhara, Kathmandu, and Purbanchal universities.",
  });
}

function PastQuestionsFallback() {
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

async function PastQuestionsLoader() {
  const [{ data: initialResources }, { data: initialPapersSummary }] = await Promise.all([
    getResources({ limit: 50 }),
    getPapersSummary("tribhuvan-university"),
  ]);

  return (
    <ResourceBrowser
      type="past_question"
      title="BBA Questions"
      description="Authentic board examination question papers organized by semester and subject to practice frequently repeated questions."
      itemLabel="Questions"
      initialResources={Array.isArray(initialResources) ? initialResources : []}
      initialPapersSummary={initialPapersSummary}
    />
  );
}

export default function PastQuestionsPage() {
  return (
    <Suspense fallback={<PastQuestionsFallback />}>
      <PastQuestionsLoader />
    </Suspense>
  );
}
