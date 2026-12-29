import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  ImagePlus,
  Loader2,
  Save,
  Search,
  Send,
  Settings2,
  X,
} from 'lucide-react';
import Seo from '../../components/seo/Seo';
import RichTextEditor from '../../components/admin/RichTextEditor';
import { apiRequest, uploadBlogImage } from '../../services/api';
import { cn } from '../../utils/cn';

const slugifyClient = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const toDatetimeLocal = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const EMPTY_FORM = {
  title: '',
  slug: '',
  excerpt: '',
  content_html: '',
  content_json: null,
  category_id: '',
  subcategory_id: '',
  featured_image: '',
  featured_image_alt: '',
  author_name: 'CleanDoro Team',
  tags: [],
  status: 'draft',
  is_featured: false,
  published_at: '',
  scheduled_at: '',
  seo_title: '',
  seo_description: '',
  seo_keywords: '',
  canonical_url: '',
  og_image: '',
  noindex: false,
};

export default function AdminPostEditorPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [activeTab, setActiveTab] = useState('publish');
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          apiRequest('/api/admin/categories'),
          apiRequest('/api/admin/subcategories'),
        ]);
        setCategories(catRes.categories);
        setSubcategories(subRes.subcategories);

        if (isEditing) {
          const postRes = await apiRequest(`/api/admin/posts/${id}`);
          const p = postRes.post;
          setForm({
            title: p.title || '',
            slug: p.slug || '',
            excerpt: p.excerpt || '',
            content_html: p.content_html || '',
            content_json: p.content_json || null,
            category_id: String(p.category_id || ''),
            subcategory_id: p.subcategory_id ? String(p.subcategory_id) : '',
            featured_image: p.featured_image || '',
            featured_image_alt: p.featured_image_alt || '',
            author_name: p.author_name || 'CleanDoro Team',
            tags: Array.isArray(p.tags) ? p.tags : [],
            status: p.status || 'draft',
            is_featured: Boolean(p.is_featured),
            published_at: toDatetimeLocal(p.published_at),
            scheduled_at: toDatetimeLocal(p.scheduled_at),
            seo_title: p.seo_title || '',
            seo_description: p.seo_description || '',
            seo_keywords: p.seo_keywords || '',
            canonical_url: p.canonical_url || '',
            og_image: p.og_image || '',
            noindex: Boolean(p.noindex),
          });
          setSlugTouched(true);
        } else if (catRes.categories.length > 0) {
          setForm((prev) => ({ ...prev, category_id: String(catRes.categories[0].id) }));
        }
      } catch (err) {
        setError(err.message || 'Failed to load editor data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEditing]);

  const availableSubcategories = subcategories.filter(
    (s) => String(s.category_id) === String(form.category_id),
  );

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugifyClient(value),
    }));
  };

  const addTag = () => {
    const cleaned = tagInput.trim().replace(/^#/, '');
    if (!cleaned) return;
    if (!form.tags.includes(cleaned)) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, cleaned] }));
    }
    setTagInput('');
  };

  const removeTag = (tag) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const handleFeaturedUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    setError('');
    try {
      const res = await uploadBlogImage(file);
      setForm((prev) => ({
        ...prev,
        featured_image: res.url,
        featured_image_alt: prev.featured_image_alt || prev.title,
      }));
    } catch (err) {
      setError(err.message || 'Failed to upload featured image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const savePost = async (overrideStatus) => {
    setError('');
    setSuccess('');

    if (!form.title.trim()) {
      setError('Please enter a blog title.');
      return;
    }
    if (!form.category_id) {
      setError('Please select a category.');
      return;
    }

    const statusToSave = overrideStatus || form.status;
    if (statusToSave === 'scheduled' && !form.scheduled_at) {
      setError('Please choose a scheduled date and time.');
      setActiveTab('publish');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        status: statusToSave,
        slug: form.slug || slugifyClient(form.title),
        category_id: Number(form.category_id),
        subcategory_id: form.subcategory_id ? Number(form.subcategory_id) : null,
        published_at: form.published_at ? new Date(form.published_at).toISOString() : null,
        scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
      };

      const res = isEditing
        ? await apiRequest(`/api/admin/posts/${id}`, { method: 'PUT', body: payload })
        : await apiRequest('/api/admin/posts', { method: 'POST', body: payload });

      setSuccess(statusToSave === 'published' ? 'Blog post published!' : 'Blog post saved.');
      setForm((prev) => ({ ...prev, status: res.post.status, slug: res.post.slug }));

      if (!isEditing) {
        navigate(`/admin/posts/${res.post.id}/edit`, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Failed to save blog post.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-navy-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-lime-600" />
        Loading editor…
      </div>
    );
  }

  const seoPreviewTitle = form.seo_title || form.title || 'Article title';
  const seoPreviewDesc =
    form.seo_description || form.excerpt || 'Your meta description preview will appear here in Google search results.';
  const seoPreviewUrl = `https://cleandoro.com/blog/${form.slug || 'article-slug'}`;

  return (
    <div className="space-y-6">
      <Seo title={isEditing ? 'Edit Post' : 'New Blog Post'} path={isEditing ? `/admin/posts/${id}/edit` : '/admin/posts/new'} noindex />

      {/* Top action bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/posts"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-navy-200 bg-white text-navy-600 hover:bg-navy-50"
            aria-label="Back to posts"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
              {isEditing ? 'Edit Blog Post' : 'Create New Blog Post'}
            </h1>
            <p className="text-xs text-navy-500">
              Status: <span className="font-semibold capitalize text-navy-800">{form.status}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isEditing && form.status === 'published' && (
            <a
              href={`/blog/${form.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-white px-3.5 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50"
            >
              <ExternalLink className="h-4 w-4" />
              View
            </a>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => savePost()}
            className="inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-4 py-2 text-sm font-semibold text-navy-800 hover:bg-navy-50 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            Save
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => savePost('published')}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Publish
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-lime-200 bg-lime-50 px-4 py-3 text-sm font-medium text-lime-800">
          {success}
        </div>
      )}

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Content & TipTap Editor */}
        <div className="space-y-5 lg:col-span-8">
          <div className="card space-y-4 p-5 sm:p-6">
            <div>
              <label htmlFor="post-title" className="block text-sm font-semibold text-navy-800">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="post-title"
                type="text"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., 10 Smart Kitchen Cleaning Tips for Indian Homes"
                className="mt-1.5 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-base font-semibold text-navy-900 placeholder:font-normal placeholder:text-navy-400 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="post-slug" className="block text-xs font-semibold text-navy-600">
                URL Slug
              </label>
              <div className="mt-1 flex items-center overflow-hidden rounded-xl border border-navy-200 bg-navy-50/50">
                <span className="px-3 text-xs text-navy-500">/blog/</span>
                <input
                  id="post-slug"
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({ ...prev, slug: slugifyClient(e.target.value) }));
                  }}
                  placeholder="auto-generated-from-title"
                  className="w-full bg-white px-3 py-2 text-sm text-navy-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="post-excerpt" className="block text-sm font-semibold text-navy-800">
                Short Summary / Excerpt
              </label>
              <textarea
                id="post-excerpt"
                rows={3}
                value={form.excerpt}
                onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                placeholder="A concise 1–2 sentence summary shown on blog cards and search previews."
                className="mt-1.5 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-800 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <RichTextEditor
            value={form.content_html}
            onChange={(html, json) =>
              setForm((prev) => ({ ...prev, content_html: html, content_json: json }))
            }
          />
        </div>

        {/* Right: Advanced Options Sidebar */}
        <aside className="lg:col-span-4">
          <div className="card overflow-hidden lg:sticky lg:top-24">
            {/* Tabs */}
            <div className="grid grid-cols-3 border-b border-navy-100 bg-navy-50/60 text-xs font-semibold">
              {[
                { id: 'publish', label: 'Publish', icon: Settings2 },
                { id: 'seo', label: 'SEO', icon: Search },
                { id: 'media', label: 'Media', icon: ImagePlus },
              ].map(({ id: tabId, label, icon: Icon }) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 py-3 transition',
                    activeTab === tabId
                      ? 'border-b-2 border-lime-500 bg-white text-navy-900'
                      : 'text-navy-500 hover:text-navy-800',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-4 p-5">
              {activeTab === 'publish' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-navy-700">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  {form.status === 'scheduled' ? (
                    <div>
                      <label className="block text-xs font-semibold text-navy-700">Schedule Publish Date & Time</label>
                      <input
                        type="datetime-local"
                        value={form.scheduled_at}
                        onChange={(e) => setForm((prev) => ({ ...prev, scheduled_at: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-navy-700">Publish Date (optional)</label>
                      <input
                        type="datetime-local"
                        value={form.published_at}
                        onChange={(e) => setForm((prev) => ({ ...prev, published_at: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={form.category_id}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category_id: e.target.value,
                          subcategory_id: '',
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    >
                      <option value="">Select category…</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">Subcategory</label>
                    <select
                      value={form.subcategory_id}
                      onChange={(e) => setForm((prev) => ({ ...prev, subcategory_id: e.target.value }))}
                      disabled={!availableSubcategories.length}
                      className="mt-1 w-full rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none disabled:bg-navy-50"
                    >
                      <option value="">
                        {availableSubcategories.length ? 'None' : 'No subcategories in this category'}
                      </option>
                      {availableSubcategories.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">Author Name</label>
                    <input
                      type="text"
                      value={form.author_name}
                      onChange={(e) => setForm((prev) => ({ ...prev, author_name: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">Tags</label>
                    <div className="mt-1 flex gap-2">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ',') {
                            e.preventDefault();
                            addTag();
                          }
                        }}
                        placeholder="Add tag & press Enter"
                        className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={addTag}
                        className="rounded-xl bg-navy-100 px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-navy-200"
                      >
                        Add
                      </button>
                    </div>
                    {form.tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {form.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full bg-lime-100 px-2.5 py-0.5 text-xs font-medium text-lime-800"
                          >
                            #{tag}
                            <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove ${tag}`}>
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-navy-100 bg-navy-50/60 px-3.5 py-2.5">
                    <span className="text-sm font-medium text-navy-800">Featured Post</span>
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(e) => setForm((prev) => ({ ...prev, is_featured: e.target.checked }))}
                      className="h-4 w-4 accent-lime-600"
                    />
                  </label>
                </>
              )}

              {activeTab === 'seo' && (
                <>
                  <div className="rounded-xl border border-navy-100 bg-navy-50/50 p-3.5">
                    <p className="text-[11px] font-semibold tracking-wider text-navy-500 uppercase">
                      Search Snippet Preview
                    </p>
                    <p className="mt-2 truncate text-xs text-lime-700">{seoPreviewUrl}</p>
                    <p className="mt-0.5 line-clamp-1 text-base font-medium text-sky-700">{seoPreviewTitle}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-navy-600">{seoPreviewDesc}</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-navy-700">Meta Title</label>
                      <span className="text-[11px] text-navy-400">{(form.seo_title || form.title).length}/60</span>
                    </div>
                    <input
                      type="text"
                      value={form.seo_title}
                      onChange={(e) => setForm((prev) => ({ ...prev, seo_title: e.target.value }))}
                      placeholder={form.title || 'Defaults to post title'}
                      className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-navy-700">Meta Description</label>
                      <span className="text-[11px] text-navy-400">{(form.seo_description || form.excerpt).length}/160</span>
                    </div>
                    <textarea
                      rows={3}
                      value={form.seo_description}
                      onChange={(e) => setForm((prev) => ({ ...prev, seo_description: e.target.value }))}
                      placeholder={form.excerpt || 'Defaults to post excerpt'}
                      className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">SEO Keywords</label>
                    <input
                      type="text"
                      value={form.seo_keywords}
                      onChange={(e) => setForm((prev) => ({ ...prev, seo_keywords: e.target.value }))}
                      placeholder="deep cleaning, home hygiene, tips"
                      className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">Canonical URL</label>
                    <input
                      type="url"
                      value={form.canonical_url}
                      onChange={(e) => setForm((prev) => ({ ...prev, canonical_url: e.target.value }))}
                      placeholder="https://cleandoro.com/blog/..."
                      className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">OG Image URL</label>
                    <input
                      type="text"
                      value={form.og_image}
                      onChange={(e) => setForm((prev) => ({ ...prev, og_image: e.target.value }))}
                      placeholder="/images/brand/og-default.jpg"
                      className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-navy-100 bg-navy-50/60 px-3.5 py-2.5">
                    <span className="text-sm font-medium text-navy-800">Noindex (hide from search)</span>
                    <input
                      type="checkbox"
                      checked={form.noindex}
                      onChange={(e) => setForm((prev) => ({ ...prev, noindex: e.target.checked }))}
                      className="h-4 w-4 accent-navy-900"
                    />
                  </label>
                </>
              )}

              {activeTab === 'media' && (
                <>
                  {form.featured_image ? (
                    <div className="relative overflow-hidden rounded-xl border border-navy-200">
                      <img
                        src={form.featured_image}
                        alt={form.featured_image_alt || 'Featured preview'}
                        className="aspect-[3/2] w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, featured_image: '' }))}
                        className="absolute top-2 right-2 rounded-full bg-navy-900/80 p-1.5 text-white hover:bg-navy-900"
                        aria-label="Remove featured image"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex aspect-[3/2] flex-col items-center justify-center rounded-xl border-2 border-dashed border-navy-200 bg-navy-50/60 text-center">
                      <ImagePlus className="h-7 w-7 text-navy-400" />
                      <p className="mt-2 text-xs text-navy-500">No featured image set</p>
                    </div>
                  )}

                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-lime-100 px-4 py-2.5 text-sm font-semibold text-lime-800 transition hover:bg-lime-200">
                    {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                    {uploadingImage ? 'Uploading…' : 'Upload Featured Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                      className="hidden"
                      onChange={handleFeaturedUpload}
                    />
                  </label>

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">Image URL</label>
                    <input
                      type="text"
                      value={form.featured_image}
                      onChange={(e) => setForm((prev) => ({ ...prev, featured_image: e.target.value }))}
                      placeholder="/uploads/blog/image.jpg or /images/blog/…"
                      className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-700">Image Alt Text</label>
                    <input
                      type="text"
                      value={form.featured_image_alt}
                      onChange={(e) => setForm((prev) => ({ ...prev, featured_image_alt: e.target.value }))}
                      placeholder="Describe the image for SEO & accessibility"
                      className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

