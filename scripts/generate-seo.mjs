import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const publicDir = path.join(root, 'public');
const envPath = path.join(root, '.env');

function readEnvSiteUrl() {
  if (process.env.VITE_SITE_URL) return process.env.VITE_SITE_URL.trim();
  if (fs.existsSync(envPath)) {
    const envText = fs.readFileSync(envPath, 'utf8');
    const match = envText.match(/^VITE_SITE_URL=(.+)$/m);
    if (match && match[1]) return match[1].trim().replace(/^['"]|['"]$/g, '');
  }
  return '';
}

const rawSiteUrl = readEnvSiteUrl();
const siteUrl = (rawSiteUrl && !rawSiteUrl.includes('.pages.dev') ? rawSiteUrl : 'https://devforge.academy').replace(/\/+$/, '');

// Read real public track slugs directly from src/data/courses/publicTracks.ts
const tracksSrc = fs.readFileSync(path.join(root, 'src/data/courses/publicTracks.ts'), 'utf8');
const eqIdx = tracksSrc.indexOf('= [');
const jsonSlice = tracksSrc.slice(eqIdx + 2, tracksSrc.lastIndexOf(']') + 1);
const tracks = JSON.parse(jsonSlice);

const staticPublicRoutes = [
  '/',
  '/courses',
  '/projects',
  '/daily',
  '/playground',
  '/leaderboard',
  '/vault',
  '/roadmap',
  '/bughunter',
  '/system-design',
  '/study',
  '/about',
  '/contact',
  '/terms',
  '/privacy',
  '/refund',
];

const courseRoutes = tracks.map((t) => `/courses/${t.slug || t.id}`);
const allRoutes = [...staticPublicRoutes, ...courseRoutes];
const today = new Date().toISOString().split('T')[0];

const xmlEntries = allRoutes
  .map((route) => {
    const loc = `${siteUrl}${route === '/' ? '/' : route}`;
    const priority = route === '/' ? '1.0' : route === '/courses' || route === '/projects' ? '0.9' : route.startsWith('/courses/') ? '0.8' : '0.7';
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
  })
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlEntries}\n</urlset>\n`;

const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /receipt\nDisallow: /verify\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');
console.log(`Generated sitemap.xml (${allRoutes.length} public URLs) and robots.txt for ${siteUrl}`);
