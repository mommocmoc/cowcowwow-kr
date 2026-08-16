// Blog list: fetch every post in the POSTS manifest, read its frontmatter,
// and render the list sorted newest-first by date.
//
// The list is language-scoped — it only shows posts written in the language the
// site is currently in. A post's language comes from its frontmatter `lang:`,
// falling back to the filename (`ko-*.md` is Korean, everything else English).
// Frontmatter costs nothing extra here: the date sort already forces a fetch +
// parse of every post, so `meta.lang` is read from data we hold either way.

(function () {
  const listEl = document.getElementById("post-list");
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  Promise.all(
    POSTS.map((file) =>
      fetch(`posts/${encodeURIComponent(file)}`)
        .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
        .then((text) => ({ slug: file.replace(/\.md$/, ""), meta: MD.parse(text).meta }))
        .catch(() => null) // a broken entry shouldn't take the list down
    )
  ).then((results) => {
    const posts = results
      .filter(Boolean)
      .filter(({ slug, meta }) => I18N.postLang(slug, meta) === LANG)
      .sort((a, b) => String(b.meta.date || "").localeCompare(String(a.meta.date || "")));

    if (!posts.length) return renderEmpty();

    listEl.innerHTML = posts.map(item).join("");
  });

  // Nothing in this language yet — say so, and offer the other one rather than
  // leaving a dead end. (Expected early on: the Korean side fills up first.)
  function renderEmpty() {
    const other = LANG === "ko" ? "en" : "ko";
    listEl.innerHTML = `
      <li class="post-empty">
        ${esc(I18N.s(LANG === "ko" ? "blog_empty_ko" : "blog_empty_en"))}
        <a class="post-empty-alt" href="${esc(I18N.hrefFor(other))}">${esc(I18N.s("blog_empty_other"))}</a>
      </li>`;
  }

  function item({ slug, meta }) {
    const tags = Array.isArray(meta.tags) ? meta.tags : [];
    return `
      <li class="post-item">
        <a class="post-link" href="post.html?id=${encodeURIComponent(slug)}">
          ${meta.date ? `<time class="post-date" datetime="${esc(meta.date)}">${esc(I18N.fmtDate(meta.date))}</time>` : ""}
          <h2 class="post-title">${esc(meta.title || slug)}</h2>
          ${meta.summary ? `<p class="post-summary">${esc(meta.summary)}</p>` : ""}
          ${tags.length ? `<ul class="post-tags">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
        </a>
      </li>`;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
})();
