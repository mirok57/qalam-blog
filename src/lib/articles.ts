import { marked } from 'marked';

export type Lang = 'ar' | 'en';

export interface ArticleMeta {
  title: string;
  description: string;
  date: string;
  category: string;
  tags?: string[];
  featured?: boolean;
  minutes?: number;
  cover?: string;
}

export interface ArticleEntry {
  slug: string;
  lang: Lang;
  meta: ArticleMeta;
  Content: any;
  html?: string;
}

export const LANGS: Lang[] = ['ar', 'en'];

export const CATEGORIES = [
  {
    slug: 'ai', icon: 'ai',
    ar: 'الذكاء الاصطناعي', en: 'Artificial Intelligence',
    taglineAr: 'أدلة وتحليلات من قلب الثورة التقنية', taglineEn: 'Guides and analysis from the heart of the tech revolution',
  },
  {
    slug: 'sports', icon: 'sports',
    ar: 'كرة القدم', en: 'Football',
    taglineAr: 'تحليل المباريات وأخبار اللعبة الجميلة', taglineEn: 'Match analysis and stories from the beautiful game',
  },
  {
    slug: 'politics', icon: 'politics',
    ar: 'سياسة', en: 'Politics',
    taglineAr: 'قراءة هادئة في قضايا الشأن العام والإعلام', taglineEn: 'A calm reading of public affairs and media',
  },
  {
    slug: 'economy', icon: 'economy',
    ar: 'اقتصاد', en: 'Economy',
    taglineAr: 'المال اليومي والميزانيات وقرارات الجيب', taglineEn: 'Everyday money, budgets and wallet decisions',
  },
  {
    slug: 'opinion', icon: 'opinion',
    ar: 'رأي وقصص', en: 'Opinion & Stories',
    taglineAr: 'أفكار وقصص قصيرة من الحياة اليومية', taglineEn: 'Ideas and short stories from everyday life',
  },
];

export function categoryLabel(slug: string, lang: Lang): string {
  const c = CATEGORIES.find((x) => x.slug === slug);
  return c ? c[lang] : slug;
}

export function categoryTagline(slug: string, lang: Lang): string {
  const c = CATEGORIES.find((x) => x.slug === slug);
  if (!c) return '';
  return lang === 'ar' ? c.taglineAr : c.taglineEn;
}

type ModMap = Record<string, { frontmatter: ArticleMeta; Content: any; default: any }>;

const filesAr = import.meta.glob('/src/articles/ar/*.md', { eager: true }) as ModMap;
const filesEn = import.meta.glob('/src/articles/en/*.md', { eager: true }) as ModMap;

function toEntries(files: ModMap, lang: Lang): ArticleEntry[] {
  return Object.entries(files)
    .map(([path, mod]) => ({
      slug: path.split('/').pop()!.replace(/\.md$/, ''),
      lang,
      meta: mod.frontmatter,
      Content: mod.Content ?? mod.default,
    }))
    .sort((a, b) => +new Date(b.meta.date) - +new Date(a.meta.date));
}

export function getArticles(lang: Lang): ArticleEntry[] {
  return toEntries(lang === 'ar' ? filesAr : filesEn, lang);
}

// ---------- Remote articles (Supabase — published from the in-site admin panel) ----------
// The anon/publishable key is public by design; Row Level Security allows public
// reads of published articles only, and writes require an authenticated admin.
const DEFAULT_SUPABASE_URL = 'https://snafqnlayirbjxdqqcbh.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNuYWZxbmxheWlyYmp4ZHFxY2JoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4NDQ1MDYsImV4cCI6MjExMjQyMDUwNn0.T_1UDbM74S-Ykdeq9YnnMBe0SCyMHCzQci9640e6wnQ';

interface RemoteRow {
  slug: string;
  title: string;
  language_code: string;
  category?: string | null;
  tags?: string[] | null;
  meta_description?: string | null;
  excerpt?: string | null;
  content: string;
  cover_image_path?: string | null;
  published_at?: string | null;
  created_at?: string | null;
}

