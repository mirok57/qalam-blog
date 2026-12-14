import type { APIRoute } from 'astro';

// يُولَّد ديناميكياً من نطاق الموقع الحالي (يُضبط تلقائياً من Vercel)
// حتى يشير دائماً إلى خريطة الموقع الصحيحة دون تعديل يدوي.
export const GET: APIRoute = ({ site, url }) => {
  const base = (site ?? new URL(url)).href.replace(/\/$/, '');
  const body = `User-agent: *
Allow: /

Sitemap: ${base}/sitemap-index.xml
`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
