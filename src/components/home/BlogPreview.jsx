import { ArrowRight } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import BlogCard from '../blog/BlogCard';
import Button from '../ui/Button';
import { getPosts } from '../../services/blog';

export default function BlogPreview() {
  const posts = getPosts().slice(0, 3);
  if (!posts.length) return null;
  return (
    <section className="section bg-navy-50/50">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading align="left" eyebrow="Cleaning tips" title="From the CleanDoro blog" />
          <Button to="/blog" variant="secondary">
            All articles <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {posts.map((p, i) => <BlogCard key={p.slug} post={p} delay={i * 80} />)}
        </div>
      </div>
    </section>
  );
}
