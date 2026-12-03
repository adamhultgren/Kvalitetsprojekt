import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/services/supabase';

async function changeProfileImage(
  column: 'avatar_url' | 'banner_url',
  options: ImagePicker.ImagePickerOptions,
): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    ...options,
  });
  if (result.canceled) return null;

  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error('Not signed in');

  const asset = result.assets[0];
  const contentType = asset.mimeType ?? 'image/jpeg';
  const extension = contentType.split('/')[1];
  const path = `${auth.user.id}/${Date.now()}.${extension}`;

  const body = await new File(asset.uri).arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, body, { contentType });
  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ [column]: data.publicUrl })
    .eq('id', auth.user.id)
    .select()
    .single();
  if (updateError) throw updateError;

  return data.publicUrl;
}

export const changeAvatar = () =>
  changeProfileImage('avatar_url', { allowsEditing: true, aspect: [1, 1] });

export const changeBanner = () => changeProfileImage('banner_url', {});
