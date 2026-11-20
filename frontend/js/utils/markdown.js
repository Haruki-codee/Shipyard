/**
 * Client-side Markdown to HTML renderer with zero external dependencies.
 * Handles headings, bold, italic, strikethrough, code blocks, inline code,
 * lists, blockquotes, links, and paragraphs.
 */

export function escapeHtml(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeUrl(url) {
  const trimmed = (url || "").trim();
  if (/^(?:(?:https?|mailto|tel):|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return "#";
}

export function renderMarkdown(raw) {
  if (!raw || !raw.trim()) {
    return `<p class="md-empty"><em>No description provided</em></p>`;
  }

  // Pre-process fenced code blocks
  const codeBlocks = [];
  let text = raw.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    const escapedCode = escapeHtml(code.trimEnd());
    const langAttr = lang ? ` class="language-${escapeHtml(lang)}"` : "";
    codeBlocks.push(`<pre class="code-block"><code${langAttr}>${escapedCode}</code></pre>`);
    return `<!--CODE_BLOCK_${idx}-->`;
  });

  const lines = text.split("\n");
  const result = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      result.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      result.push("</ol>");
      inOl = false;
    }
  };

  const parseInline = (lineText) => {
    // Inline code
    let s = lineText.replace(/`([^`]+)`/g, (_, code) => {
      return `<code class="inline-code">${escapeHtml(code)}</code>`;
    });

    // Links: [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, linkText, url) => {
      return `<a href="${escapeHtml(sanitizeUrl(url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(linkText)}</a>`;
    });

    // Bold + Italic: ***text***
    s = s.replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>");
    // Bold: **text** or __text__
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    // Italic: *text* or _text_
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/_([^_]+)_/g, "<em>$1</em>");
    // Strikethrough: ~~text~~
    s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");

    return s;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Placeholder for code blocks
    if (trimmed.startsWith("<!--CODE_BLOCK_") && trimmed.endsWith("-->")) {
      closeLists();
      result.push(trimmed);
      continue;
    }

    if (!trimmed) {
      closeLists();
      continue;
    }

    // Headings #, ##, ###, ####
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      closeLists();
      const level = headingMatch[1].length;
      const content = parseInline(escapeHtml(headingMatch[2]));
      result.push(`<h${level}>${content}</h${level}>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      closeLists();
      const content = parseInline(escapeHtml(trimmed.slice(2)));
      result.push(`<blockquote>${content}</blockquote>`);
      continue;
    }

    // Unordered list: - or *
    const ulMatch = trimmed.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (inOl) {
        result.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        result.push("<ul>");
        inUl = true;
      }
      result.push(`<li>${parseInline(escapeHtml(ulMatch[1]))}</li>`);
      continue;
    }

    // Ordered list: 1. or 2.
    const olMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (inUl) {
        result.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        result.push("<ol>");
        inOl = true;
      }
      result.push(`<li>${parseInline(escapeHtml(olMatch[1]))}</li>`);
      continue;
    }

    // Regular line / paragraph
    closeLists();
    result.push(`<p>${parseInline(escapeHtml(trimmed))}</p>`);
  }

  closeLists();

  let finalHtml = result.join("");
  // Reinsert code blocks
  finalHtml = finalHtml.replace(/<!--CODE_BLOCK_(\d+)-->/g, (_, idx) => {
    return codeBlocks[parseInt(idx, 10)] ?? "";
  });

  return finalHtml;
}
