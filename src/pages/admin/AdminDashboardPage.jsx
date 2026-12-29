import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Eye,
  FileCheck2,
  FilePenLine,
  FileText,
  FolderTree,
  Loader2,
  Plus,
  Tags,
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

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/stats')
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-navy-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-lime-600" />
        Loading dashboard…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
        {error}
      </div>
    );
  }

  const { stats, recentPosts } = data;
  const cards = [
    { label: 'Published Posts', value: stats.publishedPosts, icon: FileCheck2, accent: 'bg-lime-100 text-lime-700' },
    { label: 'Drafts', value: stats.draftPosts, icon: FilePenLine, accent: 'bg-navy-100 text-navy-700' },
    { label: 'Scheduled', value: stats.scheduledPosts, icon: Clock, accent: 'bg-sky-100 text-sky-600' },
    { label: 'Total Views', value: stats.totalViews, icon: Eye, accent: 'bg-amber-100 text-amber-700' },
    { label: 'Categories', value: stats.totalCategories, icon: FolderTree, accent: 'bg-lime-50 text-lime-700' },
    { label: 'Subcategories', value: stats.totalSubcategories, icon: Tags, accent: 'bg-sky-50 text-sky-600' },
  ];

  return (
    <div className="space-y-8">
      <Seo title="Admin Dashboard" path="/admin" noindex />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>
          <p className="mt-1 text-sm text-navy-600">Overview of your CleanDoro blog content and performance.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/categories"
            className="inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-4 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50"
          >
            <FolderTree className="h-4 w-4" />
            Manage Categories
          </Link>
          <Link
            to="/admin/posts/new"
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800"
          >
            <Plus className="h-4 w-4" />
            Write New Post
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider text-navy-500 uppercase">{label}</p>
              <p className="mt-0.5 text-2xl font-bold text-navy-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-navy-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-navy-500" />
            <h2 className="text-base font-bold text-navy-900">Recently Updated Posts</h2>
          </div>
          <Link to="/admin/posts" className="text-sm font-semibold text-sky-600 hover:text-sky-500">
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-50/70 text-xs font-semibold tracking-wider text-navy-500 uppercase">
              <tr>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Views</th>
                <th className="px-6 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {recentPosts.map((post) => (
                <tr key={post.id} className="hover:bg-navy-50/40">
                  <td className="px-6 py-3.5">
                    <Link to={`/admin/posts/${post.id}/edit`} className="font-semibold text-navy-900 hover:text-sky-600">
                      {post.title}
                    </Link>
                  </td>
                  <td className="px-6 py-3.5 text-navy-600">
                    {post.category_name}
                    {post.subcategory_name ? ` › ${post.subcategory_name}` : ''}
                  </td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[post.status] || 'bg-navy-100 text-navy-700'}`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-navy-600">{post.views_count}</td>
                  <td className="px-6 py-3.5 text-navy-500">{formatDate(post.updated_at)}</td>
                </tr>
              ))}
              {recentPosts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-navy-500">
                    No blog posts yet. Click “Write New Post” to create your first article.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

