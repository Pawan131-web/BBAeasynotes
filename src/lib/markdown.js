// src/lib/markdown.js
// Server-side Markdown helpers: AST-based TOC extraction (using the same
// remark-parse + remark-gfm + remark-math parser as react-markdown) and reading time estimate.

import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import GithubSlugger from "github-slugger";

const markdownParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath);

/**
 * Extracts plain text from an mdast node in the same way hast-util-to-string
 * extracts text for rehype-slug (text, inlineCode, and math values; excludes image alt).
 */
function extractHeadingText(node) {
  if (!node) return "";
  if (node.type === "text" || node.type === "inlineCode") {
    return typeof node.value === "string" ? node.value : "";
  }
  if (node.type === "inlineMath" || node.type === "math") {
    return typeof node.value === "string" ? node.value : "";
  }
  if (Array.isArray(node.children)) {
    return node.children.map(extractHeadingText).join("");
  }
  return "";
}

/**
 * Extracts level 2 (##) and level 3 (###) headings from Markdown using the
 * remark AST so headings inside fenced/indented code blocks are ignored.
 * Feeds all heading levels (1..6) through a single GithubSlugger instance in
 * document order so duplicate-heading suffixes match rehype-slug identically.
 *
 * @param {string} markdown
 * @returns {Array<{ id: string, text: string, level: 2 | 3 }>}
 */
export function extractMarkdownToc(markdown) {
  if (typeof markdown !== "string" || !markdown.trim()) {
    return [];
  }

  const tree = markdownParser.parse(markdown);
  const slugger = new GithubSlugger();
  const toc = [];

  function walk(node) {
    if (!node || typeof node !== "object") return;

    if (node.type === "heading") {
      const rawText = extractHeadingText(node);
      const id = slugger.slug(rawText);
      const text = rawText.trim();

      if ((node.depth === 2 || node.depth === 3) && text && id) {
        toc.push({ id, text, level: node.depth });
      }
      return;
    }

    // Ignore code blocks so headings inside them are never extracted as headings
    if (node.type === "code") {
      return;
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        walk(child);
      }
    }
  }

  walk(tree);
  return toc;
}

/**
 * Estimates reading time in minutes from plain word count (200 wpm, min 1 min).
 *
 * @param {string} markdown
 * @returns {number}
 */
export function computeReadingTimeMinutes(markdown) {
  if (typeof markdown !== "string") return 1;
  const trimmed = markdown.trim();
  if (!trimmed) return 1;
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
