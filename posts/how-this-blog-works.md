---
title: How this blog works
date: 2026-07-24
summary: Plain Markdown files, a tiny parser, zero dependencies.
tags: [meta, javascript]
cover: media/2018-forrest.jpg
lang: en
---

This site has **no build step** — plain HTML, CSS, and vanilla JavaScript.
The blog keeps that promise: every post is a Markdown file in `posts/` with
YAML frontmatter on top, fetched and rendered in the browser.

## Writing a post

1. Create `posts/my-post.md`
2. Add frontmatter: `title`, `date`, and optionally `summary`, `tags`, `cover`
3. Add the filename to the `POSTS` array in `js/posts.js`

That's it. The list page sorts by date automatically, and the post lives at
`post.html?id=my-post`.

## The parser

A single file, `js/md.js`, handles both the frontmatter and a practical
subset of Markdown — headings, emphasis, links, images, lists, quotes, and
fenced code blocks:

```js
const { meta, body } = MD.parse(text);
element.innerHTML = MD.render(body);
```

Everything is HTML-escaped before any markup is generated, so a stray
`<script>` tag in a post is just text.

> Constraints are a feature. No bundler, no framework, nothing to update —
> a post is a text file, and the site will render it in ten years.
