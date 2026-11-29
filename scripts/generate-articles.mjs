// Builds the /articles/ hub page and the RSS feed from the static article pages.
// Source of truth: each public/articles/<slug>/index.html (og:title, meta description,
// html lang, Article JSON-LD dates). Runs in prebuild, before the sitemap.
import fs from 'node:fs';
import path from 'node:path';

const origin = 'https://saladin.su';
const publicDir = path.resolve('public');
const articleDir = path.join(publicDir, 'articles');

const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function read(slug) {
  const file = path.join(articleDir, slug, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const pick = (re) => { const m = html.match(re); return m ? decode(m[1]) : ''; };
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  return {
    slug,
    url: `${origin}/articles/${slug}/`,
    title: pick(/<meta property="og:title" content="([^"]*)"/),
    description: pick(/<meta name="description" content="([^"]*)"/) || pick(/<meta property="og:description" content="([^"]*)"/),
    lang: pick(/<html[^>]*\blang="([^"]*)"/) || 'en',
    published: ld.datePublished,
    modified: ld.dateModified || ld.datePublished,
    posthog: (html.match(/\n\s*<script>\s*\n\s*!function\(t,e\)[\s\S]*?<\/script>/) || [''])[0],
  };
}

const articles = fs.readdirSync(articleDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(articleDir, d.name, 'index.html')))
  .map((d) => read(d.name))
  .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

const posthog = (articles.find((a) => a.posthog) || {}).posthog || '';
const latest = articles.reduce((max, a) => (a.modified > max ? a.modified : max), '');
const human = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const hubUrl = `${origin}/articles/`;
const hubDesc = 'Every case file on saladin.su: vulnerability research, redacted disclosures and lab write-ups on web, mobile and telecom security.';

const items = articles.map((a, i) => {
  const no = String(articles.length - i).padStart(2, '0');
  const tag = a.lang !== 'en' ? ` <span class="lang">${esc(a.lang.toUpperCase())}</span>` : '';
  return `      <li>
        <span class="no">${no}</span>
        <div>
          <h2><a href="/articles/${a.slug}/">${esc(a.title)}</a>${tag}</h2>
          <p class="when"><time datetime="${a.published}">${human(a.published)}</time></p>
          <p class="desc">${esc(a.description)}</p>
        </div>
      </li>`;
}).join('\n');

const collection = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Case files',
  description: hubDesc,
  url: hubUrl,
  dateModified: latest,
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: a.url, name: a.title })),
  },
};
const crumbs = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'saladin.su', item: `${origin}/` },
    { '@type': 'ListItem', position: 2, name: 'Case files', item: hubUrl },
  ],
};

