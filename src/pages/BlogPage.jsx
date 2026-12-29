import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, Search, X } from 'lucide-react';
import Seo from '../components/seo/Seo';
import PageHeader from '../components/ui/PageHeader';
import BlogCard from '../components/blog/BlogCard';
import CtaBanner from '../components/ui/CtaBanner';
import { fetchBlogCategories, fetchBlogPosts, getPosts } from '../services/blog';
import { blogSchema, breadcrumbSchema } from '../utils/seo';
import { cn } from '../utils/cn';

const crumbs = [
  { label: 'Home', path: '/' },
  { label: 'Blog', path: '/blog' },
];

export default function BlogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || '';
  const activeSubcategory = searchParams.get('subcategory') || '';
  const activeQuery = searchParams.get('q') || '';
  const activePage = Math.max(1, Number.parseInt(searchParams.get('page'), 10) || 1);

  const [posts, setPosts] = useState(() => getPosts());
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [searchInput, setSearchInput] = useState(activeQuery);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    fetchBlogCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setApiError('');
    fetchBlogPosts({
      category: activeCategory,
      subcategory: activeSubcategory,
      q: activeQuery,
      page: activePage,
      limit: 10,
    })
      .then((res) => {
        setPosts(res.posts || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: (res.posts || []).length });
      })
      .catch((err) => {
        setApiError(err.message || 'Unable to load latest blog articles.');
      })
      .finally(() => setLoading(false));
  }, [activeCategory, activeSubcategory, activeQuery, activePage]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, String(v));
      else next.delete(k);
    });
    setSearchParams(next);
  };

  const selectedCategoryObj = categories.find((c) => c.slug === activeCategory);
  const subcategories = selectedCategoryObj?.subcategories || [];

  const showFeatured = !activeCategory && !activeSubcategory && !activeQuery && activePage === 1 && posts.length > 0;
  const featured = showFeatured ? posts[0] : null;
  const rest = showFeatured ? posts.slice(1) : posts;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ q: searchInput.trim(), page: 1 });
  };

  return (
    <>
      <Seo
        title="Cleaning Tips & Guides Blog"
        description="Practical home cleaning tips, checklists and guides from the CleanDoro team: kitchens, bathrooms, sofas, water tanks and more."
        path="/blog"
        schema={[breadcrumbSchema(crumbs), blogSchema(posts)]}
      />
      <PageHeader
        eyebrow="CleanDoro blog"
        title="Cleaning tips, guides and checklists"
        description="Expert advice to help you keep your home fresh, healthy and spotless between professional cleans."
        breadcrumbs={crumbs}
      />
      <section className="section">
        <div className="container-page">
          {/* Search + Category filters */}
          <div className="mb-8 space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateParams({ category: '', subcategory: '', page: 1 })}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-sm font-semibold transition',
                    !activeCategory
                      ? 'bg-navy-900 text-white'
                      : 'border border-navy-200 bg-white text-navy-700 hover:bg-navy-50',
                  )}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateParams({ category: cat.slug, subcategory: '', page: 1 })}
                    className={cn(
                      'rounded-full px-4 py-1.5 text-sm font-semibold transition',
                      activeCategory === cat.slug
                        ? 'bg-navy-900 text-white'
                        : 'border border-navy-200 bg-white text-navy-700 hover:bg-navy-50',
                    )}
                  >
                    {cat.name}
                    <span className="ml-1.5 text-xs opacity-70">{cat.postCount}</span>
                  </button>
                ))}
              </div>

              <form onSubmit={handleSearchSubmit} className="relative w-full lg:max-w-xs">
                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search articles…"
                  className="w-full rounded-full border border-navy-200 bg-white py-2 pr-9 pl-10 text-sm text-navy-900 focus:border-sky-500 focus:outline-none"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      updateParams({ q: '', page: 1 });
                    }}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-navy-400 hover:text-navy-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </form>
            </div>

            {subcategories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-navy-100 pt-3">
                <span className="text-xs font-semibold tracking-wider text-navy-500 uppercase mr-1">
                  Subcategories:
                </span>
                <button
                  type="button"
                  onClick={() => updateParams({ subcategory: '', page: 1 })}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-semibold transition',
                    !activeSubcategory
                      ? 'bg-lime-100 text-lime-800'
                      : 'bg-navy-50 text-navy-600 hover:bg-navy-100',
                  )}
                >
                  All in {selectedCategoryObj?.name}
                </button>
                {subcategories.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => updateParams({ subcategory: sub.slug, page: 1 })}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-semibold transition',
                      activeSubcategory === sub.slug
                        ? 'bg-lime-100 text-lime-800'
                        : 'bg-navy-50 text-navy-600 hover:bg-navy-100',
                    )}
                  >
                    {sub.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {apiError && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {apiError}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-16 text-navy-600">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-lime-600" />
              Loading articles…
            </div>
          ) : (
            <>
              {posts.length === 0 && (
                <p className="py-12 text-center text-navy-600">No articles match your filter yet.</p>
              )}
              {featured && <BlogCard post={featured} featured />}
              {rest.length > 0 && (
                <div className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3', featured && 'mt-8')}>
                  {rest.map((p, i) => <BlogCard key={p.slug} post={p} delay={(i % 3) * 80} />)}
                </div>
              )}

              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => updateParams({ page: pagination.page - 1 })}
                    className="rounded-full border border-navy-200 px-5 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-navy-600">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => updateParams({ page: pagination.page + 1 })}
                    className="rounded-full border border-navy-200 px-5 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
