import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import WhatsAppButton from '../ui/WhatsAppButton';
import site from '../../data/site.json';
import business from '../../data/business.json';
import { messages } from '../../services/whatsapp';
import { cn } from '../../utils/cn';

const linkClass = ({ isActive }) =>
  cn(
    'relative rounded-full px-3.5 py-2 text-[0.95rem] font-medium transition-colors',
    isActive ? 'text-navy-900' : 'text-navy-600 hover:text-navy-900',
  );

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow duration-300',
        scrolled ? 'border-navy-100 shadow-[0_6px_24px_-16px_rgb(20_44_70/0.25)]' : 'border-transparent',
      )}
    >
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-6 sm:h-20">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {site.navigation.map((item) => (
              <li key={item.path}>
                <NavLink to={item.path} end={item.path === '/'} className={linkClass}>
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {isActive && <span className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-lime-500" />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden min-[400px]:block">
            <WhatsAppButton message={messages.default} size="sm">WhatsApp Us</WhatsAppButton>
          </div>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-navy-900 hover:bg-navy-50 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          'fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto bg-white transition-all duration-300 sm:top-20 lg:hidden',
          open ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        <nav aria-label="Mobile" className="container-page py-6">
          <ul className="divide-y divide-navy-100">
            {site.navigation.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    cn('flex items-center justify-between py-4 text-lg font-semibold', isActive ? 'text-lime-700' : 'text-navy-900')
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <WhatsAppButton message={messages.default} size="lg" fullWidth className="mt-8">
            Chat on WhatsApp
          </WhatsAppButton>
          <p className="mt-4 text-center text-sm text-navy-500">{business.openingHours.label}</p>
        </nav>
      </div>
    </header>
  );
}
