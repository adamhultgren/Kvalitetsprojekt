import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCircle } from '@/components/GlassCircle';
import { PostRenderer } from '@/components/PostRenderer';
import { colors } from '@/constants/colors';
import { getInterests, getProfile } from '@/services/profile';
import { supabase } from '@/services/supabase';
import type { Post } from '@/types/posts';
import type { Profile } from '@/types/profile';

const EMPTY_PROFILE: Omit<Profile, 'interests'> = {
  name: null,
  bio: null,
  avatarUrl: null,
  bannerUrl: null,
};

// Placeholder för att kunna testa tidsstämplarna. Tas bort när vi hämtar från databasen
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60 * 1000).toISOString();

// Placeholder. Ersätt med funktion som hämtar från databasen sen
const PLACEHOLDER_POSTS: Post[] = [
  {
    id: '1',
    type: 'text',
    authorName: 'Namn Efternamn',
    organizationName: 'Ensamhetsföreningen',
    authorAvatarUrl: null,
    text: 'Jag vill ha sällskap, kom och säg hej',
    publishedAt: minutesAgo(5),
  },

  {
    id: '2',
    type: 'event',
    authorName: 'Namn Efternamn',
    organizationName: 'Ensamhetsföreningen',
    authorAvatarUrl: null,
    text: 'Snälla det är inte försent än',
    publishedAt: minutesAgo(3 * 24 * 60),
    time: '12:00 - 16:00',
    eventDate: '12 Januari',
    location: 'Plats',
  },
];

// Banner height below the status bar. The status bar height is added on top
const BANNER_HEIGHT = 175;

type ProfileTab = 'posts' | 'events';

const PROFILE_TABS: { key: ProfileTab; label: string }[] = [
  { key: 'posts', label: 'Inlägg' },
  { key: 'events', label: 'Kommande event' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const posts =
    activeTab === 'events'
      ? PLACEHOLDER_POSTS.filter((post) => post.type === 'event')
      : PLACEHOLDER_POSTS;
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [interests, setInterests] = useState<string[]>([]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;

      getProfile(userId).then(setProfile).catch(console.error);
      getInterests(userId).then(setInterests).catch(console.error);
    }, [userId]),
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="never"
    >
      <View style={styles.header}>
        <Image
          source={
            profile.bannerUrl
              ? { uri: profile.bannerUrl }
              : require('@/assets/images/banner_placeholder.png')
          }
          style={[styles.banner, { height: BANNER_HEIGHT + insets.top }]}
          resizeMode="cover"
        />
        <Pressable style={styles.settingsButton}>
          <GlassCircle size={40} isInteractive>
            <SymbolView
              name={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
              size={22}
              tintColor={colors.jättevit}
            />
          </GlassCircle>
        </Pressable>
        <View style={[styles.avatar, styles.avatarPlaceholder]}>
          {profile.avatarUrl && (
            <Image source={{ uri: profile.avatarUrl }} style={styles.avatarImage} />
          )}
        </View>
      </View>
      <View style={styles.infoSection}>
        <Text style={styles.name}>{profile.name}</Text>

        {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

        <Text style={styles.interestsTitle}>Intressen</Text>
        <View style={styles.chipRow}>
          {interests.map((interest) => (
            <View key={interest} style={styles.chip}>
              <Text style={styles.chipText}>{interest}</Text>
            </View>
          ))}
        </View>

        <View style={styles.buttonRow}>
          <Pressable style={styles.contactButton}>
            <Text style={styles.contactButtonText}>Skapa kontakt</Text>
          </Pressable>
          <Pressable style={styles.contactButton} onPress={() => router.push('/profile/edit')}>
            <Text style={styles.contactButtonText}>Redigera</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.tabHeader}>
        <View style={styles.tabRow}>
          {PROFILE_TABS.map((tab) => {
            const isActive = tab.key === activeTab;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tab, isActive && styles.tabActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
              >
                <Text style={[styles.tabTitle, isActive && styles.tabTitleActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {/*Implementera filtrering, tack <3 */}
        <Pressable style={styles.filterButton} accessibilityRole="button">
          <SymbolView
            name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
            size={20}
            tintColor={colors.jättevit}
          />
          <Text style={styles.filterText}>Filtrera</Text>
        </Pressable>
      </View>
      {posts.map((post) => (
        <PostRenderer key={post.id} post={post} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    zIndex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.bakgrundsgrå,
  },
  container: {
    paddingBottom: 120,
  },
  banner: {
    width: '100%',
  },
  bannerPlaceholder: {
    backgroundColor: colors.jättevit,
  },
  settingsButton: {
    position: 'absolute',
    right: 24,
  },
  avatar: {
    position: 'absolute',
    left: 24,
    bottom: -60,
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: colors.jättevit,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },
  avatarPlaceholder: {
    backgroundColor: colors.bakgrundsgrå,
  },
  infoSection: {
    backgroundColor: colors.jättevit,
    paddingTop: 76,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  name: {
    fontSize: 28,
    fontWeight: '700',
  },
  bio: {
    fontSize: 16,
    marginTop: 8,
  },
  interestsTitle: {
    fontSize: 18,
    textDecorationLine: 'underline',
    marginTop: 20,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  chip: {
    backgroundColor: colors.bakgrundsgrå,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 18,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  contactButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentfärg,
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 20,
  },
  contactButtonText: {
    fontSize: 20,
    color: colors.jättevit,
  },
  divider: {
    height: 24,
  },
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.jättevit,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 24,
  },
  tab: {
    paddingHorizontal: 8,
    paddingTop: 4,
    paddingBottom: 8,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.accentfärg,
  },
  tabTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.inaktivText,
  },
  tabTitleActive: {
    color: colors.accentfärg,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentfärg,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 6,
  },
  filterText: {
    fontSize: 16,
    color: colors.jättevit,
  },
});
