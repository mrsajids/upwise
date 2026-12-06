import type { Session, User } from '@supabase/supabase-js';

export type AuthMode = 'signin' | 'signup';

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

export interface AuthActionResult {
  user: User | null;
  session: Session | null;
  error: string | null;
  needsEmailConfirmation?: boolean;
}
