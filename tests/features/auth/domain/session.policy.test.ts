import { describe, expect, it } from 'vitest';
import type { session } from '@/features/auth/domain/session.entity';
import {
  can_access_route,
  is_access_expired,
  is_session_active,
  is_session_expired,
} from '@/features/auth/domain/session.policy';

const base_session: session = {
  user_id: 'user-1',
  role: 'admin',
  permissions: ['panel:access'],
  access_expires_at: '2026-01-01T00:15:00.000Z',
  session_expires_at: '2026-01-08T00:00:00.000Z',
};

describe('session policy', () => {
  it('detects access expiration', () => {
    expect(
      is_access_expired(base_session, new Date('2026-01-01T00:15:00.000Z')),
    ).toBe(true);
    expect(
      is_access_expired(base_session, new Date('2026-01-01T00:14:59.000Z')),
    ).toBe(false);
  });

  it('detects session expiration after 7 days window', () => {
    expect(
      is_session_expired(base_session, new Date('2026-01-08T00:00:00.000Z')),
    ).toBe(true);
    expect(
      is_session_active(base_session, new Date('2026-01-07T23:59:59.000Z')),
    ).toBe(true);
  });

  it('allows route only with active session, matching role and permission', () => {
    const now = new Date('2026-01-01T00:10:00.000Z');
    expect(
      can_access_route(
        base_session,
        { role: 'admin', permission: 'panel:access' },
        now,
      ),
    ).toBe(true);
    expect(
      can_access_route(
        base_session,
        { role: 'client', permission: 'panel:access' },
        now,
      ),
    ).toBe(false);
    expect(
      can_access_route(
        base_session,
        { role: 'admin', permission: 'other' },
        now,
      ),
    ).toBe(false);
    expect(can_access_route(null, { role: 'admin' }, now)).toBe(false);
    expect(
      can_access_route(
        base_session,
        { role: 'admin' },
        new Date('2026-01-08T00:00:00.000Z'),
      ),
    ).toBe(false);
  });
});
