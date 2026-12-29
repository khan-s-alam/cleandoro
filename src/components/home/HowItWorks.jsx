import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Icon from '../ui/Icon';
import WhatsAppButton from '../ui/WhatsAppButton';
import content from '../../data/content.json';
import { messages } from '../../services/whatsapp';

export default function HowItWorks() {
  return (
    <section className="section bg-navy-900 text-white">
      <div className="container-page">
        <SectionHeading
          eyebrow="How it works"
          dark
          title="Booked in minutes, cleaned in hours"
          description="No forms, no apps, no waiting. Everything happens in one simple WhatsApp conversation."
        />
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {content.howItWorks.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 90} className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime-500 text-navy-950">
                  <Icon name={step.icon} className="h-6 w-6" />
                </span>
                <span className="text-4xl font-extrabold text-white/10">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-lg text-white">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-navy-200">{step.text}</p>
            </Reveal>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <WhatsAppButton message={messages.contact} size="lg" variant="light">Start on WhatsApp</WhatsAppButton>
        </div>
      </div>
    </section>
  );
}
