import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Clock, Loader2, UserRound } from 'lucide-react';
import Seo from '../components/seo/Seo';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import BlogCard from '../components/blog/BlogCard';
import WhatsAppButton from '../components/ui/WhatsAppButton';
import CtaBanner from '../components/ui/CtaBanner';
import NotFoundPage from './NotFoundPage';
import { fetchBlogPostBySlug, getPostBySlug, getRelatedPosts } from '../services/blog';
import { getServices } from '../services/catalog';
import { messages } from '../services/whatsapp';
import { formatDate } from '../utils/format';
import { blogPostingSchema, breadcrumbSchema } from '../utils/seo';

export default function BlogPostPage() {
  const { slug } = useParams();
  const initialStatic = getPostBySlug(slug);
  const [post, setPost] = useState(initialStatic);
  const [related, setRelated] = useState(() => (initialStatic ? getRelatedPosts(initialStatic) : []));
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    fetchBlogPostBySlug(slug)
      .then((res) => {
        setPost(res.post);
        setRelated(res.related || []);
      })
      .catch((err) => {
        if (err.status === 404) {
          setPost(null);
          setNotFound(true);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading && !post) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-navy-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-lime-600" />
        Loading article…
      </div>
    );
  }

  if (notFound || !post) return <NotFoundPage />;

  const services = getServices().slice(0, 5);
  const toc = (post.headings || []).filter((h) => h.depth === 2);
  const crumbs = [
    { label: 'Home', path: '/' },
    { label: 'Blog', path: '/blog' },
    { label: post.title, path: post.path },
  ];

  const seoImage = post.seo?.ogImage || (post.image && !post.image.endsWith('.svg') ? post.image : undefined);

  return (
    <>
      <Seo
        title={post.seo?.title || post.title}
        description={post.seo?.description || post.description}
        path={post.seo?.canonicalUrl || post.path}
        type="article"
        noindex={Boolean(post.seo?.noindex)}
        image={seoImage}
        publishedTime={post.date}
        modifiedTime={post.updated}
        schema={[blogPostingSchema(post), breadcrumbSchema(crumbs)]}
      />

      <article>
        <header className="border-b border-navy-100 bg-navy-50/60">
          <div className="container-page max-w-6xl py-12 sm:py-16">
            <Breadcrumbs items={crumbs} />
            <div className="mt-8 max-w-3xl animate-fade-up">
              <p className="text-sm font-semibold tracking-wider text-lime-700 uppercase">
                {post.category}
                {post.subcategory ? ` › ${post.subcategory}` : ''}
              </p>
              <h1 className="mt-3 text-4xl leading-[1.12] sm:text-5xl">{post.title}</h1>
              <p className="mt-5 text-lg leading-relaxed text-navy-600">{post.description}</p>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-600">
                <span className="flex items-center gap-2"><UserRound className="h-4 w-4" aria-hidden="true" /> {post.author}</span>
                <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" aria-hidden="true" /> <time dateTime={post.date}>{formatDate(post.date)}</time></span>
                <span className="flex items-center gap-2"><Clock className="h-4 w-4" aria-hidden="true" /> {post.readingTime} min read</span>
              </div>
            </div>
          </div>
        </header>

        {post.image && (
          <div className="container-page max-w-6xl">
            <img src={post.image} alt={post.imageAlt} width="1200" height="800" fetchPriority="high" className="mt-10 aspect-[2/1] w-full rounded-3xl object-cover shadow-soft" />
          </div>
        )}

        <div className="container-page grid max-w-6xl gap-12 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-8">
            <div className="prose-content" dangerouslySetInnerHTML={{ __html: post.html }} />
            {post.tags?.length > 0 && (
              <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
                {post.tags.map((t) => <li key={t} className="rounded-full bg-navy-50 px-3 py-1 text-sm text-navy-600">#{t}</li>)}
              </ul>
            )}
            <div className="mt-10 flex flex-col items-start gap-5 rounded-2xl bg-lime-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="text-lg font-bold text-navy-900">Prefer to leave it to the professionals?</p>
                <p className="mt-1 text-navy-700">CleanDoro can take care of it for you. Get a quote on WhatsApp.</p>
              </div>
              <WhatsAppButton message={messages.contact}>Book a clean</WhatsAppButton>
            </div>
            <Link to="/blog" className="mt-10 inline-flex items-center gap-2 font-semibold text-sky-600 hover:text-sky-500">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all articles
            </Link>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-28">
              {toc.length > 1 && (
                <nav aria-label="Table of contents" className="card p-6">
                  <p className="text-sm font-semibold tracking-wider text-navy-900 uppercase">In this article</p>
                  <ol className="mt-4 space-y-2.5 text-[0.95rem]">
                    {toc.map((h) => (
                      <li key={h.id}><a href={`#${h.id}`} className="text-navy-600 hover:text-sky-600">{h.text}</a></li>
                    ))}
                  </ol>
                </nav>
              )}
              <div className="card p-6">
                <p className="text-sm font-semibold tracking-wider text-navy-900 uppercase">Our services</p>
                <ul className="mt-4 space-y-2.5 text-[0.95rem]">
                  {services.map((s) => (
                    <li key={s.id}><Link to={s.path} className="text-navy-600 hover:text-sky-600">{s.name}</Link></li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section bg-navy-50/50" aria-labelledby="related-heading">
          <div className="container-page">
            <h2 id="related-heading" className="text-3xl">Related articles</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {related.map((p, i) => <BlogCard key={p.slug} post={p} delay={i * 80} />)}
            </div>
          </div>
        </section>
      )}
      <div className="pt-16 sm:pt-20 lg:pt-24" />
      <CtaBanner />
    </>
  );
}
