import Link from "next/link";
import { ArrowLeft, Clock, Sparkles } from "lucide-react";

export default function ComingSoon({
  title = "Feature in progress",
  description = "This module is scheduled for the next release step of the Executive Control Center.",
  category = "Coming in the next step",
}) {
  return (
    <div className="py-8 max-w-3xl mx-auto">
      <div className="bg-white dark:bg-[#121A2B] border border-[#E6EAF3] dark:border-[#1F2A44] rounded-[16px] p-8 sm:p-12 text-center shadow-xs">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EEF3FA] dark:bg-[#142345] text-[#12264F] dark:text-[#93C5FD] mb-6">
          <Clock className="w-3.5 h-3.5" />
          <span>{category}</span>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-[#EEF3FA] dark:bg-[#162035] text-[#12264F] dark:text-[#F5B82E] mx-auto flex items-center justify-center mb-5 shadow-xs">
          <Sparkles className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-3">
          {title}
        </h1>

        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed mb-8">
          {description}
        </p>

        <div className="flex items-center justify-center gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Control Center</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
