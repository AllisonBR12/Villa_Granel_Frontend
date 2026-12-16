'use client';

import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/shared/lib/cn.util';
import type { business_contact } from '@/features/settings/domain/business_contact.entity';
import {
  FacebookIcon,
  InstagramIcon,
} from '@/shared/ui/social_icons.component';

type site_header_props = {
  contact: business_contact;
};

const NAV_ITEMS = [
  { label: 'Inicio', href: '/' },
  { label: 'Catálogo', href: '/catalogo' },
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Contacto', href: '/contacto' },
];

export function SiteHeader({ contact }: site_header_props) {
  const [is_menu_open, set_is_menu_open] = useState(false);

  return (
    <header className="sticky top-3 z-40 mt-3 rounded-3xl border border-white/70 bg-white/45 px-4 py-3 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DBCBB1]/80 bg-[#1B4D3E] font-display text-xl font-semibold text-[#FDF5E6] shadow-md shadow-[#1B4D3E]/20">
            VG
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-2xl leading-none font-semibold text-[#1B4D3E]">
              {contact.business_name}
            </span>
            <span className="mt-1 block truncate font-sans text-xs tracking-[0.18em] text-[#1B2B22]/70 uppercase">
              {contact.slogan}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 font-sans text-sm font-medium text-[#1B2B22]/85 transition-colors hover:bg-[#1B4D3E]/10 hover:text-[#1B4D3E]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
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

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/55 text-[#1B4D3E] shadow-sm shadow-[#1B4D3E]/10 md:hidden"
          aria-label={is_menu_open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={is_menu_open}
          aria-controls="site-mobile-nav"
          onClick={() => set_is_menu_open((value) => !value)}
        >
          {is_menu_open ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id="site-mobile-nav"
        className={cn(
          'overflow-hidden transition-all duration-200 md:hidden',
          is_menu_open ? 'mt-4 max-h-96 opacity-100' : 'max-h-0 opacity-0',
        )}
      >
        <nav
          aria-label="Navegación móvil"
          className="flex flex-col gap-1 rounded-2xl border border-white/60 bg-white/35 p-2 backdrop-blur-md"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => set_is_menu_open(false)}
              className="rounded-xl px-4 py-3 font-sans text-sm font-medium text-[#1B2B22]/90 hover:bg-[#1B4D3E]/10 hover:text-[#1B4D3E]"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-1 flex items-center gap-2 border-t border-white/60 px-2 pt-3">
            <a
              href={contact.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Villa Granel"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/55 text-[#1B4D3E]"
            >
              <InstagramIcon width={20} height={20} />
            </a>
            <a
              href={contact.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de Villa Granel"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/55 text-[#1B4D3E]"
            >
              <FacebookIcon width={20} height={20} />
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
