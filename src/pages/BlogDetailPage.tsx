import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ChevronDown, Clock, ListOrdered, User } from 'lucide-react';
import { InlineLeadFormBlock } from '../components/blog/InlineLeadFormBlock';
import { Footer } from '../components/Footer';
import type { ModalSource } from '../components/LeadModal';
import { Navbar } from '../components/Navbar';
import {
  fetchAuthors,
  fetchPublishedBlogBySlug,
  fetchPublishedBlogs,
} from '../services/cmsService';
import type { BlogAuthor, BlogPostDoc } from '../types/cms';
import {
  parseContentWithLeadForms,
  processContentWithToc,
  sanitizeUrl,
  stripHtmlToText,
} from '../utils/sanitize';
import { applyBlogArticleSeo } from '../utils/blogSeo';
import { applyDefaultSiteSeo } from '../utils/seo';

interface BlogDetailPageProps {
  onOpenModal: (source: ModalSource, preselectedCourse?: string) => void;
}

const FALLBACK_FEATURED_IMAGE = '/assets/images/1762863791689_Uttaranchal_University.webp';
const FALLBACK_AUTHOR_AVATAR = '/assets/images/1762863769855_Uttaranchal_University_logo.webp';

function handleImageFallback(
  imgEl: HTMLImageElement,
  fallbackSrc: string = FALLBACK_FEATURED_IMAGE,
  syncSocialMeta: boolean = false
) {
  if (imgEl.dataset.fallbackApplied === '1') return;
  imgEl.dataset.fallbackApplied = '1';
  imgEl.src = fallbackSrc;
  if (syncSocialMeta && typeof document !== 'undefined') {
    const absFallback = `${window.location.origin}${fallbackSrc}`;
    ['meta[property="og:image"]', 'meta[name="twitter:image"]'].forEach((selector) => {
      const metaEl = document.querySelector(selector);
      if (metaEl) metaEl.setAttribute('content', absFallback);
    });
  }
}

