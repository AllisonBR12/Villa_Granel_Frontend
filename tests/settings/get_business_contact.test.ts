import { describe, expect, it } from 'vitest';
import { get_business_contact } from '@/features/settings/application/get_business_contact.use_case';
import { default_business_contact_repository } from '@/features/settings/infrastructure/default_business_contact.repository';

describe('get_business_contact', () => {
  it('returns business contact from settings', () => {
    const contact = get_business_contact(
      new default_business_contact_repository(),
    );
    expect(contact.business_name).toBe('Villa Granel');
    expect(contact.whatsapp_phone).toMatch(/^\d+$/);
    expect(contact.instagram_url).toContain('instagram.com');
    expect(contact.facebook_url).toContain('facebook.com');
  });
});
