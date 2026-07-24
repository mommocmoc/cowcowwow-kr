// Blog post page: read ?id= from the URL, fetch posts/<id>.md, and render
// its YAML frontmatter + Markdown body via the MD helper.

(function () {
  const root = document.getElementById("post");
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const id = new URLSearchParams(location.search).get("id");
  const file = `${id}.md`;

  // Only files declared in the manifest are reachable — no arbitrary fetches.
  if (!id || !POSTS.includes(file)) return notFound();

  fetch(`posts/${encodeURIComponent(file)}`)
    .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
    .then((text) => {
      const { meta, body } = MD.parse(text);
      const tags = Array.isArray(meta.tags) ? meta.tags : [];
      document.title = `${meta.title || id} — JaeHwan So`;

      root.innerHTML = `
        <article class="post">
          <header class="detail-head">
            ${meta.date ? `<time class="detail-year" datetime="${esc(meta.date)}">${esc(fmtDate(meta.date))}</time>` : ""}
            <h1 class="detail-title">${esc(meta.title || id)}</h1>
            ${meta.summary ? `<p class="detail-role">${esc(meta.summary)}</p>` : ""}
            ${tags.length ? `<ul class="post-tags">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
          </header>
          ${meta.cover ? `<img class="post-cover" src="${esc(meta.cover)}" alt="" />` : ""}
          <div class="post-body">${MD.render(body)}</div>
          <nav class="detail-nav">
            <span class="nav-side"></span>
            <a class="nav-home" href="blog.html">All posts</a>
            <span class="nav-side"></span>
          </nav>
        </article>`;
    })
    .catch(notFound);

  function notFound() {
    document.title = "Post not found — JaeHwan So";
    root.innerHTML = `
      <div class="notfound">
        <h1>Post not found</h1>
        <p><a href="blog.html">&larr; Back to all posts</a></p>
      </div>`;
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
