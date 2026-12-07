import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  FIELD_LIMITS,
  type AdmissionLead,
  type BlogAuthor,
  type BlogCategory,
  type BlogPostDoc,
  type MediaAsset,
  type SiteSettings,
} from '../types/cms';
import { sanitizeHtmlContent, sanitizeUrl } from '../utils/sanitize';
import { DEFAULT_SITE_SEO, slugify } from '../utils/seo';

export const PRESET_UNIVERSITY_IMAGES = [
  {
    name: 'Uttaranchal University Campus Banner',
    url: '/assets/images/1762863791689_Uttaranchal_University.webp',
    altText: 'Uttaranchal University Dehradun campus building',
  },
  {
    name: 'Online MBA Program',
    url: '/assets/images/1762866204097_MBA.webp',
    altText: 'Online MBA Degree Program at Uttaranchal University',
  },
  {
    name: 'Online MCA Program',
    url: '/assets/images/1762866204097_MCA.webp',
    altText: 'Online MCA Degree Program at Uttaranchal University',
  },
  {
    name: 'Online BBA Program',
    url: '/assets/images/1762866204098_BBA.webp',
    altText: 'Online BBA Degree Program at Uttaranchal University',
  },
  {
    name: 'Online BCA Program',
    url: '/assets/images/1762866204098_BCA_2.webp',
    altText: 'Online BCA Degree Program at Uttaranchal University',
  },
  {
    name: 'Online BA Program',
    url: '/assets/images/1762866204099_BA.webp',
    altText: 'Online BA Degree Program at Uttaranchal University',
  },
  {
    name: 'Sample Degree Certificate',
    url: '/assets/images/1762867082397_uttaranchal_university_sample_certificate...webp',
    altText: 'Online Uttaranchal University Sample Degree Certificate',
  },
];

function clamp(str: string, max: number): string {
  return str.trim().slice(0, max);
}

