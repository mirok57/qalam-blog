import { getAllArticles, categoryLabel } from '../lib/articles';

export async function GET(context) {
  const site = (context.site ?? new URL(context.url)).href.replace(/\/$/, '');
  const all = [...(await getAllArticles('ar')), ...(await getAllArticles('en'))].sort(
    (a, b) => +new Date(b.meta.date) - +new Date(a.meta.date),
  );
  const items = all
    .map(
      (a) => `    <item>
      <title><![CDATA[${a.meta.title}]]></title>
      <link>${site}/${a.lang}/articles/${a.slug}/</link>
      <guid isPermaLink="true">${site}/${a.lang}/articles/${a.slug}/</guid>
      <description><![CDATA[${a.meta.description}]]></description>
      <pubDate>${new Date(a.meta.date + 'T00:00:00Z').toUTCString()}</pubDate>
      <category>${categoryLabel(a.meta.category, a.lang)}</category>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>قَلَم — QALAM | Daily Articles</title>
    <link>${site}/ar/</link>
    <description>Daily articles in Arabic and English: AI, football, politics, economy and opinion.</description>
    <language>ar</language>
    <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
