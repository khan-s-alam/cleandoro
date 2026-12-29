import { WhatsAppIcon } from './BrandIcon';
import { buildWhatsAppLink } from '../../services/whatsapp';
import { cn } from '../../utils/cn';

const variants = {
  solid: 'bg-whatsapp text-white hover:bg-whatsapp-dark shadow-[0_8px_20px_-8px_rgb(18_140_62/0.6)]',
  outline: 'border border-whatsapp/30 bg-white text-whatsapp-dark hover:border-whatsapp hover:bg-whatsapp/5',
  light: 'bg-white text-navy-900 hover:bg-lime-50',
};
const sizes = {
  sm: 'h-10 px-4 text-sm gap-2',
  md: 'h-12 px-5 text-[0.95rem] gap-2.5',
  lg: 'h-14 px-7 text-base gap-3',
};

/**
 * Opens WhatsApp with a pre-filled, URL-encoded message.
 * Works on mobile (WhatsApp app) and desktop (WhatsApp Web / Desktop app).
 */
export default function WhatsAppButton({
  message,
  children = 'Enquire on WhatsApp',
  variant = 'solid',
  size = 'md',
  className,
  ariaLabel,
  fullWidth = false,
}) {
  return (
    <a
      href={buildWhatsAppLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98]',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
    >
      <WhatsAppIcon className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
      <span>{children}</span>
    </a>
  );
}
