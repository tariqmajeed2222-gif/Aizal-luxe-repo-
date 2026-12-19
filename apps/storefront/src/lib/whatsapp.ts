export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+92 42 111 000 222';

export function whatsappLink(message = 'Hello Aizal Luxe! I would like to know more about your collections.') {
  const digits = WHATSAPP_NUMBER.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}