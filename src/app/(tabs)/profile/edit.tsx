import { useCallback, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { SettingsRow } from '@/components/SettingsRow';
import { colors } from '@/constants/colors';
import { getCurrentUser } from '@/services/account';
import { changeAvatar, changeBanner } from '@/services/avatar';
import { getInterests, getProfile } from '@/services/profile';
import type { Profile } from '@/types/profile';

type EditableProfile = Profile & { email: string };

const EMPTY_PROFILE: EditableProfile = {
  name: null,
  bio: null,
  interests: [],
  avatarUrl: null,
  bannerUrl: null,
  email: '',
};

export default function EditProfileScreen() {
  const [profile, setProfile] = useState(EMPTY_PROFILE);

  const loadProfile = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      const [details, interests] = await Promise.all([getProfile(user.id), getInterests(user.id)]);
      setProfile({ ...details, interests, email: user.email ?? '' });
    } catch (error) {
      console.error(error);
      Alert.alert('Det gick inte att hämta profilen');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile]),
  );

  const handleChangeImage = async (changeImage: () => Promise<string | null>) => {
    try {
      if (await changeImage()) await loadProfile();
    } catch (error) {
      console.error(error);
      Alert.alert('Det gick inte att byta bild');
    }
  };

  const editField = (field: string) =>
    router.push({ pathname: '/profile/edit-field', params: { field } });

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        contentInsetAdjustmentBehavior="never"
      >
        <Pressable onPress={() => handleChangeImage(changeBanner)}>
          <Image
            source={
              profile.bannerUrl
                ? { uri: profile.bannerUrl }
                : require('@/assets/images/banner_placeholder.png')
            }
            style={styles.banner}
            resizeMode="cover"
          />
          <View style={styles.bannerButton}>
            <SymbolView
              name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
              size={20}
              tintColor={colors.jättevit}
            />
          </View>
        </Pressable>

        <Pressable style={styles.avatarSection} onPress={() => handleChangeImage(changeAvatar)}>
          <View style={styles.avatar}>
            {profile.avatarUrl && (
              <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} />
            )}
          </View>
          <View style={styles.avatarBadge}>
            <SymbolView
              name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
              size={20}
              tintColor={colors.jättevit}
            />
          </View>
        </Pressable>

        <View style={styles.rows}>
          <SettingsRow label="Namn" value={profile.name ?? ''} onPress={() => editField('name')} />
          <SettingsRow
            label="Biografi"
            value={profile.bio ?? ''}
            onPress={() => editField('bio')}
          />
          <SettingsRow label="Intressen" onPress={() => router.push('/profile/edit-interests')}>
            <View style={styles.chipRow}>
              {profile.interests.map((interest) => (
                <View key={interest} style={styles.chip}>
                  <Text style={styles.chipText}>{interest}</Text>
                </View>
              ))}
            </View>
          </SettingsRow>
          <SettingsRow label="Mail" value={profile.email} onPress={() => editField('email')} />
          <SettingsRow
            label="Lösenord"
            value="••••••••••••"
            onPress={() => editField('password')}
          />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ljusbakgrund,
  },
  container: {
    paddingBottom: 120,
  },
  banner: {
    width: '100%',
    height: 190,
  },
  bannerButton: {
    position: 'absolute',
    right: 22,
    bottom: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  avatarSection: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: -62,
  },
  avatar: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: colors.bakgrundsgrå,
  },
  avatarBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.supersvart,
  },
  rows: {
    gap: 12,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: colors.chipgrå,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.dämpadText,
  },
});
