// Detail page: read ?id= from the URL and render that project.

(function () {
  const root = document.getElementById("detail");
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const id = new URLSearchParams(location.search).get("id");
  const p = PROJECTS.find((x) => x.id === id);

  if (!p) {
    document.title = "Not found";
    root.innerHTML = `
      <div class="notfound">
        <h1>Project not found</h1>
        <p><a href="index.html">&larr; Back to all work</a></p>
      </div>`;
    return;
  }

  document.title = `${p.title} — JaeHwan So`;

  root.innerHTML = `
    <article>
      <div class="detail-media">
        <video ${p.poster ? `poster="${attr(p.poster)}"` : ""}
               autoplay muted loop playsinline preload="metadata">
          ${p.video ? `<source src="${attr(p.video)}" type="video/mp4" />` : ""}
        </video>
        ${p.video ? `<button class="sound-toggle" type="button" aria-pressed="false" aria-label="Unmute video">
          <span class="sound-icon" aria-hidden="true">🔇</span>
          <span class="sound-label">Sound off</span>
        </button>` : ""}
      </div>

      <header class="detail-head">
        <span class="detail-year">${p.year}</span>
        <h1 class="detail-title">${esc(p.title)}</h1>
        ${p.role ? `<p class="detail-role">${esc(p.role)}</p>` : ""}
        ${p.summary ? `<p class="detail-summary">${esc(p.summary)}</p>` : ""}
        ${linksHtml(p.links)}
      </header>

      <div class="detail-body">
        ${section("Background", paragraphs(p.background))}
        ${customSections(p.sections)}
        ${gallery(p.gallery)}
        ${section("Tech stack", list(p.stack))}
        ${section("What I learned", list(p.learned))}
      </div>

      <nav class="detail-nav">${prevNext(p)}</nav>
    </article>
  `;

  // --- Sound toggle (autoplay stays muted; visitor opts into audio) ----------
  const video = root.querySelector(".detail-media video");
  const toggle = root.querySelector(".sound-toggle");
  if (video && toggle) {
    const icon = toggle.querySelector(".sound-icon");
    const label = toggle.querySelector(".sound-label");
    toggle.addEventListener("click", () => {
      video.muted = !video.muted;
      if (!video.muted && video.paused) video.play().catch(() => {});
      const on = !video.muted;
      toggle.setAttribute("aria-pressed", String(on));
      toggle.setAttribute("aria-label", on ? "Mute video" : "Unmute video");
      icon.textContent = on ? "🔊" : "🔇";
      label.textContent = on ? "Sound on" : "Sound off";
    });
  }

  // --- Gallery: lazy-play each clip only while it's in view ------------------
  const clips = root.querySelectorAll(".gallery-item video");
  if (clips.length) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      clips.forEach((v) => {
        if (v.dataset.src && !v.src) v.src = v.dataset.src;
        v.controls = true;
      });
    } else {
      const gio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            const v = e.target;
            if (e.isIntersecting) {
              if (v.dataset.src && !v.src) v.src = v.dataset.src;
              const r = v.play();
              if (r && r.catch) r.catch(() => {});
            } else {
              v.pause();
            }
          });
        },
        { threshold: 0.5 }
      );
      clips.forEach((v) => gio.observe(v));
    }
  }

  // --- Back to top (appears after scrolling down, once scrolling pauses) ------
  const toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.innerHTML = "&uarr;";
  document.body.appendChild(toTop);

  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SHOW_AFTER = 500; // px scrolled before it can appear
  const DWELL = 900;      // ms of no scrolling before it fades in
  let idleTimer;

  function onScroll() {
    toTop.classList.remove("show"); // stay hidden while actively scrolling
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (window.scrollY > SHOW_AFTER) toTop.classList.add("show");
    }, DWELL);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    toTop.classList.remove("show");
  });

  // --- helpers ---------------------------------------------------------------
  function section(heading, body) {
    if (!body) return "";
    return `<section class="block"><h2>${heading}</h2>${body}</section>`;
  }

  // Optional free-form sections: [{ heading, body }] or [{ heading, list }].
  function customSections(sections) {
    if (!sections || !sections.length) return "";
    return sections
      .map((s) =>
        section(esc(s.heading), s.list ? list(s.list) : paragraphs(s.body))
      )
      .join("");
  }

  // Optional video gallery: [{ video, poster, caption }].
  function gallery(items) {
    if (!items || !items.length) return "";
    const cells = items
      .map(
        (g) => `
        <figure class="gallery-item">
          <video ${g.poster ? `poster="${attr(g.poster)}"` : ""}
                 muted loop playsinline preload="none"
                 ${g.video ? `data-src="${attr(g.video)}"` : ""}></video>
          ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}
        </figure>`
      )
      .join("");
    return `<section class="block"><h2>Process &amp; demo</h2><div class="gallery">${cells}</div></section>`;
  }

  function paragraphs(val) {
    if (!val) return "";
    const arr = Array.isArray(val) ? val : [val];
    return arr.map((t) => `<p>${esc(t)}</p>`).join("");
  }

  function list(arr) {
    if (!arr || !arr.length) return "";
    return `<ul>${arr.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  }

  function linksHtml(links) {
    if (!links || !links.length) return "";
    return `<div class="detail-links">${links
      .map((l) => `<a href="${attr(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`)
      .join("")}</div>`;
  }

  function prevNext(current) {
    const i = PROJECTS.findIndex((x) => x.id === current.id);
    const prev = PROJECTS[i - 1]; // newer (list is newest-first)
    const next = PROJECTS[i + 1]; // older
    const link = (proj, label) =>
      proj
        ? `<a class="nav-side" href="project.html?id=${encodeURIComponent(proj.id)}">${label} ${esc(proj.title)}</a>`
        : `<span class="nav-side"></span>`;
    const home = `<a class="nav-home" href="index.html">Home</a>`;
    return link(next, "&larr;") + home + link(prev, "&rarr;");
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
  function attr(s) {
    return esc(s);
  }
})();
