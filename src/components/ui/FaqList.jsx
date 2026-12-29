import { Plus } from 'lucide-react';

/** Accessible FAQ accordion built on native <details> (works without JS). */
export default function FaqList({ faqs }) {
  return (
    <div className="divide-y divide-navy-100 overflow-hidden rounded-2xl border border-navy-100 bg-white">
      {faqs.map((faq) => (
        <details key={faq.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-left font-semibold text-navy-900 transition-colors hover:bg-navy-50/60 [&::-webkit-details-marker]:hidden">
            <span>{faq.question}</span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-50 text-navy-700 transition-transform duration-300 group-open:rotate-45 group-open:bg-lime-100">
              <Plus className="h-4 w-4" aria-hidden="true" />
            </span>
          </summary>
          <div className="px-6 pb-6 leading-relaxed text-navy-600">{faq.answer}</div>
        </details>
      ))}
    </div>
  );
}
