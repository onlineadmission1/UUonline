import { useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudUpload,
  Eye,
  FileText,
  FolderOpen,
  HelpCircle,
  Hourglass,
  Image as ImageIcon,
  Link2,
  ListOrdered,
  Plus,
  Save,
  Search,
  Sparkles,
  Tag,
  Trash2,
  User,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  saveAuthor,
  saveBlogPost,
  saveCategory,
  uploadMediaFile,
  type SaveBlogInput,
} from '../../services/cmsService';
import {
  FIELD_LIMITS,
  type BlogAuthor,
  type BlogCategory,
  type BlogFaq,
  type BlogPostDoc,
  type BlogStatus,
  type RobotsDirective,
} from '../../types/cms';
import {
  hasLeadFormMarker,
  parseContentWithLeadForms,
  processContentWithToc,
  sanitizeUrl,
} from '../../utils/sanitize';
import { evaluateBlogSeo } from '../../utils/blogSeo';
import { slugify } from '../../utils/seo';
import { LeadCaptureCardPreview } from '../blog/LeadCaptureCardPreview';
import { MediaPickerModal } from './MediaPickerModal';
import { RichTextEditor } from './RichTextEditor';

interface BlogEditorViewProps {
  initialPost: BlogPostDoc | null;
  categories: BlogCategory[];
  authors: BlogAuthor[];
  allPosts: BlogPostDoc[];
  uid: string;
  onSaved: (savedId?: string) => Promise<void>;
  onTaxonomyUpdated: () => Promise<void>;
  onCancel: () => void;
}

const STATUS_PILLS: Array<{ value: BlogStatus; label: string }> = [
  { value: 'draft', label: 'Draft' },
  { value: 'pending_review', label: 'Pending' },
  { value: 'published', label: 'Published' },
  { value: 'scheduled', label: 'Scheduled' },
];

