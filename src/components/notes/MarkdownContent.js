// Server Component: renders sanitized Markdown using react-markdown.
// Supports sanitized Markdown, KaTeX math ($...$ and $$...$$), site-relative
// /notes-media/ figures (.svg, .webp, .png), styled pedagogical callouts, and responsive tables.
// Never uses dangerouslySetInnerHTML; script tags and raw HTML are removed by rehype-sanitize.

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeSanitize from "rehype-sanitize";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import { isSafeHttpUrl } from "@/lib/api";
import { isAllowedNotesMediaImage } from "@/lib/notesMedia";
import NotesMediaFigure from "./NotesMediaFigure";

function safeUrlTransform(url) {
  if (typeof url === "string" && url.trim().startsWith("/notes-media/")) {
    return url.trim();
  }
  return isSafeHttpUrl(url) ? url.trim() : "";
}

const CALLOUT_TYPES = [
  "key point",
  "example",
  "formula",
  "note",
  "warning",
  "exam tip",
  "remember",
  "mnemonic",
  "beyond the syllabus",
  "quick revision",
  "common mistake",
];

const CALLOUT_CONFIGS = {
  "key point": {
    borderClass: "border-emerald-600 dark:border-emerald-400 [[data-reader-theme=sepia]_&]:border-emerald-700",
    bgClass: "bg-emerald-50/80 dark:bg-emerald-950/30 [[data-reader-theme=sepia]_&]:bg-[#d8e6d8]/65",
    iconColorClass: "text-emerald-600 dark:text-emerald-400 [[data-reader-theme=sepia]_&]:text-emerald-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="7.5" cy="15.5" r="5.5" />
        <path d="m21 2-9.6 9.6" />
        <path d="m15.5 7.5 3 3M18.5 4.5l3 3" />
      </svg>
    ),
  },
  example: {
    borderClass: "border-indigo-600 dark:border-indigo-400 [[data-reader-theme=sepia]_&]:border-indigo-700",
    bgClass: "bg-indigo-50/75 dark:bg-indigo-950/30 [[data-reader-theme=sepia]_&]:bg-[#ded9cb]/70",
    iconColorClass: "text-indigo-600 dark:text-indigo-400 [[data-reader-theme=sepia]_&]:text-indigo-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
        <path d="M9 18h6" />
        <path d="M10 22h4" />
      </svg>
    ),
  },
  formula: {
    borderClass: "border-blue-600 dark:border-blue-400 [[data-reader-theme=sepia]_&]:border-blue-700",
    bgClass: "bg-blue-50/75 dark:bg-blue-950/30 [[data-reader-theme=sepia]_&]:bg-[#d4e1ed]/65",
    iconColorClass: "text-blue-600 dark:text-blue-400 [[data-reader-theme=sepia]_&]:text-blue-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 4H6l7 8-7 8h12" />
      </svg>
    ),
  },
  note: {
    borderClass: "border-slate-500 dark:border-slate-400 [[data-reader-theme=sepia]_&]:border-[#7d6f5d]",
    bgClass: "bg-slate-100/80 dark:bg-slate-900/40 [[data-reader-theme=sepia]_&]:bg-[#ebe2cf]/70",
    iconColorClass: "text-slate-600 dark:text-slate-400 [[data-reader-theme=sepia]_&]:text-[#7d6f5d]",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
    ),
  },
  warning: {
    borderClass: "border-amber-600 dark:border-amber-400 [[data-reader-theme=sepia]_&]:border-amber-700",
    bgClass: "bg-amber-50/80 dark:bg-amber-950/35 [[data-reader-theme=sepia]_&]:bg-[#eddcb8]/75",
    iconColorClass: "text-amber-600 dark:text-amber-400 [[data-reader-theme=sepia]_&]:text-amber-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  "exam tip": {
    borderClass: "border-orange-600 dark:border-orange-400 [[data-reader-theme=sepia]_&]:border-orange-700",
    bgClass: "bg-orange-50/80 dark:bg-orange-950/35 [[data-reader-theme=sepia]_&]:bg-[#ebd4be]/75",
    iconColorClass: "text-orange-600 dark:text-orange-400 [[data-reader-theme=sepia]_&]:text-orange-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    ),
  },
  remember: {
    borderClass: "border-cyan-600 dark:border-cyan-400 [[data-reader-theme=sepia]_&]:border-cyan-700",
    bgClass: "bg-cyan-50/80 dark:bg-cyan-950/30 [[data-reader-theme=sepia]_&]:bg-[#d5e7e8]/65",
    iconColorClass: "text-cyan-600 dark:text-cyan-400 [[data-reader-theme=sepia]_&]:text-cyan-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  mnemonic: {
    borderClass: "border-purple-600 dark:border-purple-400 [[data-reader-theme=sepia]_&]:border-purple-700",
    bgClass: "bg-purple-50/80 dark:bg-purple-950/30 [[data-reader-theme=sepia]_&]:bg-[#e3d7ec]/65",
    iconColorClass: "text-purple-600 dark:text-purple-400 [[data-reader-theme=sepia]_&]:text-purple-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z" />
      </svg>
    ),
  },
  "beyond the syllabus": {
    borderClass: "border-teal-600 dark:border-teal-400 [[data-reader-theme=sepia]_&]:border-teal-700",
    bgClass: "bg-teal-50/80 dark:bg-teal-950/30 [[data-reader-theme=sepia]_&]:bg-[#d5e7e1]/65",
    iconColorClass: "text-teal-600 dark:text-teal-400 [[data-reader-theme=sepia]_&]:text-teal-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    ),
  },
  "quick revision": {
    borderClass: "border-sky-600 dark:border-sky-400 [[data-reader-theme=sepia]_&]:border-sky-700",
    bgClass: "bg-sky-50/80 dark:bg-sky-950/30 [[data-reader-theme=sepia]_&]:bg-[#d6e3f0]/65",
    iconColorClass: "text-sky-600 dark:text-sky-400 [[data-reader-theme=sepia]_&]:text-sky-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  "common mistake": {
    borderClass: "border-rose-600 dark:border-rose-400 [[data-reader-theme=sepia]_&]:border-rose-700",
    bgClass: "bg-rose-50/80 dark:bg-rose-950/30 [[data-reader-theme=sepia]_&]:bg-[#f0d8d8]/65",
    iconColorClass: "text-rose-600 dark:text-rose-400 [[data-reader-theme=sepia]_&]:text-rose-700",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    ),
  },
};

