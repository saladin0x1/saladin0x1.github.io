import fs from 'node:fs';
import path from 'node:path';

const origin = 'https://saladin.su';
const publicDir = path.resolve('public');
const articleDir = path.join(publicDir, 'articles');
const pages = [{ route: '/', images: [], lastmod: '' }, { route: '/cat/', images: [], lastmod: '' }];

function walk(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

function escapeXml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// In-article images (<img src>), resolved against the page URL, for Google's image sitemap.
// Empty and data: sources (e.g. the zoom lightbox placeholder) are skipped.
function articleImages(html, route) {
  const found = new Set();
  for (const match of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
    const src = match[1];
    if (!src || src.startsWith('data:')) continue;
    found.add(new URL(src, `${origin}${route}`).href);
  }
  return [...found];
}

// Last content change, from the page's own JSON-LD (dateModified, else datePublished).
function lastmodOf(html) {
  let best = '';
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(match[1]);
      const date = data.dateModified || data.datePublished || '';
      if (date > best) best = date;
    } catch { /* not our concern here */ }
  }
  return best;
}

for (const file of walk(articleDir).filter((file) => file.endsWith('.html'))) {
  const relative = path.relative(publicDir, file).split(path.sep).join('/');
  const route = relative.endsWith('/index.html')
    ? `/${relative.slice(0, -'index.html'.length)}`
    : `/${relative}`;
  const html = fs.readFileSync(file, 'utf8');
  pages.push({ route, images: articleImages(html, route), lastmod: lastmodOf(html) });
}

// The homepage lists every article, so it changes whenever one does.
pages[0].lastmod = pages.reduce((max, page) => (page.lastmod > max ? page.lastmod : max), '');

const entry = ({ route, images, lastmod }) => {
  const loc = `<loc>${escapeXml(`${origin}${route}`)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}`;
  if (images.length === 0) return `  <url>${loc}</url>`;
  const imageTags = images.map((src) => `    <image:image><image:loc>${escapeXml(src)}</image:loc></image:image>`);
  return [`  <url>${loc}`, ...imageTags, '  </url>'].join('\n');
};

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(entry).join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml);
const imageCount = pages.reduce((sum, page) => sum + page.images.length, 0);
console.log(`sitemap: ${pages.length} URL${pages.length === 1 ? '' : 's'}, ${imageCount} image${imageCount === 1 ? '' : 's'}`);
