import Link from "next/link";
import { resolvePageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolvePageMetadata("/privacy", {
    title: "Privacy Policy",
    description:
      "Plain-language summary of what BBA Easy Notes collects through its forms, how it is stored, and how to ask for deletion.",
  });
}

const LAST_UPDATED = "November 18, 2026";

const SECTIONS = [
  {
    number: "01",
    title: "What this site collects",
    subtitle: "Only what you type into a form",
    paragraphs: [
      "BBA Easy Notes collects only the information you choose to type into our contact and study material request forms: your name, your email address, and your message (along with the topic you pick on the contact form).",
      "There are no visitor accounts on this site at this time. You can browse all notes, subjects, and resources without signing up or sharing personal information.",
    ],
  },
  {
    number: "02",
    title: "How your message is stored and used",
    subtitle: "Private inbox, limited purpose",
    paragraphs: [
      "Messages sent through the contact and request forms are stored in the site's database and are visible only to the site administrator.",
      "We use the details you send only to reply to you and to improve the site and its study materials. We do not sell your information or share it with advertisers.",
    ],
  },
  {
    number: "03",
    title: "Cookies, analytics, and third parties",
    subtitle: "No ads or visitor tracking",
    paragraphs: [
      "This site does not use advertising or analytics cookies. There are no analytics scripts, tracking pixels, advertising networks, or third-party embeds on public pages, and the site does not store visitor data in browser storage.",
      "An httpOnly session cookie is used strictly for the private administrator sign-in area and is not set for public visitors.",
      "This site loads web fonts from Google Fonts (fonts.googleapis.com), which means your browser requests font files from Google's servers when loading pages. Some published notices, subject covers, or study resources may also load externally hosted images or link out to third-party websites; those external services operate under their own privacy practices.",
    ],
  },
  {
    number: "04",
    title: "Asking for your message to be deleted",
    subtitle: "How to contact us about your data",
    paragraphs: [
      "If you submitted a message through a form on this site and would like it deleted from our database, please send an email to bbaeasynotess@gmail.com with the email address you used and enough detail for us to find your message. We will remove it once we confirm the request.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white">
      <article className="bg-white font-sans antialiased text-slate-900">
        {/* Top Editorial Header */}
        <div className="pt-12 sm:pt-16 pb-10 sm:pb-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-3">
              Policy · Last updated {LAST_UPDATED}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-normal text-slate-900 tracking-[-0.02em] leading-[1.2] text-left">
              Privacy{" "}
              <span className="font-semibold text-slate-950">Policy.</span>
            </h1>
            <p className="mt-5 text-base sm:text-[17px] text-slate-600 leading-relaxed font-normal max-w-3xl">
              This page explains in plain language what information BBA Easy
              Notes collects when you visit or use our forms, how it is handled,
              and how you can ask for it to be removed.
            </p>
          </div>
        </div>

        {/* Policy Sections */}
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
                <Link href="/terms" className="text-blue-600 hover:underline">
                  Terms of Use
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