/**
 * Checks if a blockquote hast node starts with a bold label among
 * Key point, Example, Formula, Note, Warning, Exam tip, Remember.
 */
function getCalloutType(node) {
  if (!node || !Array.isArray(node.children)) return null;

  const firstElem = node.children.find((c) => c && c.type === "element");
  if (!firstElem || !Array.isArray(firstElem.children)) return null;

  const firstChild = firstElem.children.find(
    (c) => c && (c.type === "element" || (c.type === "text" && c.value.trim().length > 0))
  );

  if (!firstChild || firstChild.type !== "element" || firstChild.tagName !== "strong") {
    return null;
  }

  const strongText = (firstChild.children || [])
    .map((c) => (c.type === "text" ? c.value : ""))
    .join("")
    .trim()
    .replace(/[:\-–—]+$/, "")
    .trim()
    .toLowerCase();

  return CALLOUT_TYPES.find((type) => type === strongText) || null;
}

const markdownComponents = {
  h1: ({ node: _node, ...props }) => (
    <h1
      className="font-serif text-[1.85em] font-bold tracking-tight leading-snug mt-10 mb-4 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2
      className="font-serif text-[1.5em] font-bold tracking-tight leading-snug mt-9 mb-3.5 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h3: ({ node: _node, ...props }) => (
    <h3
      className="font-sans text-[1.22em] font-bold leading-snug mt-7 mb-2.5 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h4: ({ node: _node, ...props }) => (
    <h4
      className="font-sans text-[1.08em] font-semibold leading-snug mt-6 mb-2 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h5: ({ node: _node, ...props }) => (
    <h5
      className="font-sans text-[0.98em] font-semibold mt-5 mb-1.5 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h6: ({ node: _node, ...props }) => (
    <h6
      className="font-sans text-[0.92em] font-semibold uppercase tracking-wide mt-5 mb-1.5 scroll-mt-24 text-[var(--reader-muted)]"
      {...props}
    />
  ),
  p: ({ node, children, ...props }) => {
    // If this paragraph contains an image element, render a <div> instead of <p>.
    // In HTML5, <figure> cannot be a descendant of <p> and causes a hydration mismatch error.
    const hasImage = Boolean(
      node?.children?.some(
        (child) => child && child.type === "element" && child.tagName === "img"
      )
    );

    if (hasImage) {
      return (
        <div className="my-4 leading-[1.75]" {...props}>
          {children}
        </div>
      );
    }

    return (
      <p className="my-4 leading-[1.75]" {...props}>
        {children}
      </p>
    );
  },
  ul: ({ node: _node, ...props }) => (
    <ul className="my-4 pl-6 list-disc space-y-2 [&>li]:pl-1" {...props} />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol className="my-4 pl-6 list-decimal space-y-2 [&>li]:pl-1" {...props} />
  ),
  li: ({ node: _node, ...props }) => (
    <li className="leading-[1.75] [&>p]:my-1.5" {...props} />
  ),
  blockquote: ({ node, children, ...props }) => {
    const calloutType = getCalloutType(node);
    if (!calloutType) {
      return (
        <blockquote
          className="my-5 pl-4 pr-3 py-2.5 border-l-4 rounded-r-lg italic border-[var(--reader-quote-border)] bg-[var(--reader-quote-bg)] text-[var(--reader-muted)] [&>p]:my-1.5"
          {...props}
        >
          {children}
        </blockquote>
      );
    }

    const config = CALLOUT_CONFIGS[calloutType];

    return (
      <blockquote
        className={`my-5 pl-4 pr-3.5 py-3 border-l-4 rounded-r-lg not-italic text-[var(--reader-text)] shadow-2xs ${config.borderClass} ${config.bgClass}`}
        {...props}
      >
        <div className="flex items-start gap-2.5">
          <span
            className={`shrink-0 mt-1 inline-flex select-none ${config.iconColorClass}`}
            aria-hidden="true"
          >
            {config.icon}
          </span>
          <div className="min-w-0 flex-1 leading-[1.75] [&>p]:my-1.5 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&_strong]:text-[var(--reader-heading)]">
            {children}
          </div>
        </div>
      </blockquote>
    );
  },
  table: ({ node: _node, ...props }) => (
    <div className="my-6 w-full overflow-x-auto rounded-lg border border-[var(--reader-border)] bg-[var(--reader-bg)] shadow-2xs">
      <table className="w-full min-w-[500px] sm:min-w-full border-collapse text-left text-[0.875em] sm:text-[0.9em]" {...props} />
    </div>
  ),
  thead: ({ node: _node, ...props }) => (
    <thead
      className="bg-[var(--reader-table-head)] border-b border-[var(--reader-border)]"
      {...props}
    />
  ),
  tbody: ({ node: _node, ...props }) => (
    <tbody className="divide-y divide-[var(--reader-border)]" {...props} />
  ),
  tr: ({ node: _node, ...props }) => (
    <tr className="even:bg-[var(--reader-table-stripe)] hover:bg-[var(--reader-surface-hover)]/60 transition-colors" {...props} />
  ),
  th: ({ node: _node, ...props }) => (
    <th
      className="px-4 py-3 font-semibold text-[var(--reader-heading)] text-xs uppercase tracking-wider whitespace-nowrap align-bottom"
      {...props}
    />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="px-4 py-3 align-top leading-normal" {...props} />
  ),
  pre: ({ node: _node, ...props }) => (
    <div className="my-5 rounded-lg border border-[var(--reader-border)] overflow-hidden bg-[var(--reader-pre-bg)] shadow-xs">
      <div className="flex items-center justify-between px-4 py-1.5 bg-[var(--reader-surface)] border-b border-[var(--reader-border)] text-xs text-[var(--reader-muted)] font-mono select-none">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Code Snippet</span>
        <span className="text-[11px]">Example</span>
      </div>
      <pre
        className="p-4 overflow-x-auto text-[0.875em] leading-relaxed font-mono text-[var(--reader-pre-text)] [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit [&_code]:rounded-none"
        {...props}
      />
    </div>
  ),
  code: ({ node: _node, ...props }) => (
    <code
      className="px-1.5 py-0.5 rounded font-mono text-[0.875em] bg-[var(--reader-code-bg)] text-[var(--reader-code-text)] border border-[var(--reader-border)]"
      {...props}
    />
  ),
  hr: ({ node: _node, ...props }) => (
    <hr className="my-8 border-t border-[var(--reader-border)]" {...props} />
  ),
  strong: ({ node: _node, ...props }) => (
    <strong className="font-bold text-[var(--reader-heading)]" {...props} />
  ),
  a: ({ node: _node, href, children, ...props }) => {
    if (!isSafeHttpUrl(href)) {
      return <span>{children}</span>;
    }
    return (
      <a
        href={href.trim()}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 decoration-1 hover:opacity-80 break-words font-medium text-[var(--reader-link)]"
        {...props}
      >
        {children}
      </a>
    );
  },
  img: ({ node: _node, src, alt, width, height }) => {
    if (!isAllowedNotesMediaImage(src)) {
      return null;
    }
    return (
      <NotesMediaFigure
        src={src.trim()}
        alt={typeof alt === "string" ? alt : ""}
        width={width}
        height={height}
      />
    );
  },
};

export default function MarkdownContent({ content }) {
  if (typeof content !== "string" || !content.trim()) {
    return (
      <p className="py-8 italic text-[var(--reader-muted)]">
        No study notes content has been published for this unit yet.
      </p>
    );
  }

  return (
    <div className="break-words font-sans">
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          rehypeSanitize,
          [
            rehypeKatex,
            {
              throwOnError: false,
              trust: false,
              strict: "warn",
            },
          ],
          rehypeSlug,
        ]}
        urlTransform={safeUrlTransform}
        components={markdownComponents}
      >
        {content}
      </Markdown>
    </div>
  );
}