function supabaseConfig(): { url: string; key: string } {
  const env = ((globalThis as any).process?.env ?? {}) as Record<string, string | undefined>;
  const url =
    (import.meta.env.PUBLIC_SUPABASE_URL as string | undefined) ||
    env.PUBLIC_SUPABASE_URL || env.SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const key =
    (import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined) ||
    env.PUBLIC_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;
  return { url: String(url).replace(/\/$/, ''), key: String(key) };
}

let remoteCache: Promise<ArticleEntry[]> | null = null;

function fetchRemoteArticles(): Promise<ArticleEntry[]> {
  if (remoteCache) return remoteCache;
  remoteCache = (async () => {
    try {
      const { url, key } = supabaseConfig();
      const query =
        '/rest/v1/articles?select=slug,title,language_code,category,tags,meta_description,excerpt,content,cover_image_path,published_at,created_at&status=eq.published&order=published_at.desc&limit=500';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      const res = await fetch(url + query, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!res.ok) {
        console.warn('[qalam] Supabase fetch failed:', res.status);
        return [];
      }
      const rows = (await res.json()) as RemoteRow[];
      return rows
        .filter((r) => r.language_code === 'ar' || r.language_code === 'en')
        .map((r) => {
          const lang = r.language_code as Lang;
          const body = r.content ?? '';
          const words = body.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
          const coverPath = r.cover_image_path || '';
          const cover = coverPath
            ? coverPath.startsWith('http')
              ? coverPath
              : `${url}/storage/v1/object/public/article-covers/${coverPath}`
            : undefined;
          return {
            slug: r.slug,
            lang,
            meta: {
              title: r.title,
              description: r.meta_description || r.excerpt || '',
              date: (r.published_at || r.created_at || '').slice(0, 10),
              category: r.category || 'opinion',
              tags: r.tags || [],
              minutes: Math.max(1, Math.round(words / 180)),
              cover,
            },
            Content: null,
            html: marked.parse(body, { async: false }) as string,
          } as ArticleEntry;
        });
    } catch (e) {
      console.warn('[qalam] Supabase unavailable, using local articles only:', e);
      return [];
    }
  })();
  return remoteCache;
}

/** Local .md articles merged with published Supabase articles (published from /admin/). */
export async function getAllArticles(lang: Lang): Promise<ArticleEntry[]> {
  const local = getArticles(lang);
  let remote: ArticleEntry[] = [];
  try {
    remote = await fetchRemoteArticles();
  } catch {
    remote = [];
  }
  const localSlugs = new Set(local.map((a) => a.slug));
  const merged = [...local, ...remote.filter((a) => a.lang === lang && !localSlugs.has(a.slug))];
  return merged.sort((a, b) => +new Date(b.meta.date) - +new Date(a.meta.date));
}


