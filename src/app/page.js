import { Suspense } from "react";
import { getUniversities } from "@/lib/api";
import HeroSection from "@/components/home/HeroSection";
import UniversitySection from "@/components/home/UniversitySection";
import StudyResourcesSection from "@/components/home/StudyResourcesSection";
import PracticeTestsSection from "@/components/home/PracticeTestsSection";
import BbaGlanceSection from "@/components/home/BbaGlanceSection";
import BeforeYouStartSection from "@/components/home/BeforeYouStartSection";
import LoadingSkeleton from "@/components/LoadingSkeleton";

async function HeroAndUniversities() {
  const { data, error } = await getUniversities();
  const universities = Array.isArray(data) ? data : [];

  return (
    <>
      <HeroSection universities={universities} universitiesError={error} />
      <UniversitySection universities={universities} error={error} />
    </>
  );
}

function HeroAndUniversitiesFallback() {
  return (
    <>
      <HeroSection universities={[]} universitiesError={null} />
      <section className="py-7 sm:py-10 bg-white border-b border-slate-100">
        <LoadingSkeleton variant="marquee" count={5} />
      </section>
    </>
  );
}

export default function Home() {
  return (
    <>
      <Suspense fallback={<HeroAndUniversitiesFallback />}>
        <HeroAndUniversities />
      </Suspense>
      <StudyResourcesSection />
      <PracticeTestsSection />
      <BbaGlanceSection />
      <BeforeYouStartSection />
    </>
  );
}
