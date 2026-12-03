import { supabase } from '@/services/supabase';

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!data.session) throw new Error('Not signed in');

  return data.session.user;
}

export async function updateEmail(email: string): Promise<boolean> {
  const { data, error } = await supabase.auth.updateUser({ email });
  if (error) throw error;

  return data.user.email === email.toLowerCase();
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}
