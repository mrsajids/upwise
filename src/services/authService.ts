import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import type { AuthActionResult } from '../types/auth';
import { supabase } from './supabaseClient';

export const authService = {
  async signIn(email: string, password: string): Promise<AuthActionResult> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { user: null, session: null, error: error.message };
    }

    return {
      user: data.user,
      session: data.session,
      error: null,
    };
  },

  async signUp(email: string, password: string): Promise<AuthActionResult> {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (error) {
      return { user: null, session: null, error: error.message };
    }

    return {
      user: data.user,
      session: data.session,
      error: null,
      needsEmailConfirmation: !data.session,
    };
  },

  async signOut(): Promise<{ error: string | null }> {
    const { error } = await supabase.auth.signOut();
    return { error: error ? error.message : null };
  },

  async getSession(): Promise<{ session: Session | null; error: string | null }> {
    const { data, error } = await supabase.auth.getSession();
    return {
      session: data.session,
      error: error ? error.message : null,
    };
  },

  onAuthStateChange(
    callback: (event: AuthChangeEvent, session: Session | null) => void
  ) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
