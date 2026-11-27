"use client";

// Client-side Markdown preview using the exact same sanitized pipeline and
// styling as the public reader (src/components/notes/MarkdownContent.js).
// Supports KaTeX math ($...$ and $$...$$), site-relative /notes-media/ figures,
// pedagogical callouts, and responsive tables.
// Never uses dangerouslySetInnerHTML; restricts links to http/https only.

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeSanitize from "rehype-sanitize";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import "katex/dist/katex.min.css";
import { isSafeHttpUrl } from "@/lib/api";
import { isAllowedNotesMediaImage } from "@/lib/notesMedia";
import NotesMediaFigure from "@/components/notes/NotesMediaFigure";

const LIGHT_READER_VARS = {
  "--reader-bg": "#ffffff",
  "--reader-surface": "#f8fafc",
  "--reader-surface-hover": "#f1f5f9",
  "--reader-border": "#e2e8f0",
  "--reader-text": "#202122",
  "--reader-heading": "#12264f",
  "--reader-muted": "#54595d",
  "--reader-link": "#1d5fd1",
  "--reader-active-bg": "#eaf1ff",
  "--reader-active-text": "#12264f",
  "--reader-code-bg": "#f1f5f9",
  "--reader-code-text": "#0f172a",
  "--reader-pre-bg": "#0f172a",
  "--reader-pre-text": "#e2e8f0",
  "--reader-quote-bg": "#f8fafc",
  "--reader-quote-border": "#1d5fd1",
  "--reader-table-head": "#f1f5f9",
  "--reader-table-stripe": "#f8fafc",
};

// Safe URL transform: allows safe http/https and relative /notes-media/ paths.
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
];

