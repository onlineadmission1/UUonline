import type { BlogPostDoc } from '../types/cms';
import { sanitizeUrl, stripHtmlToText } from './sanitize';

export const DEFAULT_SITE_SEO = {
  title: 'Online Uttaranchal University – UGC-DEB Online Degrees',
  description:
    'Explore Uttaranchal University Online – a NAAC A+ and UGC-DEB entitled institution offering flexible MBA, MCA, BBA, BCA, and BA online degree programs.',
  ogImage: '/assets/images/1762863791689_Uttaranchal_University.webp',
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface SeoCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export function evaluateBlogSeo(post: Partial<BlogPostDoc>): {
  onPageChecks: SeoCheckItem[];
  technicalChecks: SeoCheckItem[];
  wordCount: number;
  readingMinutes: number;
  score: number;
} {
  const title = post.title || '';
  const metaTitle = post.metaTitle || '';
  const metaDescription = post.metaDescription || '';
  const effectiveKeyword = (post.focusKeyword || post.primaryKeyword || '').trim();
  const focusKeyword = effectiveKeyword.toLowerCase();
  const contentHtml = post.contentHtml || '';
  const plainText = stripHtmlToText(contentHtml);
  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 180));
  const hasSubheadings = /<h[234]\b/i.test(contentHtml);
  const hasLinks = /<a\b[^>]*href=/i.test(contentHtml);

  const onPageChecks: SeoCheckItem[] = [
    {
      id: 'meta-title',
      label: 'Meta Title Length (30–60 chars)',
      passed: metaTitle.trim().length >= 30 && metaTitle.trim().length <= 60,
      detail: `${metaTitle.trim().length} chars`,
    },
    {
      id: 'meta-desc',
      label: 'Meta Description Length (120–250 chars)',
      passed: metaDescription.trim().length >= 120 && metaDescription.trim().length <= 250,
      detail: `${metaDescription.trim().length} chars`,
    },
    {
      id: 'keyword-title',
      label: 'Focus Keyword in Title or Meta Title',
      passed: Boolean(focusKeyword) &&
        focusKeyword
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
          .some(
            (kw) =>
              title.toLowerCase().includes(kw) || metaTitle.toLowerCase().includes(kw)
          ),
      detail: effectiveKeyword ? `"${effectiveKeyword}"` : 'Not set',
    },
    {
      id: 'headings',
      label: 'Structured Headings (H2/H3/H4)',
      passed: hasSubheadings,
      detail: hasSubheadings ? 'Headings present' : 'Add H2/H3 headings',
    },
    {
      id: 'image-alt',
      label: 'Featured Image Alt Text',
      passed: (post.imageAlt || '').trim().length >= 8,
      detail: post.imageAlt?.trim() ? `${post.imageAlt.trim().length} chars` : 'Missing alt text',
    },
    {
      id: 'links',
      label: 'Internal or External Links',
      passed: hasLinks,
      detail: hasLinks ? 'Links included' : 'Add contextual link',
    },
  ];

  const technicalChecks: SeoCheckItem[] = [
    {
      id: 'slug',
      label: 'Clean Kebab-Case URL Slug',
      passed: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test((post.slug || '').trim()),
      detail: `/blogs/${post.slug || '...'}`,
    },
    {
      id: 'canonical',
      label: 'Canonical URL Configured',
      passed: true,
      detail: post.canonicalUrl?.trim() || 'Auto-resolved from blog slug',
    },
    {
      id: 'robots',
      label: 'Indexation Directive',
      passed: post.robots === 'index, follow',
      detail: post.robots || 'index, follow',
    },
    {
      id: 'og',
      label: 'Open Graph Title & Description',
      passed:
        (post.ogTitle || metaTitle).trim().length >= 15 &&
        (post.ogDescription || metaDescription).trim().length >= 40,
      detail: post.ogTitle?.trim() ? 'Custom OG set' : 'Using meta fallback',
    },
  ];

  const allChecks = [...onPageChecks, ...technicalChecks];
  const passedCount = allChecks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / allChecks.length) * 100);

  return { onPageChecks, technicalChecks, wordCount, readingMinutes, score };
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function setDynamicJsonLd(payload: Record<string, unknown> | null) {
  const existing = document.getElementById('dynamic-cms-jsonld');
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  let scriptEl = existing as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'dynamic-cms-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(payload, null, 2).replace(/</g, '\\u003c');
}

