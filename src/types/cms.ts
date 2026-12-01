export type BlogStatus = 'draft' | 'pending_review' | 'published' | 'scheduled';
export type RobotsDirective = 'index, follow' | 'noindex, follow' | 'noindex, nofollow';

export interface AdminUser {
  uid: string;
  name: string;
  email: string;
  role: 'admin';
  createdAt?: unknown;
}

export interface BootstrapConfig {
  initialized: boolean;
  createdAt?: unknown;
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogPostDoc {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  imageAlt: string;
  imageTitle?: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  categoryIds?: string[];
  categoryNames?: string[];
  tags?: string[];
  authorId: string;
  authorName: string;
  status: BlogStatus;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  primaryKeyword?: string;
  canonicalUrl: string;
  robots: RobotsDirective;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  faqs: BlogFaq[];
  showLeadForm: boolean;
  scheduledAt: string;
  publishedAt: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogAuthor {
  id: string;
  name: string;
  slug: string;
  designation: string;
  bio: string;
  avatarUrl: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  altText: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface AdmissionLead {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  state: string;
  course: string;
  sourceBlogSlug: string;
  sourceBlogTitle?: string;
  sourceBlogUrl?: string;
  sourcePage: string;
  storageSource?: 'supabase' | 'firestore_legacy';
  createdAtIso?: string;
  createdAt?: unknown;
}

export interface SiteSettings {
  siteName: string;
  siteTagline: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  robotsTxt: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export const FIELD_LIMITS = {
  SLUG_PATTERN: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  TITLE_MAX: 220,
  SLUG_MAX: 160,
  EXCERPT_MAX: 600,
  CONTENT_MAX: 120000,
  URL_MAX: 1000,
  ALT_MAX: 300,
  IMAGE_TITLE_MAX: 200,
  META_TITLE_MAX: 160,
  META_DESC_MAX: 320,
  KEYWORD_MAX: 160,
  CANONICAL_MAX: 500,
  FAQ_MAX_ITEMS: 20,
  TAGS_MAX_ITEMS: 20,
  TAG_MAX_LEN: 60,
  CATEGORY_MULTI_MAX: 15,
} as const;
