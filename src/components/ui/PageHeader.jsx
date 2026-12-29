import Breadcrumbs from './Breadcrumbs';

/** Consistent header band for inner pages. */
export default function PageHeader({ eyebrow, title, description, breadcrumbs, children }) {
  return (
    <section className="relative overflow-hidden border-b border-navy-100 bg-navy-50/60">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-lime-100/70 blur-3xl" />
      <div className="container-page relative py-12 sm:py-16 lg:py-20">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <div className="mt-6 max-w-3xl animate-fade-up">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-3 text-4xl leading-[1.1] sm:text-5xl">{title}</h1>
          {description && <p className="mt-5 text-lg leading-relaxed text-navy-600">{description}</p>}
          {children && <div className="mt-8">{children}</div>}
        </div>
      </div>
    </section>
  );
}
