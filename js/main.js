// Main page: render featured live work, then the archive, with "motion on intent".
//   Desktop (hover-capable): poster by default; the hovered card plays.
//   Touch (no hover): only the card nearest the viewport center plays.
//   Reduced motion: poster only, with native controls.

(function () {
  const featuredGrid = document.getElementById("featured-grid");
  const archiveGrid = document.getElementById("archive-grid");
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  if (!featuredGrid || !archiveGrid) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const featured = PROJECTS.filter((p) => p.featured);
  const archive = PROJECTS.filter((p) => !p.featured);

  const items = featured
    .map((p) => renderCard(p, featuredGrid))
    .concat(archive.map((p) => renderCard(p, archiveGrid)));

  // --- Reduced motion: don't move anything ----------------------------------
  if (reduceMotion) {
    items.forEach(({ video }) => {
      if (video.dataset.src && !video.src) video.src = video.dataset.src;
      video.controls = true;
    });
    return;
  }

  function play(video, media) {
    if (video.dataset.src && !video.src) video.src = video.dataset.src;
    const r = video.play();
    if (r && r.catch) r.catch(() => {});
    media.classList.add("is-playing");
  }
  function stop(video, media) {
    video.pause();
    video.currentTime = 0; // reveal the poster again
    media.classList.remove("is-playing");
  }

  // --- Desktop: hover to play -----------------------------------------------
  if (canHover) {
    items.forEach(({ card, media, video }) => {
      card.addEventListener("mouseenter", () => play(video, media));
      card.addEventListener("mouseleave", () => stop(video, media));
      card.addEventListener("focusin", () => play(video, media)); // keyboard nav
      card.addEventListener("focusout", (e) => {
        if (!card.contains(e.relatedTarget)) stop(video, media);
      });
    });
    return;
  }

  // --- Touch: full-screen snap "dial" — the centered project plays ----------
  let current = null;
  const visible = new Set();

  // Vertical dot indicator: shows position in the dial; tap a dot to jump.
  const dots = document.createElement("nav");
  dots.className = "feed-dots";
  dots.setAttribute("aria-label", I18N.s("projects_label"));
  const dotEls = items.map(({ card }, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "feed-dot";
    d.setAttribute("aria-label", I18N.s("project_nth", { n: i + 1 }));
    d.addEventListener("click", () =>
      card.scrollIntoView({ behavior: "smooth", block: "start" })
    );
    dots.appendChild(d);
    return d;
  });
  document.body.appendChild(dots);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      });
      schedule();
    },
    { threshold: [0, 0.25, 0.5, 0.75, 1] }
  );
  items.forEach(({ card }) => io.observe(card));

  let ticking = false;
  function schedule() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(pickCentered);
  }

  function pickCentered() {
    ticking = false;
    const center = window.innerHeight / 2;
    let best = null;
    let bestDist = Infinity;

    visible.forEach((card) => {
      const r = card.getBoundingClientRect();
      const dist = Math.abs(r.top + r.height / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = card;
      }
    });

    const intro = document.querySelector(".studio-intro");
    const footer = document.querySelector(".home-footer");
    const pastFeed = [intro, footer].some((el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.72 && r.bottom > window.innerHeight * 0.2;
    });
    dots.classList.toggle("is-away", pastFeed);

    if (best === current) return;
    if (current) {
      const prev = items.find((i) => i.card === current);
      if (prev) stop(prev.video, prev.media);
    }
    current = best;
    const idx = items.findIndex((i) => i.card === current);
    dotEls.forEach((d, k) => d.classList.toggle("active", k === idx));
    if (current) {
      const next = items.find((i) => i.card === current);
      if (next) play(next.video, next.media);
    }
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });

  function renderCard(p, grid) {
    // Every user-facing field goes through t() first: it returns plain strings
    // untouched and resolves { ko, en } pairs to the active language.
    const title = t(p.cardTitle) || t(p.title);
    const summary = t(p.cardSummary) || t(p.summary);

    const card = document.createElement("article");
    card.className = "card";
    if (p.portrait) card.classList.add("is-portrait");
    const yearText = t(p.yearLabel) || String(p.year);
    card.setAttribute("aria-label", `${title} (${yearText})`);

    const link = document.createElement("a");
    link.className = "card-link";
    link.href = `project.html?id=${encodeURIComponent(p.id)}`;

    const media = document.createElement("div");
    media.className = "card-media";

    const poster = document.createElement("div");
    poster.className = "card-poster"; // always visible underneath; scales on hover
    if (p.poster) poster.style.backgroundImage = `url("${p.poster}")`;
    else {
      poster.classList.add("is-empty");
      poster.textContent = title;
    }

    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "none";
    video.setAttribute("muted", "");
    if (p.video) video.dataset.src = p.video; // load on demand

    const badge = document.createElement("span");
    badge.className = "play-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.textContent = "▶";

    media.append(poster, video);
    if (p.video) media.appendChild(badge); // no clip, nothing to play
    if (p.demo) {
      const demo = document.createElement("span");
      demo.className = "card-demo";
      demo.textContent = I18N.s("try_demo");
      media.appendChild(demo);
    }

    const meta = document.createElement("div");
    meta.className = "card-meta";
    meta.innerHTML = `
      <span class="card-year">${escapeHtml(yearText)}</span>
      <h2 class="card-title">${escapeHtml(title)}</h2>
      <p class="card-summary">${escapeHtml(summary || "")}</p>
    `;

    link.append(media, meta);
    card.appendChild(link);

    if (p.live) {
      const live = document.createElement("a");
      live.className = "card-live";
      live.href = p.live;
      live.target = "_blank";
      live.rel = "noopener";
      live.textContent = I18N.s("try_live");
      card.appendChild(live);
    }

    grid.appendChild(card);
    return { card, media, video };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
})();
