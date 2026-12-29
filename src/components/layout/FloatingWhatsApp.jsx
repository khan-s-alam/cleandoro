import { WhatsAppIcon } from '../ui/BrandIcon';
import { buildWhatsAppLink, floatingButton, messages } from '../../services/whatsapp';

/** Fixed WhatsApp button shown on every page (configurable in whatsapp.json). */
export default function FloatingWhatsApp() {
  if (!floatingButton.enabled) return null;
  return (
    <a
      href={buildWhatsAppLink(messages.floating)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={floatingButton.label}
      className="group fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_10px_30px_-6px_rgb(18_140_62/0.55)] transition-all duration-300 hover:scale-105 sm:right-6 sm:bottom-6"
      style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
    >
      <span aria-hidden="true" className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366] opacity-25 [animation-duration:2.5s] [animation-iteration-count:3]" />
      <WhatsAppIcon className="h-7 w-7" />
      <span className="hidden pr-1 text-sm font-semibold text-white md:group-hover:inline">{floatingButton.label}</span>
    </a>
  );
}
