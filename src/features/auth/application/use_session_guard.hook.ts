'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { session } from '../domain/session.entity';
import { can_access_route, is_session_active } from '../domain/session.policy';
import type { session_repository } from '../domain/session.port';

type session_guard_status = 'checking' | 'allowed' | 'denied';

type use_session_guard_params = {
  repository: session_repository;
  required_role?: string;
  required_permission?: string;
  refresh_interval_ms?: number;
  login_path?: string;
};

export function useSessionGuard({
  repository,
  required_role,
  required_permission,
  refresh_interval_ms = 15 * 60 * 1000,
  login_path = '/login',
}: use_session_guard_params) {
  const router = useRouter();
  const [status, set_status] = useState<session_guard_status>('checking');
  const [current_session, set_current_session] = useState<session | null>(null);
  const redirected = useRef(false);
  const repository_ref = useRef(repository);

  useEffect(() => {
    repository_ref.current = repository;
  }, [repository]);

  useEffect(() => {
    let active = true;

    const deny = async (close_session: boolean) => {
      if (redirected.current) return;
      redirected.current = true;
      if (close_session) await repository_ref.current.close_session();
      if (!active) return;
      set_current_session(null);
      set_status('denied');
      router.replace(login_path);
    };

    const evaluate = async (session_value: session | null) => {
      if (!session_value || !is_session_active(session_value)) {
        await deny(true);
        return;
      }
      const allowed = can_access_route(session_value, {
        role: required_role,
        permission: required_permission,
      });
      if (!allowed) {
        await deny(false);
        return;
      }
      if (!active) return;
      set_current_session(session_value);
      set_status('allowed');
    };

    void repository_ref.current.get_session().then(evaluate);

    const interval_id = window.setInterval(async () => {
      const refreshed = await repository_ref.current.refresh_access();
      await evaluate(refreshed);
    }, refresh_interval_ms);

    return () => {
      active = false;
      window.clearInterval(interval_id);
    };
  }, [
    login_path,
    refresh_interval_ms,
    required_permission,
    required_role,
    router,
  ]);

  return { status, session: current_session };
}
