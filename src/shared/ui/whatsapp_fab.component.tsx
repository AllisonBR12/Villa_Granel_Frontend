import { MessageCircle } from 'lucide-react';
import { build_whatsapp_url } from '@/shared/lib/whatsapp.util';

type whatsapp_fab_props = {
  whatsapp_phone: string;
  business_name: string;
};

export function WhatsappFab({
  whatsapp_phone,
  business_name,
}: whatsapp_fab_props) {
  const href = build_whatsapp_url(
    whatsapp_phone,
    `Hola ${business_name}, me gustaría recibir más información.`,
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chatear por WhatsApp con ${business_name}`}
      className="fixed right-4 bottom-4 z-50 inline-flex h-14 min-w-14 items-center gap-2 rounded-full border border-[#7BC8A4]/60 bg-[#25A366] px-4 font-sans text-sm font-semibold text-white shadow-xl shadow-[#1B4D3E]/25 backdrop-blur-md transition-transform hover:scale-[1.03] focus-visible:scale-[1.03] sm:right-6 sm:bottom-6"
    >
      <MessageCircle size={22} aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