const hub = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#000000">
  <meta name="color-scheme" content="dark">
  <title>Case Files | saladin.su</title>
  <meta name="description" content="${esc(hubDesc)}">
  <link rel="canonical" href="${hubUrl}">
  <link rel="alternate" type="application/rss+xml" title="saladin.su case files" href="${origin}/feed.xml">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="saladin.su">
  <meta property="og:url" content="${hubUrl}">
  <meta property="og:title" content="Case Files">
  <meta property="og:description" content="${esc(hubDesc)}">
  <meta property="og:image" content="${origin}/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Case Files">
  <meta name="twitter:description" content="${esc(hubDesc)}">
  <meta name="twitter:image" content="${origin}/og-image.png">
  <link rel="preload" href="/fonts/space-mono-latin-400.woff2" as="font" type="font/woff2" crossorigin>${posthog}
  <script type="application/ld+json">
  ${JSON.stringify(collection)}
  </script>
  <script type="application/ld+json">
  ${JSON.stringify(crumbs)}
  </script>
  <style>
    @font-face { font-family: 'Space Mono'; font-style: normal; font-weight: 400; font-display: swap; src: url('/fonts/space-mono-latin-400.woff2') format('woff2'); }
    * { box-sizing: border-box; }
    html { background: #000; }
    body { margin: 0; background: #000; color: #c9c9c9; font-family: 'Space Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 15px; line-height: 1.8; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
    body::before { content: ''; position: fixed; inset: 0; z-index: 5; pointer-events: none; background: url('/noise.png') repeat; opacity: 0.035; }
    a { color: #9a9a9a; text-decoration-color: #3a3a3a; text-underline-offset: 5px; transition: color .2s ease, text-decoration-color .2s ease; }
    a:hover, a:focus-visible { color: #fff; text-decoration-color: #9a9a9a; outline: none; }
    .back { position: fixed; top: 26px; left: clamp(20px, 5vw, 56px); z-index: 10; font-size: 12px; letter-spacing: .1em; color: #666; }
    .back a { color: inherit; text-decoration: none; }
    .back a:hover, .back a:focus-visible { color: #d8d8d8; }
    main { max-width: 74ch; margin: 0 auto; padding: clamp(90px, 14vh, 150px) clamp(22px, 6vw, 40px) 90px; }
    .eyebrow { margin: 0 0 26px; color: #666; font-size: 11px; letter-spacing: .18em; text-transform: uppercase; }
    h1 { margin: 0; color: #e6e6e6; font-size: clamp(34px, 5.5vw, 56px); font-weight: 400; letter-spacing: -.04em; line-height: 1.05; }
    .dek { margin: 22px 0 0; max-width: 54ch; color: #8f8f8f; }
    ol { list-style: none; margin: 48px 0 0; padding: 0; }
    li { display: grid; grid-template-columns: 3.2em 1fr; gap: 0 10px; padding: 26px 0; border-top: 1px solid rgba(255,255,255,.09); }
    li:last-child { border-bottom: 1px solid rgba(255,255,255,.09); }
    .no { color: #4a4a4a; font-size: 13px; padding-top: 4px; }
    h2 { margin: 0; font-size: 19px; font-weight: 400; letter-spacing: -.02em; line-height: 1.35; }
    h2 a { color: #dcdcdc; text-decoration: none; }
    h2 a:hover, h2 a:focus-visible { color: #fff; }
    .lang { margin-left: 8px; padding: 1px 6px; border: 1px solid rgba(255,255,255,.2); color: #8a8a8a; font-size: 10px; letter-spacing: .12em; vertical-align: middle; }
    .when { margin: 6px 0 0; color: #666; font-size: 11.5px; letter-spacing: .06em; }
    .desc { margin: 8px 0 0; color: #9a9a9a; font-size: 13.5px; line-height: 1.7; }
    .feed { margin: 34px 0 0; font-size: 12px; letter-spacing: .04em; }
  </style>
</head>
<body>
  <nav class="back" aria-label="Breadcrumb"><a href="/">&larr; saladin.su</a> / case files</nav>
  <main>
    <p class="eyebrow">Security Research &middot; Case Files</p>
    <h1>Case Files</h1>
    <p class="dek">${esc(hubDesc)}</p>
    <ol>
${items}
    </ol>
    <p class="feed"><a href="/feed.xml">RSS feed</a> &middot; <a href="/">saladin.su</a></p>
  </main>
</body>
</html>
`;
fs.writeFileSync(path.join(articleDir, 'index.html'), hub);

const rfc822 = (iso) => new Date(`${iso}T08:00:00Z`).toUTCString();
const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>saladin.su case files</title>
    <link>${hubUrl}</link>
    <description>${esc(hubDesc)}</description>
    <language>en</language>
    <lastBuildDate>${rfc822(latest)}</lastBuildDate>
    <atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/>
${articles.map((a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>${a.url}</link>
      <guid isPermaLink="true">${a.url}</guid>
      <pubDate>${rfc822(a.published)}</pubDate>
      <description>${esc(a.description)}</description>
    </item>`).join('\n')}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(publicDir, 'feed.xml'), feed);
console.log(`articles: hub + feed with ${articles.length} case file${articles.length === 1 ? '' : 's'}${posthog ? '' : ' (no PostHog snippet found)'}`);
