import TurndownService from 'turndown';

const turndownService = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });

// Strong signals that content is already Markdown (fenced code, ATX headings, bold/italic,
// list markers, links). Quill never emits these literally — it emits real <pre>/<h1>/<strong>
// tags instead — so any one of these rules out HTML, regardless of stray `<`/`>` characters
// elsewhere in the text (e.g. mermaid's `<<stereotype>>` annotations and `..>` arrows).
const MARKDOWN_SIGNAL_RE = /```|^#{1,6}\s|\*\*[^*]+\*\*|^[-*+]\s|^\d+\.\s|\[[^\]]*\]\([^)]*\)/m;

// A single, bounded, whitelisted HTML tag — no nested `<`, so it can't span across
// unrelated later `>` characters in the rest of the document.
const HTML_TAG_RE = /<\/?(p|div|span|h[1-6]|ul|ol|li|strong|em|b|i|u|s|br|a|img|blockquote|pre|code|table|thead|tbody|tr|td|th)\b[^<>]*>/i;

export function looksLikeHtml(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  if (MARKDOWN_SIGNAL_RE.test(value)) return false;
  return HTML_TAG_RE.test(value);
}

export function toMarkdown(content) {
  if (!looksLikeHtml(content)) return content;
  try {
    return turndownService.turndown(content).trim();
  } catch {
    return content;
  }
}
