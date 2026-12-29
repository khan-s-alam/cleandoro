import { useEffect, useState } from 'react';
import { Edit3, Loader2, Plus, Trash2, X } from 'lucide-react';
import Seo from '../../components/seo/Seo';
import { apiRequest } from '../../services/api';

const EMPTY = { category_id: '', name: '', slug: '', description: '', sort_order: 0, is_active: true };

export default function AdminSubcategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [filterCat, setFilterCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async (catId = filterCat) => {
    setLoading(true);
    try {
      const [catRes, subRes] = await Promise.all([
        apiRequest('/api/admin/categories'),
        apiRequest(`/api/admin/subcategories${catId ? `?categoryId=${catId}` : ''}`),
      ]);
      setCategories(catRes.categories);
      setSubcategories(subRes.subcategories);
    } catch (err) {
      setError(err.message || 'Failed to load subcategories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filterCat);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCat]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY,
      category_id: filterCat || String(categories[0]?.id || ''),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (sub) => {
    setEditingId(sub.id);
    setForm({
      category_id: String(sub.category_id),
      name: sub.name,
      slug: sub.slug,
      description: sub.description || '',
      sort_order: sub.sort_order || 0,
      is_active: Boolean(sub.is_active),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = { ...form, category_id: Number(form.category_id) };
      if (editingId) {
        await apiRequest(`/api/admin/subcategories/${editingId}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/api/admin/subcategories', { method: 'POST', body: payload });
      }
      setModalOpen(false);
      load(filterCat);
    } catch (err) {
      setFormError(err.message || 'Failed to save subcategory.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (sub) => {
    if (!window.confirm(`Delete subcategory "${sub.name}"? Posts in it will remain under "${sub.category_name}".`)) return;
    setError('');
    try {
      await apiRequest(`/api/admin/subcategories/${sub.id}`, { method: 'DELETE' });
      load(filterCat);
    } catch (err) {
      setError(err.message || 'Failed to delete subcategory.');
    }
  };

  return (
    <div className="space-y-6">
      <Seo title="Manage Subcategories" path="/admin/subcategories" noindex />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Subcategories</h1>
          <p className="mt-1 text-sm text-navy-600">Add finer grouping inside each blog category.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          >
            <option value="">All parent categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={openCreate}
            disabled={!categories.length}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Add Subcategory
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-50/70 text-xs font-semibold tracking-wider text-navy-500 uppercase">
              <tr>
                <th className="px-6 py-3">Subcategory</th>
                <th className="px-6 py-3">Parent Category</th>
                <th className="px-6 py-3">Slug</th>
                <th className="px-6 py-3">Posts</th>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-navy-500">
                    <Loader2 className="mr-2 inline h-5 w-5 animate-spin text-lime-600" />
                    Loading subcategories…
                  </td>
                </tr>
              ) : subcategories.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-navy-500">
                    No subcategories found.
                  </td>
                </tr>
              ) : (
                subcategories.map((sub) => (
                  <tr key={sub.id} className="hover:bg-navy-50/40">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-navy-900">{sub.name}</p>
                      {sub.description && <p className="text-xs text-navy-500 line-clamp-1">{sub.description}</p>}
                    </td>
                    <td className="px-6 py-3.5 font-medium text-navy-700">{sub.category_name}</td>
                    <td className="px-6 py-3.5 font-mono text-xs text-navy-600">{sub.slug}</td>
                    <td className="px-6 py-3.5 text-navy-700">{sub.post_count}</td>
                    <td className="px-6 py-3.5 text-navy-600">{sub.sort_order}</td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${sub.is_active ? 'bg-lime-100 text-lime-800' : 'bg-navy-100 text-navy-600'}`}>
                        {sub.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(sub)}
                          className="rounded-lg p-1.5 text-sky-600 hover:bg-sky-50"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(sub)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          title="Delete"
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
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4">
          <form onSubmit={handleSubmit} className="card w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy-900">
                {editingId ? 'Edit Subcategory' : 'New Subcategory'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-navy-500 hover:bg-navy-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-navy-700">Parent Category *</label>
              <select
                required
                value={form.category_id}
                onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              >
                <option value="">Select parent category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-700">Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-700">Slug (optional)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="auto-generated-from-name"
                className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-700">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy-700">Sort Order</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))}
                  className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
              </div>
              <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm font-medium text-navy-800">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                  className="h-4 w-4 accent-lime-600"
                />
                Active
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-navy-200 px-4 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

