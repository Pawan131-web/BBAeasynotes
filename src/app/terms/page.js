import Link from "next/link";
import { resolvePageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolvePageMetadata("/terms", {
    title: "Terms of Use",
    description:
      "Plain-language terms for reading study materials and using forms on BBA Easy Notes.",
  });
}

const LAST_UPDATED = "November 18, 2026";

const SECTIONS = [
  {
    number: "01",
    title: "Educational study materials",
    subtitle: "Free general study help",
    paragraphs: [
      "The notes, syllabus outlines, past papers, model papers, and other study materials on BBA Easy Notes are provided free for educational use as general study help.",
      "We do our best to keep materials helpful and organized, but we do not guarantee that every note or resource is complete, up to date, or free of mistakes, and we cannot guarantee exam results.",
    ],
  },
  {
    number: "02",
    title: "Check official university sources",
    subtitle: "Verify important academic details",
    paragraphs: [
      "Syllabi, exam formats, grading rules, and schedules can change. Students should always check important academic and exam details against official university notices, departments, and published curricula.",
    ],
  },
  {
    number: "03",
    title: "Independence from universities",
    subtitle: "No official affiliation",
    paragraphs: [
      "Unless explicitly stated otherwise on a specific page, BBA Easy Notes is an independent study resource and is not affiliated with, endorsed by, or officially connected to any university or college.",
    ],
  },
  {
    number: "04",
    title: "Fair use of site forms",
    subtitle: "Keep submissions genuine",
    paragraphs: [
      "You must not misuse the contact or request forms on this site. This includes sending spam, running automated or bulk submissions, impersonating others, or submitting abusive, harmful, or unlawful content.",
      "If you have questions about these terms, you can write to bbaeasynotess@gmail.com.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white">
      <article className="bg-white font-sans antialiased text-slate-900">
        {/* Top Editorial Header */}
        <div className="pt-12 sm:pt-16 pb-10 sm:pb-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-3">
              Terms · Last updated {LAST_UPDATED}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-normal text-slate-900 tracking-[-0.02em] leading-[1.2] text-left">
              Terms of{" "}
              <span className="font-semibold text-slate-950">Use.</span>
            </h1>
            <p className="mt-5 text-base sm:text-[17px] text-slate-600 leading-relaxed font-normal max-w-3xl">
              These plain-language terms explain what to expect when you read
              study materials or submit forms on BBA Easy Notes.
            </p>
          </div>
        </div>

        {/* Terms Sections */}
        <div className="py-14 sm:py-20 bg-slate-50/70 border-t border-slate-100">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-12 sm:space-y-14">
              {SECTIONS.map((section) => (
                <section
                  key={section.number}
                  className="pt-8 first:pt-0 first:border-t-0 border-t border-slate-200/80 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start"
                >
                  <div className="md:col-span-5">
                    <span className="text-xs font-bold text-slate-600 tracking-widest uppercase block mb-1">
                      SECTION {section.number}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
                      {section.title}
                    </h2>
                    <p className="text-xs sm:text-sm font-medium text-blue-600 mt-1">
                      {section.subtitle}
                    </p>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    {section.paragraphs.map((text, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-[15px] text-slate-700 leading-relaxed font-normal"
                      >
                        {text}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Bottom Summary Ribbon */}
            <div className="mt-16 pt-8 border-t border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
              <p>Last updated: {LAST_UPDATED}.</p>
              <div className="flex flex-wrap items-center gap-4 text-slate-700 font-medium">
                <span>
                  Contact:{" "}
                  <a href="mailto:bbaeasynotess@gmail.com" className="text-blue-600 hover:underline">
                    bbaeasynotess@gmail.com
                  </a>
                </span>
                <span>•</span>
                <Link href="/privacy" className="text-blue-600 hover:underline">
                  Privacy Policy
                </Link>
                <span>•</span>
                <Link
                  href="/copyright"
                  className="text-blue-600 hover:underline"
                >
                  Copyright &amp; DMCA Report
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
