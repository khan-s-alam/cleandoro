import { cn } from '../../utils/cn';
import Reveal from './Reveal';

export default function SectionHeading({ eyebrow, title, description, align = 'center', as: Tag = 'h2', dark = false, className }) {
  return (
    <Reveal className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className={cn('eyebrow', align === 'center' && 'justify-center', dark && 'text-lime-400')}>{eyebrow}</p>}
      <Tag className={cn('mt-3 text-3xl leading-tight sm:text-4xl', dark && 'text-white')}>{title}</Tag>
      {description && <p className={cn('mt-4 text-lg leading-relaxed', dark ? 'text-navy-200' : 'text-navy-600')}>{description}</p>}
    </Reveal>
  );
}
