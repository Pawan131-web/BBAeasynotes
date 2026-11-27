import AboutUsSection from "@/components/about/AboutUsSection";
import { resolvePageMetadata } from "@/lib/metadata";
import { getResolvedContent } from "@/lib/content";

export async function generateMetadata() {
  return resolvePageMetadata("/about-us", {
    title: "About Us & Vision",
    description:
      "Discover the origin story, creator vision, and governance policies of BBA Easy Notes, Nepal's student-first management learning sanctuary.",
  });
}

export default async function AboutUsPage() {
  const content = await getResolvedContent();
  return (
    <main className="min-h-screen bg-white">
      <AboutUsSection content={content.about} />
    </main>
  );
}
