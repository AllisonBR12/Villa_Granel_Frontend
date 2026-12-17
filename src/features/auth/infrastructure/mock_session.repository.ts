import type { session } from '../domain/session.entity';
import {
  ACCESS_TTL_MINUTES,
  SESSION_MAX_DAYS,
  is_session_expired,
} from '../domain/session.policy';
import type { session_repository } from '../domain/session.port';

// Suma minutos a una fecha y devuelve ISO; se usa para calcular expiración del access (HU026).
function add_minutes(date: Date, minutes: number): string {
  return new Date(date.getTime() + minutes * 60000).toISOString();
}

// Suma días a una fecha y devuelve ISO; se usa para el límite máximo de sesión (7 días).
function add_days(date: Date, days: number): string {
  return new Date(date.getTime() + days * 24 * 60 * 60000).toISOString();
}

// Construye una sesión mock con rol admin y permiso panel:access para probar guard del panel.
function build_session(now: Date = new Date()): session {
  return {
    user_id: 'user-1',
    role: 'admin',
    permissions: ['panel:access'],
    access_expires_at: add_minutes(now, ACCESS_TTL_MINUTES),
    session_expires_at: add_days(now, SESSION_MAX_DAYS),
  };
}

// Implementación mock del puerto session_repository para desarrollo/HU026 sin backend real.
export class mock_session_repository implements session_repository {
  // Estado en memoria; en un flujo real esto viviría en cookies/http-only storage.
  private current_session: session | null = build_session();

  // Devuelve la sesión si existe y no está expirada por tiempo total; si expiró, la limpia.
  async get_session(): Promise<session | null> {
    if (this.current_session && is_session_expired(this.current_session)) {
      this.current_session = null;
    }
    return this.current_session;
  }

  // Simula refresh silencioso: si hay sesión activa, extiende solo access_expires_at.
  async refresh_access(): Promise<session | null> {
    const current = await this.get_session();
    if (!current) return null;
    this.current_session = {
      ...current,
      access_expires_at: add_minutes(new Date(), ACCESS_TTL_MINUTES),
    };
    return this.current_session;
  }

  // Cierra sesión borrando el estado en memoria (equivale a logout/expiración forzada).
  async close_session(): Promise<void> {
    this.current_session = null;
  }
}

// Instancia compartida para que guard y UI usen la misma sesión mock durante la sesión del navegador.
export const mock_session_repository_instance = new mock_session_repository();
