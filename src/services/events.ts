import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/services/supabase';
import type { DraftImage, EventDraft } from '@/types/events';

// TODO: create this bucket in Supabase Storage (public) if it does not exist yet.
const IMAGE_BUCKET = 'post-images';

export type MyOrganization = {
  id: string;
  name: string;
};

// Organizations the user is a member of, i.e. the ones they may post events for.
export async function getMyOrganizations(userId: string): Promise<MyOrganization[]> {
  const { data, error } = await supabase
    .from('organizations')
    .select('id, name, organization_members!inner(profile_id)')
    .eq('organization_members.profile_id', userId)
    .order('name');
  if (error) throw error;

  return data.map(({ id, name }) => ({ id, name }));
}

// Opens the phone's image library, same as when changing profile picture.
// Returns null if the user cancels.
export async function pickEventImage(): Promise<DraftImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    allowsEditing: true,
    aspect: [1, 1],
  });
  if (result.canceled) return null;

  const asset = result.assets[0];
  return { uri: asset.uri, mimeType: asset.mimeType ?? null };
}

// Uploads the picked image and returns its public URL.
export async function uploadEventImage(userId: string, image: DraftImage): Promise<string> {
  const contentType = image.mimeType ?? 'image/jpeg';
  const extension = contentType.split('/')[1];
  const path = `${userId}/${Date.now()}.${extension}`;

  const body = await new File(image.uri).arrayBuffer();
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, body, { contentType });
  if (error) throw error;

  return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

// Creates the event across posts, events, post_images and event_interests.
// Returns the new post id.
export async function createEvent(userId: string, draft: EventDraft): Promise<string> {
  if (!draft.organizationId) throw new Error('No organization selected');
  if (!draft.startsAt) throw new Error('No start time selected');

  const imageUrl = draft.image ? await uploadEventImage(userId, draft.image) : null;

  const { data: post, error: postError } = await supabase
    .from('posts')
    .insert({
      author_id: userId,
      organization_id: draft.organizationId,
      body: draft.description,
    })
    .select('id')
    .single();
  if (postError) throw postError;

  // TODO: move all inserts into a Postgres function (supabase.rpc) so they run in one
  // transaction. Until then, remove the post again if a later step fails.
  try {
    const { error: eventError } = await supabase.from('events').insert({
      post_id: post.id,
      title: draft.title,
      location: draft.location || null,
      starts_at: draft.startsAt.toISOString(),
      ends_at: draft.endsAt?.toISOString() ?? null,
      max_attendees: draft.maxAttendees,
    });
    if (eventError) throw eventError;

    if (imageUrl) {
      const { error } = await supabase
        .from('post_images')
        .insert({ post_id: post.id, url: imageUrl, position: 0 });
      if (error) throw error;
    }

    if (draft.interestIds.length > 0) {
      const { error } = await supabase
        .from('event_interests')
        .insert(
          draft.interestIds.map((interestId) => ({ post_id: post.id, interest_id: interestId })),
        );
      if (error) throw error;
    }
  } catch (error) {
    await supabase.from('posts').delete().eq('id', post.id);
    throw error;
  }

  return post.id;
}