const CALLOUT_CONFIGS = {
  "key point": {
    borderClass: "border-[var(--reader-link)]",
    bgClass: "bg-[var(--reader-active-bg)]/60",
  },
  formula: {
    borderClass: "border-[var(--reader-link)]",
    bgClass: "bg-[var(--reader-active-bg)]/60",
  },
  note: {
    borderClass: "border-[var(--reader-link)]",
    bgClass: "bg-[var(--reader-active-bg)]/60",
  },
  remember: {
    borderClass: "border-[var(--reader-link)]",
    bgClass: "bg-[var(--reader-active-bg)]/60",
  },
  example: {
    borderClass: "border-emerald-600 dark:border-emerald-400 [[data-reader-theme=sepia]_&]:border-emerald-700",
    bgClass: "bg-emerald-50/70 dark:bg-emerald-950/30 [[data-reader-theme=sepia]_&]:bg-[#e3ded0]/70",
  },
  warning: {
    borderClass: "border-amber-600 dark:border-amber-400 [[data-reader-theme=sepia]_&]:border-amber-700",
    bgClass: "bg-amber-50/75 dark:bg-amber-950/35 [[data-reader-theme=sepia]_&]:bg-[#eddcb8]/75",
  },
  "exam tip": {
    borderClass: "border-amber-600 dark:border-amber-400 [[data-reader-theme=sepia]_&]:border-amber-700",
    bgClass: "bg-amber-50/75 dark:bg-amber-950/35 [[data-reader-theme=sepia]_&]:bg-[#eddcb8]/75",
  },
};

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
      className="font-serif text-[1.75em] font-normal tracking-tight leading-snug mt-8 mb-4 pb-2 border-b border-[var(--reader-border)] scroll-mt-24 text-[var(--reader-heading)] first:mt-0"
      {...props}
    />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2
      className="font-serif text-[1.45em] font-normal tracking-tight leading-snug mt-8 mb-3.5 pb-2 border-b border-[var(--reader-border)] scroll-mt-24 text-[var(--reader-heading)] first:mt-0"
      {...props}
    />
  ),
  h3: ({ node: _node, ...props }) => (
    <h3
      className="text-[1.18em] font-semibold leading-snug mt-6 mb-2.5 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h4: ({ node: _node, ...props }) => (
    <h4
      className="text-[1.05em] font-semibold leading-snug mt-5 mb-2 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h5: ({ node: _node, ...props }) => (
    <h5
      className="text-[0.98em] font-semibold mt-4 mb-1.5 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h6: ({ node: _node, ...props }) => (
    <h6
      className="text-[0.92em] font-semibold uppercase tracking-wide mt-4 mb-1.5 scroll-mt-24 text-[var(--reader-muted)]"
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
        <div className="my-4 leading-[inherit]" {...props}>
          {children}
        </div>
      );
    }

    return (
      <p className="my-4 leading-[inherit]" {...props}>
        {children}
      </p>
    );
  },
  ul: ({ node: _node, ...props }) => (
    <ul className="my-4 pl-6 list-disc space-y-1.5" {...props} />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol className="my-4 pl-6 list-decimal space-y-1.5" {...props} />
  ),
  li: ({ node: _node, ...props }) => (
    <li className="leading-[inherit] [&>p]:my-1.5" {...props} />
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
        className={`my-5 pl-4 pr-3.5 py-3 border-l-4 rounded-r-lg not-italic text-[var(--reader-text)] shadow-2xs [&>p]:my-1.5 [&_strong]:text-[var(--reader-heading)] ${config.borderClass} ${config.bgClass}`}
        {...props}
      >
        {children}
      </blockquote>
    );
  },
  table: ({ node: _node, ...props }) => (
    <div className="my-6 w-full overflow-x-auto rounded-xl border border-[var(--reader-border)] bg-[var(--reader-bg)] shadow-2xs">
      <table className="w-full min-w-[500px] sm:min-w-full border-collapse text-left text-[0.875em] sm:text-[0.9em]" {...props} />
    </div>
  ),
  thead: ({ node: _node, ...props }) => (
    <thead
      className="bg-[var(--reader-table-head)] border-b-2 border-[var(--reader-border)]"
      {...props}
    />
  ),
  tbody: ({ node: _node, ...props }) => (
    <tbody className="divide-y divide-[var(--reader-border)]" {...props} />
  ),
  tr: ({ node: _node, ...props }) => (
    <tr className="even:bg-[var(--reader-table-stripe)] hover:bg-[var(--reader-surface-hover)]/50 transition-colors" {...props} />
  ),
  th: ({ node: _node, ...props }) => (
    <th
      className="px-4 py-3 font-bold text-[var(--reader-heading)] text-xs uppercase tracking-wider whitespace-nowrap align-bottom"
      {...props}
    />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="px-4 py-3 align-top leading-normal" {...props} />
  ),
  pre: ({ node: _node, ...props }) => (
    <pre
      className="my-5 overflow-x-auto rounded-xl p-4 text-[0.875em] leading-relaxed font-mono bg-[var(--reader-pre-bg)] text-[var(--reader-pre-text)] border border-[var(--reader-border)] [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit [&_code]:rounded-none"
      {...props}
    />
  ),
  code: ({ node: _node, ...props }) => (
    <code
      className="px-1.5 py-0.5 rounded font-mono text-[0.875em] bg-[var(--reader-code-bg)] text-[var(--reader-code-text)]"
      {...props}
    />
  ),
  hr: ({ node: _node, ...props }) => (
    <hr className="my-8 border-t border-[var(--reader-border)]" {...props} />
  ),
  strong: ({ node: _node, ...props }) => (
    <strong className="font-semibold text-[var(--reader-heading)]" {...props} />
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
        className="underline underline-offset-2 decoration-1 hover:opacity-80 break-words text-[var(--reader-link)]"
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

export default function MarkdownPreview({ content }) {
  return (
    <div
      style={{
        ...LIGHT_READER_VARS,
        backgroundColor: "var(--reader-bg)",
        color: "var(--reader-text)",
      }}
      className="text-[15.5px] leading-[1.75] break-words font-sans"
    >
      {typeof content !== "string" || !content.trim() ? (
        <p className="py-6 italic text-sm text-[var(--reader-muted)]">
          Start typing Markdown on the left to see the sanitized student preview here.
        </p>
      ) : (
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
      )}
    </div>
  );
}
