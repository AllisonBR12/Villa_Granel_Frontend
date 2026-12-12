import { describe, expect, it } from 'vitest';
import { is_profile_complete } from '@/features/auth/domain/profile.policy';

describe('is_profile_complete', () => {
  it('returns false when phone is missing', () => {
    expect(
      is_profile_complete({
        phone: null,
        data_consent_at: '2026-01-01T00:00:00Z',
        data_consent_version: 'v1',
        profile_completed_at: null,
      }),
    ).toBe(false);
  });

  it('returns false when phone is blank', () => {
    expect(
      is_profile_complete({
        phone: '   ',
        data_consent_at: '2026-01-01T00:00:00Z',
        data_consent_version: 'v1',
        profile_completed_at: null,
      }),
    ).toBe(false);
  });

  it('returns false when consent is missing', () => {
    expect(
      is_profile_complete({
        phone: '8888-8888',
        data_consent_at: null,
        data_consent_version: null,
        profile_completed_at: null,
      }),
    ).toBe(false);
  });

  it('returns true when phone and consent are present', () => {
    expect(
      is_profile_complete({
        phone: '8888-8888',
        data_consent_at: '2026-01-01T00:00:00Z',
        data_consent_version: 'v1',
        profile_completed_at: null,
      }),
    ).toBe(true);
  });
});