export function BlogEditorView({
  initialPost,
  categories,
  authors,
  allPosts,
  uid,
  onSaved,
  onTaxonomyUpdated,
  onCancel,
}: BlogEditorViewProps) {
  const faqSectionRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialCatIds = useMemo(() => {
    if (initialPost?.categoryIds && initialPost.categoryIds.length > 0) {
      return initialPost.categoryIds;
    }
    if (initialPost?.categoryId) {
      return [initialPost.categoryId];
    }
    return categories[0]?.id ? [categories[0].id] : [];
  }, [categories, initialPost]);

  const [postId, setPostId] = useState<string | undefined>(initialPost?.id);
  const [title, setTitle] = useState(initialPost?.title || '');
  const [slug, setSlug] = useState(initialPost?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost?.slug));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [contentHtml, setContentHtml] = useState(
    initialPost?.contentHtml || '<h2>Introduction</h2><p>Start writing your university blog article here...</p>'
  );

  // Featured image state
  const [featuredImage, setFeaturedImage] = useState(initialPost?.featuredImage || '');
  const [featuredImageMissing, setFeaturedImageMissing] = useState(false);
  const [imageAlt, setImageAlt] = useState(initialPost?.imageAlt || '');
  const [imageTitle, setImageTitle] = useState(initialPost?.imageTitle || '');
  const [draggingImage, setDraggingImage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Taxonomy & Author
  const [selectedCatIds, setSelectedCatIds] = useState<string[]>(initialCatIds);
  const [tags, setTags] = useState<string[]>(initialPost?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [authorId, setAuthorId] = useState(initialPost?.authorId || authors[0]?.id || '');

  // Inline category creator
  const [addingCat, setAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  // Inline author creator
  const [addingAuthor, setAddingAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorDesig, setNewAuthorDesig] = useState('');
  const [savingAuthor, setSavingAuthor] = useState(false);

  // Publishing
  const [status, setStatus] = useState<BlogStatus>(initialPost?.status || 'draft');
  const [scheduledAt, setScheduledAt] = useState(initialPost?.scheduledAt || '');
  const [publishedAt, setPublishedAt] = useState(initialPost?.publishedAt || '');
  const [showLeadForm, setShowLeadForm] = useState(initialPost?.showLeadForm ?? true);
  const [faqs, setFaqs] = useState<BlogFaq[]>(initialPost?.faqs || []);

  // SEO & Meta
  const [metaTitle, setMetaTitle] = useState(initialPost?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(initialPost?.metaDescription || '');
  const [focusKeyword, setFocusKeyword] = useState(initialPost?.focusKeyword || '');
  const [primaryKeyword, setPrimaryKeyword] = useState(initialPost?.primaryKeyword || '');
  const [canonicalUrl, setCanonicalUrl] = useState(initialPost?.canonicalUrl || '');
  const [robots, setRobots] = useState<RobotsDirective>(initialPost?.robots || 'index, follow');
  const [ogTitle, setOgTitle] = useState(initialPost?.ogTitle || '');
  const [ogDescription, setOgDescription] = useState(initialPost?.ogDescription || '');
  const [ogImage, setOgImage] = useState(initialPost?.ogImage || '');
  const [showAdvancedSeo, setShowAdvancedSeo] = useState(false);
  const [showSeoChecklist, setShowSeoChecklist] = useState(true);

  // UI feedback
  const [mediaTarget, setMediaTarget] = useState<'featured' | 'og' | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isSavedRecord, setIsSavedRecord] = useState(Boolean(initialPost));
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { sanitizedHtml, toc } = useMemo(
    () => processContentWithToc(contentHtml, title),
    [contentHtml, title]
  );

  const seoReport = useMemo(
    () =>
      evaluateBlogSeo({
        title,
        slug,
        metaTitle,
        metaDescription,
        focusKeyword,
        primaryKeyword,
        canonicalUrl,
        robots,
        ogTitle,
        ogDescription,
        imageAlt,
        contentHtml,
      }),
    [
      title,
      slug,
      metaTitle,
      metaDescription,
      focusKeyword,
      primaryKeyword,
      canonicalUrl,
      robots,
      ogTitle,
      ogDescription,
      imageAlt,
      contentHtml,
    ]
  );

  const duplicateSlugPost = useMemo(() => {
    const clean = slugify(slug || title);
    if (!clean) return null;
    return allPosts.find((p) => p.slug === clean && p.id !== postId) || null;
  }, [allPosts, postId, slug, title]);

  const publishedLinks = useMemo(
    () =>
      allPosts
        .filter((p) => p.status === 'published' && p.id !== postId)
        .map((p) => ({ title: p.title, slug: p.slug })),
    [allPosts, postId]
  );

  const selectedAuthorObj = useMemo(
    () => authors.find((a) => a.id === authorId) || null,
    [authors, authorId]
  );

  const hasInlineLeadForm = hasLeadFormMarker(contentHtml);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleFeaturedFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg('');
    setUploadingImage(true);
    try {
      const uploaded = await uploadMediaFile(
        file,
        imageAlt || title || file.name.replace(/\.[^.]+$/, ''),
        uid
      );
      setFeaturedImage(uploaded.url);
      setFeaturedImageMissing(false);
      if (!imageAlt.trim()) {
        setImageAlt(uploaded.altText);
      }
      await onTaxonomyUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload featured image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDropFeatured = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDraggingImage(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFeaturedFile(file);
    }
  };

  const toggleCategory = (catId: string) => {
    setSelectedCatIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleCreateInlineCategory = async () => {
    if (newCatName.trim().length < 2) {
      setErrorMsg('Category name must be at least 2 characters.');
      return;
    }
    setSavingCat(true);
    setErrorMsg('');
    try {
      const createdId = await saveCategory(
        {
          name: newCatName.trim(),
          slug: slugify(newCatName.trim()),
          description: '',
        },
        uid
      );
      setSelectedCatIds((prev) => [...prev, createdId]);
      setNewCatName('');
      setAddingCat(false);
      await onTaxonomyUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create category.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleCreateInlineAuthor = async () => {
    if (newAuthorName.trim().length < 2) {
      setErrorMsg('Author name must be at least 2 characters.');
      return;
    }
    setSavingAuthor(true);
    setErrorMsg('');
    try {
      const createdId = await saveAuthor(
        {
          name: newAuthorName.trim(),
          slug: slugify(newAuthorName.trim()),
          designation: newAuthorDesig.trim() || 'Academic Contributor',
          bio: '',
          avatarUrl: '/assets/images/1762863769855_Uttaranchal_University_logo.webp',
        },
        uid
      );
      setAuthorId(createdId);
      setNewAuthorName('');
      setNewAuthorDesig('');
      setAddingAuthor(false);
      await onTaxonomyUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create author.');
    } finally {
      setSavingAuthor(false);
    }
  };

  const addTag = (raw: string) => {
    const cleaned = raw.replace(/^#/, '').trim();
    if (!cleaned) return;
    if (tags.includes(cleaned) || tags.length >= 20) return;
    setTags((prev) => [...prev, cleaned]);
    setTagInput('');
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const handleInsertFaqFromToolbar = () => {
    if (faqs.length === 0) {
      setFaqs([{ question: '', answer: '' }]);
    }
    setTimeout(() => {
      faqSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleSave = async (targetStatus: BlogStatus) => {
    setErrorMsg('');
    setSuccessMsg('');

    const resolvedCats = categories.filter((c) => selectedCatIds.includes(c.id));
    const primaryCat = resolvedCats[0];
    const selectedAuth = authors.find((a) => a.id === authorId) || authors[0];

    if (title.trim().length < 3) {
      setErrorMsg('Blog Title (H1) is required and must be at least 3 characters.');
      return;
    }
    if (!primaryCat) {
      setErrorMsg('Please select at least one Category.');
      return;
    }
    if (!selectedAuth) {
      setErrorMsg('Please select or create an Author before saving.');
      return;
    }
    if (duplicateSlugPost) {
      setErrorMsg(
        `The URL slug "/blogs/${duplicateSlugPost.slug}/" is already used by "${duplicateSlugPost.title}".`
      );
      return;
    }

    if (targetStatus === 'published' || targetStatus === 'pending_review' || targetStatus === 'scheduled') {
      if (!excerpt.trim()) {
        setErrorMsg('Short Description / Excerpt is required before publishing or submitting.');
        return;
      }
      if (!featuredImage.trim()) {
        setErrorMsg('Please upload or select a Featured Image before publishing or submitting.');
        return;
      }
      if (!imageAlt.trim()) {
        setErrorMsg('Image Alt Text is required for SEO and accessibility.');
        return;
      }
      if (!metaTitle.trim() || !metaDescription.trim() || !focusKeyword.trim()) {
        setErrorMsg('Meta Title, Meta Description, and Focus Keyword are required before publishing or submitting.');
        return;
      }
    }

    if (targetStatus === 'scheduled' && !scheduledAt) {
      setErrorMsg('Please choose a Schedule Date & Time before scheduling.');
      return;
    }

    const input: SaveBlogInput = {
      id: postId,
      title,
      slug: slug || slugify(title),
      excerpt,
      contentHtml,
      featuredImage: featuredImage || '/assets/images/1762863791689_Uttaranchal_University.webp',
      imageAlt: imageAlt || title,
      imageTitle,
      categoryId: primaryCat.id,
      categoryName: primaryCat.name,
      categorySlug: primaryCat.slug,
      categoryIds: resolvedCats.map((c) => c.id),
      categoryNames: resolvedCats.map((c) => c.name),
      tags,
      authorId: selectedAuth.id,
      authorName: selectedAuth.name,
      status: targetStatus,
      metaTitle,
      metaDescription,
      focusKeyword,
      primaryKeyword,
      canonicalUrl,
      robots,
      ogTitle,
      ogDescription,
      ogImage,
      faqs,
      showLeadForm,
      scheduledAt: targetStatus === 'scheduled' ? scheduledAt : '',
      publishedAt:
        targetStatus === 'published'
          ? publishedAt || new Date().toISOString().slice(0, 10)
          : publishedAt,
    };

    setSaving(true);
    try {
      const savedId = await saveBlogPost(input, uid);
      setPostId(savedId);
      setStatus(targetStatus);
      setIsSavedRecord(true);
      setSuccessMsg(
        targetStatus === 'published'
          ? 'Blog post published live!'
          : targetStatus === 'scheduled'
            ? 'Blog post scheduled successfully.'
            : targetStatus === 'pending_review'
              ? 'Submitted for editorial review.'
              : 'Draft saved successfully.'
      );
      await onSaved(savedId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save blog post.');
    } finally {
      setSaving(false);
    }
  };

  const progressColor = (len: number, min: number, max: number) => {
    if (len === 0) return 'bg-slate-200';
    if (len >= min && len <= max) return 'bg-emerald-500';
    if (len > max) return 'bg-red-500';
    return 'bg-amber-400';
  };

  return (
    <div className="space-y-6">
      {/* Sticky Sub-Action Toolbar matching reference screenshots */}
      <div className="sticky top-16 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All Blogs
          </button>

          <span className="text-slate-300">|</span>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
              isSavedRecord
                ? status === 'published'
                  ? 'bg-emerald-50 text-emerald-700'
                  : status === 'pending_review'
                    ? 'bg-amber-50 text-amber-700'
                    : status === 'scheduled'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-slate-100 text-slate-700'
                : 'text-slate-400 bg-slate-100'
            }`}
          >
            {isSavedRecord ? `Saved · ${status.replace('_', ' ')}` : 'Not saved yet'}
          </span>

          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#064290] bg-blue-50 px-2.5 py-1 rounded-full">
            SEO {seoReport.score}% · {seoReport.wordCount} words
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-4 h-4 text-slate-500" />
            Preview
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <FileText className="w-4 h-4 text-slate-600" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('pending_review')}
            className="h-9 px-3.5 rounded-lg border border-amber-400 bg-amber-50/40 hover:bg-amber-50 text-xs sm:text-sm font-semibold text-amber-600 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Hourglass className="w-4 h-4" />
            Submit for Review
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="h-9 px-4 rounded-lg bg-[#c9001a] hover:bg-[#a80016] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Publish'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 font-medium flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {successMsg}
          </span>
          {status === 'published' && (slug || title) && (
            <a
              href={`/blogs/${slug || slugify(title)}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold underline hover:text-emerald-900"
            >
              View Live Post →
            </a>
          )}
        </div>
      )}

      {/* Two-Column Main Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* ================= LEFT COLUMN ================= */}
        <div className="xl:col-span-8 space-y-6">
          {/* Card 1: Blog Title & Excerpt */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-red-50 text-[#c9001a] text-xs font-extrabold inline-flex items-center justify-center">
                H
              </span>
              <h2 className="text-base font-bold text-slate-900">Blog Title &amp; Excerpt</h2>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="editor-title" className="text-xs font-bold text-slate-800">
                  Blog Title (H1) <span className="text-[#c9001a]">*</span>
                </label>
                <span
                  className={`text-xs font-semibold ${
                    title.length === 0
                      ? 'text-amber-500'
                      : title.length >= 30 && title.length <= 70
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                  }`}
                >
                  {title.length}/70
                </span>
              </div>
              <input
                id="editor-title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Enter blog title (displays as H1 on page)"
                className="w-full h-11 rounded-lg border border-slate-200 px-3.5 text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#064290] focus:ring-2 focus:ring-[#064290]/10"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                This will be rendered as the main <strong className="text-slate-700">H1</strong>{' '}
                heading on the blog page.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="editor-excerpt" className="text-xs font-bold text-slate-800">
                  Short Description / Excerpt <span className="text-[#c9001a]">*</span>
                </label>
                <span
                  className={`text-xs font-semibold ${
                    excerpt.length === 0
                      ? 'text-amber-500'
                      : excerpt.length <= 250
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                  }`}
                >
                  {excerpt.length}/250
                </span>
              </div>
              <textarea
                id="editor-excerpt"
                rows={3}
                maxLength={600}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="A brief summary shown in blog listing and meta description..."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#064290] focus:ring-2 focus:ring-[#064290]/10"
              />
            </div>
          </div>

          {/* Card 2: Feature Image (Drag & Drop + Media Library + Alt + Title) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#c9001a]" />
                Feature Image
              </h2>
              <button
                type="button"
                onClick={() => setMediaTarget('featured')}
                className="text-xs font-semibold text-[#064290] hover:underline cursor-pointer"
              >
                Browse Media Library →
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => handleFeaturedFile(e.target.files?.[0])}
              className="hidden"
            />

            {!featuredImage ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingImage(true);
                }}
                onDragLeave={() => setDraggingImage(false)}
                onDrop={handleDropFeatured}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className={`border-2 border-dashed rounded-xl py-10 px-6 text-center transition-colors cursor-pointer ${
                  draggingImage
                    ? 'border-[#064290] bg-blue-50/60'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/40'
                }`}
              >
                <CloudUpload className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
                <p className="text-sm font-medium text-slate-700">
                  {uploadingImage ? (
                    'Uploading image...'
                  ) : (
                    <>
                      Drag &amp; drop image or{' '}
                      <span className="text-[#c9001a] font-semibold">browse</span>
                    </>
                  )}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  PNG, JPG, WebP · Max 5MB · Recommended 1200×628px
                </p>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingImage(true);
                }}
                onDragLeave={() => setDraggingImage(false)}
                onDrop={handleDropFeatured}
                className={`rounded-xl border p-3 bg-slate-50/60 space-y-3 ${
                  draggingImage ? 'border-[#064290] bg-blue-50/50' : 'border-slate-200'
                }`}
              >
                <div className="aspect-[1200/628] max-h-72 w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    key={featuredImage}
                    src={sanitizeUrl(
                      featuredImage,
                      '/assets/images/1762863791689_Uttaranchal_University.webp'
                    )}
                    alt={imageAlt || title || 'Featured preview'}
                    title={imageTitle || undefined}
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallbackApplied === '1') return;
                      e.currentTarget.dataset.fallbackApplied = '1';
                      e.currentTarget.src =
                        '/assets/images/1762863791689_Uttaranchal_University.webp';
                      setFeaturedImageMissing(true);
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                {featuredImageMissing && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>
                      The saved image file was not found in storage (preview shows default fallback).
                      Please click <strong>Upload Replacement</strong> or <strong>Select from Library</strong>, then click <strong>Publish</strong>.
                    </span>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      {uploadingImage ? 'Uploading...' : 'Upload Replacement'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaTarget('featured')}
                      className="h-8 px-3 rounded-lg border border-[#064290] text-[#064290] bg-white hover:bg-blue-50 text-xs font-semibold cursor-pointer"
                    >
                      Select from Library
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFeaturedImage('');
                      setFeaturedImageMissing(false);
                    }}
                    className="h-8 px-3 rounded-lg text-xs font-semibold text-[#c9001a] hover:bg-red-50 cursor-pointer"
                  >
                    Remove Image
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="editor-img-alt" className="block text-xs font-bold text-slate-800 mb-1.5">
                  Image Alt Text <span className="text-[#c9001a]">*</span>
                </label>
                <input
                  id="editor-img-alt"
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Describe the image for SEO & accessibility"
                  className="w-full h-10 rounded-lg border border-slate-200 px-3 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#064290]"
                />
              </div>
              <div>
                <label htmlFor="editor-img-title" className="block text-xs font-bold text-slate-800 mb-1.5">
                  Image Title <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="editor-img-title"
                  type="text"
                  value={imageTitle}
                  onChange={(e) => setImageTitle(e.target.value)}
                  placeholder="Image title attribute"
                  className="w-full h-10 rounded-lg border border-slate-200 px-3 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#064290]"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Blog Content */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#c9001a]" />
                Blog Content
              </h2>
              <span className="text-xs font-medium text-slate-400">{toc.length} headings</span>
            </div>

            <RichTextEditor
              value={contentHtml}
              onChange={setContentHtml}
              uid={uid}
              publishedSlugs={publishedLinks}
              onInsertFaqClick={handleInsertFaqFromToolbar}
              onPreviewClick={() => setPreviewOpen(true)}
            />
          </div>

          {/* Card 4: Structured FAQ Block & Reusable Admission Lead Form Controls */}
          <div
            ref={faqSectionRef}
            className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#064290]" />
                FAQ Block (Also Generates FAQPage JSON-LD)
              </h3>
              <button
                type="button"
                onClick={() => {
                  if (faqs.length < 20) setFaqs((prev) => [...prev, { question: '', answer: '' }]);
                }}
                className="h-8 px-3 rounded-lg bg-[#064290] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-[#0081cd]"
              >
                <Plus className="w-3.5 h-3.5" />
                Add FAQ
              </button>
            </div>

            {faqs.length === 0 ? (
              <p className="text-xs text-slate-500">
                No FAQs added yet. Use the <strong>? FAQ Block</strong> toolbar button or click{' '}
                <strong>Add FAQ</strong> to attach structured Q&amp;A.
              </p>
            ) : (
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700">FAQ #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFaqs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, question: val } : item))
                        );
                      }}
                      placeholder="Question..."
                      className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs focus:outline-none focus:border-[#064290]"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFaqs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, answer: val } : item))
                        );
                      }}
                      placeholder="Answer..."
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs focus:outline-none focus:border-[#064290]"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900">Reusable Global Admission Lead Form</p>
                <p className="text-xs text-slate-500">
                  {hasInlineLeadForm
                    ? 'Inline Lead Capture Form is active inside your article content. Leads automatically go to your Supabase Leads Database.'
                    : 'Click the "Lead Form" button in the editor toolbar above to configure and insert a Lead Capture Form, or enable bottom display here.'}
                </p>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLeadForm}
                  onChange={(e) => setShowLeadForm(e.target.checked)}
                  className="w-4 h-4 accent-[#c9001a] rounded"
                />
                <span className="text-xs font-semibold text-slate-700">
                  {hasInlineLeadForm ? 'Inline Active' : showLeadForm ? 'Show After FAQs' : 'Hidden'}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN ================= */}
        <div className="xl:col-span-4 space-y-5">
          {/* Card 1: SEO & Meta */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Search className="w-4 h-4 text-[#c9001a]" />
                SEO &amp; Meta
              </h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#064290]">
                {seoReport.score}%
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="seo-title" className="font-bold text-slate-800">
                  Meta Title <span className="text-[#c9001a]">*</span>
                </label>
                <span className="font-semibold text-amber-500">{metaTitle.length}/60</span>
              </div>
              <input
                id="seo-title"
                type="text"
                maxLength={160}
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="SEO title (60 chars ideal)"
                className="w-full h-10 rounded-lg border border-slate-200 px-3 text-xs sm:text-sm focus:outline-none focus:border-[#064290]"
              />
              <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden mt-2">
                <div
                  className={`h-full transition-all ${progressColor(metaTitle.length, 30, 60)}`}
                  style={{ width: `${Math.min(100, (metaTitle.length / 60) * 100)}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">60 characters ideal for Google display.</p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="seo-desc" className="font-bold text-slate-800">
                  Meta Description <span className="text-[#c9001a]">*</span>
                </label>
                <span className="font-semibold text-amber-500">{metaDescription.length}/250</span>
              </div>
              <textarea
                id="seo-desc"
                rows={3}
                maxLength={320}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="200–250 chars. Used in search results & blog listing."
                className="w-full rounded-lg border border-slate-200 p-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#064290]"
              />
              <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden mt-1.5">
                <div
                  className={`h-full transition-all ${progressColor(metaDescription.length, 120, 250)}`}
                  style={{ width: `${Math.min(100, (metaDescription.length / 250) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="seo-focus" className="font-bold text-slate-800">
                  Focus Keyword <span className="text-[#c9001a]">*</span>
                </label>
                <span className="text-slate-400 font-medium">
                  {focusKeyword.length}/{FIELD_LIMITS.KEYWORD_MAX}
                </span>
              </div>
              <input
                id="seo-focus"
                type="text"
                maxLength={FIELD_LIMITS.KEYWORD_MAX}
                value={focusKeyword}
                onChange={(e) => setFocusKeyword(e.target.value)}
                placeholder="e.g. online MBA course 2027"
                className="w-full h-10 rounded-lg border border-slate-200 px-3 text-xs sm:text-sm focus:outline-none focus:border-[#064290]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="seo-primary" className="font-bold text-slate-800">
                  Primary Keyword <span className="text-slate-400 font-normal">(SEO Analytics)</span>
                </label>
                <span className="text-slate-400 font-medium">
                  {primaryKeyword.length}/{FIELD_LIMITS.KEYWORD_MAX}
                </span>
              </div>
              <input
                id="seo-primary"
                type="text"
                maxLength={FIELD_LIMITS.KEYWORD_MAX}
                value={primaryKeyword}
                onChange={(e) => setPrimaryKeyword(e.target.value)}
                placeholder="Primary target keyword"
                className="w-full h-10 rounded-lg border border-slate-200 px-3 text-xs sm:text-sm focus:outline-none focus:border-[#064290]"
              />
            </div>

            {/* Collapsible SERP & Technical SEO */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={() => setShowAdvancedSeo((p) => !p)}
                className="w-full flex items-center justify-between text-xs font-bold text-[#064290] cursor-pointer"
              >
                <span>Technical SEO (Canonical, Robots, Open Graph)</span>
                {showAdvancedSeo ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAdvancedSeo && (
                <div className="space-y-3 pt-2">
                  <div>
                    <label htmlFor="seo-canonical" className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Canonical URL
                    </label>
                    <input
                      id="seo-canonical"
                      type="url"
                      value={canonicalUrl}
                      onChange={(e) => setCanonicalUrl(e.target.value)}
                      placeholder="Auto-resolved from blog slug"
                      className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="seo-robots" className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Index / Noindex Directive
                    </label>
                    <select
                      id="seo-robots"
                      value={robots}
                      onChange={(e) => setRobots(e.target.value as RobotsDirective)}
                      className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                    >
                      <option value="index, follow">Index, Follow (Default)</option>
                      <option value="noindex, follow">Noindex, Follow</option>
                      <option value="noindex, nofollow">Noindex, Nofollow</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="og-title" className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Open Graph Title
                    </label>
                    <input
                      id="og-title"
                      type="text"
                      value={ogTitle}
                      onChange={(e) => setOgTitle(e.target.value)}
                      placeholder="Optional social share title"
                      className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="og-desc" className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Open Graph Description
                    </label>
                    <textarea
                      id="og-desc"
                      rows={2}
                      value={ogDescription}
                      onChange={(e) => setOgDescription(e.target.value)}
                      placeholder="Optional social share description"
                      className="w-full rounded-lg border border-slate-200 p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Open Graph Image
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={ogImage}
                        onChange={(e) => setOgImage(e.target.value)}
                        placeholder="Defaults to Featured Image"
                        className="flex-1 h-9 rounded-lg border border-slate-200 px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setMediaTarget('og')}
                        className="h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                      >
                        Pick
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowSeoChecklist((p) => !p)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-700 pt-1 cursor-pointer"
              >
                <span>Google SERP Preview &amp; Audit</span>
                {showSeoChecklist ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showSeoChecklist && (
                <div className="space-y-3 pt-1">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1">
                    <p className="text-[11px] text-emerald-700 truncate">
                      {canonicalUrl.trim() || `https://www.onlineuu.in/blogs/${slug || 'post-slug'}/`}
                    </p>
                    <p className="text-xs font-semibold text-[#1a0dab] leading-snug line-clamp-2">
                      {metaTitle.trim() || title || 'Blog Meta Title Preview'}
                    </p>
                    <p className="text-[11px] text-slate-600 line-clamp-2">
                      {metaDescription.trim() ||
                        excerpt ||
                        'Add a concise meta description to improve organic click-through rate.'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    {[...seoReport.onPageChecks, ...seoReport.technicalChecks].map((check) => (
                      <div key={check.id} className="flex items-start gap-2 text-[11px]">
                        {check.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span className="font-medium text-slate-800">{check.label}</span>{' '}
                          <span className="text-slate-500">({check.detail})</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 2: URL Slug */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#c9001a]" />
              URL Slug
            </h3>

            <div>
              <label htmlFor="seo-slug" className="block text-xs font-bold text-slate-800 mb-1.5">
                Slug
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden focus-within:border-[#064290]">
                <span className="h-10 px-2.5 bg-slate-100 border-r border-slate-200 text-xs font-mono text-slate-500 inline-flex items-center shrink-0">
                  /blogs/
                </span>
                <input
                  id="seo-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="auto-generated-from-title"
                  className="w-full h-10 px-3 text-xs font-mono text-slate-800 focus:outline-none"
                />
              </div>
              {duplicateSlugPost && (
                <p className="text-xs text-red-600 font-medium mt-1.5">
                  Slug already used by &ldquo;{duplicateSlugPost.title}&rdquo;. Choose a unique slug.
                </p>
              )}
              <p className="text-[11px] text-slate-500 mt-1.5">
                Lowercase, hyphens only. Auto-generated from title.
              </p>
            </div>
          </div>

          {/* Card 3: Publish Settings (Pill Status + Dates) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#c9001a]" />
              Publish Settings
            </h3>

            <div>
              <span className="block text-xs font-bold text-slate-800 mb-2">Publish Status</span>
              <div className="flex flex-wrap gap-2">
                {STATUS_PILLS.map((pill) => {
                  const active = status === pill.value;
                  return (
                    <button
                      key={pill.value}
                      type="button"
                      onClick={() => setStatus(pill.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1">
              <div>
                <label htmlFor="pub-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  Published Date
                </label>
                <input
                  id="pub-date"
                  type="date"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs"
                />
              </div>

              <div>
                <label htmlFor="sched-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  Schedule Date &amp; Time
                </label>
                <input
                  id="sched-date"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => {
                    setScheduledAt(e.target.value);
                    if (e.target.value) setStatus('scheduled');
                  }}
                  className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Card 4: Categories (Multi-select checkboxes + inline + Add new category) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-[#c9001a]" />
              Categories <span className="text-[#c9001a]">*</span>
            </h3>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {categories.map((cat) => {
                const checked = selectedCatIds.includes(cat.id);
                return (
                  <label
                    key={cat.id}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs sm:text-sm cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#064290]/40 bg-blue-50/40 font-semibold text-slate-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategory(cat.id)}
                      className="w-4 h-4 accent-[#064290] rounded"
                    />
                    <span className="truncate">{cat.name}</span>
                  </label>
                );
              })}
            </div>

            {addingCat ? (
              <div className="pt-2 space-y-2 border-t border-slate-100">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name..."
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={savingCat}
                    onClick={handleCreateInlineCategory}
                    className="h-8 px-3 rounded-lg bg-[#064290] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingCat ? 'Adding...' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingCat(false);
                      setNewCatName('');
                    }}
                    className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAddingCat(true)}
                className="text-xs font-semibold text-[#c9001a] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add new category
              </button>
            )}
          </div>

          {/* Card 5: Tags (Optional) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#c9001a]" />
              Tags <span className="text-slate-400 font-normal">(Optional)</span>
            </h3>

            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Type tag & press Enter..."
                className="flex-1 h-9 rounded-lg border border-slate-200 px-3 text-xs focus:outline-none focus:border-[#064290]"
              />
              <button
                type="button"
                onClick={() => addTag(tagInput)}
                className="h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Add
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((item) => item !== t))}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Remove tag ${t}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Card 6: Select Author (+ inline creator) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <label htmlFor="pub-author" className="block text-sm font-bold text-slate-900">
              Select Author
            </label>
            <select
              id="pub-author"
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#064290]"
            >
              <option value="">— Select Author —</option>
              {authors.map((authItem) => (
                <option key={authItem.id} value={authItem.id}>
                  {authItem.name}
                </option>
              ))}
            </select>

            {selectedAuthorObj && (
              <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <img
                  src={sanitizeUrl(
                    selectedAuthorObj.avatarUrl,
                    '/assets/images/1762863769855_Uttaranchal_University_logo.webp'
                  )}
                  alt={selectedAuthorObj.name}
                  onError={(e) => {
                    if (e.currentTarget.dataset.fallbackApplied === '1') return;
                    e.currentTarget.dataset.fallbackApplied = '1';
                    e.currentTarget.src =
                      '/assets/images/1762863769855_Uttaranchal_University_logo.webp';
                  }}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0 bg-white"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{selectedAuthorObj.name}</p>
                  {selectedAuthorObj.designation && (
                    <p className="text-[11px] text-slate-500 truncate">
                      {selectedAuthorObj.designation}
                    </p>
                  )}
                </div>
              </div>
            )}

            {addingAuthor ? (
              <div className="pt-2 space-y-2 border-t border-slate-100">
                <input
                  type="text"
                  value={newAuthorName}
                  onChange={(e) => setNewAuthorName(e.target.value)}
                  placeholder="Author full name..."
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs"
                />
                <input
                  type="text"
                  value={newAuthorDesig}
                  onChange={(e) => setNewAuthorDesig(e.target.value)}
                  placeholder="Designation (optional)"
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={savingAuthor}
                    onClick={handleCreateInlineAuthor}
                    className="h-8 px-3 rounded-lg bg-[#064290] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingAuthor ? 'Saving...' : 'Add Author'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingAuthor(false);
                      setNewAuthorName('');
                      setNewAuthorDesig('');
                    }}
                    className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAddingAuthor(true)}
                className="text-xs font-semibold text-[#c9001a] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add new author
              </button>
            )}
          </div>

          {/* Card 7: Table of Contents */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-[#c9001a]" />
              Table of Contents
            </h3>
            {toc.length === 0 ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                TOC will auto-generate from H2/H3/H4 headings in content.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-slate-700">
                {toc.map((h) => (
                  <li
                    key={h.id}
                    className={
                      h.level === 3
                        ? 'pl-3 text-slate-600'
                        : h.level === 4
                          ? 'pl-6 text-slate-500'
                          : 'font-semibold text-slate-900'
                    }
                  >
                    {h.text}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Bottom Full-Width Stacked Action Buttons matching screenshot */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              className="w-full h-11 rounded-xl bg-[#c9001a] hover:bg-[#a80016] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
            >
              <Zap className="w-4 h-4" />
              {saving ? 'Saving...' : 'Publish Now'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('scheduled')}
              className="w-full h-11 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Clock className="w-4 h-4" />
              Schedule Post
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="w-full h-11 rounded-xl bg-white hover:bg-slate-50 border border-slate-800 text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <FileText className="w-4 h-4" />
              Save as Draft
            </button>
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaTarget !== null}
        uid={uid}
        onClose={() => setMediaTarget(null)}
        onSelect={(url, alt) => {
          if (mediaTarget === 'featured') {
            setFeaturedImage(url);
            setFeaturedImageMissing(false);
            if (!imageAlt) setImageAlt(alt);
          } else if (mediaTarget === 'og') {
            setOgImage(url);
          }
        }}
      />

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Blog Preview"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="sticky top-0 float-right p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-xs font-semibold uppercase text-[#064290] mb-2">
              Article Preview ({status.replace('_', ' ')})
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
              {title || 'Untitled Article'}
            </h1>
            {excerpt && <p className="text-sm text-slate-600 mb-5">{excerpt}</p>}
            {featuredImage && (
              <img
                key={featuredImage}
                src={sanitizeUrl(
                  featuredImage,
                  '/assets/images/1762863791689_Uttaranchal_University.webp'
                )}
                alt={imageAlt || title}
                title={imageTitle || undefined}
                onError={(e) => {
                  if (e.currentTarget.dataset.fallbackApplied === '1') return;
                  e.currentTarget.dataset.fallbackApplied = '1';
                  e.currentTarget.src =
                    '/assets/images/1762863791689_Uttaranchal_University.webp';
                }}
                className="w-full max-h-80 object-cover rounded-xl border border-slate-200 mb-6"
              />
            )}

            <div className="space-y-4">
              {parseContentWithLeadForms(sanitizedHtml).map((seg, idx) => (
                <div key={idx}>
                  {seg.type === 'html' ? (
                    <div
                      className="space-y-4 text-sm text-slate-800 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#064290] [&_h3]:text-lg [&_h3]:font-semibold [&>strong]:block [&>strong]:font-semibold [&>strong]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-[#064290] [&_th]:text-white [&_th]:p-2 [&_td]:p-2 [&_td]:border [&_img]:rounded-lg [&_img]:max-w-full"
                      onErrorCapture={(e) => {
                        const target = e.target;
                        if (target instanceof HTMLImageElement && target.dataset.fallbackApplied !== '1') {
                          target.dataset.fallbackApplied = '1';
                          target.src =
                            '/assets/images/1762863791689_Uttaranchal_University.webp';
                        }
                      }}
                      dangerouslySetInnerHTML={{ __html: seg.html }}
                    />
                  ) : (
                    <LeadCaptureCardPreview
                      headline={seg.headline}
                      subtext={seg.subtext}
                      buttonText={seg.buttonText}
                    />
                  )}
                </div>
              ))}
            </div>

            {faqs.length > 0 && (
              <div className="mt-8 pt-6 border-t border-slate-200 space-y-2">
                <h3 className="text-base font-bold text-[#064290]">Frequently Asked Questions</h3>
                {faqs.map((f, i) => (
                  <div key={i} className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                    <p className="text-xs font-bold text-slate-900">{f.question || 'Untitled Question'}</p>
                    <p className="text-xs text-slate-600 mt-1">{f.answer || 'No answer provided'}</p>
                  </div>
                ))}
              </div>
            )}

            {selectedAuthorObj && (
              <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-3">
                <User className="w-4 h-4 text-[#064290]" />
                <span className="text-xs font-semibold text-slate-700">
                  Author: {selectedAuthorObj.name}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
