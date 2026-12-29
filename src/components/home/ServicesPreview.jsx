import { ArrowRight } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import ServiceCard from '../services/ServiceCard';
import Button from '../ui/Button';
import { getServices } from '../../services/catalog';

export default function ServicesPreview() {
  const services = getServices();
  return (
    <section id="services" className="section bg-navy-50/50">
      <div className="container-page">
        <SectionHeading
          eyebrow="Our services"
          title="Professional cleaning for every corner"
          description="From a quick weekly refresh to a complete top-to-bottom reset, choose the service that fits your space. Every price below starts from a clear, published rate."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {services.map((s, i) => (
            <ServiceCard key={s.id} service={s} delay={(i % 4) * 80} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Button to="/pricing" variant="secondary">
            Compare all prices <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
