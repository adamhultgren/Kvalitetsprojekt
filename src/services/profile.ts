import { supabase } from '@/services/supabase';

export async function getAvatarUrl(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('avatar_url')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;

  return data?.avatar_url ?? null;
}

export async function getInterests(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('interests')
    .select('name, profile_interests!inner(profile_id)')
    .eq('profile_interests.profile_id', userId)
    .order('name');
  if (error) throw error;

  return data.map((interest) => interest.name);
}

export async function getName(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;

  return data?.display_name ?? null;
}
