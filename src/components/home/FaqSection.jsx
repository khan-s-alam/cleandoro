import SectionHeading from '../ui/SectionHeading';
import FaqList from '../ui/FaqList';
import Reveal from '../ui/Reveal';
import WhatsAppButton from '../ui/WhatsAppButton';
import { messages } from '../../services/whatsapp';

export default function FaqSection({ faqs, title = 'Frequently asked questions' }) {
  return (
    <section className="section">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading align="left" eyebrow="FAQ" title={title} description="Can't find your answer? Message us and we will reply quickly." />
          <Reveal className="mt-8">
            <WhatsAppButton message={messages.default} variant="outline">Ask a question</WhatsAppButton>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-8">
          <FaqList faqs={faqs} />
        </Reveal>
      </div>
    </section>
  );
}
