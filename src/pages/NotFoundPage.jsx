import { ArrowRight, SearchX } from 'lucide-react';
import Seo from '../components/seo/Seo';
import Button from '../components/ui/Button';
import WhatsAppButton from '../components/ui/WhatsAppButton';
import { messages } from '../services/whatsapp';

export default function NotFoundPage() {
  return (
    <>
      <Seo title="Page not found" description="The page you are looking for could not be found." path="/404" noindex />
      <section className="section">
        <div className="container-page max-w-xl py-10 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lime-50 text-lime-700">
            <SearchX className="h-8 w-8" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-4xl">This page is missing</h1>
          <p className="mt-4 text-lg text-navy-600">The page may have moved or no longer exists. Try our services or reach us on WhatsApp.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button to="/services">View services <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
            <WhatsAppButton message={messages.default} variant="outline">Chat on WhatsApp</WhatsAppButton>
          </div>
        </div>
      </section>
    </>
  );
}
