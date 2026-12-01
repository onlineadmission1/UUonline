import DOMPurify from 'dompurify';

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export function isSafeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeUrl(rawUrl: string, fallback = ''): string {
  return isSafeUrl(rawUrl) ? rawUrl.trim() : fallback;
}

export const ADMISSION_LEAD_FORM_MARKER = '[[ADMISSION_LEAD_FORM]]';

export interface LeadFormMarkerConfig {
  headline: string;
  subtext: string;
  buttonText: string;
}

export const DEFAULT_LEAD_FORM_CONFIG: LeadFormMarkerConfig = {
  headline: 'Get Free Counseling',
  subtext: 'Fill the form and our team will call you back',
  buttonText: 'Apply Now',
};

export type ContentSegment =
  | { type: 'html'; html: string }
  | { type: 'leadForm'; headline: string; subtext: string; buttonText: string };

const LEAD_FORM_MARKER_SOURCE =
  '(?:<p[^>]*>\\s*)?\\[\\[ADMISSION_LEAD_FORM(?:\\|([^\\]]*))?\\]\\](?:\\s*<\\/p>)?';

function sanitizeLeadMarkerPart(raw: string, maxLen: number): string {
  return raw
    .replace(/\|/g, '/')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

export function buildLeadFormMarker(config?: Partial<LeadFormMarkerConfig>): string {
  const headline =
    sanitizeLeadMarkerPart(config?.headline ?? '', 140) || DEFAULT_LEAD_FORM_CONFIG.headline;
  const subtext =
    config?.subtext !== undefined
      ? sanitizeLeadMarkerPart(config.subtext, 240)
      : DEFAULT_LEAD_FORM_CONFIG.subtext;
  const buttonText =
    sanitizeLeadMarkerPart(config?.buttonText ?? '', 60) || DEFAULT_LEAD_FORM_CONFIG.buttonText;

  return `[[ADMISSION_LEAD_FORM|${headline}|${subtext}|${buttonText}]]`;
}

export function hasLeadFormMarker(html: string): boolean {
  return /\[\[ADMISSION_LEAD_FORM(?:\|[^\]]*)?\]\]/i.test(html);
}

export function stripLeadFormMarkers(html: string): string {
  return html.replace(new RegExp(LEAD_FORM_MARKER_SOURCE, 'gi'), '');
}

export function parseContentWithLeadForms(sanitizedHtml: string): ContentSegment[] {
  const regex = new RegExp(LEAD_FORM_MARKER_SOURCE, 'gi');
  const segments: ContentSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(sanitizedHtml)) !== null) {
    if (match.index > lastIndex) {
      const htmlChunk = sanitizedHtml.slice(lastIndex, match.index);
      if (htmlChunk.trim()) {
        segments.push({ type: 'html', html: htmlChunk });
      }
    }

    const rawArgs = match[1];
    if (rawArgs === undefined) {
      segments.push({
        type: 'leadForm',
        headline: DEFAULT_LEAD_FORM_CONFIG.headline,
        subtext: DEFAULT_LEAD_FORM_CONFIG.subtext,
        buttonText: DEFAULT_LEAD_FORM_CONFIG.buttonText,
      });
    } else {
      const parts = rawArgs.split('|').map((p) =>
        decodeHtmlEntities(p).replace(/<[^>]*>/g, '').trim()
      );
      segments.push({
        type: 'leadForm',
        headline: parts[0] || DEFAULT_LEAD_FORM_CONFIG.headline,
        subtext: parts.length >= 2 ? parts[1] : DEFAULT_LEAD_FORM_CONFIG.subtext,
        buttonText: parts[2] || DEFAULT_LEAD_FORM_CONFIG.buttonText,
      });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < sanitizedHtml.length) {
    const tail = sanitizedHtml.slice(lastIndex);
    if (tail.trim()) {
      segments.push({ type: 'html', html: tail });
    }
  }

  if (segments.length === 0) {
    segments.push({ type: 'html', html: sanitizedHtml });
  }

  return segments;
}

export function sanitizeHtmlContent(html: string): string {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'h2',
      'h3',
      'h4',
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'ul',
      'ol',
      'li',
      'blockquote',
      'a',
      'img',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'figure',
      'figcaption',
      'hr',
      'code',
      'pre',
      'div',
      'span',
      'font',
    ],
    ALLOWED_ATTR: [
      'href',
      'target',
      'rel',
      'src',
      'alt',
      'title',
      'style',
      'color',
      'id',
      'colspan',
      'rowspan',
    ],
    ALLOW_DATA_ATTR: false,
  });

  if (typeof window === 'undefined') return clean;

  const doc = new DOMParser().parseFromString(clean, 'text/html');
  doc.querySelectorAll('[style]').forEach((el) => {
    const rawStyle = el.getAttribute('style') || '';
    const safeProps: string[] = [];
    const alignMatch = rawStyle.match(/(?:^|;)\s*text-align\s*:\s*(left|center|right|justify)\s*(?:;|$)/i);
    if (alignMatch) {
      safeProps.push(`text-align: ${alignMatch[1].toLowerCase()}`);
    }
    const colorMatch = rawStyle.match(
      /(?:^|;)\s*color\s*:\s*(#[0-9a-fA-F]{3,6}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))\s*(?:;|$)/i
    );
    if (colorMatch) {
      safeProps.push(`color: ${colorMatch[1]}`);
    }
    const bgMatch = rawStyle.match(
      /(?:^|;)\s*background-color\s*:\s*(#[0-9a-fA-F]{3,6}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))\s*(?:;|$)/i
    );
    if (bgMatch) {
      safeProps.push(`background-color: ${bgMatch[1]}`);
    }
    if (safeProps.length > 0) {
      el.setAttribute('style', `${safeProps.join('; ')};`);
    } else {
      el.removeAttribute('style');
    }
  });
  doc.querySelectorAll('a').forEach((anchor) => {
    const href = anchor.getAttribute('href') || '';
    if (!isSafeUrl(href)) {
      anchor.removeAttribute('href');
    } else if (href.startsWith('http://') || href.startsWith('https://')) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }
  });
  doc.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || '';
    if (!isSafeUrl(src)) {
      img.remove();
    }
  });
  return doc.body.innerHTML;
}

export function processContentWithToc(rawHtml: string): {
  sanitizedHtml: string;
  toc: TocHeading[];
} {
  const sanitized = sanitizeHtmlContent(rawHtml);
  if (typeof window === 'undefined') {
    return { sanitizedHtml: sanitized, toc: [] };
  }

  const doc = new DOMParser().parseFromString(sanitized, 'text/html');
  const toc: TocHeading[] = [];
  const usedIds = new Set<string>();

  doc.querySelectorAll('h2, h3, h4').forEach((heading) => {
    const text = (heading.textContent || '').trim();
    if (!text) return;
    const tag = heading.tagName.toLowerCase();
    const level = tag === 'h2' ? 2 : tag === 'h3' ? 3 : 4;
    const baseId =
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'section';
    let uniqueId = baseId;
    let counter = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${baseId}-${counter++}`;
    }
    usedIds.add(uniqueId);
    heading.setAttribute('id', uniqueId);
    toc.push({ id: uniqueId, text, level });
  });

  return {
    sanitizedHtml: doc.body.innerHTML,
    toc,
  };
}

export function stripHtmlToText(html: string): string {
  if (typeof window === 'undefined') {
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const doc = new DOMParser().parseFromString(sanitizeHtmlContent(html), 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}
