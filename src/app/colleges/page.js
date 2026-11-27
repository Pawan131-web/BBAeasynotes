import UniversitiesPage from "../universities/page";
import { resolvePageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolvePageMetadata("/colleges", {
    title: "Colleges & Universities",
    description:
      "Explore universities and business colleges offering BBA in Nepal.",
  });
}

export default UniversitiesPage;