function formatIsoDate(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'string') return value.slice(0, 10) || undefined;
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  return undefined;
}

export function applyDefaultSiteSeo(overrides?: { title?: string; description?: string; noindex?: boolean }) {
  const origin = window.location.origin;
  const title = overrides?.title || DEFAULT_SITE_SEO.title;
  const description = overrides?.description || DEFAULT_SITE_SEO.description;
  const robots = overrides?.noindex ? 'noindex, nofollow' : 'index, follow';
  const url = `${origin}${window.location.pathname}`;
  const ogImg = `${origin}${DEFAULT_SITE_SEO.ogImage}`;

  document.title = title;
  setMetaTag('name', 'description', description);
  setMetaTag('name', 'robots', robots);
  const existingKeywords = document.querySelector<HTMLMetaElement>('meta[name="keywords"]');
  if (existingKeywords) existingKeywords.remove();
  setMetaTag('property', 'og:type', 'website');
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', url);
  setMetaTag('property', 'og:image', ogImg);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setCanonicalLink(url);
  setDynamicJsonLd(null);
}

export function applyBlogArticleSeo(post: BlogPostDoc) {
  const origin = window.location.origin;
  const resolvedTitle = post.metaTitle.trim() || post.title;
  const resolvedDesc = post.metaDescription.trim() || post.excerpt;
  const rawCanonical = sanitizeUrl(post.canonicalUrl);
  const resolvedCanonical = rawCanonical
    ? rawCanonical.startsWith('/')
      ? `${origin}${rawCanonical}`
      : rawCanonical
    : `${origin}/blogs/${post.slug}/`;
  const rawImage = sanitizeUrl(post.ogImage || post.featuredImage, DEFAULT_SITE_SEO.ogImage);
  const resolvedImage = rawImage.startsWith('http') ? rawImage : `${origin}${rawImage}`;
  const datePublished = post.publishedAt || formatIsoDate(post.createdAt);
  const dateModified = formatIsoDate(post.updatedAt) || datePublished;

  document.title = resolvedTitle;
  setMetaTag('name', 'description', resolvedDesc);
  setMetaTag('name', 'robots', post.robots || 'index, follow');
  if (post.focusKeyword.trim()) {
    setMetaTag('name', 'keywords', post.focusKeyword.trim());
  } else {
    const existingKeywords = document.querySelector<HTMLMetaElement>('meta[name="keywords"]');
    if (existingKeywords) existingKeywords.remove();
  }
  setMetaTag('property', 'og:type', 'article');
  setMetaTag('property', 'og:title', post.ogTitle.trim() || resolvedTitle);
  setMetaTag('property', 'og:description', post.ogDescription.trim() || resolvedDesc);
  setMetaTag('property', 'og:url', resolvedCanonical);
  setMetaTag('property', 'og:image', resolvedImage);
  setMetaTag('name', 'twitter:title', post.ogTitle.trim() || resolvedTitle);
  setMetaTag('name', 'twitter:description', post.ogDescription.trim() || resolvedDesc);
  setMetaTag('name', 'twitter:image', resolvedImage);
  setCanonicalLink(resolvedCanonical);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BlogPosting',
      headline: resolvedTitle,
      description: resolvedDesc,
      image: resolvedImage,
      datePublished,
      dateModified,
      author: {
        '@type': 'Person',
        name: post.authorName || 'Online Uttaranchal University',
      },
      publisher: {
        '@type': 'EducationalOrganization',
        name: 'Online Uttaranchal University',
        logo: {
          '@type': 'ImageObject',
          url: `${origin}/assets/images/24_onlineUU.png`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': resolvedCanonical,
      },
      keywords: post.focusKeyword || undefined,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs/` },
        {
          '@type': 'ListItem',
          position: 3,
          name: post.categoryName,
          item: `${origin}/blogs/category/${post.categorySlug}/`,
        },
        { '@type': 'ListItem', position: 4, name: post.title, item: resolvedCanonical },
      ],
    },
  ];

  if (post.faqs && post.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  setDynamicJsonLd({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}
