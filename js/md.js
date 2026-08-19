// Tiny Markdown + YAML-frontmatter reader shared by the blog pages.
// Exposes one global `MD` (same pattern as `PROJECTS`):
//   MD.parse(text)  -> { meta, body }   frontmatter between --- fences -> object
//   MD.render(body) -> HTML string      all source text is escaped before any
//                                       markup is generated, so post files can
//                                       be edited freely without XSS risk.
//
// Supported YAML subset: `key: value` scalars, quoted strings,
// `[inline, lists]`, and indented `- item` block lists.
// Supported Markdown: #–###### headings, paragraphs, **bold**, *italic*,
// ~~strike~~, `code`, ``` fenced code blocks, [links](url), ![images](src),
// > blockquotes, -/* and 1. lists, | pipe tables |, and --- rules.

(function () {
  // --- Frontmatter -----------------------------------------------------------
  function parse(text) {
    const src = String(text).replace(/\r\n?/g, "\n");
    const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!m) return { meta: {}, body: src };

    const meta = {};
    let lastKey = null;
    m[1].split("\n").forEach((line) => {
      const item = line.match(/^\s+-\s+(.+)$/); // block-list entry
      if (item && lastKey) {
        if (!Array.isArray(meta[lastKey])) meta[lastKey] = [];
        meta[lastKey].push(scalar(item[1]));
        return;
      }
      const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
      if (!kv) return;
      lastKey = kv[1];
      const raw = kv[2].trim();
      if (raw === "") meta[lastKey] = ""; // may be filled by a block list
      else if (/^\[.*\]$/.test(raw))
        meta[lastKey] = raw.slice(1, -1).split(",").map(scalar).filter(Boolean);
      else meta[lastKey] = scalar(raw);
    });
    return { meta, body: src.slice(m[0].length) };
  }

  function scalar(s) {
    s = s.trim();
    if (/^".*"$/.test(s) || /^'.*'$/.test(s)) s = s.slice(1, -1);
    return s;
  }

  // --- Markdown --------------------------------------------------------------
  function render(markdown) {
    const lines = String(markdown).replace(/\r\n?/g, "\n").split("\n");
    const html = [];
    let para = [];     // pending paragraph lines
    let listTag = null; // "ul" | "ol" while inside a list
    let quote = [];    // pending blockquote lines
    let tbl = [];      // pending | pipe table | rows
    let fence = null;  // { lang, code } while inside ``` … ```

    const flushPara = () => {
      if (para.length) html.push(`<p>${inline(para.join("\n"))}</p>`);
      para = [];
    };
    const closeList = () => {
      if (listTag) html.push(`</${listTag}>`);
      listTag = null;
    };
    const flushQuote = () => {
      if (quote.length)
        html.push(`<blockquote><p>${inline(quote.join("\n"))}</p></blockquote>`);
      quote = [];
    };
    // A table is a run of `| … |` lines whose 2nd line is a `| --- |` delimiter.
    // Anything else that starts with a pipe falls back to plain paragraphs.
    const flushTable = () => {
      if (!tbl.length) return;
      const rows = tbl; tbl = [];
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const isSep = rows.length > 1 && /-/.test(rows[1]) && /^[\s|:-]+$/.test(rows[1]);
      if (!isSep) { rows.forEach((r) => html.push(`<p>${inline(r)}</p>`)); return; }
      const align = cells(rows[1]).map((c) =>
        /^:-+:$/.test(c) ? ' style="text-align:center"'
        : /^-+:$/.test(c) ? ' style="text-align:right"' : ""
      );
      const out = ["<table>", "<thead>", "<tr>"];
      cells(rows[0]).forEach((c, i) => out.push(`<th${align[i] || ""}>${inline(c)}</th>`));
      out.push("</tr>", "</thead>", "<tbody>");
      rows.slice(2).forEach((r) => {
        out.push("<tr>");
        cells(r).forEach((c, i) => out.push(`<td${align[i] || ""}>${inline(c)}</td>`));
        out.push("</tr>");
      });
      out.push("</tbody>", "</table>");
      html.push(out.join("\n"));
    };
    const flushAll = () => { flushPara(); closeList(); flushQuote(); flushTable(); };

    for (const line of lines) {
      if (fence) {
        if (/^```/.test(line.trim())) { html.push(codeBlock(fence)); fence = null; }
        else fence.code.push(line);
        continue;
      }
      const open = line.match(/^```(\S*)\s*$/);
      if (open) { flushAll(); fence = { lang: open[1], code: [] }; continue; }

      if (/^\s*\|.*\|\s*$/.test(line)) {
        flushPara(); closeList(); flushQuote();
        tbl.push(line.trim());
        continue;
      }
      flushTable();

      if (!line.trim()) { flushAll(); continue; }

      const h = line.match(/^(#{1,6})\s+(.+)$/);
      if (h) {
        flushAll();
        const n = h[1].length;
        html.push(`<h${n}>${inline(h[2])}</h${n}>`);
        continue;
      }

      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { flushAll(); html.push("<hr />"); continue; }

      const q = line.match(/^>\s?(.*)$/);
      if (q) { flushPara(); closeList(); quote.push(q[1]); continue; }

      const li = line.match(/^\s*(?:[-*+]|(\d+)[.)])\s+(.+)$/);
      if (li) {
        flushPara(); flushQuote();
        const tag = li[1] ? "ol" : "ul";
        if (listTag !== tag) { closeList(); html.push(`<${tag}>`); listTag = tag; }
        html.push(`<li>${inline(li[2])}</li>`);
        continue;
      }

      closeList(); flushQuote();
      para.push(line);
    }
    if (fence) html.push(codeBlock(fence)); // tolerate an unclosed fence
    flushAll();
    return html.join("\n");
  }

  function codeBlock(fence) {
    const lang = /^[\w-]+$/.test(fence.lang) ? ` class="language-${fence.lang}"` : "";
    return `<pre><code${lang}>${esc(fence.code.join("\n"))}</code></pre>`;
  }

  // Inline markup. The text is escaped first, so every regex below runs on
  // entity-safe text and captured fragments can go straight into HTML.
  function inline(text) {
    let s = esc(text);
    const stash = []; // rendered spans, hidden from later rules
    const keep = (htmlSpan) => `\u0000${stash.push(htmlSpan) - 1}\u0000`;

    s = s.replace(/`([^`]+)`/g, (_, code) => keep(`<code>${code}</code>`));
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m0, alt, url) =>
      safeUrl(url) ? keep(`<img src="${url}" alt="${alt}" loading="lazy" />`) : m0
    );
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m0, label, url) => {
      if (!safeUrl(url)) return m0;
      const ext = /^https?:/i.test(url) ? ` target="_blank" rel="noopener"` : "";
      return keep(`<a href="${url}"${ext}>${label}</a>`);
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");

    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[+i]);
  }

  // Relative paths, http(s) and mailto only — no script-ish schemes.
  function safeUrl(url) {
    return !/^\s*(javascript|data|vbscript|file):/i.test(
      url.replace(/&amp;/g, "&").replace(/&#39;|&quot;/g, "")
    );
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  window.MD = { parse, render };
})();
