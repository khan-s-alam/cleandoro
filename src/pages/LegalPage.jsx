import Seo from '../components/seo/Seo';
import PageHeader from '../components/ui/PageHeader';
import { legalPages } from '../services/legal';
import { formatDate, toISODate } from '../utils/format';
import { breadcrumbSchema } from '../utils/seo';

/** Renders Privacy Policy / Terms from Markdown in src/content/legal. */
export default function LegalPage({ page, path }) {
  const { data, html } = legalPages[page];
  const crumbs = [
    { label: 'Home', path: '/' },
    { label: data.title, path },
  ];
  const updated = toISODate(data.updated);
  return (
    <>
      <Seo title={data.title} description={data.description} path={path} schema={[breadcrumbSchema(crumbs)]} />
      <PageHeader title={data.title} breadcrumbs={crumbs}>
        {updated && (
          <p className="text-sm text-navy-500">
            Last updated: <time dateTime={updated}>{formatDate(updated)}</time>
          </p>
        )}
      </PageHeader>
      <section className="section">
        <div className="container-page max-w-3xl">
          <div className="prose-content" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </section>
    </>
  );
}
