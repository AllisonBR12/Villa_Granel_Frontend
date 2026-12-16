export function build_whatsapp_url(
  whatsapp_phone: string,
  message: string,
): string {
  const digits = whatsapp_phone.replace(/\D/g, '');
  const normalized = digits.startsWith('506') ? digits : `506${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
