import Seo from '../components/seo/Seo';
import Hero from '../components/home/Hero';
import ServicesPreview from '../components/home/ServicesPreview';
import WhyChoose from '../components/home/WhyChoose';
import HowItWorks from '../components/home/HowItWorks';
import Testimonials from '../components/home/Testimonials';
import ServiceAreas from '../components/home/ServiceAreas';
import FaqSection from '../components/home/FaqSection';
import BlogPreview from '../components/home/BlogPreview';
import CtaBanner from '../components/ui/CtaBanner';
import faqs from '../data/faqs.json';
import { faqSchema, offerCatalogSchema, websiteSchema } from '../utils/seo';
import { getServices } from '../services/catalog';

export default function HomePage() {
  return (
    <>
      <Seo path="/" schema={[websiteSchema(), offerCatalogSchema(getServices()), faqSchema(faqs)]} />
      <Hero />
      <ServicesPreview />
      <WhyChoose />
      <HowItWorks />
      <Testimonials />
      <ServiceAreas />
      <FaqSection faqs={faqs} />
      <BlogPreview />
      <CtaBanner />
    </>
  );
}
