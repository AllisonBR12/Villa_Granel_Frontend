import { afterEach, describe, expect, it, vi } from 'vitest';
import { get_business_contact } from '@/features/settings/application/get_business_contact.use_case';
import { default_business_contact_repository } from '@/features/settings/infrastructure/default_business_contact.repository';

describe('get_business_contact', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns business contact from settings', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '');

    const contact = await get_business_contact(
      new default_business_contact_repository(),
    );

    expect(contact.business_name).toBe('Villa Granel');
    expect(contact.whatsapp_phone).toMatch(/^\d+$/);
    expect(contact.instagram_url).toContain('instagram.com');
    expect(contact.facebook_url).toContain('facebook.com');
  });

  it('maps public settings from backend', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://localhost:3000');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          business_name: 'Villa Granel',
          slogan: 'Despensa y vida sana',
          phone: '64188922',
          whatsapp_phone: '64188922',
          contact_email: 'lavillagranel1011@gmail.com',
          address: 'Ciudad Quesada, San Carlos',
          instagram_url: 'https://www.instagram.com/villagranel1225',
          facebook_url: 'https://www.facebook.com/share/1KDcsHaTWt/',
          business_hours: [
            {
              day_of_week: 1,
              is_open: true,
              opens_at: '08:00',
              closes_at: '18:00',
            },
            {
              day_of_week: 2,
              is_open: true,
              opens_at: '08:00',
              closes_at: '18:00',
            },
            {
              day_of_week: 3,
              is_open: true,
              opens_at: '08:00',
              closes_at: '18:00',
            },
            {
              day_of_week: 4,
              is_open: true,
              opens_at: '08:00',
              closes_at: '18:00',
            },
            {
              day_of_week: 5,
              is_open: true,
              opens_at: '08:00',
              closes_at: '18:00',
            },
            {
              day_of_week: 6,
              is_open: true,
              opens_at: '08:30',
              closes_at: '18:00',
            },
            { day_of_week: 7, is_open: false, opens_at: null, closes_at: null },
          ],
        }),
      }),
    );

    const contact = await get_business_contact(
      new default_business_contact_repository(),
    );

    expect(contact.business_name).toBe('Villa Granel');
    expect(contact.whatsapp_phone).toBe('64188922');
    expect(contact.instagram_url).toBe(
      'https://www.instagram.com/villagranel1225',
    );
    expect(contact.facebook_url).toBe(
      'https://www.facebook.com/share/1KDcsHaTWt/',
    );
    expect(contact.contact_email).toBe('lavillagranel1011@gmail.com');
    expect(contact.address).toBe('Ciudad Quesada, San Carlos');
    expect(contact.schedule_label).toContain('Lunes');
  });
});
