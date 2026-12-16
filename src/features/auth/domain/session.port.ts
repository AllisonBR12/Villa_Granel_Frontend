import type { session } from './session.entity';

export type session_repository = {
  get_session(): Promise<session | null>;
  refresh_access(): Promise<session | null>;
  close_session(): Promise<void>;
};
