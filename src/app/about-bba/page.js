import BbaInfoSection from "@/components/bba-info/BbaInfoSection";
import { resolvePageMetadata } from "@/lib/metadata";
import { getResolvedContent } from "@/lib/content";

export async function generateMetadata() {
  return resolvePageMetadata("/about-bba", {
    title: "BBA Info & Details",
    description:
      "Comprehensive guide to the Bachelor of Business Administration (BBA) in Nepal across TU, PU, KU, and Purbanchal University. Syllabuses, curriculum, core specializations, and career pathways.",
  });
}

export default async function AboutBbaPage() {
  const content = await getResolvedContent();
  return (
    <main className="min-h-screen bg-white">
      <BbaInfoSection content={content.bbaInfo} />
    </main>
  );
}
