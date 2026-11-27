"use client";

import { useState } from "react";
import Link from "next/link";

export default function PdfNotesViewer({
  pdfUrl,
  title,
  unitNumber,
  subject,
}) {
  const [loadError, setLoadError] = useState(false);

  return (
    <div className="space-y-4 w-full">
      {/* Top Document Header Card */}
      <div className="rounded-2xl border p-4 sm:p-5 shadow-xs transition-colors bg-white/80 dark:bg-slate-900/80 border-slate-200/90 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/80">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Official Notes PDF
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Pokhara University &bull; BBA
              </span>
              <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200/60 dark:border-emerald-800/60">
                bbaeasynotes.com watermark
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 font-serif">
              Unit {unitNumber}: {title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verified original syllabus lecture notes & handouts. Watermarked directly for study and revision.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy/90 transition-all shadow-2xs cursor-pointer group"
              title="Open full document in a separate browser tab"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
              <span>Full Screen</span>
            </a>

            <a
              href={pdfUrl}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-2xs"
              title="Download watermarked notes PDF"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span>Download</span>
            </a>
          </div>
        </div>
      </div>

      {/* Embedded PDF Viewer */}
      <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-sm bg-slate-100 dark:bg-slate-950">
        <object
          data={`${pdfUrl}#toolbar=1&navpanes=1`}
          type="application/pdf"
          className="w-full h-[78vh] sm:h-[84vh] block"
          onError={() => setLoadError(true)}
        >
          {/* Fallback for browsers that do not support inline PDF object */}
          <div className="p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-serif">
                Unit {unitNumber}: {title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your browser supports direct PDF viewing. Tap below to launch the full document reader.
              </p>
            </div>
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-bold shadow-md hover:bg-navy/90 transition-all"
            >
              <span>Open Complete PDF Document</span>
              <span>&rarr;</span>
            </a>
          </div>
        </object>
      </div>

      {/* Supplementary / Related University Document notice */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 px-2">
        <span>Protected with bbaeasynotes.com diagonal watermark</span>
        <Link
          href={`/notes/${encodeURIComponent(subject?.slug || "")}`}
          className="hover:underline text-navy dark:text-blue-400 font-semibold"
        >
          &larr; Back to {subject?.name || "Subject"} overview
        </Link>
      </div>
    </div>
  );
}
