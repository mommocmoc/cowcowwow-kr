// ============================================================================
//  I18N — one global `LANG`, the `t()` value picker, and the UI string table.
//  Korean and English are both first-class; the KO/EN toggle is always available.
//
//  Resolution order:  ?lang= in the URL  ->  localStorage  ->  browser language.
//  If `navigator.language` starts with "ko", the site opens in Korean; otherwise
//  it opens in English. Static HTML defaults are English studio copy.
//
//  Loaded from <head>, not the end of <body>, so `document.documentElement`
//  carries the right `lang`/`data-lang` before the first paint — otherwise the
//  page flashes one language and settles into the other. It exposes `LANG` and
//  `t` synchronously (page scripts at the end of <body> can use them straight
//  away) and does its own DOM work on DOMContentLoaded, after those scripts
//  have rendered.
//
//  --- Translating data ------------------------------------------------------
//  Any value in PROJECTS may be either a plain string (identical in both
//  languages — names, tech, URLs) or a `{ ko, en }` pair. `t()` unwraps the
//  pair, recurses through arrays and plain objects, and passes strings through
//  untouched. Translation is therefore opt-in and incremental: an untranslated
//  field keeps rendering exactly as it did before.
//
//    t("Unity")                     -> "Unity"
//    t({ ko: "배경", en: "Background" }) -> "Background"   (when LANG === "en")
//    t([{ heading: {...}, body: {...} }]) -> same shape, resolved
//
//  Missing side falls back to the other one rather than rendering nothing.
// ============================================================================

