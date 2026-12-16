import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from '@/shared/ui/site_header.component';
import { SiteFooter } from '@/shared/ui/site_footer.component';
import { WhatsappFab } from '@/shared/ui/whatsapp_fab.component';

const CONTACT = {
  business_name: 'Villa Granel',
  slogan: 'Despensa y vida sana',
  whatsapp_phone: '50670000000',
  instagram_url: 'https://www.instagram.com/villagranel',
  facebook_url: 'https://www.facebook.com/villagranel',
  contact_email: 'hola@villagranel.cr',
  address: 'Costa Rica',
  schedule_label: 'Lunes a sábado',
};

describe('public chrome', () => {
  it('renders header navigation and social links', () => {
    render(<SiteHeader contact={CONTACT} />);
    expect(
      screen.getByRole('navigation', { name: 'Navegación principal' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'Instagram de Villa Granel' })[0],
    ).toHaveAttribute('href', CONTACT.instagram_url);
    expect(
      screen.getAllByRole('link', { name: 'Facebook de Villa Granel' })[0],
    ).toHaveAttribute('href', CONTACT.facebook_url);
  });

  it('renders footer contact and whatsapp floating button', () => {
    render(
      <>
        <SiteFooter contact={CONTACT} />
        <WhatsappFab
          whatsapp_phone={CONTACT.whatsapp_phone}
          business_name={CONTACT.business_name}
        />
      </>,
    );
    expect(screen.getByText('hola@villagranel.cr')).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Chatear por WhatsApp con Villa Granel',
      }),
    ).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/50670000000'),
    );
  });
});
