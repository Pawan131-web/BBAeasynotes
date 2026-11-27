import Link from "next/link";
import { notFound } from "next/navigation";
import { resolvePageMetadata } from "@/lib/metadata";
import { getSettings } from "@/lib/api";
import { DEFAULT_PAGE_FLAGS } from "@/constants/launch";
import FlipClock from "@/components/results/FlipClock";

export async function generateMetadata() {
  return resolvePageMetadata("/results", {
    title: "Results Portal • Coming Soon",
    description: "Official BBA examination results portal coming soon. Real-time Nepal Standard Time clock.",
    robots: {
      index: true,
      follow: true,
    },
  });
}

export default async function ResultsPage() {
  let pageFlags = DEFAULT_PAGE_FLAGS;
  try {
    const res = await getSettings();
    if (res?.data?.pageFlags) {
      pageFlags = res.data.pageFlags;
    }
  } catch {}

  if (pageFlags.results === false) {
    notFound();
  }

  return (
    <main className="relative w-full min-h-screen bg-black text-white flex flex-col justify-between p-6 sm:p-10 lg:p-12 select-none overflow-x-hidden">
      {/* Top Header: Minimal Back to Home link */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition px-3.5 py-1.5 rounded-full border border-white/10 hover:border-white/30 bg-white/[0.04]"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Back to Home</span>
        </Link>

        <span className="text-[11px] font-mono tracking-widest text-slate-500 uppercase">
          BBA Easy Notes
        </span>
      </header>

      {/* Centerpiece: Coming Soon & Retro Split-Flap Flip Clock */}
      <div className="w-full max-w-5xl mx-auto my-auto py-12 flex flex-col items-center justify-center text-center z-10 space-y-8 sm:space-y-12">
        {/* Title */}
        <div className="space-y-3">
          <div className="inline-block px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-slate-400 text-[11px] font-mono uppercase tracking-[0.25em]">
            Results Portal
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white uppercase drop-shadow-md">
            Coming Soon
          </h1>
        </div>

        {/* The Retro Split-Flap Mechanical Flip Clock (exact Pinterest style) */}
        <div className="w-full flex items-center justify-center py-4">
          <FlipClock />
        </div>

        {/* Footer info: Nepal Timezone */}
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-mono tracking-widest text-slate-400 uppercase">
            Nepal Standard Time (UTC+05:45)
          </p>
          <p className="text-[11px] text-slate-600 font-mono">
            Synced with Kathmandu university board publication hours
          </p>
        </div>
      </div>

      {/* Bottom Footer */}
      <footer className="w-full max-w-6xl mx-auto flex items-center justify-center text-[11px] text-slate-600 font-mono z-10 pt-4">
        <span>© 2026 BBA Easy Notes · Examination Desk</span>
      </footer>
    </main>
  );
}
