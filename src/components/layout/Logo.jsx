import { Link } from 'react-router-dom';
import business from '../../data/business.json';
import { cn } from '../../utils/cn';

export default function Logo({ className }) {
  return (
    <Link to="/" className={cn('inline-flex shrink-0 items-center', className)} aria-label={`${business.name} – home`}>
      <img src="/images/brand/logo.webp" alt={`${business.name} Cleaning Services logo`} width="720" height="306" className="h-12 w-auto sm:h-14 lg:h-[3.75rem]" />
    </Link>
  );
}
