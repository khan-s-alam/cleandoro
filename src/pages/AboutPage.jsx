import { Target } from 'lucide-react';
import Seo from '../components/seo/Seo';
import PageHeader from '../components/ui/PageHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import SectionHeading from '../components/ui/SectionHeading';
import CtaBanner from '../components/ui/CtaBanner';
import WhyChoose from '../components/home/WhyChoose';
import content from '../data/content.json';
import business from '../data/business.json';
import { breadcrumbSchema } from '../utils/seo';
import { getServices } from '../services/catalog';

const crumbs = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
];

export default function AboutPage() {
  const { about } = content;
  const services = getServices();
  return (
    <>
      <Seo
        title="About Us"
        description={`Learn about ${business.name}: our mission, values and the trained team behind our professional home and office cleaning services.`}
        path="/about"
        schema={[breadcrumbSchema(crumbs)]}
      />
      <PageHeader eyebrow="About CleanDoro" title={about.title} description={about.intro} breadcrumbs={crumbs} />

      <section className="section">
        <div className="container-page grid items-start gap-14 lg:grid-cols-2">
          <Reveal className="space-y-5 text-lg leading-relaxed text-navy-700">
            <h2 className="text-3xl">Our story</h2>
            {about.story.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
          </Reveal>
          <Reveal delay={100} className="space-y-6">
            <div className="rounded-3xl bg-navy-900 p-8 text-white sm:p-10">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime-500 text-navy-950">
                <Target className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-6 text-2xl text-white">Our mission</h2>
              <p className="mt-3 text-lg leading-relaxed text-navy-200">{about.mission}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="card p-6">
                <p className="text-3xl font-bold text-navy-900">{services.length}</p>
                <p className="mt-1 text-navy-600">specialised cleaning services</p>
              </div>
              <div className="card p-6">
                <p className="text-3xl font-bold text-navy-900">1 chat</p>
                <p className="mt-1 text-navy-600">to enquire, get a quote and book</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-navy-50/50">
        <div className="container-page">
          <SectionHeading eyebrow="Our values" title="What we stand for" />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((v, i) => (
              <Reveal key={v.title} delay={i * 80} className="card p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Icon name={v.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg">{v.title}</h3>
                <p className="mt-2 leading-relaxed text-navy-600">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <WhyChoose />
      <CtaBanner />
    </>
  );
}
