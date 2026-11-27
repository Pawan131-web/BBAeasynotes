import TopUniversitiesCurvedSection from "@/components/colleges/TopUniversitiesCurvedSection";
import CollegesScrollGallery from "@/components/colleges/CollegesScrollGallery";
import { resolvePageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolvePageMetadata("/universities", {
    title: "Colleges & Universities",
    description:
      "Explore universities and business colleges offering BBA in Nepal.",
  });
}

export default function UniversitiesPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* 1. First Section: 3D Curved Cylindrical Panorama Carousel */}
      <TopUniversitiesCurvedSection />

      {/* 2. Scroll-Triggered Section: TU & PU Colleges Gallery */}
      <CollegesScrollGallery />
    </main>
  );
}
