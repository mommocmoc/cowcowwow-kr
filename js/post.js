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
      document.title = I18N.docTitle(meta.title || id);
      I18N.applyShare({
        title: meta.title || id,
        docTitle: I18N.docTitle(meta.title || id),
        description: meta.summary || I18N.s("blog_desc"),
        url: I18N.canonicalFor("/post?id=" + encodeURIComponent(id)),
      });

      // A post is only ever written in one language, and a direct link should
      // open it whatever the site is set to — so don't filter here (that's the
      // list page's job), just mark the language for the browser.
      const postLang = I18N.postLang(id, meta);

      root.innerHTML = `
        <article class="post" lang="${esc(postLang)}">
          <header class="detail-head">
            ${meta.date ? `<time class="detail-year" datetime="${esc(meta.date)}">${esc(I18N.fmtDate(meta.date))}</time>` : ""}
            <h1 class="detail-title">${esc(meta.title || id)}</h1>
            ${meta.summary ? `<p class="detail-role">${esc(meta.summary)}</p>` : ""}
            ${tags.length ? `<ul class="post-tags">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
          </header>
          ${meta.cover ? `<img class="post-cover" src="${esc(meta.cover)}" alt="" />` : ""}
          <div class="post-body">${MD.render(body)}</div>
          <nav class="detail-nav">
            <span class="nav-side"></span>
            <a class="nav-home" href="blog.html">${esc(I18N.s("post_all"))}</a>
            <span class="nav-side"></span>
          </nav>
        </article>`;
    })
    .catch(notFound);

  function notFound() {
    document.title = I18N.docTitle(I18N.s("post_notfound_title"));
    I18N.applyShare({
      title: I18N.s("post_notfound_title"),
      description: I18N.s("post_notfound_head"),
      url: I18N.canonicalFor("/post"),
    });
    root.innerHTML = `
      <div class="notfound">
        <h1>${esc(I18N.s("post_notfound_head"))}</h1>
        <p><a href="blog.html">${esc(I18N.s("post_notfound_back"))}</a></p>
      </div>`;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
})();
