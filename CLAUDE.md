# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A minimal, media-first site for **Studio Cowcowwow**, a one-person interactive
media studio (cowcowwow.kr). Plain HTML, CSS, and vanilla JavaScript — **no
build step, no framework, no dependencies, no package.json.**

## Running

Video autoplay/lazy-loading relies on APIs that don't work over `file://`, so
serve over HTTP:

```bash
python3 -m http.server 8000   # or: npx serve .
```

Then open <http://localhost:8000>. There is no build, lint, or test tooling.

## Architecture

Four pages share one stylesheet; all pages carry the same `.site-nav`
(Work / Blog, plus the KO/EN switch) in the header:

- `index.html` → `js/main.js` — featured live work, then Early Experiments & R&D,
  plus a short studio intro and inquiry CTA above the footer.
- `404.html` — bilingual not-found page. `sitemap.xml`, `robots.txt`, `_headers`
  (preview `noindex`), `assets/og-image.png`, and `assets/apple-touch-icon.png`
  cover share cards and crawl defaults. `worker.js` serves `404.html` on Preview
  URLs, where `wrangler preview` currently ignores `not_found_handling`.
- `project.html?id=<slug>` → `js/project.js` — detail page for one project,
  selected by the `?id=` query param.
- `blog.html` → `js/blog.js` — blog list; `post.html?id=<slug>` → `js/post.js`
  — one post. See "Blog" below.
- `js/projects.js` — the `PROJECTS` array is the **single source of truth** for
  the portfolio. Both portfolio pages read from it. It is sorted newest-first
  by `year` at load time, and both `<page>.html` files load it via `<script>`
  before their page script (it defines the global `PROJECTS`; there are no
  modules/imports).
- `js/i18n.js` — bilingual layer; defines the globals `LANG`, `t`, and `I18N`.
  See "Bilingual site" below.
- `css/style.css` — all styling, CSS-variable theming at `:root`.
- `media/` — per-project `.mp4` clips (muted) and optional poster `.jpg`s.
  A project with several stills can keep them in a subfolder
  (`media/prag-workshop/`).
- `posts/` — one Markdown file per blog post (YAML frontmatter + body).

### Bilingual site (Korean and English)

`js/i18n.js` is the only script loaded from `<head>` rather than the end of
`<body>` — it stamps `<html lang>`/`data-lang` before the first paint, so the
page never flashes the wrong language. It exposes three globals and must load
before `js/projects.js` and any page script.

Language resolution is **`?lang=` in the URL → `localStorage` → browser
language**. If `navigator.language` starts with `ko`, the site opens in Korean;
otherwise it opens in English. Static HTML defaults are English studio copy.
The KO/EN pill is injected into every `.site-nav` on `DOMContentLoaded`; clicking
it stores the choice and reloads via `I18N.hrefFor(lang)`, which preserves `?id=`
and every other param.

- **`t(value)`** — the workhorse. A value is either a plain string (identical in
  both languages) or a `{ ko, en }` pair; `t()` resolves the pair, recurses
  through arrays and plain objects, and passes strings through untouched. A
  missing side falls back to the other one. **This makes translation opt-in and
  incremental** — an untranslated field still renders. The pair may wrap a whole
  array, which is how `PROJECTS` prose is written:
  `background: { ko: [...], en: [...] }`.
- **`I18N.s(key, vars)`** — static UI strings from the table in `js/i18n.js`
  (`%n`-style interpolation). In HTML, `data-i18n="key"` sets an element's text
  and `data-i18n-attr="content:key"` sets an attribute; both are applied on
  `DOMContentLoaded`. Don't put `data-i18n` on a `<title>` that a page script
  also sets (`project.html`, `post.html`) — it would overwrite the real title.
- **`I18N.docTitle`, `I18N.fmtDate`, `I18N.postLang`, `I18N.hrefFor`** —
  helpers the page scripts share.

Language-neutral fields stay plain strings: `id`, `year`, `poster`, `video`,
`stack`, `links[].url`, and project names.

Demo scripts keep their copy in a local `T` table picked by `window.LANG`
instead of adding to the shared string table, so each demo file stays
self-contained.

### Adding / editing a project

Add or edit an entry in the `PROJECTS` array in `js/projects.js` and drop the
referenced files into `media/`; both pages update automatically. The field
schema is documented in the header comment of that file (`id`, `year`,
`yearLabel`, `title`, `summary`, `poster`, `video`, `role`, `background`,
`sections`, `gallery`, `galleries`, `curriculum`, `client`, `stack`,
`learned`, `links`). Every entry in the array
is real, shipped work — there are no placeholder templates; copy an existing
block as the starting point for a new one.

Write every user-facing string as a `{ ko, en }` pair (see "Bilingual site").
A plain string still works and renders in both languages — use that only when
the text really is language-neutral.

`year` is always a number (it drives the newest-first sort). For work spanning
several years, add `yearLabel: "2017–2024"` — both the card and the detail head
show it instead, and sorting still uses `year`. For a dated event, use a month
label such as `yearLabel: "2026.12"` so the card shows the month; same-year
entries with a `YYYY.MM` label sort by that month. Optional `date` (plain string
or `{ ko, en }`) is what the detail head shows, and can carry the full range
(`2026.12.18–20` / `Dec 18–20, 2026`).

