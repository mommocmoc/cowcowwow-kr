// ============================================================================
//  BLOG POSTS — manifest of Markdown files in /posts.
//  To publish a post: create posts/<slug>.md and add "<slug>.md" here.
//  The slug becomes the URL: post.html?id=<slug>.
//  Order here doesn't matter — the list page sorts by frontmatter date.
//
//  Frontmatter (between --- fences at the top of the file):
//    title    post title (required)
//    date     YYYY-MM-DD — blog list is sorted newest-first by this (required)
//    summary  one line shown in the blog list — optional
//    tags     [a, b] inline or "- item" block list — optional
//    cover    header image path (media/xxx.jpg) — optional
//    lang     ko | en — which language's blog list this post appears in.
//             Omit it and the filename decides: `ko-*.md` is Korean, anything
//             else is English. Setting it explicitly is preferred, since the
//             filename is also the permalink slug.
// ============================================================================

const POSTS = [
  "ko-unipass-rf-exemption.md",
  "unipass-rf-exemption.md",
  // Placeholder English notes stay in /posts but are unpublished:
  // "how-this-blog-works.md",
  // "hello-world.md",
];
