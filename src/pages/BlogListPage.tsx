import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Search, User } from 'lucide-react';
import { Footer } from '../components/Footer';
import type { ModalSource } from '../components/LeadModal';
import { Navbar } from '../components/Navbar';
import {
  fetchCategories,
  fetchPublishedBlogs,
  fetchSiteSettings,
} from '../services/cmsService';
import type { BlogCategory, BlogPostDoc } from '../types/cms';
import { sanitizeUrl } from '../utils/sanitize';
import { applyDefaultSiteSeo } from '../utils/seo';

interface BlogListPageProps {
  onOpenModal: (source: ModalSource, preselectedCourse?: string) => void;
}

const PAGE_SIZE = 6;

export function BlogListPage({ onOpenModal }: BlogListPageProps) {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [posts, setPosts] = useState<BlogPostDoc[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
    let active = true;
    setLoading(true);

    Promise.all([
      fetchPublishedBlogs(),
      fetchCategories(),
      fetchSiteSettings().catch(() => null),
    ])
      .then(([allPublished, loadedCategories, settings]) => {
        if (!active) return;
        const activeCat = categorySlug
          ? loadedCategories.find((c) => c.slug === categorySlug)
          : null;

        const scopedPosts = categorySlug
          ? allPublished.filter(
              (p) =>
                p.categorySlug === categorySlug ||
                Boolean(
                  activeCat && Array.isArray(p.categoryIds) && p.categoryIds.includes(activeCat.id)
                )
            )
          : allPublished;

        setPosts(scopedPosts);
        setCategories(loadedCategories);

        if (categorySlug && !activeCat) {
          applyDefaultSiteSeo({
            title: `Category Not Found | ${settings?.siteName || 'Online Uttaranchal University'}`,
            description: 'The requested blog category could not be found.',
            noindex: true,
          });
        } else if (activeCat) {
          applyDefaultSiteSeo({
            title: `${activeCat.name} Articles | ${settings?.siteName || 'Online Uttaranchal University'}`,
            description:
              activeCat.description ||
              `Browse ${activeCat.name} guides and articles from Online Uttaranchal University.`,
          });
        } else {
          applyDefaultSiteSeo({
            title: `Blog & Academic Guides | ${settings?.siteName || 'Online Uttaranchal University'}`,
            description:
              settings?.defaultMetaDescription ||
              'Explore admission checklists, UGC-DEB updates, career guides, and online degree insights.',
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categorySlug]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug) || null,
    [categories, categorySlug]
  );

  const isMissingCategory = Boolean(categorySlug && !loading && !activeCategory);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.focusKeyword.toLowerCase().includes(q)
    );
  }, [posts, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPosts = filteredPosts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="theme-uu font-poppins min-h-screen flex flex-col bg-[#f8f9fb] text-gray-900">
      <Navbar onOpenModal={onOpenModal} />

      {/* Header Banner */}
      <header className="bg-[#064290] text-white py-10 sm:py-14">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-blue-100 mb-3 flex flex-wrap items-center gap-2">
            <Link to="/" className="hover:text-white underline-offset-2 hover:underline">
              Home
            </Link>
            <span>/</span>
            {activeCategory ? (
              <>
                <Link to="/blogs/" className="hover:text-white underline-offset-2 hover:underline">
                  Blogs
                </Link>
                <span>/</span>
                <span className="text-white font-medium">{activeCategory.name}</span>
              </>
            ) : (
              <span className="text-white font-medium">Blogs</span>
            )}
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
                {isMissingCategory
                  ? 'Category Not Found'
                  : activeCategory
                    ? `${activeCategory.name} Guides`
                    : 'Online Uttaranchal University Blog'}
              </h1>
              <p className="text-sm sm:text-base text-blue-100 mt-2">
                {isMissingCategory
                  ? 'This blog category does not exist or may have been renamed. Browse all published articles below.'
                  : activeCategory?.description ||
                    'Verified insights on UGC-DEB online degrees, admission checklists, curriculum guides, and career growth.'}
              </p>
            </div>

            <div className="w-full md:w-80">
              <label htmlFor="blog-search-input" className="sr-only">
                Search blog articles
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="blog-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search articles, courses, topics..."
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0081cd]"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Category Filter Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto">
          <Link
            to="/blogs/"
            className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              !categorySlug
                ? 'bg-[#064290] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Articles
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/blogs/category/${cat.slug}/`}
              className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                categorySlug === cat.slug
                  ? 'bg-[#064290] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse"
              >
                <div className="h-48 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-6 bg-gray-200 rounded w-5/6" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : paginatedPosts.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center max-w-xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900">No Articles Found</h2>
            <p className="text-sm text-gray-600 mt-2">
              {searchQuery
                ? `No published blog articles match "${searchQuery}". Try another keyword.`
                : 'No published articles are available in this category yet.'}
            </p>
            {(searchQuery || categorySlug) && (
              <Link
                to="/blogs/"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-md bg-[#064290] text-white text-sm font-semibold hover:bg-[#0081cd]"
              >
                View All Articles
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                >
                  <Link to={`/blogs/${post.slug}/`} className="block aspect-[16/9] bg-gray-100 overflow-hidden">
                    <img
                      src={sanitizeUrl(
                        post.featuredImage,
                        '/assets/images/1762863791689_Uttaranchal_University.webp'
                      )}
                      alt={post.imageAlt || post.title}
                      title={post.imageTitle || undefined}
                      onError={(e) => {
                        if (e.currentTarget.dataset.fallbackApplied === '1') return;
                        e.currentTarget.dataset.fallbackApplied = '1';
                        e.currentTarget.src =
                          '/assets/images/1762863791689_Uttaranchal_University.webp';
                      }}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-gray-500 mb-2">
                      <Link
                        to={`/blogs/category/${post.categorySlug}/`}
                        className="font-semibold text-[#064290] hover:underline"
                      >
                        {post.categoryName}
                      </Link>
                      {post.publishedAt && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {post.publishedAt}
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-bold text-gray-900 leading-snug mb-2">
                      <Link to={`/blogs/${post.slug}/`} className="hover:text-[#064290] transition-colors">
                        {post.title}
                      </Link>
                    </h2>

                    <p className="text-sm text-gray-600 line-clamp-3 mb-4 flex-1">
                      {post.excerpt}
                    </p>

                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-gray-600 font-medium">
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        {post.authorName}
                      </span>
                      <Link
                        to={`/blogs/${post.slug}/`}
                        className="inline-flex items-center gap-1 font-semibold text-[#c9001a] hover:text-[#064290]"
                      >
                        Read Article
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Blog pagination"
                className="mt-10 flex items-center justify-center gap-2"
              >
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 disabled:opacity-40 inline-flex items-center gap-1 hover:bg-gray-50 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`h-9 w-9 rounded-md text-sm font-semibold cursor-pointer ${
                      pageNum === safePage
                        ? 'bg-[#064290] text-white'
                        : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 disabled:opacity-40 inline-flex items-center gap-1 hover:bg-gray-50 cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </nav>
            )}
          </>
        )}
      </main>

      <Footer onOpenModal={onOpenModal} />
    </div>
  );
}
