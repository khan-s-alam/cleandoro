import Seo from '../components/seo/Seo';
import PageHeader from '../components/ui/PageHeader';
import ServiceCard from '../components/services/ServiceCard';
import WhatsAppButton from '../components/ui/WhatsAppButton';
import HowItWorks from '../components/home/HowItWorks';
import CtaBanner from '../components/ui/CtaBanner';
import { getServices } from '../services/catalog';
import { messages } from '../services/whatsapp';
import { breadcrumbSchema, offerCatalogSchema } from '../utils/seo';

const crumbs = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
];

export default function ServicesPage() {
  const services = getServices();
  return (
    <>
      <Seo
        title="Cleaning Services"
        description="Explore CleanDoro's home cleaning, deep cleaning, bathroom, kitchen, sofa, office, full house and water tank cleaning services with transparent starting prices."
        path="/services"
        schema={[breadcrumbSchema(crumbs), offerCatalogSchema(services)]}
      />
      <PageHeader
        eyebrow="Our services"
        title="Cleaning services for homes and workplaces"
        description="Every service follows a detailed checklist and includes professional products and equipment. Tap any WhatsApp button to get an exact quote."
        breadcrumbs={crumbs}
      >
        <WhatsAppButton message={messages.default} size="lg">Ask for a recommendation</WhatsAppButton>
      </PageHeader>

      <section className="section">
        <div className="container-page grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {services.map((s, i) => (
            <ServiceCard key={s.id} service={s} delay={(i % 4) * 80} headingLevel="h2" />
          ))}
        </div>
      </section>

      <HowItWorks />
      <div className="pt-16 sm:pt-20 lg:pt-24" />
      <CtaBanner title="Need something custom?" text="Moving out, post-construction, a single room or a large office? Describe your requirement on WhatsApp and we will tailor a quote." buttonLabel="Request a custom quote" />
    </>
  );
}
