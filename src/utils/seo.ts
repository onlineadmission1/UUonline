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

export function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function setCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function setDynamicJsonLd(payload: Record<string, unknown> | null) {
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

export function applyDefaultSiteSeo(overrides?: {
  title?: string;
  description?: string;
  noindex?: boolean;
}) {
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
