import { MapPin } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import WhatsAppButton from '../ui/WhatsAppButton';
import business from '../../data/business.json';

export default function ServiceAreas() {
  const { serviceAreas } = business;
  return (
    <section className="section bg-lime-50/60">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <SectionHeading
          align="left"
          eyebrow="Service locations"
          title={`Cleaning services across ${serviceAreas.city}`}
          description={serviceAreas.intro}
        />
        <Reveal>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {serviceAreas.areas.map((area) => (
              <li key={area} className="flex items-center gap-2 rounded-xl border border-lime-200 bg-white px-4 py-3 text-[0.95rem] font-medium text-navy-800">
                <MapPin className="h-4 w-4 shrink-0 text-lime-600" aria-hidden="true" />
                {area}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <WhatsAppButton
              message={`Hello CleanDoro, do you provide cleaning services in my area? My locality is: `}
              variant="outline"
            >
              Check my area
            </WhatsAppButton>
            <p className="text-sm text-navy-500">Not listed? Ask us, we are expanding.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
