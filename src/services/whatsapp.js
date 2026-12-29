import whatsapp from '../data/whatsapp.json';

/**
 * WhatsApp click-to-chat helpers.
 * wa.me links open the WhatsApp app on mobile and WhatsApp Web / Desktop on computers.
 */
const digitsOnly = (value) => String(value || '').replace(/\D/g, '');

export const whatsappNumber = digitsOnly(whatsapp.phoneNumber);

export const isPlaceholderNumber = /^910+$/.test(whatsappNumber) || whatsappNumber.length < 10;

const fill = (template, values = {}) =>
  template.replace(/\{(\w+)\}/g, (_, key) => (values[key] != null ? values[key] : ''));

/** Build a wa.me link with a properly URL-encoded pre-filled message. */
export function buildWhatsAppLink(message = whatsapp.defaultMessage) {
  const text = encodeURIComponent(message.trim());
  return `https://wa.me/${whatsappNumber}?text=${text}`;
}

export const serviceMessage = (serviceName, customMessage) =>
  customMessage || fill(whatsapp.serviceMessageTemplate, { service: serviceName });

export const messages = {
  default: whatsapp.defaultMessage,
  pricing: whatsapp.pricingMessageTemplate,
  contact: whatsapp.contactMessageTemplate,
  floating: whatsapp.floatingButton?.message || whatsapp.defaultMessage,
};

export const floatingButton = whatsapp.floatingButton || { enabled: true, label: 'Chat on WhatsApp' };

/** Message built from the contact page "quick enquiry" form. */
export function buildEnquiryMessage({ name, service, area, date, details }) {
  const lines = ['Hello CleanDoro, I would like to book a cleaning service.'];
  if (name) lines.push(`Name: ${name}`);
  if (service) lines.push(`Service: ${service}`);
  if (area) lines.push(`Area / Locality: ${area}`);
  if (date) lines.push(`Preferred date: ${date}`);
  if (details) lines.push(`Details: ${details}`);
  lines.push('Please share the price and available slots.');
  return lines.join('\n');
}
