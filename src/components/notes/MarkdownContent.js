// Server Component: renders sanitized Markdown using react-markdown.
// Never uses dangerouslySetInnerHTML; restricts links and images to http/https only.

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import { isSafeHttpUrl } from "@/lib/api";

function safeUrlTransform(url) {
  return isSafeHttpUrl(url) ? url.trim() : "";
}

const markdownComponents = {
  h1: ({ node: _node, ...props }) => (
    <h1
      className="font-serif text-[1.75em] font-normal tracking-tight leading-snug mt-10 mb-4 pb-2 border-b border-[var(--reader-border)] scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2
      className="font-serif text-[1.45em] font-normal tracking-tight leading-snug mt-10 mb-3.5 pb-2 border-b border-[var(--reader-border)] scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h3: ({ node: _node, ...props }) => (
    <h3
      className="text-[1.18em] font-semibold leading-snug mt-7 mb-2.5 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h4: ({ node: _node, ...props }) => (
    <h4
      className="text-[1.05em] font-semibold leading-snug mt-6 mb-2 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h5: ({ node: _node, ...props }) => (
    <h5
      className="text-[0.98em] font-semibold mt-5 mb-1.5 scroll-mt-24 text-[var(--reader-heading)]"
      {...props}
    />
  ),
  h6: ({ node: _node, ...props }) => (
    <h6
      className="text-[0.92em] font-semibold uppercase tracking-wide mt-5 mb-1.5 scroll-mt-24 text-[var(--reader-muted)]"
      {...props}
    />
  ),
  p: ({ node: _node, ...props }) => (
    <p className="my-4 leading-[inherit]" {...props} />
  ),
  ul: ({ node: _node, ...props }) => (
    <ul className="my-4 pl-6 list-disc space-y-1.5" {...props} />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol className="my-4 pl-6 list-decimal space-y-1.5" {...props} />
  ),
  li: ({ node: _node, ...props }) => (
    <li className="leading-[inherit] [&>p]:my-1.5" {...props} />
  ),
  blockquote: ({ node: _node, ...props }) => (
    <blockquote
      className="my-5 pl-4 pr-3 py-2.5 border-l-4 rounded-r-lg italic border-[var(--reader-quote-border)] bg-[var(--reader-quote-bg)] text-[var(--reader-muted)] [&>p]:my-1.5"
      {...props}
    />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="my-6 w-full overflow-x-auto rounded-xl border border-[var(--reader-border)]">
      <table className="w-full border-collapse text-left text-[0.9em]" {...props} />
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
    <tr className="even:bg-[var(--reader-table-stripe)]" {...props} />
  ),
  th: ({ node: _node, ...props }) => (
    <th
      className="px-3.5 py-2.5 font-semibold text-[var(--reader-heading)] whitespace-nowrap"
      {...props}
    />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="px-3.5 py-2.5 align-top" {...props} />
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
  img: ({ node: _node, src, alt }) => {
    if (!isSafeHttpUrl(src)) {
      return null;
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src.trim()}
        alt={typeof alt === "string" ? alt : ""}
        loading="lazy"
        className="my-5 max-w-full h-auto rounded-xl border border-[var(--reader-border)]"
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
    <div className="break-words">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize, rehypeSlug]}
        urlTransform={safeUrlTransform}
        components={markdownComponents}
      >
        {content}
      </Markdown>
    </div>
  );
}