// --- Bootstrap Starter Defaults (only invoked by authenticated admin when collections are empty) ---
export async function ensureStarterTaxonomyAndSettings(adminUid: string, adminName: string) {
  try {
    const [catSnap, authorSnap, settingsSnap] = await Promise.all([
      getDocs(collection(db, 'categories')),
      getDocs(collection(db, 'authors')),
      getDoc(doc(db, 'settings', 'site')),
    ]);

    const batch = writeBatch(db);
    let hasWrites = false;

    if (catSnap.empty) {
      const defaults = [
        {
          id: 'cat-admissions-guide',
          name: 'Admissions Guide',
          slug: 'admissions-guide',
          description: 'Step-by-step guides on eligibility, documents, and online university admissions.',
        },
        {
          id: 'cat-career-insights',
          name: 'Career Insights',
          slug: 'career-insights',
          description: 'Career pathways, placements, and upskilling advice for online graduates.',
        },
        {
          id: 'cat-program-guides',
          name: 'Program Guides',
          slug: 'program-guides',
          description: 'Curriculum, fee structure, and specialization insights for MBA, MCA, BBA, BCA, and BA.',
        },
      ];
      for (const c of defaults) {
        batch.set(doc(db, 'categories', c.id), {
          name: c.name,
          slug: c.slug,
          description: c.description,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      hasWrites = true;
    }

    if (authorSnap.empty) {
      const cleanName = clamp(adminName || 'Academic Editorial Team', 100);
      const authorSlug = slugify(cleanName) || 'academic-editorial-team';
      batch.set(doc(db, 'authors', 'author-primary'), {
        name: cleanName,
        slug: authorSlug,
        designation: 'Chief Editorial & Admissions Advisor',
        bio: 'Curating verified guides on UGC-DEB online degrees, admissions, and career outcomes at Online Uttaranchal University.',
        avatarUrl: '/assets/images/1762863769855_Uttaranchal_University_logo.webp',
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      hasWrites = true;
    }

    if (!settingsSnap.exists()) {
      batch.set(doc(db, 'settings', 'site'), {
        siteName: 'Online Uttaranchal University',
        siteTagline: 'NAAC A+ & UGC-DEB Entitled Online Degree Programs',
        defaultMetaTitle: DEFAULT_SITE_SEO.title,
        defaultMetaDescription: DEFAULT_SITE_SEO.description,
        robotsTxt: 'User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: /sitemap.xml\n',
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
      hasWrites = true;
    }

    if (hasWrites) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'starter-defaults');
  }
}

// --- Public Queries ---
export async function fetchPublishedBlogs(): Promise<BlogPostDoc[]> {
  try {
    const q = query(
      collection(db, 'blogs'),
      where('status', '==', 'published'),
      limit(200)
    );
    const snap = await getDocs(q);
    const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogPostDoc);
    return posts.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogs');
  }
}

export async function fetchPublishedBlogBySlug(slug: string): Promise<BlogPostDoc | null> {
  try {
    const q = query(
      collection(db, 'blogs'),
      where('status', '==', 'published'),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as BlogPostDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `blogs?slug=${slug}`);
  }
}

export async function fetchPublishedBlogsByCategory(
  categorySlug: string,
  categoryId?: string
): Promise<BlogPostDoc[]> {
  try {
    const q = query(
      collection(db, 'blogs'),
      where('status', '==', 'published'),
      limit(200)
    );
    const snap = await getDocs(q);
    const posts = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as BlogPostDoc)
      .filter(
        (p) =>
          p.categorySlug === categorySlug ||
          Boolean(categoryId && Array.isArray(p.categoryIds) && p.categoryIds.includes(categoryId))
      );
    return posts.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `blogs?categorySlug=${categorySlug}`);
  }
}

export async function fetchCategories(): Promise<BlogCategory[]> {
  try {
    const q = query(collection(db, 'categories'), orderBy('name', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogCategory);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function fetchAuthors(): Promise<BlogAuthor[]> {
  try {
    const q = query(collection(db, 'authors'), orderBy('name', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogAuthor);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'authors');
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    return snap.exists() ? (snap.data() as SiteSettings) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/site');
  }
}

// --- Admin Queries & Mutations ---
export async function fetchAllBlogsAdmin(): Promise<BlogPostDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'blogs'), limit(300)));
    const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogPostDoc);
    return posts.sort((a, b) => {
      const aDate = a.publishedAt || a.scheduledAt || '';
      const bDate = b.publishedAt || b.scheduledAt || '';
      return bDate.localeCompare(aDate) || a.title.localeCompare(b.title);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogs');
  }
}

export async function fetchBlogByIdAdmin(blogId: string): Promise<BlogPostDoc | null> {
  try {
    const snap = await getDoc(doc(db, 'blogs', blogId));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as BlogPostDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `blogs/${blogId}`);
  }
}

export interface SaveBlogInput {
  id?: string;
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
  status: BlogPostDoc['status'];
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  primaryKeyword?: string;
  canonicalUrl: string;
  robots: BlogPostDoc['robots'];
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  faqs: BlogPostDoc['faqs'];
  showLeadForm: boolean;
  scheduledAt: string;
  publishedAt: string;
}

async function assertUniqueSlug(
  collectionName: 'blogs' | 'categories' | 'authors',
  slug: string,
  excludeId?: string
): Promise<void> {
  const snap = await getDocs(query(collection(db, collectionName), where('slug', '==', slug)));
  const conflict = snap.docs.find((d) => d.id !== excludeId);
  if (conflict) {
    throw new Error(`The URL slug "${slug}" is already used by another ${collectionName.slice(0, -1)}.`);
  }
}

export async function publishDueScheduledPosts(): Promise<number> {
  try {
    const q = query(collection(db, 'blogs'), where('status', '==', 'scheduled'));
    const snap = await getDocs(q);
    if (snap.empty) return 0;

    const nowMs = Date.now();
    const dueDocs = snap.docs.filter((d) => {
      const sched = String(d.data().scheduledAt || '');
      if (!sched) return false;
      const schedMs = new Date(sched).getTime();
      return Number.isFinite(schedMs) && schedMs <= nowMs;
    });

    if (dueDocs.length === 0) return 0;

    const batch = writeBatch(db);
    for (const d of dueDocs.slice(0, 400)) {
      const sched = String(d.data().scheduledAt || '');
      const pubDate = sched.slice(0, 10) || new Date().toISOString().slice(0, 10);
      batch.update(doc(db, 'blogs', d.id), {
        status: 'published',
        publishedAt: d.data().publishedAt || pubDate,
        scheduledAt: '',
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return dueDocs.length;
  } catch (error) {
    console.error('Failed to promote due scheduled posts:', error);
    return 0;
  }
}

export async function updateBlogStatusQuick(
  blogId: string,
  nextStatus: 'published' | 'draft',
  existingPublishedAt?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'blogs', blogId), {
      status: nextStatus,
      publishedAt:
        nextStatus === 'published'
          ? existingPublishedAt || new Date().toISOString().slice(0, 10)
          : existingPublishedAt || '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `blogs/${blogId}`);
  }
}

export async function saveBlogPost(input: SaveBlogInput, uid: string): Promise<string> {
  const safeSlug = slugify(input.slug || input.title);
  if (!safeSlug || safeSlug.length < 2 || !FIELD_LIMITS.SLUG_PATTERN.test(safeSlug)) {
    throw new Error('URL slug must be at least 2 characters (lowercase letters, numbers, hyphens).');
  }
  const cleanTitle = clamp(input.title, FIELD_LIMITS.TITLE_MAX);
  if (cleanTitle.length < 3) {
    throw new Error('Blog title must be at least 3 characters.');
  }

  await assertUniqueSlug('blogs', clamp(safeSlug, FIELD_LIMITS.SLUG_MAX), input.id);

  const sanitizedFaqs = (input.faqs || [])
    .slice(0, FIELD_LIMITS.FAQ_MAX_ITEMS)
    .filter((f) => f.question.trim() && f.answer.trim())
    .map((f) => ({
      question: clamp(f.question, 300),
      answer: clamp(f.answer, 2000),
    }));

  const cleanCategoryIds = Array.from(
    new Set(
      (input.categoryIds && input.categoryIds.length > 0 ? input.categoryIds : [input.categoryId])
        .map((id) => clamp(id, 128))
        .filter(Boolean)
    )
  ).slice(0, FIELD_LIMITS.CATEGORY_MULTI_MAX);

  const cleanCategoryNames = (
    input.categoryNames && input.categoryNames.length > 0
      ? input.categoryNames
      : [input.categoryName]
  )
    .map((n) => clamp(n, 100))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.CATEGORY_MULTI_MAX);

  const cleanTags = Array.from(
    new Set((input.tags || []).map((t) => clamp(t, FIELD_LIMITS.TAG_MAX_LEN)).filter(Boolean))
  ).slice(0, FIELD_LIMITS.TAGS_MAX_ITEMS);

  const payloadBase = {
    title: cleanTitle,
    slug: clamp(safeSlug, FIELD_LIMITS.SLUG_MAX),
    excerpt: clamp(input.excerpt, FIELD_LIMITS.EXCERPT_MAX),
    contentHtml: clamp(sanitizeHtmlContent(input.contentHtml), FIELD_LIMITS.CONTENT_MAX),
    featuredImage: clamp(
      sanitizeUrl(input.featuredImage, '/assets/images/1762863791689_Uttaranchal_University.webp'),
      FIELD_LIMITS.URL_MAX
    ),
    imageAlt: clamp(input.imageAlt, FIELD_LIMITS.ALT_MAX),
    imageTitle: clamp(input.imageTitle || '', FIELD_LIMITS.IMAGE_TITLE_MAX),
    categoryId: clamp(input.categoryId, 128),
    categoryName: clamp(input.categoryName, 100),
    categorySlug: clamp(slugify(input.categorySlug || input.categoryName) || 'general', 120),
    categoryIds: cleanCategoryIds,
    categoryNames: cleanCategoryNames,
    tags: cleanTags,
    authorId: clamp(input.authorId, 128),
    authorName: clamp(input.authorName, 100),
    status: input.status,
    metaTitle: clamp(input.metaTitle, FIELD_LIMITS.META_TITLE_MAX),
    metaDescription: clamp(input.metaDescription, FIELD_LIMITS.META_DESC_MAX),
    focusKeyword: clamp(input.focusKeyword, FIELD_LIMITS.KEYWORD_MAX),
    primaryKeyword: clamp(input.primaryKeyword || '', FIELD_LIMITS.KEYWORD_MAX),
    canonicalUrl: clamp(
      input.canonicalUrl ? sanitizeUrl(input.canonicalUrl) : '',
      FIELD_LIMITS.CANONICAL_MAX
    ),
    robots: input.robots,
    ogTitle: clamp(input.ogTitle, FIELD_LIMITS.META_TITLE_MAX),
    ogDescription: clamp(input.ogDescription, FIELD_LIMITS.META_DESC_MAX),
    ogImage: clamp(input.ogImage ? sanitizeUrl(input.ogImage) : '', FIELD_LIMITS.URL_MAX),
    faqs: sanitizedFaqs,
    showLeadForm: Boolean(input.showLeadForm),
    scheduledAt: clamp(input.scheduledAt || '', 40),
    publishedAt: clamp(
      input.status === 'published'
        ? input.publishedAt || new Date().toISOString().slice(0, 10)
        : input.publishedAt || '',
      40
    ),
  };

  if (input.id) {
    try {
      await updateDoc(doc(db, 'blogs', input.id), {
        ...payloadBase,
        updatedAt: serverTimestamp(),
      });
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `blogs/${input.id}`);
    }
  } else {
    try {
      const ref = await addDoc(collection(db, 'blogs'), {
        ...payloadBase,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'blogs');
    }
  }
}

export async function deleteBlogPost(blogId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', blogId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogs/${blogId}`);
  }
}

export async function saveCategory(
  data: { id?: string; name: string; slug: string; description: string },
  uid: string
): Promise<string> {
  const name = clamp(data.name, 100);
  const slug = clamp(slugify(data.slug || data.name), 120);
  const description = clamp(data.description, 400);
  if (name.length < 2 || slug.length < 2) {
    throw new Error('Category name and slug must be at least 2 characters.');
  }

  await assertUniqueSlug('categories', slug, data.id);

  if (data.id) {
    try {
      const matchingBlogs = await getDocs(
        query(collection(db, 'blogs'), where('categoryId', '==', data.id))
      );
      const batch = writeBatch(db);
      batch.update(doc(db, 'categories', data.id), {
        name,
        slug,
        description,
        updatedAt: serverTimestamp(),
      });
      matchingBlogs.docs.slice(0, 400).forEach((blogDoc) => {
        batch.update(doc(db, 'blogs', blogDoc.id), {
          categoryName: name,
          categorySlug: slug,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      return data.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `categories/${data.id}`);
    }
  } else {
    try {
      const ref = await addDoc(collection(db, 'categories'), {
        name,
        slug,
        description,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'categories');
    }
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const [primaryRef, multiRef] = await Promise.all([
    getDocs(query(collection(db, 'blogs'), where('categoryId', '==', id))),
    getDocs(query(collection(db, 'blogs'), where('categoryIds', 'array-contains', id))),
  ]);
  const affectedCount = new Set([...primaryRef.docs, ...multiRef.docs].map((d) => d.id)).size;
  if (affectedCount > 0) {
    throw new Error(
      `Cannot delete category while ${affectedCount} blog post(s) use it. Reassign those posts first.`
    );
  }
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
  }
}

export async function saveAuthor(
  data: {
    id?: string;
    name: string;
    slug: string;
    designation: string;
    bio: string;
    avatarUrl: string;
  },
  uid: string
): Promise<string> {
  const name = clamp(data.name, 100);
  const slug = clamp(slugify(data.slug || data.name), 120);
  const designation = clamp(data.designation, 120);
  const bio = clamp(data.bio, 600);
  const avatarUrl = clamp(
    sanitizeUrl(data.avatarUrl, '/assets/images/1762863769855_Uttaranchal_University_logo.webp'),
    1000
  );
  if (name.length < 2 || slug.length < 2) {
    throw new Error('Author name and slug must be at least 2 characters.');
  }

  await assertUniqueSlug('authors', slug, data.id);

  if (data.id) {
    try {
      const matchingBlogs = await getDocs(
        query(collection(db, 'blogs'), where('authorId', '==', data.id))
      );
      const batch = writeBatch(db);
      batch.update(doc(db, 'authors', data.id), {
        name,
        slug,
        designation,
        bio,
        avatarUrl,
        updatedAt: serverTimestamp(),
      });
      matchingBlogs.docs.slice(0, 400).forEach((blogDoc) => {
        batch.update(doc(db, 'blogs', blogDoc.id), {
          authorName: name,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      return data.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `authors/${data.id}`);
    }
  } else {
    try {
      const ref = await addDoc(collection(db, 'authors'), {
        name,
        slug,
        designation,
        bio,
        avatarUrl,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'authors');
    }
  }
}

export async function deleteAuthor(id: string): Promise<void> {
  const refBlogs = await getDocs(query(collection(db, 'blogs'), where('authorId', '==', id)));
  if (!refBlogs.empty) {
    throw new Error(
      `Cannot delete author while ${refBlogs.size} blog post(s) belong to them. Reassign those posts first.`
    );
  }
  try {
    await deleteDoc(doc(db, 'authors', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `authors/${id}`);
  }
}

// --- Media Library ---
export async function fetchMediaAssets(): Promise<MediaAsset[]> {
  try {
    const q = query(collection(db, 'media'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MediaAsset);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'media');
  }
}

async function optimizeImageForUpload(file: File): Promise<{
  fileName: string;
  mimeType: string;
  base64Data: string;
}> {
  const MAX_CLOUD_BYTES = 620 * 1024;
  const toBase64 = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(blob);
    });

  if (file.type === 'image/gif') {
    if (file.size > MAX_CLOUD_BYTES) {
      throw new Error('GIF files must be 620 KB or smaller. Please use PNG, JPEG, or WebP for larger banners.');
    }
    return {
      fileName: file.name,
      mimeType: file.type,
      base64Data: await toBase64(file),
    };
  }

  if (file.size <= 420 * 1024) {
    return {
      fileName: file.name,
      mimeType: file.type,
      base64Data: await toBase64(file),
    };
  }

  // Resize & compress large PNG/JPEG/WEBP images client-side for fast loading and reliable persistence
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to decode image file.'));
      el.src = objectUrl;
    });

    const attempts: Array<{ maxDim: number; mime: string; quality: number }> = [
      { maxDim: 1400, mime: 'image/webp', quality: 0.86 },
      { maxDim: 1200, mime: 'image/webp', quality: 0.76 },
      { maxDim: 1000, mime: 'image/jpeg', quality: 0.78 },
      { maxDim: 800, mime: 'image/jpeg', quality: 0.7 },
    ];

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const targetW = Math.max(1, Math.round((img.naturalWidth || 1200) * scale));
      const targetH = Math.max(1, Math.round((img.naturalHeight || 628) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) break;
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, attempt.mime, attempt.quality)
      );
      if (blob && blob.size <= MAX_CLOUD_BYTES) {
        const ext = attempt.mime === 'image/webp' ? 'webp' : 'jpg';
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'upload';
        return {
          fileName: `${baseName}.${ext}`,
          mimeType: blob.type || attempt.mime,
          base64Data: await toBase64(blob),
        };
      }
    }

    throw new Error('Image could not be compressed under 620 KB. Please upload a smaller image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadMediaFile(
  file: File,
  altText: string,
  uid: string
): Promise<MediaAsset> {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only PNG, JPEG, WEBP, or GIF images are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or smaller.');
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Administrator sign-in required to upload media.');
  }
  const token = await currentUser.getIdToken();
  const prepared = await optimizeImageForUpload(file);

  const resp = await fetch('/api/media/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      fileName: prepared.fileName,
      mimeType: prepared.mimeType,
      base64Data: prepared.base64Data,
    }),
  });

  if (!resp.ok) {
    const errBody = await resp.json().catch(() => ({ error: 'Upload failed' }));
    throw new Error(errBody.error || 'Failed to upload image file.');
  }

  const uploaded = (await resp.json()) as {
    url: string;
    mimeType: string;
    sizeBytes: number;
  };

  try {
    const docRef = await addDoc(collection(db, 'media'), {
      name: clamp(file.name, 200),
      url: clamp(uploaded.url, 1000),
      altText: clamp(altText || file.name.replace(/\.[^.]+$/, ''), 300),
      mimeType: uploaded.mimeType,
      sizeBytes: uploaded.sizeBytes,
      uploadedBy: uid,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      name: clamp(file.name, 200),
      url: uploaded.url,
      altText: clamp(altText || file.name.replace(/\.[^.]+$/, ''), 300),
      mimeType: uploaded.mimeType,
      sizeBytes: uploaded.sizeBytes,
      uploadedBy: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'media');
  }
}

export async function registerMediaUrl(
  input: { name: string; url: string; altText: string },
  uid: string
): Promise<MediaAsset> {
  const safeUrl = sanitizeUrl(input.url);
  if (!safeUrl) {
    throw new Error('Please provide a valid image URL.');
  }
  try {
    const docRef = await addDoc(collection(db, 'media'), {
      name: clamp(input.name || 'External Image', 200),
      url: clamp(safeUrl, 1000),
      altText: clamp(input.altText || input.name, 300),
      mimeType: 'image/url',
      sizeBytes: 0,
      uploadedBy: uid,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      name: clamp(input.name || 'External Image', 200),
      url: safeUrl,
      altText: clamp(input.altText || input.name, 300),
      mimeType: 'image/url',
      sizeBytes: 0,
      uploadedBy: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'media');
  }
}

export async function deleteMediaAsset(target: string | { id: string; url?: string }): Promise<void> {
  const id = typeof target === 'string' ? target : target.id;
  const url = typeof target === 'string' ? undefined : target.url;
  try {
    await deleteDoc(doc(db, 'media', id));
    if (url && url.startsWith('/uploads/') && auth.currentUser) {
      const token = await auth.currentUser.getIdToken().catch(() => '');
      if (token) {
        await fetch('/api/media/file', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ url }),
        }).catch(() => null);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${id}`);
  }
}

// --- Leads (persisted in Supabase; legacy Firestore read/delete supported for cleanup) ---
export async function fetchLeadsAdminWithStatus(): Promise<{
  leads: AdmissionLead[];
  supabaseReadConfigured: boolean;
}> {
  let supabaseLeads: AdmissionLead[] = [];
  let supabaseReadConfigured = false;

  if (auth.currentUser) {
    const token = await auth.currentUser.getIdToken().catch(() => '');
    if (token) {
      const resp = await fetch('/api/admin/leads', {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => null);
      if (resp && resp.ok) {
        const data = (await resp.json().catch(() => null)) as {
          configured?: boolean;
          leads?: Array<Record<string, unknown>>;
        } | null;
        supabaseReadConfigured = Boolean(data?.configured);
        if (Array.isArray(data?.leads)) {
          supabaseLeads = data.leads.map((row, index) => {
            const city = String(row.city || '');
            const cityParts = city.split(',').map((s) => s.trim());
            const message = String(row.message || '');
            const slugMatch = message.match(/Slug:\s*([^|]+)/);
            const titleMatch = message.match(/Blog:\s*([^|]+)/);
            const urlMatch = message.match(/URL:\s*([^|]+)/);
            return {
              id: String(row.id ?? `supa-${index}`),
              fullName: String(row.name || ''),
              email: String(row.email || ''),
              phone: String(row.phone || ''),
              country: cityParts[1] || 'India',
              state: cityParts[0] || city || 'Not specified',
              course: String(row.course || ''),
              sourceBlogSlug: slugMatch?.[1]?.trim() || '',
              sourceBlogTitle: titleMatch?.[1]?.trim() || '',
              sourceBlogUrl: urlMatch?.[1]?.trim() || '',
              sourcePage: message || 'Supabase Lead',
              storageSource: 'supabase',
              createdAtIso: typeof row.created_at === 'string' ? row.created_at : undefined,
            };
          });
        }
      }
    }
  }

  let legacyLeads: AdmissionLead[] = [];
  try {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(500));
    const snap = await getDocs(q);
    legacyLeads = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AdmissionLead, 'id'>),
      storageSource: 'firestore_legacy',
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leads');
  }

  return {
    leads: [...supabaseLeads, ...legacyLeads],
    supabaseReadConfigured,
  };
}

export async function deleteLeadAdmin(
  lead: string | Pick<AdmissionLead, 'id' | 'storageSource'>
): Promise<void> {
  const id = typeof lead === 'string' ? lead : lead.id;
  const source = typeof lead === 'string' ? 'firestore_legacy' : lead.storageSource;
  if (source === 'supabase') {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Administrator sign-in required.');
    }
    const token = await currentUser.getIdToken();
    const resp = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resp.ok) {
      const errBody = (await resp.json().catch(() => null)) as { error?: string } | null;
      throw new Error(errBody?.error || 'Failed to delete lead from Supabase.');
    }
    return;
  }

  try {
    await deleteDoc(doc(db, 'leads', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `leads/${id}`);
  }
}

// --- Site Settings ---
export async function saveSiteSettings(
  input: Omit<SiteSettings, 'updatedBy' | 'updatedAt'>,
  uid: string
): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      siteName: clamp(input.siteName, 120),
      siteTagline: clamp(input.siteTagline, 240),
      defaultMetaTitle: clamp(input.defaultMetaTitle, 160),
      defaultMetaDescription: clamp(input.defaultMetaDescription, 320),
      robotsTxt: clamp(input.robotsTxt, 2000),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/site');
  }
}
