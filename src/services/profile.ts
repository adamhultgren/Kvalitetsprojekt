import { supabase } from '@/services/supabase';
import type { Profile } from '@/types/profile';

export async function getProfile(userId: string): Promise<Omit<Profile, 'interests'>> {
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name, bio, avatar_url, banner_url')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;

  return {
    name: data?.display_name ?? null,
    bio: data?.bio ?? null,
    avatarUrl: data?.avatar_url ?? null,
    bannerUrl: data?.banner_url ?? null,
  };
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

export type Interest = {
  id: string;
  name: string;
};

export async function getAllInterests(): Promise<Interest[]> {
  const { data, error } = await supabase.from('interests').select('id, name').order('name');
  if (error) throw error;

  return data;
}

export async function getInterestIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('profile_interests')
    .select('interest_id')
    .eq('profile_id', userId);
  if (error) throw error;

  return data.map((row) => row.interest_id);
}

export async function updateProfile(
  userId: string,
  values: { display_name?: string; bio?: string },
): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update(values)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
}

export async function updateInterests(userId: string, interestIds: string[]): Promise<void> {
  const currentIds = await getInterestIds(userId);
  const added = interestIds.filter((id) => !currentIds.includes(id));
  const removed = currentIds.filter((id) => !interestIds.includes(id));

  if (added.length > 0) {
    const { error } = await supabase
      .from('profile_interests')
      .insert(added.map((id) => ({ profile_id: userId, interest_id: id })));
    if (error) throw error;
  }

  if (removed.length > 0) {
    const { data, error } = await supabase
      .from('profile_interests')
      .delete()
      .eq('profile_id', userId)
      .in('interest_id', removed)
      .select();
    if (error) throw error;
    if (data.length !== removed.length) throw new Error('Could not remove interests');
  }
}
