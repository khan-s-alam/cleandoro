import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  ExternalLink,
  Eye,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import Seo from '../../components/seo/Seo';
import { apiRequest } from '../../services/api';
import { formatDate } from '../../utils/format';

const STATUS_BADGE = {
  published: 'bg-lime-100 text-lime-800',
  draft: 'bg-navy-100 text-navy-700',
  scheduled: 'bg-sky-100 text-sky-800',
  archived: 'bg-amber-100 text-amber-800',
};

export default function AdminPostsPage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState([]);

  const [filters, setFilters] = useState({
    q: '',
    status: '',
    categoryId: '',
    subcategoryId: '',
    page: 1,
  });

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('page', String(filters.page));
      params.set('limit', '15');
      if (filters.q.trim()) params.set('q', filters.q.trim());
      if (filters.status) params.set('status', filters.status);
      if (filters.categoryId) params.set('categoryId', filters.categoryId);
      if (filters.subcategoryId) params.set('subcategoryId', filters.subcategoryId);

      const data = await apiRequest(`/api/admin/posts?${params.toString()}`);
      setPosts(data.posts);
      setPagination(data.pagination);
      setSelected([]);
    } catch (err) {
      setError(err.message || 'Failed to load blog posts.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    apiRequest('/api/admin/categories').then((d) => setCategories(d.categories)).catch(() => {});
    apiRequest('/api/admin/subcategories').then((d) => setSubcategories(d.subcategories)).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadPosts, 150);
    return () => clearTimeout(timer);
  }, [loadPosts]);

  const filteredSubs = filters.categoryId
    ? subcategories.filter((s) => String(s.category_id) === String(filters.categoryId))
    : subcategories;

  const toggleSelectAll = (checked) => {
    setSelected(checked ? posts.map((p) => p.id) : []);
  };

  const toggleSelectOne = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete "${post.title}" permanently?`)) return;
    try {
      await apiRequest(`/api/admin/posts/${post.id}`, { method: 'DELETE' });
      loadPosts();
    } catch (err) {
      alert(err.message || 'Failed to delete post.');
    }
  };

  const handleBulk = async (action) => {
    if (!selected.length) return;
    if (action === 'delete' && !window.confirm(`Delete ${selected.length} selected post(s)?`)) return;
    try {
      await apiRequest('/api/admin/posts/bulk', {
        method: 'POST',
        body: { action, ids: selected },
      });
      loadPosts();
    } catch (err) {
      alert(err.message || 'Bulk action failed.');
    }
  };

  return (
    <div className="space-y-6">
      <Seo title="Manage Blog Posts" path="/admin/posts" noindex />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Blog Posts</h1>
          <p className="mt-1 text-sm text-navy-600">
            {pagination.total} total article{pagination.total === 1 ? '' : 's'} in MySQL.
          </p>
        </div>
        <Link
          to="/admin/posts/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" />
          New Post
        </Link>
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value, page: 1 }))}
            placeholder="Search title, slug, author…"
            className="w-full rounded-xl border border-navy-200 py-2 pr-3 pl-9 text-sm focus:border-sky-500 focus:outline-none"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}
          className="rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={filters.categoryId}
          onChange={(e) => setFilters((f) => ({ ...f, categoryId: e.target.value, subcategoryId: '', page: 1 }))}
          className="rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={filters.subcategoryId}
          onChange={(e) => setFilters((f) => ({ ...f, subcategoryId: e.target.value, page: 1 }))}
          className="rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
        >
          <option value="">All subcategories</option>
          {filteredSubs.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-lime-200 bg-lime-50 px-4 py-3 text-sm">
          <span className="font-semibold text-navy-900">{selected.length} selected</span>
          <button type="button" onClick={() => handleBulk('published')} className="rounded-lg bg-lime-600 px-3 py-1 font-semibold text-white hover:bg-lime-700">
            Publish
          </button>
          <button type="button" onClick={() => handleBulk('draft')} className="rounded-lg bg-white px-3 py-1 font-semibold text-navy-700 border border-navy-200 hover:bg-navy-50">
            Move to Draft
          </button>
          <button type="button" onClick={() => handleBulk('archived')} className="rounded-lg bg-white px-3 py-1 font-semibold text-amber-700 border border-amber-200 hover:bg-amber-50">
            Archive
          </button>
          <button type="button" onClick={() => handleBulk('delete')} className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700">
            Delete
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-50/70 text-xs font-semibold tracking-wider text-navy-500 uppercase">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={posts.length > 0 && selected.length === posts.length}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                    aria-label="Select all posts"
                  />
                </th>
                <th className="px-4 py-3">Post</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-navy-500">
                    <Loader2 className="mr-2 inline h-5 w-5 animate-spin text-lime-600" />
                    Loading posts…
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-navy-500">
                    No matching posts found.
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className="hover:bg-navy-50/40">
                    <td className="px-4 py-3.5">
                      <input
                        type="checkbox"
                        checked={selected.includes(post.id)}
                        onChange={() => toggleSelectOne(post.id)}
                        aria-label={`Select ${post.title}`}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-start gap-3">
                        {post.featured_image && (
                          <img
                            src={post.featured_image}
                            alt=""
                            className="hidden h-11 w-16 shrink-0 rounded-lg border border-navy-100 object-cover sm:block"
                          />
                        )}
                        <div className="min-w-0">
                          <Link
                            to={`/admin/posts/${post.id}/edit`}
                            className="inline-flex items-center gap-1.5 font-semibold text-navy-900 hover:text-sky-600"
                          >
                            {post.is_featured && (
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" title="Featured" />
                            )}
                            <span className="truncate">{post.title}</span>
                          </Link>
                          <p className="mt-0.5 truncate text-xs text-navy-500">
                            /blog/{post.slug} · {post.reading_time} min read
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-navy-600">
                      <span className="font-medium text-navy-800">{post.category_name}</span>
                      {post.subcategory_name && (
                        <span className="block text-xs text-navy-500">{post.subcategory_name}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[post.status] || 'bg-navy-100 text-navy-700'}`}>
                        {post.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-navy-600">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5 text-navy-400" />
                        {post.views_count}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-navy-500">
                      {formatDate(post.published_at || post.scheduled_at || post.created_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {post.status === 'published' && (
                          <a
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-100 hover:text-navy-900"
                            title="View live post"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <Link
                          to={`/admin/posts/${post.id}/edit`}
                          className="rounded-lg p-1.5 text-sky-600 hover:bg-sky-50"
                          title="Edit post"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(post)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          title="Delete post"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-navy-100 px-6 py-3.5 text-sm">
            <span className="text-navy-500">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                className="rounded-lg border border-navy-200 px-3 py-1.5 font-medium text-navy-700 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                className="rounded-lg border border-navy-200 px-3 py-1.5 font-medium text-navy-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

