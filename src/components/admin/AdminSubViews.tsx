import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Mail,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import {
  deleteAuthor,
  deleteBlogPost,
  deleteCategory,
  deleteLeadAdmin,
  deleteMediaAsset,
  saveAuthor,
  saveCategory,
  saveSiteSettings,
  updateBlogStatusQuick,
  uploadMediaFile,
} from '../../services/cmsService';
import type {
  AdmissionLead,
  BlogAuthor,
  BlogCategory,
  BlogPostDoc,
  BlogStatus,
  MediaAsset,
  SiteSettings,
} from '../../types/cms';
import { sanitizeUrl } from '../../utils/sanitize';
import { slugify } from '../../utils/seo';
import { MediaPickerModal } from './MediaPickerModal';

/* ============================================================================
   1. DASHBOARD VIEW
============================================================================ */
export function DashboardView({
  posts,
  categories,
  authors,
  leads,
  onNewBlog,
  onEditBlog,
  onNavigateTab,
}: {
  posts: BlogPostDoc[];
  categories: BlogCategory[];
  authors: BlogAuthor[];
  leads: AdmissionLead[];
  onNewBlog: () => void;
  onEditBlog: (post: BlogPostDoc) => void;
  onNavigateTab: (tab: string) => void;
}) {
  const stats = [
    { label: 'Total Blogs', value: posts.length, color: 'text-[#064290]' },
    {
      label: 'Published Blogs',
      value: posts.filter((p) => p.status === 'published').length,
      color: 'text-emerald-600',
    },
    {
      label: 'Drafts',
      value: posts.filter((p) => p.status === 'draft').length,
      color: 'text-gray-700',
    },
    {
      label: 'Pending Review',
      value: posts.filter((p) => p.status === 'pending_review').length,
      color: 'text-amber-600',
    },
    {
      label: 'Scheduled Blogs',
      value: posts.filter((p) => p.status === 'scheduled').length,
      color: 'text-blue-600',
    },
    { label: 'Categories', value: categories.length, color: 'text-[#064290]' },
    { label: 'Authors', value: authors.length, color: 'text-[#064290]' },
    { label: 'Leads', value: leads.length, color: 'text-[#c9001a]' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">CMS Overview</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Live statistics across articles, categories, authors, and admission leads.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onNewBlog}
            className="h-9 px-4 rounded-lg bg-[#c9001a] hover:bg-[#a80016] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            New Blog Post
          </button>
          <a
            href="/blogs/"
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            View Public Blog
          </a>
        </div>
      </div>

      {/* Live Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs"
          >
            <p className="text-xs font-medium text-gray-500">{item.label}</p>
            <p className={`text-2xl sm:text-3xl font-bold mt-1 ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Blogs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900">Recent Blog Posts</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('all-blogs')}
              className="text-xs font-semibold text-[#064290] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          {posts.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500">
              No blog posts yet. Click &quot;New Blog Post&quot; to publish your first article.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {posts.slice(0, 6).map((post) => (
                <div key={post.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={sanitizeUrl(
                        post.featuredImage,
                        '/assets/images/1762863791689_Uttaranchal_University.webp'
                      )}
                      alt={post.imageAlt || post.title}
                      onError={(e) => {
                        if (e.currentTarget.dataset.fallbackApplied === '1') return;
                        e.currentTarget.dataset.fallbackApplied = '1';
                        e.currentTarget.src =
                          '/assets/images/1762863791689_Uttaranchal_University.webp';
                      }}
                      className="w-12 h-9 rounded object-cover border border-gray-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{post.title}</p>
                      <p className="text-xs text-gray-500">
                        {post.categoryName} · {post.authorName} ·{' '}
                        <span className="capitalize font-medium">{post.status.replace('_', ' ')}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditBlog(post)}
                    className="h-8 px-3 rounded border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-gray-900">Quick Actions</h2>
          <button
            type="button"
            onClick={onNewBlog}
            className="w-full p-3 rounded-lg border border-gray-200 hover:border-[#064290] text-left flex items-center gap-3 cursor-pointer"
          >
            <FileText className="w-5 h-5 text-[#064290]" />
            <div>
              <p className="text-sm font-semibold text-gray-900">Write New Blog</p>
              <p className="text-xs text-gray-500">Launch rich editor &amp; SEO panel</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('categories')}
            className="w-full p-3 rounded-lg border border-gray-200 hover:border-[#064290] text-left flex items-center gap-3 cursor-pointer"
          >
            <FolderOpen className="w-5 h-5 text-[#064290]" />
            <div>
              <p className="text-sm font-semibold text-gray-900">Manage Categories</p>
              <p className="text-xs text-gray-500">{categories.length} active categories</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('authors')}
            className="w-full p-3 rounded-lg border border-gray-200 hover:border-[#064290] text-left flex items-center gap-3 cursor-pointer"
          >
            <Users className="w-5 h-5 text-[#064290]" />
            <div>
              <p className="text-sm font-semibold text-gray-900">Manage Authors</p>
              <p className="text-xs text-gray-500">{authors.length} author profiles</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('leads')}
            className="w-full p-3 rounded-lg border border-gray-200 hover:border-[#064290] text-left flex items-center gap-3 cursor-pointer"
          >
            <Mail className="w-5 h-5 text-[#c9001a]" />
            <div>
              <p className="text-sm font-semibold text-gray-900">View Student Leads</p>
              <p className="text-xs text-gray-500">{leads.length} enquiries captured</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. ALL BLOGS VIEW
============================================================================ */
function formatFirestoreTime(ts: unknown): string {
  if (!ts) return '—';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  return '—';
}

export function AllBlogsView({
  posts,
  categories,
  onNewBlog,
  onEditBlog,
  onRefresh,
}: {
  posts: BlogPostDoc[];
  categories: BlogCategory[];
  onNewBlog: () => void;
  onEditBlog: (post: BlogPostDoc) => void;
  onRefresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BlogStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<BlogPostDoc | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [missingImgIds, setMissingImgIds] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState('');

  const PAGE_SIZE = 8;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'all') {
        const matchesPrimary = p.categoryId === categoryFilter;
        const matchesMulti =
          Array.isArray(p.categoryIds) && p.categoryIds.includes(categoryFilter);
        if (!matchesPrimary && !matchesMulti) return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q)
      );
    });
  }, [posts, search, statusFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError('');
    setDeleting(true);
    try {
      await deleteBlogPost(deleteTarget.id);
      setDeleteTarget(null);
      await onRefresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to delete blog post.');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (post: BlogPostDoc) => {
    setActionError('');
    setTogglingId(post.id);
    try {
      const nextStatus = post.status === 'published' ? 'draft' : 'published';
      await updateBlogStatusQuick(post.id, nextStatus, post.publishedAt);
      await onRefresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to update status.');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">All Blogs</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Search, filter, publish/unpublish, preview, edit, or delete blog articles.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewBlog}
          className="h-9 px-4 rounded-lg bg-[#c9001a] hover:bg-[#a80016] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          New Blog
        </button>
      </div>

      {actionError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700 font-medium">
          {actionError}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, slug, or author..."
            className="w-full h-9 pl-9 pr-3 rounded-md border border-gray-300 text-sm focus:outline-none focus:border-[#064290]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'all' | BlogStatus);
            setPage(1);
          }}
          className="h-9 rounded-md border border-gray-300 bg-white px-2.5 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="pending_review">Pending Review</option>
          <option value="scheduled">Scheduled</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded-md border border-gray-300 bg-white px-2.5 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600">
              <th className="py-3 px-4">Blog Title</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Author</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Created</th>
              <th className="py-3 px-3">Published</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-500">
                  No blog posts found matching your filters.
                </td>
              </tr>
            ) : (
              rows.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        key={post.featuredImage || post.id}
                        src={sanitizeUrl(
                          post.featuredImage,
                          '/assets/images/1762863791689_Uttaranchal_University.webp'
                        )}
                        alt={post.imageAlt || post.title}
                        onError={(e) => {
                          if (e.currentTarget.dataset.fallbackApplied === '1') return;
                          e.currentTarget.dataset.fallbackApplied = '1';
                          e.currentTarget.src =
                            '/assets/images/1762863791689_Uttaranchal_University.webp';
                          setMissingImgIds((prev) => ({ ...prev, [post.id]: true }));
                        }}
                        className="w-12 h-9 rounded object-cover border border-gray-200 shrink-0"
                      />
                      <div className="min-w-0 max-w-xs">
                        <p className="font-semibold text-gray-900 truncate">{post.title}</p>
                        <p className="text-xs text-gray-500 font-mono truncate">/{post.slug}/</p>
                        {missingImgIds[post.id] && (
                          <p className="text-[11px] font-semibold text-amber-700 mt-0.5">
                            Featured image missing — edit &amp; re-upload
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs font-medium text-slate-700">
                    {post.categoryNames && post.categoryNames.length > 0
                      ? post.categoryNames.join(', ')
                      : post.categoryName}
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700">{post.authorName}</td>
                  <td className="py-3 px-3 text-xs">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full font-semibold capitalize ${
                        post.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : post.status === 'scheduled'
                            ? 'bg-blue-50 text-blue-700'
                            : post.status === 'pending_review'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {post.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-500">
                    {formatFirestoreTime(post.createdAt)}
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-500">
                    {post.publishedAt || (post.scheduledAt ? post.scheduledAt.slice(0, 10) : '—')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={togglingId === post.id}
                        onClick={() => handleToggleStatus(post)}
                        title={post.status === 'published' ? 'Move to Draft' : 'Publish Now'}
                        className={`p-1.5 rounded border border-gray-200 cursor-pointer disabled:opacity-40 ${
                          post.status === 'published'
                            ? 'text-amber-600 hover:bg-amber-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        {post.status === 'published' ? (
                          <XCircle className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditBlog(post)}
                        title="Edit"
                        className="p-1.5 rounded border border-gray-200 text-[#064290] hover:bg-blue-50 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {post.status === 'published' && (
                        <a
                          href={`/blogs/${post.slug}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Preview Live"
                          className="p-1.5 rounded border border-gray-200 text-gray-700 hover:bg-gray-100"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(post)}
                        title="Delete"
                        className="p-1.5 rounded border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>
            Page {safePage} of {totalPages} ({filtered.length} articles)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-sm w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Delete Blog Post?</h2>
            <p className="text-sm text-gray-600">
              Permanently delete <strong>{deleteTarget.title}</strong>? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 px-4 rounded-md border border-gray-300 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="h-9 px-4 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. CATEGORIES VIEW
============================================================================ */
export function CategoriesView({
  categories,
  uid,
  onRefresh,
}: {
  categories: BlogCategory[];
  uid: string;
  onRefresh: () => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    setSaving(true);
    try {
      await saveCategory({ id: editingId, name, slug: slug || slugify(name), description }, uid);
      setEditingId(undefined);
      setName('');
      setSlug('');
      setDescription('');
      await onRefresh();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-5 space-y-3.5"
      >
        <h2 className="text-lg font-bold text-gray-900">
          {editingId ? 'Edit Category' : 'Add Category'}
        </h2>
        {err && <p className="text-xs text-red-600">{err}</p>}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Category Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingId) setSlug(slugify(e.target.value));
            }}
            placeholder="e.g. MBA Guides"
            className="w-full h-9 rounded-md border border-gray-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Category Slug</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="mba-guides"
            className="w-full h-9 rounded-md border border-gray-300 px-3 text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="SEO description for category archive page..."
            className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-4 rounded-md bg-[#064290] hover:bg-[#0081cd] text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(undefined);
                setName('');
                setSlug('');
                setDescription('');
              }}
              className="h-9 px-3 rounded-md border border-gray-300 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-200">
          <h2 className="text-base font-bold text-gray-900">Categories ({categories.length})</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {categories.map((cat) => (
            <div key={cat.id} className="p-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-sm text-gray-900">{cat.name}</p>
                <p className="text-xs font-mono text-[#064290]">/blogs/category/{cat.slug}/</p>
                {cat.description && <p className="text-xs text-gray-600 mt-1">{cat.description}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.id);
                    setName(cat.name);
                    setSlug(cat.slug);
                    setDescription(cat.description);
                  }}
                  className="p-1.5 rounded border border-gray-200 text-[#064290] hover:bg-blue-50 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (categories.length <= 1) return;
                    setErr('');
                    deleteCategory(cat.id)
                      .then(onRefresh)
                      .catch((error) =>
                        setErr(error instanceof Error ? error.message : 'Failed to delete category')
                      );
                  }}
                  disabled={categories.length <= 1}
                  title={categories.length <= 1 ? 'Keep at least one category' : 'Delete category'}
                  className="p-1.5 rounded border border-gray-200 text-red-600 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. AUTHORS VIEW
============================================================================ */
export function AuthorsView({
  authors,
  uid,
  onRefresh,
}: {
  authors: BlogAuthor[];
  uid: string;
  onRefresh: () => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [designation, setDesignation] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('/assets/images/1762863769855_Uttaranchal_University_logo.webp');
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    setSaving(true);
    try {
      await saveAuthor(
        { id: editingId, name, slug: slug || slugify(name), designation, bio, avatarUrl },
        uid
      );
      setEditingId(undefined);
      setName('');
      setSlug('');
      setDesignation('');
      setBio('');
      setAvatarUrl('/assets/images/1762863769855_Uttaranchal_University_logo.webp');
      await onRefresh();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save author');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-5 space-y-3.5"
      >
        <h2 className="text-lg font-bold text-gray-900">
          {editingId ? 'Edit Author' : 'Add Author'}
        </h2>
        {err && <p className="text-xs text-red-600">{err}</p>}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Author Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingId) setSlug(slugify(e.target.value));
            }}
            placeholder="e.g. Prof. Ananya Verma"
            className="w-full h-9 rounded-md border border-gray-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Slug</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            className="w-full h-9 rounded-md border border-gray-300 px-3 text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Designation</label>
          <input
            type="text"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="Senior Academic Counsellor"
            className="w-full h-9 rounded-md border border-gray-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Avatar URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="flex-1 h-9 rounded-md border border-gray-300 px-3 text-xs"
            />
            <button
              type="button"
              onClick={() => setAvatarPickerOpen(true)}
              className="h-9 px-3 rounded-md border border-[#064290] text-[#064290] text-xs font-semibold hover:bg-blue-50 cursor-pointer shrink-0"
            >
              Pick Image
            </button>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Author Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Short author biography..."
            className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-4 rounded-md bg-[#064290] hover:bg-[#0081cd] text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : editingId ? 'Update Author' : 'Create Author'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(undefined);
                setName('');
                setSlug('');
                setDesignation('');
                setBio('');
                setAvatarUrl('/assets/images/1762863769855_Uttaranchal_University_logo.webp');
              }}
              className="h-9 px-3 rounded-md border border-gray-300 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-200">
          <h2 className="text-base font-bold text-gray-900">Authors ({authors.length})</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {authors.map((a) => (
            <div key={a.id} className="p-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <img
                  src={sanitizeUrl(
                    a.avatarUrl,
                    '/assets/images/1762863769855_Uttaranchal_University_logo.webp'
                  )}
                  alt={a.name}
                  onError={(e) => {
                    if (e.currentTarget.dataset.fallbackApplied === '1') return;
                    e.currentTarget.dataset.fallbackApplied = '1';
                    e.currentTarget.src =
                      '/assets/images/1762863769855_Uttaranchal_University_logo.webp';
                  }}
                  className="w-11 h-11 rounded-full object-cover border border-gray-200 shrink-0"
                />
                <div>
                  <p className="font-semibold text-sm text-gray-900">{a.name}</p>
                  {a.designation && <p className="text-xs text-[#064290]">{a.designation}</p>}
                  {a.bio && <p className="text-xs text-gray-600 mt-1">{a.bio}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(a.id);
                    setName(a.name);
                    setSlug(a.slug);
                    setDesignation(a.designation);
                    setBio(a.bio);
                    setAvatarUrl(a.avatarUrl);
                  }}
                  className="p-1.5 rounded border border-gray-200 text-[#064290] hover:bg-blue-50 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (authors.length <= 1) return;
                    setErr('');
                    deleteAuthor(a.id)
                      .then(onRefresh)
                      .catch((error) =>
                        setErr(error instanceof Error ? error.message : 'Failed to delete author')
                      );
                  }}
                  disabled={authors.length <= 1}
                  title={authors.length <= 1 ? 'Keep at least one author' : 'Delete author'}
                  className="p-1.5 rounded border border-gray-200 text-red-600 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <MediaPickerModal
        isOpen={avatarPickerOpen}
        uid={uid}
        onClose={() => setAvatarPickerOpen(false)}
        onSelect={(url) => setAvatarUrl(url)}
      />
    </div>
  );
}

/* ============================================================================
   5. MEDIA LIBRARY VIEW
============================================================================ */
export function MediaLibraryView({
  media,
  uid,
  onRefresh,
}: {
  media: MediaAsset[];
  uid: string;
  onRefresh: () => Promise<void>;
}) {
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [missingMediaIds, setMissingMediaIds] = useState<Record<string, boolean>>({});
  const [err, setErr] = useState('');

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setErr('');
    setUploading(true);
    try {
      await uploadMediaFile(file, altText || file.name, uid);
      setAltText('');
      await onRefresh();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 flex-1 max-w-md">
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#064290]" />
            Media Library
          </h1>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Default Alt Text for next upload..."
            className="w-full h-9 rounded-md border border-gray-300 px-3 text-xs"
          />
          {err && <p className="text-xs text-red-600">{err}</p>}
        </div>
        <label className="h-10 px-4 rounded-md bg-[#c9001a] hover:bg-[#0081cd] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0">
          <Upload className="w-4 h-4" />
          {uploading ? 'Uploading...' : 'Upload Image'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            disabled={uploading}
            onChange={(e) => handleUpload(e.target.files?.[0])}
            className="hidden"
          />
        </label>
      </div>

      {media.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          No uploaded media files yet. Upload PNG, JPG, WEBP, or GIF images up to 5 MB.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item) => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-video bg-gray-100 relative">
                <img
                  key={item.url}
                  src={sanitizeUrl(
                    item.url,
                    '/assets/images/1762863791689_Uttaranchal_University.webp'
                  )}
                  alt={item.altText || item.name}
                  onError={(e) => {
                    if (e.currentTarget.dataset.fallbackApplied === '1') return;
                    e.currentTarget.dataset.fallbackApplied = '1';
                    e.currentTarget.src =
                      '/assets/images/1762863791689_Uttaranchal_University.webp';
                    setMissingMediaIds((prev) => ({ ...prev, [item.id]: true }));
                  }}
                  className="w-full h-full object-cover"
                />
                {missingMediaIds[item.id] && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-amber-600 text-white text-[10px] font-bold shadow">
                    File missing — re-upload
                  </span>
                )}
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-900 truncate">{item.name}</p>
                  <p className="text-[11px] text-gray-500 truncate">{item.altText}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(item.url);
                      setCopiedId(item.id);
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="h-7 px-2.5 rounded border border-gray-200 text-[11px] font-semibold text-gray-700 inline-flex items-center gap-1 hover:bg-gray-50 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedId === item.id ? 'Copied' : 'Copy URL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setErr('');
                      deleteMediaAsset({ id: item.id, url: item.url })
                        .then(onRefresh)
                        .catch((error) =>
                          setErr(error instanceof Error ? error.message : 'Failed to delete media')
                        );
                    }}
                    className="p-1.5 rounded border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   6. LEADS VIEW + CSV EXPORT
============================================================================ */
function formatLeadDate(lead: AdmissionLead): string {
  if (lead.createdAtIso) return lead.createdAtIso.slice(0, 10);
  return formatFirestoreTime(lead.createdAt);
}

export function LeadsView({
  leads,
  supabaseReadConfigured,
  onRefresh,
}: {
  leads: AdmissionLead[];
  supabaseReadConfigured?: boolean;
  onRefresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.fullName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.course.toLowerCase().includes(q) ||
        l.sourcePage.toLowerCase().includes(q) ||
        (l.sourceBlogTitle || '').toLowerCase().includes(q) ||
        l.sourceBlogSlug.toLowerCase().includes(q)
    );
  }, [leads, search]);

  const exportCsv = () => {
    const headers = [
      'Full Name',
      'Email',
      'Phone',
      'Country',
      'State',
      'Course',
      'Source Blog Title',
      'Source Blog Slug',
      'Source Blog URL',
      'Source Page',
      'Date',
    ];
    const escapeCell = (val: string) => {
      const raw = String(val ?? '');
      const neutralized = /^[\s\u0000-\u001f]*[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };
    const rows = filtered.map((l) =>
      [
        l.fullName,
        l.email,
        l.phone,
        l.country,
        l.state,
        l.course,
        l.sourceBlogTitle || '',
        l.sourceBlogSlug,
        l.sourceBlogUrl || '',
        l.sourcePage,
        formatLeadDate(l),
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `onlineuu-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">Student Leads ({leads.length})</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            All enquiries from website popups and blog Apply Forms save directly to Supabase (
            <code className="font-mono text-[11px]">leads</code> table).
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="h-9 px-4 rounded-lg bg-[#064290] hover:bg-[#0081cd] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {!supabaseReadConfigured && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-xs sm:text-sm text-[#064290]">
          Live enquiries are being saved to your Supabase <code className="font-mono">leads</code>{' '}
          table. To also inspect or delete Supabase rows here inside the Admin Panel, add the
          server-only <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> environment
          variable in production.
        </div>
      )}

      {actionError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700 font-medium">
          {actionError}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by name, email, course, or blog..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#064290]"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-3">Phone</th>
              <th className="py-3 px-3">State / Country</th>
              <th className="py-3 px-3">Course</th>
              <th className="py-3 px-3">Source Blog / Page</th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500">
                  {supabaseReadConfigured
                    ? 'No student leads recorded yet.'
                    : 'View live submissions in your Supabase Table Editor (or set SUPABASE_SERVICE_ROLE_KEY on the server).'}
                </td>
              </tr>
            ) : (
              filtered.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{lead.fullName}</p>
                    <p className="text-xs text-slate-500">{lead.email}</p>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{lead.phone}</td>
                  <td className="py-3 px-3 text-slate-600">
                    {lead.state}, {lead.country}
                  </td>
                  <td className="py-3 px-3 font-medium text-[#064290]">{lead.course}</td>
                  <td className="py-3 px-3 text-xs text-slate-600 max-w-[220px]">
                    {lead.sourceBlogTitle && (
                      <p className="font-semibold text-slate-800 truncate">{lead.sourceBlogTitle}</p>
                    )}
                    <p className="font-mono text-slate-500 truncate">{lead.sourcePage}</p>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatLeadDate(lead)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setActionError('');
                        deleteLeadAdmin(lead)
                          .then(onRefresh)
                          .catch((err) =>
                            setActionError(err instanceof Error ? err.message : 'Failed to delete lead.')
                          );
                      }}
                      title="Delete Lead"
                      className="p-1.5 rounded border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
   7. SETTINGS VIEW
============================================================================ */
export function SettingsView({
  initialSettings,
  uid,
  onRefresh,
}: {
  initialSettings: SiteSettings | null;
  uid: string;
  onRefresh: () => Promise<void>;
}) {
  const [siteName, setSiteName] = useState(
    initialSettings?.siteName || 'Online Uttaranchal University'
  );
  const [siteTagline, setSiteTagline] = useState(
    initialSettings?.siteTagline || 'NAAC A+ & UGC-DEB Entitled Online Degree Programs'
  );
  const [defaultMetaTitle, setDefaultMetaTitle] = useState(
    initialSettings?.defaultMetaTitle || 'Online Uttaranchal University – UGC-DEB Online Degrees'
  );
  const [defaultMetaDescription, setDefaultMetaDescription] = useState(
    initialSettings?.defaultMetaDescription || ''
  );
  const [robotsTxt, setRobotsTxt] = useState(
    initialSettings?.robotsTxt ||
      'User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: /sitemap.xml\n'
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    setErrMsg('');
    setSaving(true);
    try {
      await saveSiteSettings(
        { siteName, siteTagline, defaultMetaTitle, defaultMetaDescription, robotsTxt },
        uid
      );
      await onRefresh();
      setSavedMsg('CMS & SEO settings saved.');
    } catch (error) {
      setErrMsg(error instanceof Error ? error.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">CMS &amp; Technical SEO Settings</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Manage default blog metadata, robots.txt directives, and inspect live XML sitemap.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-gray-200 rounded-xl p-6 space-y-4"
      >
        {errMsg && (
          <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium">
            {errMsg}
          </div>
        )}
        {savedMsg && (
          <div className="rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-700 font-medium">
            {savedMsg}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Site Name</label>
          <input
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Site Tagline</label>
          <input
            type="text"
            value={siteTagline}
            onChange={(e) => setSiteTagline(e.target.value)}
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Default Blog Meta Title
          </label>
          <input
            type="text"
            value={defaultMetaTitle}
            onChange={(e) => setDefaultMetaTitle(e.target.value)}
            className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Default Blog Meta Description
          </label>
          <textarea
            rows={3}
            value={defaultMetaDescription}
            onChange={(e) => setDefaultMetaDescription(e.target.value)}
            className="w-full rounded-md border border-gray-300 p-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            robots.txt Content
          </label>
          <textarea
            rows={5}
            value={robotsTxt}
            onChange={(e) => setRobotsTxt(e.target.value)}
            className="w-full rounded-md border border-gray-300 p-3 text-xs font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-4 text-xs font-semibold">
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-[#064290] hover:underline">
              Open /sitemap.xml
            </a>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="text-[#064290] hover:underline">
              Open /robots.txt
            </a>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 rounded-md bg-[#c9001a] hover:bg-[#0081cd] text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