(function () {
  const SUPPORTED = ["ko", "en"];
  const STORE_KEY = "cowcowwow-lang";

  // --- Resolve the active language -------------------------------------------
  function stored() {
    try {
      return localStorage.getItem(STORE_KEY);
    } catch (e) {
      return null; // private mode / storage disabled — not worth failing over
    }
  }

  function browserDefault() {
    const lang = String(navigator.language || navigator.userLanguage || "").toLowerCase();
    return lang.startsWith("ko") ? "ko" : "en";
  }

  function resolve() {
    const q = new URLSearchParams(location.search).get("lang");
    if (SUPPORTED.includes(q)) return q;
    const s = stored();
    if (SUPPORTED.includes(s)) return s;
    return browserDefault();
  }

  const LANG = resolve();
  const SITE_ORIGIN = "https://cowcowwow.kr";
  const PRODUCTION_HOSTS = ["cowcowwow.kr", "www.cowcowwow.kr"];

  document.documentElement.lang = LANG;
  document.documentElement.dataset.lang = LANG;

  // Preview / local hosts must not be indexed. Production stays crawlable.
  if (!PRODUCTION_HOSTS.includes(location.hostname)) {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
  }

  // --- t(): pick the current language out of a value --------------------------
  function t(v) {
    if (v == null || typeof v === "string" || typeof v === "number") return v;
    if (Array.isArray(v)) return v.map(t);
    if (typeof v !== "object") return v;

    // A { ko, en } pair — resolve it (and recurse, so nesting is allowed).
    if ("ko" in v || "en" in v) {
      const picked = v[LANG];
      const other = LANG === "ko" ? v.en : v.ko;
      return t(picked == null ? other : picked);
    }

    // A structural object ({ heading, body }, { label, url }, …) — map values.
    const out = {};
    for (const k in v) if (Object.prototype.hasOwnProperty.call(v, k)) out[k] = t(v[k]);
    return out;
  }

  // --- Static UI strings ------------------------------------------------------
  const STRINGS = {
    site_name: { ko: "Studio Cowcowwow", en: "Studio Cowcowwow" },
    site_role: {
      ko: "크리에이티브 하드웨어, 인터랙티브·이머시브 경험, AI 네이티브 창작 도구를 만드는 1인 인터랙티브 미디어 스튜디오.",
      en: "An independent interactive media studio building creative hardware, interactive & immersive experiences, and AI-native creative tools.",
    },
    site_belief: { ko: "창의성은 모두의 것입니다.", en: "Creativity matters for all." },
    pillar_hardware: { ko: "크리에이티브 하드웨어", en: "Creative Hardware" },
    pillar_experiences: { ko: "인터랙티브 & 이머시브 경험", en: "Interactive & Immersive Experiences" },
    pillar_ai: { ko: "AI 창작 도구", en: "AI Creative Tools" },

    nav_work: { ko: "작업", en: "Work" },
    nav_blog: { ko: "블로그", en: "Blog" },
    nav_label: { ko: "사이트", en: "Site" },

    lang_label: { ko: "언어", en: "Language" },
    lang_to_ko: { ko: "한국어로 보기", en: "View in Korean" },
    lang_to_en: { ko: "영어로 보기", en: "View in English" },

    home_desc: {
      ko: "Studio Cowcowwow — 크리에이티브 하드웨어, 인터랙티브 경험, AI 네이티브 창작 도구.",
      en: "Studio Cowcowwow — creative hardware, interactive experiences, and AI-native creative tools.",
    },
    home_title: { ko: "Studio Cowcowwow", en: "Studio Cowcowwow" },
    featured_label: { ko: "주요 작업", en: "Featured work" },
    archive_label: { ko: "R&D", en: "R&D" },
    archive_lead: {
      ko: "스튜디오에서 이어 온 실험과 시제품.",
      en: "Studio experiments and prototypes.",
    },
    try_live: { ko: "라이브 체험", en: "Try Live" },
    try_demo: { ko: "직접 해보기", en: "Try live" },

    intro_heading: { ko: "Studio Cowcowwow", en: "Studio Cowcowwow" },
    intro_body: {
      ko: "1인 인터랙티브 미디어 스튜디오. 창의성은 모두의 것입니다.",
      en: "An independent interactive media studio. Creativity matters for all.",
    },
    intro_offer_heading: { ko: "함께 만들 수 있는 것", en: "What we can build together" },
    intro_offer_1: {
      ko: "인터랙티브 웹, 설치 작품, 게임",
      en: "Interactive web, installations, and games",
    },
    intro_offer_2: {
      ko: "AI와 하드웨어를 결합한 빠른 시제품 R&D",
      en: "Rapid AI and hardware prototyping R&D",
    },
    intro_offer_3: {
      ko: "손으로 익히는 AI·피지컬 컴퓨팅 워크숍",
      en: "Hands-on AI and physical computing workshops",
    },
    intro_cta: { ko: "문의하기", en: "Inquire" },

    cta_heading: { ko: "함께 만들어 볼까요?", en: "Want to build something together?" },
    cta_body: {
      ko: "인터랙티브 설치, AI·하드웨어 시제품, 핸즈온 워크숍이 필요하시면 편하게 연락 주세요.",
      en: "If you want an interactive installation, AI hardware prototype, or a hands-on workshop, write anytime.",
    },
    cta_label: { ko: "메일 보내기", en: "Send an email" },

    notfound_title: { ko: "페이지를 찾을 수 없음 — Studio Cowcowwow", en: "Page not found — Studio Cowcowwow" },
    notfound_desc: { ko: "Studio Cowcowwow에 없는 페이지입니다.", en: "This page is not on Studio Cowcowwow." },
    notfound_head: { ko: "페이지를 찾을 수 없습니다", en: "Page not found" },
    notfound_body: { ko: "요청하신 페이지가 없습니다.", en: "The page you asked for is not here." },
    notfound_home: { ko: "홈으로 돌아가기", en: "Back to Home" },
    projects_label: { ko: "프로젝트", en: "Projects" },
    project_nth: { ko: "%n번째 프로젝트로 이동", en: "Go to project %n" },

    footer_founded: { ko: "소재환 설립", en: "Founded by JaeHwan So" },
    footer_location: { ko: "경기도 용인", en: "Based in Korea" },
    footer_email: { ko: "이메일", en: "Email" },
    footer_x: { ko: "X", en: "X" },
    footer_github: { ko: "GitHub", en: "GitHub" },

    project_title: { ko: "프로젝트", en: "Project" },
    project_notfound_title: { ko: "찾을 수 없음", en: "Not found" },
    project_notfound_head: { ko: "프로젝트를 찾을 수 없습니다", en: "Project not found" },
    project_notfound_back: { ko: "← 전체 작업으로 돌아가기", en: "← Back to all work" },
    block_background: { ko: "배경", en: "Background" },
    block_gallery: { ko: "제작 과정 & 데모", en: "Process & demo" },
    block_stack: { ko: "기술 스택", en: "Tech stack" },
    block_learned: { ko: "배운 것", en: "What I learned" },
    nav_home: { ko: "홈", en: "Home" },
    sound_on: { ko: "소리 켜짐", en: "Sound on" },
    sound_off: { ko: "소리 꺼짐", en: "Sound off" },
    sound_unmute: { ko: "소리 켜기", en: "Unmute video" },
    sound_mute: { ko: "소리 끄기", en: "Mute video" },
    to_top: { ko: "맨 위로", en: "Back to top" },

    blog_title: { ko: "블로그", en: "Blog" },
    blog_desc: { ko: "만들면서 남기는 기록.", en: "Notes on building things." },
    blog_loading: { ko: "불러오는 중…", en: "Loading…" },
    blog_empty_ko: {
      ko: "아직 한국어로 쓴 글이 없습니다.",
      en: "No Korean posts yet.",
    },
    blog_empty_en: {
      ko: "아직 영어로 쓴 글이 없습니다.",
      en: "No English posts yet.",
    },
    blog_empty_other: { ko: "영어로 쓴 글 보기 →", en: "See the Korean posts →" },
    post_all: { ko: "전체 글", en: "All posts" },
    post_notfound_title: { ko: "글을 찾을 수 없음", en: "Post not found" },
    post_notfound_head: { ko: "글을 찾을 수 없습니다", en: "Post not found" },
    post_notfound_back: { ko: "← 전체 글로 돌아가기", en: "← Back to all posts" },
  };

  function s(key, vars) {
    const val = t(STRINGS[key]);
    if (val == null) return key; // a missing key should be visible, not silent
    if (!vars) return val;
    return String(val).replace(/%(\w+)/g, (m0, k) => (k in vars ? vars[k] : m0));
  }

  // --- Helpers page scripts share --------------------------------------------
  function docTitle(pageTitle) {
    const name = s("site_name");
    return pageTitle ? `${pageTitle} — ${name}` : name;
  }

  function fmtDate(iso) {
    const d = new Date(`${iso}T00:00:00`);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(LANG === "ko" ? "ko-KR" : "en-US", {
      year: "numeric",
      month: LANG === "ko" ? "long" : "short",
      day: "numeric",
    });
  }

  // A post's language: explicit frontmatter `lang:` wins; otherwise the
  // filename decides — `ko-` prefixed files are Korean, everything else is
  // English.
  function postLang(slug, meta) {
    const declared = meta && meta.lang;
    if (SUPPORTED.includes(declared)) return declared;
    return /^ko-/.test(slug) ? "ko" : "en";
  }

  // Same page, other language — keeps ?id= and every other param intact.
  function hrefFor(lang) {
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    return url.pathname + url.search + url.hash;
  }

  function setMeta(selector, attr, value) {
    let el = document.querySelector(selector);
    if (!el) {
      if (selector.indexOf("link") === 0) {
        el = document.createElement("link");
        el.rel = "canonical";
      } else {
        el = document.createElement("meta");
        const prop = selector.match(/property="([^"]+)"/);
        const name = selector.match(/name="([^"]+)"/);
        if (prop) el.setAttribute("property", prop[1]);
        if (name) el.setAttribute("name", name[1]);
      }
      document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
  }

  // Keep canonical + share tags aligned with the page crawlers actually fetch.
  function applyShare(opts) {
    const title = opts.title || document.title;
    const description = opts.description || "";
    const url = opts.url || SITE_ORIGIN + "/";
    const image = opts.image || SITE_ORIGIN + "/assets/og-image.png";
    if (opts.title) document.title = opts.docTitle || title;
    if (description) setMeta('meta[name="description"]', "content", description);
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:image"]', "content", image);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('meta[name="twitter:image"]', "content", image);
  }

  function canonicalFor(path) {
    return SITE_ORIGIN + path;
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang) || lang === LANG) return;
    try {
      localStorage.setItem(STORE_KEY, lang);
    } catch (e) {
      /* falls back to the ?lang= param below */
    }
    location.href = hrefFor(lang);
  }

  // --- DOM wiring -------------------------------------------------------------
  function applyStatic(root) {
    const scope = root || document;

    scope.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = s(el.dataset.i18n);
    });
    // <meta content="…"> and anything else translated through an attribute:
    //   data-i18n-attr="content:home_desc" (comma-separate several).
    scope.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(",").forEach((pair) => {
        const [attr, key] = pair.split(":").map((x) => x.trim());
        if (attr && key) el.setAttribute(attr, s(key));
      });
    });
  }

  function mountToggle() {
    document.querySelectorAll(".site-nav").forEach((nav) => {
      if (nav.querySelector(".lang-toggle")) return;

      const group = document.createElement("div");
      group.className = "lang-toggle";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", s("lang_label"));

      SUPPORTED.forEach((lang) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "lang-btn";
        b.textContent = lang.toUpperCase();
        b.dataset.langSet = lang;
        b.setAttribute("aria-pressed", String(lang === LANG));
        b.setAttribute("aria-label", s(lang === "ko" ? "lang_to_ko" : "lang_to_en"));
        b.addEventListener("click", () => setLang(lang));
        group.appendChild(b);
      });

      nav.appendChild(group);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyStatic();
    mountToggle();
  });

  window.LANG = LANG;
  window.t = t;
  window.I18N = {
    LANG, t, s, docTitle, fmtDate, postLang, hrefFor, setLang, applyStatic,
    applyShare, canonicalFor, SITE_ORIGIN,
  };
})();
