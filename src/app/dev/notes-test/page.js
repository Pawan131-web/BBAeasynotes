import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import "katex/dist/katex.min.css";
import MarkdownContent from "@/components/notes/MarkdownContent";
import UniversalNotesReader from "@/components/notes/UniversalNotesReader";
import { extractMarkdownToc, computeReadingTimeMinutes } from "@/lib/markdown";

export const metadata = {
  title: "Markdown Render Test (Dev Only) | BBA Easy Notes",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DevNotesTestPage() {
  // Security guard: Return 404 in production builds
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  // Resolve content/tu/notes-render-test.md from repository root or current directory
  const possiblePaths = [
    path.resolve(process.cwd(), "../content/tu/notes-render-test.md"),
    path.resolve(process.cwd(), "content/tu/notes-render-test.md"),
    path.resolve(process.cwd(), "../../content/tu/notes-render-test.md"),
  ];

  let content = "";
  for (const p of possiblePaths) {
    if (fs.existsSync(/*turbopackIgnore: true*/ p)) {
      content = fs.readFileSync(/*turbopackIgnore: true*/ p, "utf-8");
      break;
    }
  }

  if (!content) {
    notFound();
  }

  const mockSubject = {
    name: "Render Verification & Test",
    slug: "render-test",
    semester: 1,
    courseCode: "DEV-101",
    university: { name: "Tribhuvan University", shortName: "TU" },
    units: [
      {
        id: 1,
        unitNumber: 1,
        title: "Markdown, Math & Media Verification",
      },
    ],
    resources: [],
  };

  const mockUnit = {
    id: 1,
    unitNumber: 1,
    title: "Markdown, Math & Media Verification",
    summary:
      "Interactive test page verifying headings, comparison tables, KaTeX math formulas, responsive media figures, and callout styling across all reading modes.",
    content,
    previousUnitNumber: null,
    nextUnitNumber: null,
  };

  const toc = extractMarkdownToc(content);
  const readingTimeMinutes = computeReadingTimeMinutes(content);

  return (
    <UniversalNotesReader
      subject={mockSubject}
      unit={mockUnit}
      toc={toc}
      readingTimeMinutes={readingTimeMinutes}
    >
      <MarkdownContent content={content} />
    </UniversalNotesReader>
  );
}
