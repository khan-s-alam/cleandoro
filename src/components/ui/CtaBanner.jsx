import WhatsAppButton from './WhatsAppButton';
import Reveal from './Reveal';
import { messages } from '../../services/whatsapp';
import business from '../../data/business.json';

export default function CtaBanner({
  title = 'Ready for a cleaner, fresher space?',
  text = 'Tell us what you need on WhatsApp. We will confirm the price and a convenient time slot, usually within minutes.',
  message = messages.contact,
  buttonLabel = 'Book on WhatsApp',
}) {
  return (
    <section className="section pt-0">
      <div className="container-page">
        <Reveal className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-12 sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-lime-500/20 blur-2xl" />
          <div aria-hidden="true" className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-500/20 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-3xl text-white sm:text-4xl">{title}</h2>
              <p className="mt-4 text-lg text-navy-200">{text}</p>
              <p className="mt-3 text-sm text-navy-300">{business.openingHours.label}</p>
            </div>
            <WhatsAppButton message={message} size="lg" variant="light">{buttonLabel}</WhatsAppButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
