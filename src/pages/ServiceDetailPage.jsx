import { useParams } from 'react-router-dom';
import { CalendarClock, Check, Clock, ShieldCheck, Users } from 'lucide-react';
import Seo from '../components/seo/Seo';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import WhatsAppButton from '../components/ui/WhatsAppButton';
import Reveal from '../components/ui/Reveal';
import FaqList from '../components/ui/FaqList';
import ServiceCard from '../components/services/ServiceCard';
import CtaBanner from '../components/ui/CtaBanner';
import NotFoundPage from './NotFoundPage';
import content from '../data/content.json';
import Icon from '../components/ui/Icon';
import { getRelatedServices, getServiceBySlug } from '../services/catalog';
import { serviceMessage } from '../services/whatsapp';
import { formatINR } from '../utils/format';
import { breadcrumbSchema, faqSchema, serviceSchema } from '../utils/seo';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const service = getServiceBySlug(slug);
  if (!service) return <NotFoundPage />;

  const message = serviceMessage(service.name, service.whatsappMessage);
  const related = getRelatedServices(service.slug);
  const crumbs = [
    { label: 'Home', path: '/' },
    { label: 'Services', path: '/services' },
    { label: service.name, path: service.path },
  ];

  return (
    <>
      <Seo
        title={`${service.name} Services – From ${formatINR(service.startingPrice)}`}
        description={`${service.shortDescription} Starting from ${formatINR(service.startingPrice)}. Book ${service.name.toLowerCase()} on WhatsApp.`}
        path={service.path}
        image={service.image.endsWith('.svg') ? undefined : service.image}
        schema={[serviceSchema(service), breadcrumbSchema(crumbs), faqSchema(service.faqs)]}
      />

      <section className="relative overflow-hidden border-b border-navy-100 bg-navy-50/60">
        <div className="container-page grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-up">
            <Breadcrumbs items={crumbs} />
            <span className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lime-700 shadow-soft">
              <Icon name={service.icon} className="h-7 w-7" />
            </span>
            <h1 className="mt-5 text-4xl leading-[1.1] sm:text-5xl">{service.name}</h1>
            <p className="mt-5 text-lg leading-relaxed text-navy-600">{service.shortDescription}</p>
            <div className="mt-7 flex flex-wrap items-end gap-x-8 gap-y-4">
              <div>
                <p className="text-sm font-medium text-navy-500">Starting from</p>
                <p className="text-4xl font-extrabold text-navy-900">
                  {formatINR(service.startingPrice)}
                  {service.priceUnit && <span className="ml-1.5 text-base font-medium text-navy-500">{service.priceUnit}</span>}
                </p>
              </div>
              {service.duration && (
                <p className="flex items-center gap-2 pb-1.5 text-navy-700">
                  <Clock className="h-5 w-5 text-lime-600" aria-hidden="true" /> {service.duration}
                </p>
              )}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <WhatsAppButton message={message} size="lg">Enquire on WhatsApp</WhatsAppButton>
            </div>
          </div>
          <div className="animate-fade-up [animation-delay:120ms]">
            <img src={service.image} alt={service.imageAlt} width="1200" height="800" fetchPriority="high" className="aspect-[3/2] w-full rounded-3xl object-cover shadow-lift" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            <Reveal>
              <h2 className="text-3xl">About this service</h2>
              <p className="mt-4 text-lg leading-relaxed text-navy-700">{service.overview}</p>
            </Reveal>

            {service.includes.length > 0 && (
              <Reveal>
                <h2 className="text-3xl">What's included</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {service.includes.map((item) => (
                    <li key={item} className="flex gap-3 rounded-xl border border-navy-100 bg-white p-4">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime-100 text-lime-700">
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-navy-800">{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            {service.variants.length > 0 && (
              <Reveal>
                <h2 className="text-3xl">Pricing</h2>
                <div className="mt-6 overflow-hidden rounded-2xl border border-navy-100">
                  <table className="w-full text-left">
                    <caption className="sr-only">{service.name} prices</caption>
                    <thead className="bg-navy-50 text-sm text-navy-700">
                      <tr><th scope="col" className="px-5 py-3 font-semibold">Option</th><th scope="col" className="px-5 py-3 text-right font-semibold">Starting price</th></tr>
                    </thead>
                    <tbody>
                      {service.variants.map((v) => (
                        <tr key={v.label} className="border-t border-navy-100">
                          <td className="px-5 py-4 text-navy-800">{v.label}</td>
                          <td className="px-5 py-4 text-right font-semibold text-navy-900">{formatINR(v.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-sm text-navy-500">{content.pricingNotes[1]}</p>
              </Reveal>
            )}

            {service.faqs.length > 0 && (
              <Reveal>
                <h2 className="text-3xl">Questions about {service.name.toLowerCase()}</h2>
                <div className="mt-6"><FaqList faqs={service.faqs} /></div>
              </Reveal>
            )}
          </div>

          {/* Sticky enquiry card */}
          <aside className="lg:col-span-4">
            <div className="card space-y-6 p-7 lg:sticky lg:top-28">
              <h2 className="text-xl">Book {service.name}</h2>
              <p className="text-navy-600">Send us a WhatsApp message with your home size or a few photos. We will confirm the exact price and an available slot.</p>
              {service.idealFor.length > 0 && (
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-navy-900"><Users className="h-4 w-4 text-lime-600" aria-hidden="true" /> Ideal for</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {service.idealFor.map((t) => <li key={t} className="rounded-full bg-navy-50 px-3 py-1 text-sm text-navy-700">{t}</li>)}
                  </ul>
                </div>
              )}
              <ul className="space-y-2 text-sm text-navy-700">
                <li className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-lime-600" aria-hidden="true" /> Products & equipment included</li>
                <li className="flex gap-2"><CalendarClock className="h-4 w-4 shrink-0 text-lime-600" aria-hidden="true" /> Flexible slots, including weekends</li>
              </ul>
              <WhatsAppButton message={message} fullWidth size="lg">Enquire on WhatsApp</WhatsAppButton>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-navy-50/50">
          <div className="container-page">
            <h2 className="text-3xl">Other services you may need</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s, i) => <ServiceCard key={s.id} service={s} delay={i * 80} />)}
            </div>
          </div>
        </section>
      )}
      <div className="pt-16 sm:pt-20 lg:pt-24" />
      <CtaBanner message={message} title={`Book ${service.name.toLowerCase()} today`} />
    </>
  );
}
