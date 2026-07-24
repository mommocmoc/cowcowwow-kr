# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A minimal, media-first personal portfolio (JaeHwan So / cowcowwow). Plain HTML,
CSS, and vanilla JavaScript — **no build step, no framework, no dependencies, no
package.json.**

## Running

Video autoplay/lazy-loading relies on APIs that don't work over `file://`, so
serve over HTTP:

```bash
python3 -m http.server 8000   # or: npx serve .
```

Then open <http://localhost:8000>. There is no build, lint, or test tooling.

## Architecture

Four pages share one stylesheet; all pages carry the same `.site-nav`
(Portfolio / Blog) in the header:

- `index.html` → `js/main.js` — grid of project cards.
- `project.html?id=<slug>` → `js/project.js` — detail page for one project,
  selected by the `?id=` query param.
- `blog.html` → `js/blog.js` — blog list; `post.html?id=<slug>` → `js/post.js`
  — one post. See "Blog" below.
- `js/projects.js` — the `PROJECTS` array is the **single source of truth** for
  the portfolio. Both portfolio pages read from it. It is sorted newest-first
  by `year` at load time, and both `<page>.html` files load it via `<script>`
  before their page script (it defines the global `PROJECTS`; there are no
  modules/imports).
- `css/style.css` — all styling, CSS-variable theming at `:root`.
- `media/` — per-project `.mp4` clips (muted) and optional poster `.jpg`s.
- `posts/` — one Markdown file per blog post (YAML frontmatter + body).

### Adding / editing a project

Add or edit an entry in the `PROJECTS` array in `js/projects.js` and drop the
referenced files into `media/`; both pages update automatically. The field
schema is documented in the header comment of that file (`id`, `year`, `title`,
`summary`, `poster`, `video`, `role`, `background`, `sections`, `stack`,
`learned`, `links`). `sample-2021` and `sample-2026` are placeholder templates —
their media files don't exist yet.

### Blog (Markdown + YAML frontmatter, no build step)

- A post is `posts/<slug>.md`: YAML frontmatter (`title`, `date` YYYY-MM-DD,
  optional `summary`, `tags`, `cover`) followed by Markdown.
- `js/posts.js` defines the global `POSTS` manifest — an array of filenames.
  A post must be listed there to be reachable (`post.html?id=<slug>`); the
  list page sorts by frontmatter `date`, so manifest order doesn't matter.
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

## Conventions

- All user-facing data strings from `PROJECTS` are rendered through the local
  `esc`/`escapeHtml`/`attr` helpers before insertion into `innerHTML`. Keep doing
  this for any new interpolated data.
- Each JS file is a single IIFE; no shared globals beyond `PROJECTS`, `POSTS`,
  and `MD`.
- Videos must be **muted `.mp4`** — browsers only autoplay muted video. See
  `media/README.md` for the ffmpeg re-encode + poster-frame recipe.
