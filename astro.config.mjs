import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// نطاق الموقع: يُؤخذ تلقائياً من Vercel عند النشر (إنتاجياً)،
// أو من متغير PUBLIC_SITE_URL، وإلا النطاق التجريبي المحلي.
// لن تحتاج تغيير الكود بعد الرفع على Vercel — النطاق الحقيقي سيظهر في
// خريطة الموقع وrobots.txt وروابط Canonical تلقائياً.
const siteUrl =
  process.env.PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined) ||
  'https://example-qalam.vercel.app';

export default defineConfig({
  site: siteUrl,
  integrations: [sitemap({ filter: (page) => !page.includes('/admin') })],
  server: {
    allowedHosts: ['4321-i41ocw298sfzreudul2o0.e2b.app', '.e2b.app'],
  },
  vite: {
    server: {
      allowedHosts: ['4321-i41ocw298sfzreudul2o0.e2b.app', '.e2b.app'],
    },
  },
});
