# Studio Cowcowwow

**Studio Cowcowwow** is an independent interactive media studio based in Korea, founded by JaeHwan So.
The studio builds playful AI cameras, ESP32 creative hardware, and interactive web and arcade experiences.

Live site: <https://cowcowwow.kr>

A minimal, media-first site. Plain HTML, CSS, and JavaScript — no build step.

## Run it

It's a static site, but the video lazy-loading uses `file://`-unfriendly APIs,
so serve it over HTTP:

```bash
# Python
python3 -m http.server 8000
# or Node
npx serve .
```

Then open <http://localhost:8000>.

## Structure

| File | Purpose |
|------|---------|
| `index.html` | Main page — featured live work, then the archive |
| `project.html` | Detail page — reads `?id=` from the URL |
| `js/projects.js` | **All project data. Edit this to add work.** |
| `js/main.js` | Builds the featured and archive grids; autoplays videos on intent (muted) |
| `js/project.js` | Renders a single project's detail page |
| `js/i18n.js` | Korean / English strings and language resolution |
| `css/style.css` | Styles |
| `media/` | Your `.mp4` clips and poster images |

## Add a project

1. Drop a muted `.mp4` (and optional poster image) into `media/`.
2. Add an entry to the `PROJECTS` array in `js/projects.js`.

That's it — the main page and detail page update automatically. Projects are
sorted newest-first by `year`, and a `yearLabel` like `"2026.12"` also sorts
by month within the same year.

## How autoplay works

Cards start with no video source. An `IntersectionObserver` loads and plays
each muted video when it scrolls near the viewport, and pauses it when it
leaves — keeping the page light. Users with "reduce motion" enabled get
paused videos with controls instead.
