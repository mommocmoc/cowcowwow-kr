// Blog list: fetch every post in the POSTS manifest, read its frontmatter,
// and render the list sorted newest-first by date.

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
      .sort((a, b) => String(b.meta.date || "").localeCompare(String(a.meta.date || "")));

    if (!posts.length) {
      listEl.innerHTML = `<li class="post-empty">No posts yet.</li>`;
      return;
    }

    listEl.innerHTML = posts.map(item).join("");
  });

  function item({ slug, meta }) {
    const tags = Array.isArray(meta.tags) ? meta.tags : [];
    return `
      <li class="post-item">
        <a class="post-link" href="post.html?id=${encodeURIComponent(slug)}">
          ${meta.date ? `<time class="post-date" datetime="${esc(meta.date)}">${esc(fmtDate(meta.date))}</time>` : ""}
          <h2 class="post-title">${esc(meta.title || slug)}</h2>
          ${meta.summary ? `<p class="post-summary">${esc(meta.summary)}</p>` : ""}
          ${tags.length ? `<ul class="post-tags">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
        </a>
      </li>`;
  }

  function fmtDate(iso) {
    const d = new Date(`${iso}T00:00:00`);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
})();
