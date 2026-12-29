import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import Seo from '../components/seo/Seo';
import PageHeader from '../components/ui/PageHeader';
import Reveal from '../components/ui/Reveal';
import WhatsAppButton from '../components/ui/WhatsAppButton';
import { WhatsAppIcon } from '../components/ui/BrandIcon';
import FaqSection from '../components/home/FaqSection';
import business from '../data/business.json';
import faqs from '../data/faqs.json';
import { getServices } from '../services/catalog';
import { buildEnquiryMessage, buildWhatsAppLink, messages } from '../services/whatsapp';
import { breadcrumbSchema } from '../utils/seo';

const crumbs = [
  { label: 'Home', path: '/' },
  { label: 'Contact Us', path: '/contact' },
];

const inputClass =
  'mt-2 block w-full rounded-xl border border-navy-200 bg-white px-4 py-3 text-navy-900 placeholder:text-navy-400 transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none';

/**
 * Quick enquiry: builds a WhatsApp message from the form fields and opens
 * WhatsApp. Nothing is sent to or stored on any server.
 */
function EnquiryForm() {
  const services = getServices();
  const [form, setForm] = useState({ name: '', service: '', area: '', date: '', details: '' });
  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    window.open(buildWhatsAppLink(buildEnquiryMessage(form)), '_blank', 'noopener,noreferrer');
  };

  return (
    <form onSubmit={onSubmit} className="card p-6 sm:p-8" aria-labelledby="enquiry-heading">
      <h2 id="enquiry-heading" className="text-2xl">Quick WhatsApp enquiry</h2>
      <p className="mt-2 text-navy-600">Fill in what you know. We will open WhatsApp with your message ready to send.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-navy-800">
          Your name
          <input name="name" value={form.name} onChange={update} autoComplete="name" className={inputClass} placeholder="Your name" />
        </label>
        <label className="block text-sm font-medium text-navy-800">
          Service
          <select name="service" value={form.service} onChange={update} className={inputClass}>
            <option value="">Select a service</option>
            {services.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            <option value="Not sure / Other">Not sure / Other</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-navy-800">
          Area / Locality
          <input name="area" value={form.area} onChange={update} autoComplete="address-level2" className={inputClass} placeholder="e.g. City Centre" />
        </label>
        <label className="block text-sm font-medium text-navy-800">
          Preferred date
          <input type="date" name="date" value={form.date} onChange={update} className={inputClass} />
        </label>
        <label className="block text-sm font-medium text-navy-800 sm:col-span-2">
          Details (optional)
          <textarea name="details" value={form.details} onChange={update} rows={3} className={inputClass} placeholder="Home size (e.g. 2 BHK), special requirements…" />
        </label>
      </div>
      <button type="submit" className="mt-6 inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-whatsapp px-7 font-semibold text-white transition-colors hover:bg-whatsapp-dark">
        <WhatsAppIcon className="h-5 w-5" />
        Continue on WhatsApp
        <Send className="h-4 w-4" aria-hidden="true" />
      </button>
      <p className="mt-3 text-center text-xs text-navy-500">Your details are not stored on this website. They are only added to your WhatsApp message.</p>
    </form>
  );
}

export default function ContactPage() {
  const { address } = business;
  const addressLine = [address.street, address.locality, address.region, address.postalCode].filter(Boolean).join(', ');
  const items = [
    { icon: Phone, label: 'Call us', value: business.phone, href: `tel:${business.phone.replace(/\s/g, '')}` },
    { icon: Mail, label: 'Email', value: business.email, href: `mailto:${business.email}` },
    addressLine && { icon: MapPin, label: 'Location', value: addressLine },
    { icon: Clock, label: 'Working hours', value: business.openingHours.label },
  ].filter(Boolean);

  return (
    <>
      <Seo
        title="Contact Us"
        description={`Contact ${business.name} on WhatsApp for cleaning enquiries, quotes and bookings. ${business.openingHours.label}.`}
        path="/contact"
        schema={[breadcrumbSchema(crumbs)]}
      />
      <PageHeader
        eyebrow="Contact"
        title="Let's get your space cleaned"
        description="WhatsApp is the fastest way to reach us. Ask a question, share photos for a quote or book a slot, all in one chat."
        breadcrumbs={crumbs}
      />

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Reveal className="rounded-3xl bg-navy-900 p-8 text-white">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#25D366]">
                <WhatsAppIcon className="h-7 w-7" />
              </span>
              <h2 className="mt-6 text-2xl text-white">Chat with us on WhatsApp</h2>
              <p className="mt-3 text-navy-200">The quickest way to get a quote and book. We usually reply within minutes during working hours.</p>
              <WhatsAppButton message={messages.contact} size="lg" variant="light" className="mt-6">Open WhatsApp</WhatsAppButton>
            </Reveal>
            <Reveal delay={80} className="card divide-y divide-navy-100">
              {items.map(({ icon: ItemIcon, label, value, href }) => (
                <div key={label} className="flex gap-4 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
                    <ItemIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm text-navy-500">{label}</p>
                    {href ? (
                      <a href={href} className="font-semibold break-all text-navy-900 hover:text-sky-600">{value}</a>
                    ) : (
                      <p className="font-semibold text-navy-900">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </Reveal>
            <Reveal delay={120} className="card p-6">
              <h2 className="text-lg">Areas we serve in {business.serviceAreas.city}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {business.serviceAreas.areas.map((a) => (
                  <li key={a} className="rounded-full bg-navy-50 px-3 py-1 text-sm text-navy-700">{a}</li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={60} className="lg:col-span-7">
            <EnquiryForm />
          </Reveal>
        </div>
      </section>

      <FaqSection faqs={faqs.slice(0, 5)} />
    </>
  );
}