export function formatDate(iso: string, lang: Lang): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(lang === 'ar' ? 'ar-MA' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const UI = {
  ar: {
    home: 'الرئيسية',
    topStories: 'أفضل المقالات',
    latestStories: 'آخر المقالات',
    communities: 'التصنيفات',
    challenges: 'ملفات خاصة',
    resources: 'الأدلة',
    about: 'حول الموقع',
    startWriting: 'تصفح المقالات',
    tagline: 'مجلة رقمية ثنائية اللغة',
    introTitle: 'مجلة قَلَم — تحليل وتوثيق في التقنية والرياضة والشأن العام',
    introText: 'ننشر في قَلَم مقالات محررة في الذكاء الاصطناعي وكرة القدم والسياسة والاقتصاد والرأي، بإصدارتين عربية وإنجليزية. محتوى موثق، وعناوين دقيقة، وقراءة مريحة على الهاتف والكمبيوتر.',
    benefit1: 'تحرير بمعايير صحفية وتحقق من المصادر قبل النشر',
    benefit2: 'تنظيم واضح بحسب الموضوع واللغة',
    benefit3: 'تجربة قراءة سريعة على الهاتف والكمبيوتر',
    topStoriesSub: 'أحدث المقالات المختارة من التحرير لهذا الأسبوع.',
    exploreAll: 'استكشف الكل',
    challengesSub: 'تقارير وسلاسل تحريرية معمقة في مواضيعنا الرئيسة.',
    creatorsTitle: 'فريق التحرير',
    creatorsSub: 'المحررون المسؤولون عن إعداد ونشر محتوى قَلَم.',
    publishedStories: 'مقالاً منشوراً',
    resourcesSub: 'أدلة عملية من فريق التحرير في الذكاء الاصطناعي والكتابة والنشر الرقمي.',
    communitiesSub: 'تصفح المحتوى بحسب الموضوع، بالعربية والإنجليزية.',
    by: 'بقلم',
    byTeam: 'فريق قَلَم',
    inCat: 'في',
    aiDesk: 'مكتب الذكاء الاصطناعي',
    sportsDesk: 'مكتب الرياضة والسياسة',
    daysLeft: 'مقالات في السلسلة',
    weeklyTheme: 'سلسلة تحريرية',
    readArticle: 'اقرأ المقال',
    minRead: 'دقائق قراءة',
    published: 'نُشر في',
    related: 'اقرأ أيضاً',
    prevArticle: 'المقال السابق',
    nextArticle: 'المقال التالي',
    readInOther: 'اقرأ هذا المقال بالإنجليزية',
    backHome: 'العودة للرئيسية',
    articlesCount: 'مقالاً منشوراً',
    updatedDaily: 'يُحدَّث يومياً',
    footerAbout: 'مجلة رقمية ثنائية اللغة تنشر مقالات محررة في التقنية والرياضة والشأن العام والاقتصاد والرأي.',
    footerCats: 'المجتمعات',
    footerLatest: 'أحدث المقالات',
    footerLinks: 'روابط متنوعة',
    sitemap: 'خريطة الموقع',
    rss: 'خلاصة RSS',
    otherEdition: 'النسخة الإنجليزية',
    homeCrumb: 'الرئيسية',
    editorsChoice: 'اختيار المحررين',
  },
  en: {
    home: 'Home',
    topStories: 'Top Stories',
    latestStories: 'Latest Stories',
    communities: 'Communities',
    challenges: 'Special Reports',
    resources: 'Resources',
    about: 'About',
    startWriting: 'Browse Articles',
    tagline: 'Bilingual digital journal',
    introTitle: 'QALAM Journal — Analysis and reporting on technology, sport and public affairs',
    introText: 'QALAM publishes edited articles in artificial intelligence, football, politics, economy and opinion, in Arabic and English editions. Sourced reporting, precise headlines, and a calm reading experience on phone and desktop.',
    benefit1: 'Editorial standards: verification before publication',
    benefit2: 'Clear organisation by topic and language',
    benefit3: 'Fast, comfortable reading on phone and desktop',
    topStoriesSub: 'The editors’ latest selection, updated this week.',
    exploreAll: 'Explore All',
    challengesSub: 'In-depth editorial series on our core topics.',
    creatorsTitle: 'Editorial Team',
    creatorsSub: 'The editors responsible for QALAM’s content.',
    publishedStories: 'published stories',
    resourcesSub: 'Practical guides from our newsroom on AI, writing and digital publishing.',
    communitiesSub: 'Browse our coverage by topic, in Arabic and English.',
    by: 'By',
    byTeam: 'Qalam Team',
    inCat: 'in',
    aiDesk: 'AI Desk',
    sportsDesk: 'Sports & Politics Desk',
    daysLeft: 'articles in this series',
    weeklyTheme: 'Editorial series',
    readArticle: 'Read article',
    minRead: 'min read',
    published: 'Published on',
    related: 'Related stories',
    prevArticle: 'Previous article',
    nextArticle: 'Next article',
    readInOther: 'Read this article in Arabic',
    backHome: 'Back to homepage',
    articlesCount: 'articles published',
    updatedDaily: 'Updated daily',
    footerAbout: 'A bilingual digital journal publishing edited articles on technology, sport, public affairs, economy and opinion.',
    footerCats: 'Communities',
    footerLatest: 'Latest stories',
    footerLinks: 'Miscellaneous links',
    sitemap: 'Sitemap',
    rss: 'RSS feed',
    otherEdition: 'Arabic edition',
    homeCrumb: 'Home',
    editorsChoice: 'Editors’ choice',
  },
} as const;

export type UIStrings = (typeof UI)['ar'];
