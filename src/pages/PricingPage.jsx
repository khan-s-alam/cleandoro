import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import Seo from '../components/seo/Seo';
import PageHeader from '../components/ui/PageHeader';
import Reveal from '../components/ui/Reveal';
import WhatsAppButton from '../components/ui/WhatsAppButton';
import Icon from '../components/ui/Icon';
import FaqSection from '../components/home/FaqSection';
import CtaBanner from '../components/ui/CtaBanner';
import content from '../data/content.json';
import faqs from '../data/faqs.json';
import { getServices } from '../services/catalog';
import { messages, serviceMessage } from '../services/whatsapp';
import { formatINR } from '../utils/format';
import { cn } from '../utils/cn';
import { breadcrumbSchema, offerCatalogSchema } from '../utils/seo';

const crumbs = [
  { label: 'Home', path: '/' },
  { label: 'Pricing', path: '/pricing' },
];

export default function PricingPage() {
  const services = getServices();
  const pricingFaqs = faqs.filter((f) => /price|pay/i.test(f.question));

  return (
    <>
      <Seo
        title="Pricing"
        description="Transparent starting prices in ₹ for CleanDoro home cleaning, deep cleaning, bathroom, kitchen, sofa, office and water tank cleaning. Get an exact quote on WhatsApp."
        path="/pricing"
        schema={[breadcrumbSchema(crumbs), offerCatalogSchema(services)]}
      />
      <PageHeader
        eyebrow="Pricing"
        title="Simple, transparent pricing"
        description="Clear starting prices for every service. Share your requirement on WhatsApp and we will confirm the exact price before we visit."
        breadcrumbs={crumbs}
      >
        <WhatsAppButton message={messages.pricing} size="lg">Get an exact quote</WhatsAppButton>
      </PageHeader>

      <section className="section">
        <div className="container-page">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((s, i) => (
              <Reveal
                as="article"
                key={s.id}
                delay={(i % 3) * 80}
                className={cn(
                  'relative flex flex-col rounded-2xl border bg-white p-7 shadow-soft',
                  s.isPopular ? 'border-lime-400 ring-1 ring-lime-400' : 'border-navy-100',
                )}
              >
                {s.isPopular && (
                  <span className="absolute -top-3 left-7 rounded-full bg-lime-500 px-3 py-1 text-xs font-bold text-navy-950">Most popular</span>
                )}
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <h2 className="text-xl">{s.name}</h2>
                </div>
                <p className="mt-4 text-navy-600">{s.description}</p>
                <p className="mt-6 text-sm font-medium text-navy-500">Starting from</p>
                <p className="text-4xl font-extrabold text-navy-900">{formatINR(s.startingPrice)}</p>
                {s.priceUnit && <p className="mt-1 text-sm text-navy-500">{s.priceUnit}</p>}

                {s.variants.length > 0 && (
                  <dl className="mt-6 divide-y divide-navy-100 rounded-xl bg-navy-50/60 px-4">
                    {s.variants.map((v) => (
                      <div key={v.label} className="flex items-center justify-between py-3 text-[0.95rem]">
                        <dt className="text-navy-700">{v.label}</dt>
                        <dd className="font-semibold text-navy-900">{formatINR(v.price)}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="mt-auto space-y-3 pt-7">
                  <WhatsAppButton message={serviceMessage(s.name, s.whatsappMessage)} fullWidth ariaLabel={`Get a quote for ${s.name} on WhatsApp`}>
                    Get a quote
                  </WhatsAppButton>
                  <Link to={s.path} className="flex items-center justify-center gap-1 text-sm font-semibold text-sky-600 hover:text-sky-500">
                    What's included <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-12 rounded-2xl border border-sky-100 bg-sky-50/70 p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg"><Info className="h-5 w-5 text-sky-600" aria-hidden="true" /> Good to know</h2>
            <ul className="mt-4 space-y-2 text-navy-700">
              {content.pricingNotes.map((n) => (
                <li key={n} className="flex gap-3"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />{n}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <FaqSection faqs={pricingFaqs.length ? pricingFaqs : faqs.slice(0, 4)} title="Pricing questions" />
      <CtaBanner message={messages.pricing} title="Want an exact price for your home?" text="Send your home size or a few photos on WhatsApp. We will reply with a clear, all-inclusive quote." buttonLabel="Get my quote" />
    </>
  );
}
