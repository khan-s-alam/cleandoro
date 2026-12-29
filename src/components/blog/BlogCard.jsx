import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

export default function BlogCard({ post, delay = 0, featured = false }) {
  return (
    <Reveal
      as="article"
      delay={delay}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift',
        featured && 'lg:flex-row',
      )}
    >
      <div className={cn('aspect-[3/2] overflow-hidden bg-navy-50', featured && 'lg:aspect-auto lg:w-1/2')}>
        <img
          src={post.image}
          alt={post.imageAlt}
          width="600"
          height="400"
          loading={featured ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className={cn('flex flex-1 flex-col p-6', featured && 'lg:justify-center lg:p-10')}>
        <p className="text-xs font-semibold tracking-wider text-lime-700 uppercase">
          {post.category}
          {post.subcategory ? ` · ${post.subcategory}` : ''}
        </p>
        <h3 className={cn('mt-2 leading-snug', featured ? 'text-2xl sm:text-3xl' : 'text-xl')}>
          <Link to={post.path} className="after:absolute after:inset-0 hover:text-sky-600">{post.title}</Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-[0.95rem] leading-relaxed text-navy-600">{post.description}</p>
        <p className="mt-auto pt-5 text-sm text-navy-500">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true"> · </span>
          {post.readingTime} min read
        </p>
      </div>
    </Reveal>
  );
}
