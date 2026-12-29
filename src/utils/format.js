const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** 2999 -> "₹2,999" */
export const formatINR = (amount) =>
  typeof amount === 'number' && Number.isFinite(amount) ? inrFormatter.format(amount) : '';

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "2026-12-10" -> "10 December 2026" */
export const formatDate = (isoDate) => {
  const d = new Date(isoDate);
  return Number.isNaN(d.getTime()) ? '' : dateFormatter.format(d);
};

/** ISO date string (YYYY-MM-DD) regardless of input format */
export const toISODate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
};

export const readingTime = (wordCount = 0) => Math.max(1, Math.round(wordCount / 200));