export function BlogDetailPage({ onOpenModal }: BlogDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPostDoc | null>(null);
  const [author, setAuthor] = useState<BlogAuthor | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<BlogPostDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    Promise.all([
      fetchPublishedBlogBySlug(slug),
      fetchPublishedBlogs().catch(() => []),
      fetchAuthors().catch(() => []),
    ])
      .then(([found, allPublished, authors]) => {
        if (!active) return;
        setPost(found);
        if (found) {
          applyBlogArticleSeo(found);
          setAuthor(authors.find((a) => a.id === found.authorId) || null);
          const related = allPublished
            .filter((p) => p.id !== found.id)
            .sort((a, b) => {
              const aSameCat = a.categorySlug === found.categorySlug ? 1 : 0;
              const bSameCat = b.categorySlug === found.categorySlug ? 1 : 0;
              return bSameCat - aSameCat;
            })
            .slice(0, 3);
          setRelatedPosts(related);
        } else {
          applyDefaultSiteSeo({
            title: 'Article Not Found | Online Uttaranchal University',
            description: 'The requested article could not be found.',
            noindex: true,
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const { sanitizedHtml, toc } = useMemo(
    () => processContentWithToc(post?.contentHtml || '', post?.title),
    [post?.contentHtml, post?.title]
  );

  const readingMinutes = useMemo(() => {
    const words = stripHtmlToText(post?.contentHtml || '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 180));
  }, [post?.contentHtml]);

  return (
    <div className="theme-uu font-poppins min-h-screen flex flex-col bg-[#f8f9fb] text-gray-900">
      <Navbar onOpenModal={onOpenModal} />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {loading ? (
          <div className="max-w-4xl mx-auto bg-white rounded-xl border border-gray-200 p-8 animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-9 bg-gray-200 rounded w-3/4" />
            <div className="h-72 bg-gray-200 rounded-xl" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
          </div>
        ) : !post ? (
          <div className="max-w-xl mx-auto bg-white border border-gray-200 rounded-xl p-10 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Article Not Found</h1>
            <p className="text-sm text-gray-600 mt-2">
              This article may have been moved or is not published yet.
            </p>
            <Link
              to="/blogs/"
              className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-md bg-[#064290] text-white text-sm font-semibold hover:bg-[#0081cd]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to All Blogs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Article Column */}
            <article className="lg:col-span-8 min-w-0 bg-white rounded-xl border border-gray-200 p-5 sm:p-8 shadow-xs">
              {/* Breadcrumbs */}
              <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-gray-500 mb-4 flex flex-wrap items-center gap-1.5">
                <Link to="/" className="hover:text-[#064290] hover:underline">
                  Home
                </Link>
                <span>/</span>
                <Link to="/blogs/" className="hover:text-[#064290] hover:underline">
                  Blogs
                </Link>
                <span>/</span>
                <Link
                  to={`/blogs/category/${post.categorySlug}/`}
                  className="hover:text-[#064290] hover:underline text-[#064290] font-medium"
                >
                  {post.categoryName}
                </Link>
                <span>/</span>
                <span className="text-gray-700 truncate max-w-[220px] sm:max-w-xs">{post.title}</span>
              </nav>

              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-gray-900 leading-tight mb-4">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="text-base text-gray-600 leading-relaxed mb-5">{post.excerpt}</p>
              )}

              {/* Author & Date Meta */}
              {(() => {
                const updatedDate =
                  post.updatedAt &&
                  typeof post.updatedAt === 'object' &&
                  'toDate' in post.updatedAt &&
                  typeof (post.updatedAt as { toDate: () => Date }).toDate === 'function'
                    ? (post.updatedAt as { toDate: () => Date }).toDate().toISOString().slice(0, 10)
                    : '';
                return (
                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-600 pb-5 mb-6 border-b border-gray-200">
                    <span className="inline-flex items-center gap-1.5 font-medium text-gray-800">
                      <User className="w-4 h-4 text-[#064290]" />
                      {post.authorName}
                    </span>
                    {post.publishedAt && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-[#064290]" />
                        Published: {post.publishedAt}
                      </span>
                    )}
                    {updatedDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-[#064290]" />
                        Updated: {updatedDate}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#064290]" />
                      {readingMinutes} min read
                    </span>
                  </div>
                );
              })()}

              {/* Featured Image */}
              <figure className="mb-7 rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
                <img
                  key={post.featuredImage || post.id}
                  src={sanitizeUrl(post.featuredImage, FALLBACK_FEATURED_IMAGE)}
                  alt={post.imageAlt || post.title}
                  title={post.imageTitle || undefined}
                  onError={(e) => handleImageFallback(e.currentTarget, FALLBACK_FEATURED_IMAGE, true)}
                  className="w-full max-h-[420px] min-h-[200px] object-cover"
                />
              </figure>

              {/* Mobile / Tablet Inline TOC */}
              {toc.length > 0 && (
                <div className="lg:hidden mb-7 rounded-lg border border-gray-200 bg-[#f8faff] p-4">
                  <p className="text-sm font-bold text-[#064290] flex items-center gap-2 mb-2.5">
                    <ListOrdered className="w-4 h-4" />
                    Table of Contents
                  </p>
                  <ul className="space-y-1.5 text-sm">
                    {toc.map((item) => (
                      <li
                        key={item.id}
                        className={item.level === 3 ? 'pl-4' : item.level === 4 ? 'pl-7' : ''}
                      >
                        <a
                          href={`#${item.id}`}
                          className="text-gray-700 hover:text-[#064290] hover:underline block break-words leading-snug"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sanitized Rich HTML Body with Inline Global Lead Form Insertion */}
              {(() => {
                const segments = parseContentWithLeadForms(sanitizedHtml);
                const hasInlineMarker = segments.some((s) => s.type === 'leadForm');
                const currentBlogUrl =
                  typeof window !== 'undefined'
                    ? `${window.location.origin}/blogs/${post.slug}/`
                    : `/blogs/${post.slug}/`;
                const proseClass =
                  'blog-article-content text-gray-800 leading-relaxed space-y-4 ' +
                  '[&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:font-bold [&_h2]:text-[#064290] [&_h2]:mt-8 [&_h2]:first:mt-0 [&_h2]:mb-3 [&_h2]:scroll-mt-32 ' +
                  '[&_h3]:text-lg [&_h3]:sm:text-xl [&_h3]:font-semibold [&_h3]:text-gray-900 [&_h3]:mt-7 [&_h3]:first:mt-0 [&_h3]:mb-2 [&_h3]:scroll-mt-32 ' +
                  '[&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-gray-900 [&_h4]:mt-5 [&_h4]:mb-2 [&_h4]:scroll-mt-32 ' +
                  '[&>strong]:block [&>strong]:font-semibold [&>strong]:text-gray-900 [&>strong]:text-base [&>strong]:sm:text-lg [&>strong]:mt-5 [&>strong]:mb-1.5 ' +
                  '[&_p]:text-[15px] [&_p]:sm:text-base [&_p]:leading-7 ' +
                  '[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 ' +
                  '[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 ' +
                  '[&_a]:text-[#0081cd] [&_a]:font-medium [&_a]:underline [&_a]:break-words ' +
                  '[&_blockquote]:border-l-4 [&_blockquote]:border-[#064290] [&_blockquote]:bg-gray-50 [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:italic [&_blockquote]:text-gray-700 [&_blockquote]:rounded-r-md ' +
                  '[&_table]:w-full [&_table]:border-collapse [&_table]:my-0 [&_th]:bg-[#064290] [&_th]:text-white [&_th]:text-left [&_th]:p-2.5 [&_th]:border [&_th]:border-gray-300 [&_td]:p-2.5 [&_td]:border [&_td]:border-gray-300 [&_td]:text-sm ' +
                  '[&_img]:rounded-lg [&_img]:my-5 [&_img]:max-w-full [&_img]:border [&_img]:border-gray-200';

                return (
                  <>
                    {segments.map((seg, idx) => (
                      <div key={idx}>
                        {seg.type === 'html' ? (
                          <div
                            className={proseClass}
                            onErrorCapture={(e) => {
                              const target = e.target;
                              if (target instanceof HTMLImageElement) {
                                handleImageFallback(target, FALLBACK_FEATURED_IMAGE);
                              }
                            }}
                            dangerouslySetInnerHTML={{ __html: seg.html }}
                          />
                        ) : (
                          <InlineLeadFormBlock
                            sourceBlogSlug={post.slug}
                            sourceBlogTitle={post.title}
                            sourceBlogUrl={currentBlogUrl}
                            headline={seg.headline}
                            subtext={seg.subtext}
                            buttonText={seg.buttonText}
                          />
                        )}
                      </div>
                    ))}

                    {post.tags && post.tags.length > 0 && (
                      <div className="mt-8 pt-5 border-t border-gray-100 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mr-1">
                          Tags:
                        </span>
                        {post.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* FAQ Block */}
                    {post.faqs && post.faqs.length > 0 && (
                      <section aria-label="Frequently Asked Questions" className="mt-10 pt-8 border-t border-gray-200">
                        <h2 className="text-xl sm:text-2xl font-bold text-[#064290] mb-4">
                          Frequently Asked Questions
                        </h2>
                        <div className="space-y-3">
                          {post.faqs.map((faq, idx) => {
                            const isOpen = openFaqIdx === idx;
                            return (
                              <div key={`${faq.question}-${idx}`} className="border border-gray-200 rounded-lg overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                                >
                                  <span className="font-semibold text-sm sm:text-base text-gray-900">
                                    {faq.question}
                                  </span>
                                  <ChevronDown
                                    className={`w-4 h-4 text-[#064290] shrink-0 transition-transform ${
                                      isOpen ? 'rotate-180' : ''
                                    }`}
                                  />
                                </button>
                                {isOpen && (
                                  <div className="px-4 py-3 text-sm text-gray-700 leading-relaxed bg-white border-t border-gray-100">
                                    {faq.answer}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {/* Fallback Lead Form Block if enabled & not placed inline */}
                    {!hasInlineMarker && post.showLeadForm && (
                      <InlineLeadFormBlock
                        sourceBlogSlug={post.slug}
                        sourceBlogTitle={post.title}
                        sourceBlogUrl={currentBlogUrl}
                      />
                    )}
                  </>
                );
              })()}

              {/* Author Card */}
              <div className="mt-10 pt-6 border-t border-gray-200 flex items-start gap-4">
                <img
                  src={sanitizeUrl(author?.avatarUrl || '', FALLBACK_AUTHOR_AVATAR)}
                  alt={post.authorName}
                  onError={(e) => handleImageFallback(e.currentTarget, FALLBACK_AUTHOR_AVATAR)}
                  className="w-14 h-14 rounded-full object-cover border border-gray-200 shrink-0 bg-white"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    Written By
                  </p>
                  <p className="text-base font-bold text-gray-900">{post.authorName}</p>
                  {author?.designation && (
                    <p className="text-xs font-medium text-[#064290]">{author.designation}</p>
                  )}
                  {author?.bio && <p className="text-sm text-gray-600 mt-1">{author.bio}</p>}
                </div>
              </div>
            </article>

            {/* Desktop Sidebar: Table of Contents + Apply CTA + Related Blogs */}
            <aside className="lg:col-span-4 min-w-0 space-y-6 lg:sticky lg:top-32">
              {toc.length > 0 && (
                <div className="hidden lg:block bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
                  <h2 className="text-sm font-bold text-[#064290] uppercase tracking-wide flex items-center gap-2 mb-3">
                    <ListOrdered className="w-4 h-4" />
                    Table of Contents
                  </h2>
                  <ul className="space-y-2 text-sm">
                    {toc.map((item) => (
                      <li
                        key={item.id}
                        className={item.level === 3 ? 'pl-3' : item.level === 4 ? 'pl-6' : ''}
                      >
                        <a
                          href={`#${item.id}`}
                          className="text-gray-700 hover:text-[#064290] hover:underline block break-words leading-snug"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-[#064290] text-white rounded-xl p-6 space-y-3">
                <h2 className="text-lg font-bold text-white">
                  Admissions Open for Online Degrees
                </h2>
                <p className="text-sm text-blue-100 leading-relaxed">
                  Explore UGC-DEB entitled MBA, MCA, BBA, BCA, and BA programs with 24x7 LMS and
                  No-Cost EMI support.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenModal('applyModal')}
                  className="w-full h-11 rounded-md bg-[#c9001a] hover:bg-[#0081cd] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Apply Now
                </button>
              </div>

              {relatedPosts.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
                  <h2 className="text-base font-bold text-gray-900 mb-4">Related Articles</h2>
                  <div className="space-y-4">
                    {relatedPosts.map((rel) => (
                      <Link
                        key={rel.id}
                        to={`/blogs/${rel.slug}/`}
                        className="flex items-start gap-3 group"
                      >
                        <img
                          src={sanitizeUrl(rel.featuredImage, FALLBACK_FEATURED_IMAGE)}
                          alt={rel.imageAlt || rel.title}
                          onError={(e) => handleImageFallback(e.currentTarget, FALLBACK_FEATURED_IMAGE)}
                          className="w-20 h-14 rounded-md object-cover shrink-0 border border-gray-200"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#064290]">
                            {rel.categoryName}
                          </p>
                          <p className="text-sm font-semibold text-gray-900 group-hover:text-[#064290] line-clamp-2 leading-snug">
                            {rel.title}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>

      <Footer onOpenModal={onOpenModal} />
    </div>
  );
}
