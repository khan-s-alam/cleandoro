import { Info, Quote, Star } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import testimonials from '../../data/testimonials.json';

export default function Testimonials() {
  const items = testimonials.items;
  if (!items.length) return null;
  const hasSamples = items.some((t) => t.isSample);

  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow="Customer reviews" title="What our customers say" />
        {hasSamples && (
          <p className="mx-auto mt-6 flex max-w-xl items-start justify-center gap-2 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>The reviews below are sample placeholders. Genuine customer reviews will be published here soon.</span>
          </p>
        )}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((t, i) => (
            <Reveal as="figure" key={t.id} delay={i * 80} className="card relative flex flex-col p-7">
              {t.isSample && (
                <span className="absolute top-5 right-5 rounded-full bg-navy-50 px-2.5 py-1 text-[0.7rem] font-semibold tracking-wide text-navy-500 uppercase">
                  Sample
                </span>
              )}
              <Quote className="h-8 w-8 text-lime-400" aria-hidden="true" />
              <div className="mt-4 flex gap-0.5" aria-label={`${t.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className={idx < t.rating ? 'h-4 w-4 fill-amber-400 text-amber-400' : 'h-4 w-4 text-navy-200'} aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 leading-relaxed text-navy-700">“{t.quote}”</blockquote>
              <figcaption className="mt-6 border-t border-navy-100 pt-4">
                <p className="font-semibold text-navy-900">{t.name}</p>
                <p className="text-sm text-navy-500">{t.service} · {t.location}</p>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
