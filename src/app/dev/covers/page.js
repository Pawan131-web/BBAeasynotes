import fs from "fs";
import path from "path";
import { notFound } from "next/navigation";
import CoverGalleryClient from "./CoverGalleryClient";

export const metadata = {
  title: "Cover Engine Verification Gallery | Dev",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DevCoversPage() {
  // Development-only gallery: return 404 in production environment
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  // Load real subject curriculum data
  let subjects = [];
  try {
    const subjectsPath = path.join(
      process.cwd(),
      "../content/tu/subjects-final.json"
    );
    if (fs.existsSync(subjectsPath)) {
      const rawData = fs.readFileSync(subjectsPath, "utf8");
      const parsed = JSON.parse(rawData);
      subjects = (parsed.subjects || []).filter((s) => {
        const name = (s.name || "").toLowerCase();
        return (
          !name.includes("internship") &&
          !name.includes("summer project") &&
          !name.includes("practicum")
        );
      });
    }
  } catch (err) {
    console.error("Failed to read subjects-final.json in dev gallery:", err);
  }

  return <CoverGalleryClient subjects={subjects} />;
}
