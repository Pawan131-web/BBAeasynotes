import { Suspense } from "react";
import { getUniversities } from "@/lib/api";
import TopUniversitiesCurvedSection from "@/components/colleges/TopUniversitiesCurvedSection";
import CollegesScrollGallery from "@/components/colleges/CollegesScrollGallery";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export const metadata = {
  title: "Colleges & Universities — BBA Easy Notes",
  description:
    "Explore universities and business colleges offering BBA in Nepal.",
};

async function UniversitiesCarouselLoader() {
  const { data, error } = await getUniversities();
  const universities = Array.isArray(data) ? data : [];

  return (
    <TopUniversitiesCurvedSection universities={universities} error={error} />
  );
}

export default function UniversitiesPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* 1. First Section: 3D Curved Cylindrical Panorama Carousel (Live API) */}
      <Suspense fallback={<LoadingSkeleton variant="carousel" count={3} />}>
        <UniversitiesCarouselLoader />
      </Suspense>

      {/* 2. Scroll-Triggered Section: TU & PU Colleges Gallery (Untouched per Task F1) */}
      <CollegesScrollGallery />
    </main>
  );
}
