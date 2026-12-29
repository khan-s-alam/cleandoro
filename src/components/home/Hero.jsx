import { ArrowRight, CircleCheck, Sparkles } from 'lucide-react';
import WhatsAppButton from '../ui/WhatsAppButton';
import Button from '../ui/Button';
import { WhatsAppIcon } from '../ui/BrandIcon';
import content from '../../data/content.json';
import { getLowestStartingPrice, getServices } from '../../services/catalog';
import { messages } from '../../services/whatsapp';
import { formatINR } from '../../utils/format';

export default function Hero() {
  const { hero } = content;
  const services = getServices();
  const featured = services.slice(0, 3);
  const lowest = getLowestStartingPrice();

  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 right-[-10%] h-[36rem] w-[36rem] rounded-full bg-lime-100/60 blur-3xl" />
        <div className="absolute top-1/2 -left-40 h-[28rem] w-[28rem] rounded-full bg-sky-100/60 blur-3xl" />
      </div>

      <div className="container-page grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
        <div className="animate-fade-up lg:col-span-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-lime-200 bg-lime-50 px-3.5 py-1.5 text-sm font-medium text-lime-800">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 className="mt-6 text-[2.6rem] leading-[1.05] font-extrabold sm:text-6xl lg:text-[4rem]">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-600 sm:text-xl">{hero.subtitle}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton message={messages.contact} size="lg">{hero.primaryCta}</WhatsAppButton>
            <Button to="/services" variant="secondary" size="lg">
              {hero.secondaryCta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[0.95rem] text-navy-700">
            {hero.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2">
                <CircleCheck className="h-5 w-5 text-lime-600" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual */}
        <div className="relative animate-fade-up [animation-delay:150ms] lg:col-span-6">
          <div className="grid grid-cols-5 grid-rows-2 gap-4">
            {featured[0] && (
              <img src={featured[0].image} alt={featured[0].imageAlt} width="600" height="400" fetchPriority="high" className="col-span-3 row-span-2 h-full min-h-72 w-full rounded-3xl object-cover shadow-lift sm:min-h-96" />
            )}
            {featured.slice(1).map((s) => (
              <img key={s.id} src={s.image} alt={s.imageAlt} width="600" height="400" className="col-span-2 h-full w-full rounded-3xl object-cover shadow-soft" />
            ))}
          </div>

          {/* Price chip */}
          <div className="absolute -top-6 left-4 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-lift sm:left-8">
            <p className="text-xs font-medium tracking-wide text-navy-500 uppercase">Services from</p>
            <p className="text-2xl font-bold text-navy-900">{formatINR(lowest)}</p>
          </div>

          {/* WhatsApp chat preview */}
          <div className="absolute right-2 -bottom-10 hidden max-w-[16rem] rounded-2xl border border-navy-100 bg-white p-4 shadow-lift sm:block lg:-right-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-white">
                <WhatsAppIcon className="h-4 w-4" />
              </span>
              Book in one message
            </div>
            <p className="mt-3 rounded-xl rounded-tl-sm bg-[#E7F8EE] px-3 py-2 text-[0.8rem] leading-snug text-navy-800">
              Hello CleanDoro, I am interested in your Deep Home Cleaning service…
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
