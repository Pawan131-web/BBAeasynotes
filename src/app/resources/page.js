import Link from "next/link";
import { resolvePageMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolvePageMetadata("/resources", {
    title: "BBA Study Resources — Notes, Syllabus, Question Papers & Results",
    description:
      "Curated academic materials for BBA students across Nepal: chapter notes by subject, official syllabus outlines, previous board exam question papers, and university results.",
  });
}

const RESOURCE_ITEMS = [
  {
    id: "notes",
    title: "Notes",
    subtitle: "Study Materials",
    description:
      "Unit-by-unit concept breakdowns, formula sheets, and numerical step-by-step solutions for exam preparation.",
    href: "/notes",
    actionText: "Browse Notes",
    theme: {
      iconBg: "bg-[#E3F5EE] text-[#0B7A58]",
      hoverText: "group-hover:text-[#0B7A58]",
    },
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
        />
      </svg>
    ),
  },
  {
    id: "syllabus",
    title: "Syllabus",
    subtitle: "Course Outlines",
    description:
      "Official university course outlines, credit hour allocations, semester marking schemes, and subject objectives.",
    href: "/resources/syllabus",
    actionText: "Browse Syllabus",
    theme: {
      iconBg: "bg-[#EAF1FF] text-[#1D5FD1]",
      hoverText: "group-hover:text-[#1D5FD1]",
    },
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-5.25 6.557q0 .127.009.254"
        />
      </svg>
    ),
  },
  {
    id: "past-questions",
    title: "Question Papers",
    subtitle: "Board Exam Archives",
    description:
      "Authentic previous board examination question papers organized by semester and subject to practice frequently asked topics.",
    href: "/resources/past-questions",
    actionText: "Browse Question Papers",
    theme: {
      iconBg: "bg-[#FFF0E0] text-[#D9780A]",
      hoverText: "group-hover:text-[#D9780A]",
    },
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
        />
      </svg>
    ),
  },
  {
    id: "results",
    title: "Results",
    subtitle: "Exam Portals",
    description:
      "Official university result checking portals, grading scale references, and semester evaluation mark-sheets.",
    href: "/results",
    actionText: "Check Results",
    theme: {
      iconBg: "bg-[#F3E8FF] text-[#7E22CE]",
      hoverText: "group-hover:text-[#7E22CE]",
    },
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    ),
  },
];

export default function ResourcesHubPage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-20 sm:pb-28">
        {/* Simple & Clean Editorial Header like About Us */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-normal text-slate-900 tracking-[-0.02em] leading-[1.2]">
            Academic resources for{" "}
            <span className="font-semibold text-slate-950">
              BBA scholars.
            </span>
          </h1>
          <p className="mt-4 sm:mt-5 text-base sm:text-[17px] text-slate-600 leading-relaxed font-normal">
            Everything you need for your semester studies: chapter notes, course
            syllabus structures, previous board exam question papers, and official result portals.
          </p>
        </div>

        {/* 4 Clean Resource Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-6">
          {RESOURCE_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group relative flex flex-col justify-between bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all duration-200"
            >
              <div>
                {/* Minimalist Icon */}
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mb-5 ${item.theme.iconBg} group-hover:scale-105 transition-transform duration-200`}
                >
                  {item.icon}
                </div>

                {/* Title & Subtitle */}
                <h2
                  className={`text-lg sm:text-xl font-semibold text-slate-900 tracking-tight transition-colors ${item.theme.hoverText}`}
                >
                  {item.title}
                </h2>
                <p className="text-xs font-semibold text-blue-600 mt-1 mb-2.5">
                  {item.subtitle}
                </p>

                {/* Description */}
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>

              {/* Action Link */}
              <div className="mt-7 pt-4 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-900">
                <span
                  className={`transition-colors inline-flex items-center gap-1.5 ${item.theme.hoverText}`}
                >
                  <span>{item.actionText}</span>
                  <span
                    aria-hidden="true"
                    className="group-hover:translate-x-1 transition-transform duration-200"
                  >
                    &rarr;
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
