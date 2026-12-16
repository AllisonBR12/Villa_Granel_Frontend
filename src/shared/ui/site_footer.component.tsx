'use client';

import Link from 'next/link';
import { Mail, MapPin, Clock } from 'lucide-react';
import type { business_contact } from '@/features/settings/domain/business_contact.entity';
import {
  FacebookIcon,
  InstagramIcon,
} from '@/shared/ui/social_icons.component';

type site_footer_props = {
  contact: business_contact;
};

const CURRENT_YEAR = 2026;

export function SiteFooter({ contact }: site_footer_props) {
  return (
    <footer className="mt-10 rounded-3xl border border-white/70 bg-white/45 px-6 py-8 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:px-8">
      <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr_1fr]">
        <div>
          <p className="font-display text-3xl font-semibold text-[#1B4D3E]">
            {contact.business_name}
          </p>
          <p className="mt-2 max-w-sm font-sans text-sm text-[#1B2B22]/80">
            Productos a granel para una vida más consciente: especias, semillas,
            frutos secos e infusiones con calidad y cercanía.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <a
              href={contact.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Villa Granel"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/55 text-[#1B4D3E] shadow-sm shadow-[#1B4D3E]/10 transition-colors hover:bg-white/80"
            >
              <InstagramIcon width={20} height={20} />
            </a>
            <a
              href={contact.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de Villa Granel"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/55 text-[#1B4D3E] shadow-sm shadow-[#1B4D3E]/10 transition-colors hover:bg-white/80"
            >
              <FacebookIcon width={20} height={20} />
            </a>
          </div>
        </div>

        <div>
          <p className="font-sans text-sm font-semibold tracking-[0.16em] text-[#1B4D3E] uppercase">
            Navegación
          </p>
          <nav
            aria-label="Enlaces del pie"
            className="mt-4 flex flex-col gap-2"
          >
            {[
              { label: 'Inicio', href: '/' },
              { label: 'Catálogo', href: '/catalogo' },
              { label: 'Nosotros', href: '/nosotros' },
              { label: 'Contacto', href: '/contacto' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-sans text-sm text-[#1B2B22]/80 hover:text-[#1B4D3E] hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <p className="font-sans text-sm font-semibold tracking-[0.16em] text-[#1B4D3E] uppercase">
            Contacto
          </p>
          <ul className="mt-4 space-y-3 font-sans text-sm text-[#1B2B22]/80">
            <li className="flex items-start gap-3">
              <Mail
                size={18}
                className="mt-0.5 shrink-0 text-[#1B4D3E]"
                aria-hidden="true"
              />
              <a
                href={`mailto:${contact.contact_email}`}
                className="hover:text-[#1B4D3E] hover:underline"
              >
                {contact.contact_email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin
                size={18}
                className="mt-0.5 shrink-0 text-[#1B4D3E]"
                aria-hidden="true"
              />
              <span>{contact.address}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock
                size={18}
                className="mt-0.5 shrink-0 text-[#1B4D3E]"
                aria-hidden="true"
              />
              <span>{contact.schedule_label}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-2 border-t border-white/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-sans text-xs text-[#1B2B22]/70">
          © {CURRENT_YEAR} {contact.business_name}. Todos los derechos
          reservados.
        </p>
        <p className="font-sans text-xs text-[#1B2B22]/70">
          Compra consciente, a tu medida.
        </p>
      </div>
    </footer>
  );
}
