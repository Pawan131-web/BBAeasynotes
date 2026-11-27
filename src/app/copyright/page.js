import Link from "next/link";
import { resolvePageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolvePageMetadata("/copyright", {
    title: "Copyright & DMCA Report",
    description:
      "How to report material on BBA Easy Notes that you believe infringes your rights.",
  });
}

const LAST_UPDATED = "November 18, 2026";

const SECTIONS = [
  {
    number: "01",
    title: "Reporting a copyright concern",
    subtitle: "What to send us",
    paragraphs: [
      "If you believe that any note, document, image, link, or other material on BBA Easy Notes infringes your rights, please send a message to bbaeasynotess@gmail.com.",
    ],
    bullets: [
      "The exact page link (URL) on this site where the material appears.",
      "A clear description of what material is affected.",
      "Proof of ownership, or proof that you are authorized to act for the owner.",
    ],
  },
  {
    number: "02",
    title: "Review and removal",
    subtitle: "How we handle reports",
    paragraphs: [
      "Once we receive your report with the details above, we will review it and remove the material promptly when appropriate.",
      "If we need a small clarification to locate the right page or verify ownership, we will reply to the email address you contacted us from.",
    ],
  },
];

export default function CopyrightPage() {
  return (
    <main className="min-h-screen bg-white">
      <article className="bg-white font-sans antialiased text-slate-900">
        {/* Top Editorial Header */}
        <div className="pt-12 sm:pt-16 pb-10 sm:pb-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-3">
              Copyright · Last updated {LAST_UPDATED}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-normal text-slate-900 tracking-[-0.02em] leading-[1.2] text-left">
              Copyright &amp;{" "}
              <span className="font-semibold text-slate-950">DMCA Report.</span>
            </h1>
            <p className="mt-5 text-base sm:text-[17px] text-slate-600 leading-relaxed font-normal max-w-3xl">
              We respect the rights of authors, teachers, and publishers. Use
              the steps below if you want to report material on BBA Easy Notes.
            </p>
          </div>
        </div>

        {/* Copyright Sections */}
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

                    {section.bullets && (
                      <ul className="space-y-2.5 pt-2">
                        {section.bullets.map((item, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                            <span className="text-sm text-slate-600 leading-relaxed font-normal">
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ))}
            </div>

            {/* Bottom Summary Ribbon */}
            <div className="mt-16 pt-8 border-t border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
              <p>Last updated: {LAST_UPDATED}.</p>
              <div className="flex flex-wrap items-center gap-4 text-slate-700 font-medium">
                <span>
                  Report to:{" "}
                  <a href="mailto:bbaeasynotess@gmail.com" className="text-blue-600 hover:underline">
                    bbaeasynotess@gmail.com
                  </a>
                </span>
                <span>•</span>
                <Link href="/privacy" className="text-blue-600 hover:underline">
                  Privacy Policy
                </Link>
                <span>•</span>
                <Link href="/terms" className="text-blue-600 hover:underline">
                  Terms of Use
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
