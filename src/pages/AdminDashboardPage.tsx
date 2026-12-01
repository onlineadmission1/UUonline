import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Plus,
  PlusCircle,
  Settings,
  Users,
  X,
} from 'lucide-react';
import {
  AllBlogsView,
  AuthorsView,
  CategoriesView,
  DashboardView,
  LeadsView,
  MediaLibraryView,
  SettingsView,
} from '../components/admin/AdminSubViews';
import { BlogEditorView } from '../components/admin/BlogEditorView';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  ensureStarterTaxonomyAndSettings,
  fetchAllBlogsAdmin,
  fetchAuthors,
  fetchCategories,
  fetchLeadsAdminWithStatus,
  fetchMediaAssets,
  fetchSiteSettings,
  publishDueScheduledPosts,
} from '../services/cmsService';
import type {
  AdmissionLead,
  BlogAuthor,
  BlogCategory,
  BlogPostDoc,
  MediaAsset,
  SiteSettings,
} from '../types/cms';
import { applyDefaultSiteSeo } from '../utils/seo';

type AdminTab =
  | 'dashboard'
  | 'all-blogs'
  | 'new-blog'
  | 'categories'
  | 'authors'
  | 'media'
  | 'leads'
  | 'settings';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user, adminProfile, authReady, logout } = useFirebase();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [editingPost, setEditingPost] = useState<BlogPostDoc | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [posts, setPosts] = useState<BlogPostDoc[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [authors, setAuthors] = useState<BlogAuthor[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [leads, setLeads] = useState<AdmissionLead[]>([]);
  const [supabaseReadConfigured, setSupabaseReadConfigured] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    applyDefaultSiteSeo({
      title: 'UU Blog CMS | Online Uttaranchal University',
      description: 'Protected Blog CMS and SEO administration workspace.',
      noindex: true,
    });
  }, []);

  useEffect(() => {
    if (authReady && !adminProfile) {
      navigate('/admin/login', { replace: true });
    }
  }, [adminProfile, authReady, navigate]);

  const loadAllCmsData = useCallback(async () => {
    if (!user || !adminProfile) return;
    setLoadError('');
    try {
      await ensureStarterTaxonomyAndSettings(user.uid, adminProfile.name);
      await publishDueScheduledPosts();
      const [loadedPosts, loadedCats, loadedAuthors, loadedMedia, leadsResult, loadedSettings] =
        await Promise.all([
          fetchAllBlogsAdmin(),
          fetchCategories(),
          fetchAuthors(),
          fetchMediaAssets(),
          fetchLeadsAdminWithStatus(),
          fetchSiteSettings(),
        ]);
      setPosts(loadedPosts);
      setCategories(loadedCats);
      setAuthors(loadedAuthors);
      setMedia(loadedMedia);
      setLeads(leadsResult.leads);
      setSupabaseReadConfigured(leadsResult.supabaseReadConfigured);
      setSettings(loadedSettings);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load CMS data.');
    } finally {
      setLoadingData(false);
    }
  }, [adminProfile, user]);

  useEffect(() => {
    if (authReady && adminProfile && user) {
      loadAllCmsData();
    }
  }, [adminProfile, authReady, loadAllCmsData, user]);

  if (!authReady || !adminProfile || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-poppins">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#064290] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-600">Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  const mainNav: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'all-blogs', label: 'All Blogs', icon: FileText },
    { id: 'new-blog', label: 'New Blog', icon: PlusCircle },
  ];

  const manageNav: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'categories', label: 'Categories', icon: FolderOpen },
    { id: 'authors', label: 'Authors', icon: Users },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'leads', label: 'Leads', icon: Mail },
  ];

  const handleSelectTab = (tab: AdminTab) => {
    if (tab === 'new-blog') {
      setEditingPost(null);
    }
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const pageTitleMap: Record<AdminTab, string> = {
    dashboard: 'Dashboard',
    'all-blogs': 'All Blogs',
    'new-blog': editingPost ? 'Edit Blog' : 'New Blog',
    categories: 'Categories',
    authors: 'Authors',
    media: 'Media Library',
    leads: 'Student Leads',
    settings: 'Settings',
  };

  const navBtnClass = (isActive: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-all cursor-pointer ${
      isActive
        ? 'bg-[#c9001a] text-white shadow-lg shadow-red-950/40 font-semibold'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    }`;

  return (
    <div className="theme-uu font-poppins min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Dark Navy Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden'
        } lg:flex lg:sticky lg:top-0 lg:h-screen w-64 shrink-0 bg-[#0F172A] text-white flex-col justify-between border-r border-slate-800`}
      >
        <div className="overflow-y-auto flex-1">
          {/* University Brand Lockup */}
          <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between gap-2">
            <Link to="/" className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
                <img
                  src="/assets/images/1762863769855_Uttaranchal_University_logo.webp"
                  alt="Online Uttaranchal University"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">UU Blog CMS</p>
                <p className="text-[11px] text-slate-400 truncate">Admin Panel</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav aria-label="Admin sidebar navigation" className="p-3.5 space-y-5">
            {/* MAIN */}
            <div>
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Main
              </p>
              <div className="space-y-1">
                {mainNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={navBtnClass(isActive)}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MANAGE */}
            <div>
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Manage
              </p>
              <div className="space-y-1">
                {manageNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={navBtnClass(isActive)}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SYSTEM */}
            <div>
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                System
              </p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleSelectTab('settings')}
                  className={navBtnClass(activeTab === 'settings')}
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span>Settings</span>
                </button>

                <a
                  href="/blogs/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white flex items-center gap-3 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>View Blog</span>
                </a>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </nav>
        </div>

        {/* Admin User Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60">
          <p className="text-xs font-semibold text-white truncate">{adminProfile.name}</p>
          <p className="text-[11px] text-slate-400 truncate">{adminProfile.email}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky White Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {pageTitleMap[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">View Site</span>
            </a>
            <button
              type="button"
              onClick={() => handleSelectTab('new-blog')}
              className="h-9 px-3.5 sm:px-4 rounded-lg bg-[#c9001a] hover:bg-[#a80016] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Blog</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {loadError && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              {loadError}
            </div>
          )}

          {loadingData ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-[#064290] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-slate-600">Loading CMS records...</p>
            </div>
          ) : activeTab === 'dashboard' ? (
            <DashboardView
              posts={posts}
              categories={categories}
              authors={authors}
              leads={leads}
              onNewBlog={() => handleSelectTab('new-blog')}
              onEditBlog={(post) => {
                setEditingPost(post);
                setActiveTab('new-blog');
              }}
              onNavigateTab={(tab) => handleSelectTab(tab as AdminTab)}
            />
          ) : activeTab === 'all-blogs' ? (
            <AllBlogsView
              posts={posts}
              categories={categories}
              onNewBlog={() => handleSelectTab('new-blog')}
              onEditBlog={(post) => {
                setEditingPost(post);
                setActiveTab('new-blog');
              }}
              onRefresh={loadAllCmsData}
            />
          ) : activeTab === 'new-blog' ? (
            <div className="-mt-4 sm:-mt-6 lg:-mt-8">
              <BlogEditorView
                key={editingPost?.id || 'new-post'}
                initialPost={editingPost}
                categories={categories}
                authors={authors}
                allPosts={posts}
                uid={user.uid}
                onSaved={async () => {
                  await loadAllCmsData();
                }}
                onTaxonomyUpdated={loadAllCmsData}
                onCancel={() => handleSelectTab('all-blogs')}
              />
            </div>
          ) : activeTab === 'categories' ? (
            <CategoriesView categories={categories} uid={user.uid} onRefresh={loadAllCmsData} />
          ) : activeTab === 'authors' ? (
            <AuthorsView authors={authors} uid={user.uid} onRefresh={loadAllCmsData} />
          ) : activeTab === 'media' ? (
            <MediaLibraryView media={media} uid={user.uid} onRefresh={loadAllCmsData} />
          ) : activeTab === 'leads' ? (
            <LeadsView
              leads={leads}
              supabaseReadConfigured={supabaseReadConfigured}
              onRefresh={loadAllCmsData}
            />
          ) : (
            <SettingsView initialSettings={settings} uid={user.uid} onRefresh={loadAllCmsData} />
          )}
        </main>
      </div>
    </div>
  );
}