Set `featured: true` on live flagship work so the main page lists it above
Archive & Past Experiments. Optional `live` is the running-product URL (cards
get a Try Live link). Optional `cardTitle` overrides the name on the main-page
card. Set `portrait: true` when the clip and poster are vertical.

### Per-project interactive demos

Some detail pages carry a playable re-creation of the project, loaded by
`project.html` after `js/project.js`: `js/vuze-demo.js`, `js/teachable-arm-demo.js`,
`js/smileface-demo.js`. Each follows the same contract:

- One IIFE that **bails out on its first line** unless `?id=` matches its project,
  so every demo script is inert on every other page.
- It injects its own `<section class="block …">` at the top of `.detail-body`
  from **static literals only** — no `PROJECTS` data interpolated into markup.
- Any heavy dependency (Three.js, MediaPipe) is a dynamic `import()` from a CDN
  inside that guard, so the rest of the site stays dependency-free. Camera access
  is always opt-in behind a button, with a keyboard/button fallback path that
  works when permission is denied.

Styles live with the rest in `css/style.css`, namespaced per demo (`.vuze-*`,
`.ta-*`, `.sf-*`).

### Blog (Markdown + YAML frontmatter, no build step)

- A post is `posts/<slug>.md`: YAML frontmatter (`title`, `date` YYYY-MM-DD,
  optional `summary`, `tags`, `cover`, `lang`) followed by Markdown.
- `js/posts.js` defines the global `POSTS` manifest — an array of filenames.
  A post must be listed there to be reachable (`post.html?id=<slug>`); the
  list page sorts by frontmatter `date`, so manifest order doesn't matter.
- **A post belongs to exactly one language**, and `blog.html` only lists posts
  matching the active one. `I18N.postLang(slug, meta)` decides: frontmatter
  `lang: ko|en` wins, otherwise the filename does — `ko-*.md` is Korean,
  everything else is English. Prefer `lang:`; the filename rule is the fallback
  and puts a `ko-` prefix in the permalink. `post.html` renders a post whatever
  the site language is (a direct link should always work) and marks the article
  with the post's own `lang` attribute.
  Filtering by frontmatter costs nothing extra — the date sort already fetches
  and parses every post.
- `js/md.js` defines the global `MD`: `MD.parse(text)` → `{ meta, body }` and
  `MD.render(body)` → HTML. It escapes **all** source text before generating
  markup and blocks `javascript:`/`data:` URLs — posts are fetched at runtime,
  so keep that property when touching it. It supports a deliberate subset of
  YAML/Markdown (see its header comment); don't add a dependency to extend it.
- Because posts load via `fetch()`, the blog (like video autoplay) needs the
  site served over HTTP, not `file://`.

### Video playback model ("motion on intent")

Cards render with `preload="none"` and store the source in `data-src`; it is only
assigned to `video.src` on demand. `js/main.js` branches on device capability:

- **Desktop** (`hover: hover`): the hovered/focused card plays; others show poster.
- **Touch** (no hover): a full-screen vertical scroll-snap "feed" with a dot
  "dial" nav; an `IntersectionObserver` + rAF picks the card nearest viewport
  center and plays only that one.
- **`prefers-reduced-motion`**: no autoplay — videos load with native `controls`.

Detail-page video autoplays muted with a sound-toggle button to opt into audio.

## TODO / backlog

Standing tasks the owner wants tracked across sessions — check this list when
asked "what's pending" and remove items once done:

- **Pose Play Music media** (added 2026-08-19): `pose-play-music-2020` has no
  `poster`/`video` — footage from the 2020 Art Center Nabi sessions hasn't been
  located yet. Its card renders as an empty tile and the detail page drops the
  hero block. When a clip turns up, encode it per `media/README.md` to
  `media/2020-pose-play-music.mp4` + `.jpg` and add the two fields.
  The entry's prose is written from the source repo
  (`mommocmoc/pose-play-music`); no participant/impact numbers are claimed yet.
- **Say "00" Cam media** (added 2026-08-07): `say-00-cam-2026` has no
  `poster`/`video` — the source repo (`~/say-00`, public at
  `mommocmoc/say-00`) ships no footage. Its card renders as an empty tile and
  the detail page drops the hero block entirely. When a screen recording of the
  app exists, encode it per `media/README.md` to
  `media/2026-say-00-cam.mp4` + `.jpg` and add the two fields.
- **Teachable Arm hero video** (added 2026-07-25): `media/2019-teachable-arm.mp4`
  is a screen recording of the Three.js demo, used as a stand-in. The owner
  plans to rebuild the physical arm (micro:bit + servos) and re-shoot a real
  hardware clip; when the footage exists, re-encode it per `media/README.md`,
  replace the `.mp4` (and ideally the poster `.jpg`), keeping the filenames so
  `js/projects.js` needs no change.

## Conventions

- All user-facing data strings from `PROJECTS` are rendered through the local
  `esc`/`escapeHtml`/`attr` helpers before insertion into `innerHTML`. Keep doing
  this for any new interpolated data.
- Each JS file is a single IIFE; no shared globals beyond `PROJECTS`, `POSTS`,
  and `MD`.
- Videos must be **muted `.mp4`** — browsers only autoplay muted video. See
  `media/README.md` for the ffmpeg re-encode + poster-frame recipe.
