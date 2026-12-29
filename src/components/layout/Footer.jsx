import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import BrandIcon from '../ui/BrandIcon';
import WhatsAppButton from '../ui/WhatsAppButton';
import business from '../../data/business.json';
import site from '../../data/site.json';
import { getServices } from '../../services/catalog';
import { messages } from '../../services/whatsapp';

const socialLabels = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' };

export default function Footer() {
  const services = getServices();
  const year = new Date().getFullYear();
  const socials = Object.entries(business.social || {}).filter(([k, url]) => url && socialLabels[k]);
  const { address } = business;
  const addressLine = [address.street, address.locality, address.region, address.postalCode].filter(Boolean).join(', ');

  return (
    <footer className="bg-navy-950 text-navy-200">
      <div className="container-page grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Link to="/" className="inline-block rounded-2xl bg-white px-4 py-3" aria-label={`${business.name} – home`}>
            <img src="/images/brand/logo.webp" alt={`${business.name} logo`} width="720" height="306" loading="lazy" className="h-14 w-auto" />
          </Link>
          <p className="mt-6 max-w-sm leading-relaxed text-navy-300">{business.shortPitch}</p>
          <WhatsAppButton message={messages.default} className="mt-6">Chat on WhatsApp</WhatsAppButton>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-3">
              {socials.map(([key, url]) => (
                <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-navy-200 transition-colors hover:bg-white/10 hover:text-white">
                  <BrandIcon name={key} className="h-4.5 w-4.5" title={socialLabels[key]} />
                </a>
              ))}
            </div>
          )}
        </div>

        <nav aria-label="Services" className="lg:col-span-3">
          <h2 className="text-sm font-semibold tracking-wider text-white uppercase">Services</h2>
          <ul className="mt-5 space-y-3">
            {services.map((s) => (
              <li key={s.id}>
                <Link to={s.path} className="transition-colors hover:text-lime-400">{s.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company" className="lg:col-span-2">
          <h2 className="text-sm font-semibold tracking-wider text-white uppercase">Company</h2>
          <ul className="mt-5 space-y-3">
            {site.navigation.filter((n) => n.path !== '/').map((n) => (
              <li key={n.path}>
                <Link to={n.path} className="transition-colors hover:text-lime-400">{n.label}</Link>
              </li>
            ))}
            <li><Link to="/privacy-policy" className="transition-colors hover:text-lime-400">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions" className="transition-colors hover:text-lime-400">Terms &amp; Conditions</Link></li>
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="text-sm font-semibold tracking-wider text-white uppercase">Contact</h2>
          <address className="mt-5 space-y-4 not-italic">
            <p className="flex gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-lime-400" aria-hidden="true" />
              <a href={`tel:${business.phone.replace(/\s/g, '')}`} className="hover:text-white">{business.phone}</a>
            </p>
            <p className="flex gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-lime-400" aria-hidden="true" />
              <a href={`mailto:${business.email}`} className="break-all hover:text-white">{business.email}</a>
            </p>
            {addressLine && (
              <p className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-lime-400" aria-hidden="true" />
                <span>{addressLine}</span>
              </p>
            )}
            <p className="flex gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-lime-400" aria-hidden="true" />
              <span>{business.openingHours.label}</span>
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-navy-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {business.legalName}. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Created by</span>
            <a
              href="https://github.com/khan-s-alam"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-navy-200 transition-colors hover:text-lime-400"
            >
              Khan S. Alam (GitHub)
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:info@e-next.in"
              className="font-medium text-navy-200 transition-colors hover:text-lime-400"
            >
              info@e-next.in
            </a>
          </p>
          <p>Bookings and enquiries via WhatsApp only. No online payments.</p>
        </div>
      </div>
    </footer>
  );
}
