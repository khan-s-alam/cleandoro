import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import WhatsAppButton from '../ui/WhatsAppButton';
import Reveal from '../ui/Reveal';
import { formatINR } from '../../utils/format';
import { serviceMessage } from '../../services/whatsapp';

export default function ServiceCard({ service, delay = 0, headingLevel = 'h3' }) {
  const Heading = headingLevel;
  return (
    <Reveal as="article" delay={delay} className="group flex flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link to={service.path} className="relative block aspect-[3/2] overflow-hidden bg-navy-50" tabIndex={-1} aria-hidden="true">
        <img
          src={service.image}
          alt={service.imageAlt}
          width="600"
          height="400"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {service.isPopular && (
          <span className="absolute top-4 left-4 rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white">Most popular</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <Heading className="text-xl">
            <Link to={service.path} className="transition-colors hover:text-sky-600">{service.name}</Link>
          </Heading>
        </div>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-navy-600">{service.shortDescription}</p>
        {service.includes.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm text-navy-700">
            {service.includes.slice(0, 3).map((item) => (
              <li key={item} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-lime-600" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-6">
          <div className="flex items-end justify-between border-t border-navy-100 pt-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-navy-500 uppercase">Starting from</p>
              <p className="mt-0.5 text-2xl font-bold text-navy-900">{formatINR(service.startingPrice)}</p>
              {service.priceUnit && <p className="text-sm text-navy-500">{service.priceUnit}</p>}
            </div>
            <Link to={service.path} className="inline-flex shrink-0 items-center gap-1 pb-1 text-sm font-semibold text-sky-600 hover:text-sky-500">
              Details <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">about {service.name}</span>
            </Link>
          </div>
          <WhatsAppButton
            message={serviceMessage(service.name, service.whatsappMessage)}
            fullWidth
            className="mt-5"
            ariaLabel={`Enquire about ${service.name} on WhatsApp`}
          >
            Enquire on WhatsApp
          </WhatsAppButton>
        </div>
      </div>
    </Reveal>
  );
}
