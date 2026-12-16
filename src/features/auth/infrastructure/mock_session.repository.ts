import type { session } from '../domain/session.entity';
import {
  ACCESS_TTL_MINUTES,
  SESSION_MAX_DAYS,
  is_session_expired,
} from '../domain/session.policy';
import type { session_repository } from '../domain/session.port';

function add_minutes(date: Date, minutes: number): string {
  return new Date(date.getTime() + minutes * 60000).toISOString();
}

function add_days(date: Date, days: number): string {
  return new Date(date.getTime() + days * 24 * 60 * 60000).toISOString();
}

function build_session(now: Date = new Date()): session {
  return {
    user_id: 'user-1',
    role: 'admin',
    permissions: ['panel:access'],
    access_expires_at: add_minutes(now, ACCESS_TTL_MINUTES),
    session_expires_at: add_days(now, SESSION_MAX_DAYS),
  };
}

export class mock_session_repository implements session_repository {
  private current_session: session | null = build_session();

  async get_session(): Promise<session | null> {
    if (this.current_session && is_session_expired(this.current_session)) {
      this.current_session = null;
    }
    return this.current_session;
  }

  async refresh_access(): Promise<session | null> {
    const current = await this.get_session();
    if (!current) return null;
    this.current_session = {
      ...current,
      access_expires_at: add_minutes(new Date(), ACCESS_TTL_MINUTES),
    };
    return this.current_session;
  }

  async close_session(): Promise<void> {
    this.current_session = null;
  }
}

export const mock_session_repository_instance = new mock_session_repository();
