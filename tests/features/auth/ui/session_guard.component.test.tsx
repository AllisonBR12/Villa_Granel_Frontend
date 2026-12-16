import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { session } from '@/features/auth/domain/session.entity';
import type { session_repository } from '@/features/auth/domain/session.port';
import { SessionGuard } from '@/features/auth/ui/session_guard.component';

const replace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}));

const NOW = new Date('2026-01-01T00:00:00.000Z');

const base_session: session = {
  user_id: 'user-1',
  role: 'admin',
  permissions: ['panel:access'],
  access_expires_at: '2026-01-01T00:15:00.000Z',
  session_expires_at: '2026-01-08T00:00:00.000Z',
};

function build_repository(
  overrides: Partial<session_repository> = {},
): session_repository {
  return {
    get_session: vi.fn().mockResolvedValue(base_session),
    refresh_access: vi.fn().mockResolvedValue(base_session),
    close_session: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe('SessionGuard', () => {
  beforeEach(() => {
    replace.mockReset();
    vi.useRealTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders children when session is active and allowed', async () => {
    const repository = build_repository();
    render(
      <SessionGuard
        repository={repository}
        required_role="admin"
        required_permission="panel:access"
      >
        <p>Contenido privado</p>
      </SessionGuard>,
    );

    expect(await screen.findByText('Contenido privado')).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it('closes session and redirects to login when session is expired', async () => {
    const repository = build_repository({
      get_session: vi.fn().mockResolvedValue(null),
    });
    render(
      <SessionGuard
        repository={repository}
        required_role="admin"
        required_permission="panel:access"
      >
        <p>Contenido privado</p>
      </SessionGuard>,
    );

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(repository.close_session).toHaveBeenCalled();
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument();
  });

  it('redirects without closing when role/permission is not allowed', async () => {
    const repository = build_repository();
    render(
      <SessionGuard repository={repository} required_role="client">
        <p>Contenido privado</p>
      </SessionGuard>,
    );

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(repository.close_session).not.toHaveBeenCalled();
  });

  it('refreshes access on interval and keeps session alive', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(NOW);
    const refreshed: session = {
      ...base_session,
      access_expires_at: '2026-01-01T00:30:00.000Z',
    };
    const repository = build_repository({
      refresh_access: vi.fn().mockResolvedValue(refreshed),
    });

    render(
      <SessionGuard
        repository={repository}
        required_role="admin"
        required_permission="panel:access"
      >
        <p>Contenido privado</p>
      </SessionGuard>,
    );

    expect(await screen.findByText('Contenido privado')).toBeInTheDocument();
    await vi.advanceTimersByTimeAsync(15 * 60 * 1000);

    expect(repository.refresh_access).toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});
