import katex from "katex";

/**
 * Checks whether the character at `index` is preceded by an odd number of backslashes.
 * @param {string} str
 * @param {number} index
 * @returns {boolean}
 */
function isEscaped(str, index) {
  let count = 0;
  let p = index - 1;
  while (p >= 0 && str[p] === "\\") {
    count++;
    p--;
  }
  return count % 2 === 1;
}

/**
 * Validates every inline ($...$) and block ($$...$$) math segment in markdown content using KaTeX in browser.
 * Ignores fenced code blocks and inline code spans.
 *
 * @param {string} content - Markdown text from the editor
 * @returns {{ errors: Array<{ lineNumber: number, message: string, snippet: string, displayMode: boolean }>, totalSegments: number }}
 */
export function validateMathContent(content) {
  if (!content || typeof content !== "string") {
    return { errors: [], totalSegments: 0 };
  }

  const errors = [];
  let totalSegments = 0;
  let inCodeBlock = false;
  let codeFence = "";

  let i = 0;
  const len = content.length;

  while (i < len) {
    // 1. Check for fenced code block toggle at the start of a line
    if (i === 0 || content[i - 1] === "\n") {
      const lineSlice = content.slice(i, i + 10);
      const fenceMatch = lineSlice.match(/^(?:```+|~~~+)/);
      if (fenceMatch) {
        const fence = fenceMatch[0];
        const endOfLine = content.indexOf("\n", i);
        const nextPos = endOfLine === -1 ? len : endOfLine + 1;
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeFence = fence.slice(0, 3);
        } else if (fence.startsWith(codeFence)) {
          inCodeBlock = false;
        }
        i = nextPos;
        continue;
      }
    }

    if (inCodeBlock) {
      const nextLine = content.indexOf("\n", i);
      i = nextLine === -1 ? len : nextLine + 1;
      continue;
    }

    // 2. Ignore inline code inside backticks
    if (content[i] === "`") {
      const codeEnd = content.indexOf("`", i + 1);
      if (codeEnd !== -1) {
        i = codeEnd + 1;
        continue;
      }
    }

    // 3. Block math: $$ ... $$
    if (content.startsWith("$$", i) && !isEscaped(content, i)) {
      const start = i;
      let end = -1;
      let searchPos = i + 2;
      while (searchPos < len) {
        const found = content.indexOf("$$", searchPos);
        if (found === -1) break;
        if (!isEscaped(content, found)) {
          end = found;
          break;
        }
        searchPos = found + 2;
      }

      if (end !== -1) {
        const math = content.slice(start + 2, end);
        const lineNumber = content.slice(0, start).split("\n").length;
        totalSegments++;
        try {
          katex.renderToString(math, {
            displayMode: true,
            throwOnError: true,
            strict: "warn",
            trust: false,
          });
        } catch (err) {
          const trimmedMath = math.trim();
          const preview = trimmedMath.length > 80 ? trimmedMath.slice(0, 80) + "..." : trimmedMath;
          errors.push({
            lineNumber,
            message: err.message.replace(/^KaTeX parse error:\s*/i, ""),
            snippet: preview ? `$$${preview}$$` : "$$$$",
            displayMode: true,
          });
        }
        i = end + 2;
        continue;
      }
    }

    // 4. Inline math: $ ... $
    if (content[i] === "$" && !isEscaped(content, i)) {
      // Must not be immediately followed by whitespace, newline, or another $
      if (
        i + 1 < len &&
        content[i + 1] !== " " &&
        content[i + 1] !== "\t" &&
        content[i + 1] !== "\n" &&
        content[i + 1] !== "$"
      ) {
        const start = i;
        let closing = -1;
        for (let j = i + 1; j < len; j++) {
          if (content[j] === "\n" && content[j - 1] === "\n") break; // inline math does not span empty lines
          if (content[j] === "$" && !isEscaped(content, j)) {
            // closing $ must not be preceded by whitespace or newline
            if (
              content[j - 1] !== " " &&
              content[j - 1] !== "\t" &&
              content[j - 1] !== "\n"
            ) {
              // closing $ must not be immediately followed by a digit (avoids matching e.g. $5 and $10)
              if (j + 1 >= len || !/\d/.test(content[j + 1])) {
                closing = j;
                break;
              }
            }
          }
        }

        if (closing !== -1) {
          const math = content.slice(start + 1, closing);
          const lineNumber = content.slice(0, start).split("\n").length;
          totalSegments++;
          try {
            katex.renderToString(math, {
              displayMode: false,
              throwOnError: true,
              strict: "warn",
              trust: false,
            });
          } catch (err) {
            const trimmedMath = math.trim();
            const preview = trimmedMath.length > 60 ? trimmedMath.slice(0, 60) + "..." : trimmedMath;
            errors.push({
              lineNumber,
              message: err.message.replace(/^KaTeX parse error:\s*/i, ""),
              snippet: preview ? `$${preview}$` : "$$",
              displayMode: false,
            });
          }
          i = closing + 1;
          continue;
        }
      }
    }

    i++;
  }

  return { errors, totalSegments };
}
