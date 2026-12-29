import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import Icon from '../ui/Icon';
import content from '../../data/content.json';

export default function WhyChoose() {
  return (
    <section className="section">
      <div className="container-page grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading
            align="left"
            eyebrow="Why CleanDoro"
            title="The reliable way to a cleaner home"
            description="We focus on the things that matter most when you invite someone into your home: trust, quality and clear communication."
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
          {content.whyChoose.map((item, i) => (
            <Reveal key={item.title} delay={(i % 2) * 80} className="card p-6 transition-colors hover:border-lime-200">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
                <Icon name={item.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-navy-600">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
