import Seo from '../components/seo/Seo';
import PageHeader from '../components/ui/PageHeader';
import BlogCard from '../components/blog/BlogCard';
import CtaBanner from '../components/ui/CtaBanner';
import { getPosts } from '../services/blog';
import { blogSchema, breadcrumbSchema } from '../utils/seo';

const crumbs = [
  { label: 'Home', path: '/' },
  { label: 'Blog', path: '/blog' },
];

export default function BlogPage() {
  const posts = getPosts();
  const [featured, ...rest] = posts;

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
          {posts.length === 0 && <p className="text-center text-navy-600">New articles are coming soon.</p>}
          {featured && <BlogCard post={featured} featured />}
          {rest.length > 0 && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p, i) => <BlogCard key={p.slug} post={p} delay={(i % 3) * 80} />)}
            </div>
          )}
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
