// Detail page: read ?id= from the URL and render that project.

(function () {
  const root = document.getElementById("detail");
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const id = new URLSearchParams(location.search).get("id");
  const p = PROJECTS.find((x) => x.id === id);

  if (!p) {
    document.title = I18N.s("project_notfound_title");
    I18N.applyShare({
      title: I18N.s("project_notfound_title"),
      description: I18N.s("project_notfound_head"),
      url: I18N.canonicalFor("/project"),
    });
    root.innerHTML = `
      <div class="notfound">
        <h1>${esc(I18N.s("project_notfound_head"))}</h1>
        <p><a href="index.html">${esc(I18N.s("project_notfound_back"))}</a></p>
      </div>`;
    return;
  }

  // Resolve the project's text once, into the active language. Language-neutral
  // fields (id, year, poster, video, stack, link URLs) pass through unchanged.
  const title = t(p.title);
  document.title = I18N.docTitle(title);
  I18N.applyShare({
    title: title,
    docTitle: I18N.docTitle(title),
    description: t(p.summary) || I18N.s("home_desc"),
    url: I18N.canonicalFor("/project?id=" + encodeURIComponent(p.id)),
  });

  // When a curriculum block is present, every custom section except the last
  // (Outcome) sits above the timed agenda; Outcome follows it.
  const allSections = t(p.sections) || [];
  const leadSections = p.curriculum ? allSections.slice(0, -1) : allSections;
  const tailSections = p.curriculum ? allSections.slice(-1) : [];

  const heroPoster = p.videoPoster || p.poster;
  const heroStyle = p.heroAspect ? ` style="--hero-aspect:${attr(p.heroAspect)}"` : "";
  const heroClass = [
    "detail-media",
    p.portrait ? "is-portrait" : "",
    p.heroAspect ? "is-framed" : "",
  ].filter(Boolean).join(" ");

  root.innerHTML = `
    <article>
      ${p.video || p.poster ? `<div class="${heroClass}"${heroStyle}>
        <video ${heroPoster ? `poster="${attr(heroPoster)}"` : ""}
               autoplay muted loop playsinline preload="metadata"
               ${p.videoControls ? "controls" : ""}>
          ${p.video ? `<source src="${attr(p.video)}" type="video/mp4" />` : ""}
        </video>
        ${p.video && !p.videoControls ? `<button class="sound-toggle" type="button" aria-pressed="false" aria-label="${attr(I18N.s("sound_unmute"))}">
          <span class="sound-icon" aria-hidden="true">🔇</span>
          <span class="sound-label">${esc(I18N.s("sound_off"))}</span>
        </button>` : ""}
      </div>` : ""}

      <header class="detail-head">
        <div class="detail-kicker">
          <span class="detail-year">${esc(t(p.date) || t(p.yearLabel) || p.year)}</span>
          ${clientBadge(t(p.client))}
        </div>
        <h1 class="detail-title">${esc(title)}</h1>
        ${p.subtitle ? `<p class="detail-subtitle">${esc(t(p.subtitle))}</p>` : ""}
        ${p.role ? `<p class="detail-role">${esc(t(p.role))}</p>` : ""}
        ${tagsHtml(t(p.tags))}
        ${p.summary ? `<p class="detail-summary">${esc(t(p.summary))}</p>` : ""}
        ${linksHtml(t(p.links))}
      </header>

      <div class="detail-body">
        ${section(esc(I18N.s("block_background")), paragraphs(t(p.background)))}
        ${customSections(leadSections)}
        ${curriculum(t(p.curriculum))}
        ${customSections(tailSections)}
        ${gallery(t(p.gallery))}
        ${galleries(t(p.galleries))}
        ${section(esc(I18N.s("block_stack")), list(t(p.stack)))}
        ${section(esc(I18N.s("block_learned")), list(t(p.learned)))}
        ${references(t(p.references))}
        ${cta(projectCta(p))}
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
      toggle.setAttribute("aria-label", I18N.s(on ? "sound_mute" : "sound_unmute"));
      icon.textContent = on ? "🔊" : "🔇";
      label.textContent = I18N.s(on ? "sound_on" : "sound_off");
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
  toTop.setAttribute("aria-label", I18N.s("to_top"));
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

  // Optional galleries: video items [{ video, poster, caption }] or
  // photo items [{ image, caption, badge, portrait }].
  function gallery(items, heading) {
    if (!items || !items.length) return "";
    const photos = items.some((g) => g.image);
    const cells = items.map(galleryItem).join("");
    const title = heading || I18N.s("block_gallery");
    return `<section class="block"><h2>${esc(title)}</h2><div class="gallery${photos ? " is-photos" : ""}">${cells}</div></section>`;
  }

  function galleries(groups) {
    if (!groups || !groups.length) return "";
    return groups.map((g) => gallery(g.items, g.heading)).join("");
  }

  function galleryItem(g) {
    if (g.image) {
      return `
        <figure class="gallery-item${g.portrait ? " is-portrait" : ""}">
          <div class="gallery-photo">
            <img src="${attr(g.image)}" alt="${attr(g.caption || "")}" loading="lazy" />
            ${g.badge ? `<span class="gallery-badge">${esc(g.badge)}</span>` : ""}
          </div>
          ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}
        </figure>`;
    }
    return `
        <figure class="gallery-item">
          <video ${g.poster ? `poster="${attr(g.poster)}"` : ""}
                 muted loop playsinline preload="none"
                 ${g.video ? `data-src="${attr(g.video)}"` : ""}></video>
          ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}
        </figure>`;
  }

  function curriculum(block) {
    if (!block || !block.items || !block.items.length) return "";
    const rows = block.items
      .map(
        (item) => `
        <li class="curriculum-item">
          <span class="curriculum-time">${esc(item.time)}</span>
          <div>
            <strong class="curriculum-title">${esc(item.title)}</strong>
            ${item.body ? `<p>${esc(item.body)}</p>` : ""}
          </div>
        </li>`
      )
      .join("");
    return `<section class="block"><h2>${esc(block.heading)}</h2><ol class="curriculum">${rows}</ol></section>`;
  }

  function references(block) {
    if (!block || !block.items || !block.items.length) return "";
    return `<section class="block"><h2>${esc(block.heading)}</h2>${linksHtml(block.items)}</section>`;
  }

  // Featured work shares one inquiry CTA. A project may still override it
  // (PRAG keeps its workshop-specific copy). Archive pages stay quiet unless
  // they declare their own `cta`.
  function projectCta(project) {
    if (project.cta) return t(project.cta);
    if (!project.featured) return null;
    return {
      heading: I18N.s("cta_heading"),
      body: I18N.s("cta_body"),
      label: I18N.s("cta_label"),
      url: "mailto:admin@cowcowwow.kr",
    };
  }

  function cta(block) {
    if (!block || !block.url) return "";
    return `<section class="detail-cta">
      ${block.heading ? `<h2>${esc(block.heading)}</h2>` : ""}
      ${block.body ? `<p>${esc(block.body)}</p>` : ""}
      <a href="${attr(block.url)}">${esc(block.label || block.url)}</a>
    </section>`;
  }

  function clientBadge(client) {
    if (!client || !client.label) return "";
    const label = esc(client.label);
    if (!client.url) return `<span class="client-badge">${label}</span>`;
    return `<a class="client-badge" href="${attr(client.url)}" target="_blank" rel="noopener">${label}</a>`;
  }

  function tagsHtml(tags) {
    if (!tags || !tags.length) return "";
    return `<ul class="detail-tags">${tags.map((tag) => `<li>${esc(tag)}</li>`).join("")}</ul>`;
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
        ? `<a class="nav-side" href="project.html?id=${encodeURIComponent(proj.id)}">${label} ${esc(t(proj.title))}</a>`
        : `<span class="nav-side"></span>`;
    const home = `<a class="nav-home" href="index.html">${esc(I18N.s("nav_home"))}</a>`;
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
