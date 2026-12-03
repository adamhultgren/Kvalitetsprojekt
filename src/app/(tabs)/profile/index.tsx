import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { PostRenderer } from '@/components/PostRenderer';
import { colors } from '@/constants/colors';
import type { Post } from '@/types/posts';
import type { Profile } from '@/types/profile';

// Placeholder. Ersätt med funktion som hämtar från databasen sen
const PLACEHOLDER_PROFILE: Profile = {
  name: 'Namn Efternamn',
  bio: ['Min bio, android användare osv..'],
  interests: ['Intresse 1', 'Intresse 2', 'Intresse 3'],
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

type ProfileTab = 'posts' | 'events';

const PROFILE_TABS: { key: ProfileTab; label: string }[] = [
  { key: 'posts', label: 'Inlägg' },
  { key: 'events', label: 'Kommande event' },
];

export default function ProfileScreen() {
  const profile = PLACEHOLDER_PROFILE;
  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const posts =
    activeTab === 'events'
      ? PLACEHOLDER_POSTS.filter((post) => post.type === 'event')
      : PLACEHOLDER_POSTS;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.header}>
        {/* Hämta från databasen sen. Placeholder nu */}
        <Image
          source={
            profile.bannerUrl
              ? { uri: profile.bannerUrl }
              : require('@/assets/images/banner_placeholder.png')
          }
          style={styles.banner}
          resizeMode="cover"
        />
        <Pressable style={styles.settingsButton} accessibilityLabel="Inställningar">
          <Text style={styles.settingsIcon}></Text>
        </Pressable>
        {/* Hämta från databasen sen. Placeholder nu */}
        <Image
          source={
            profile.avatarUrl ? { uri: profile.avatarUrl } : require('@/assets/images/avatar.png')
          }
          style={styles.avatar}
          resizeMode="cover"
        />
      </View>
      <View style={styles.infoSection}>
        <Text style={styles.name}>{profile.name}</Text>

        <View style={styles.bio}>
          {profile.bio.map((line) => (
            <Text key={line} style={styles.bioLine}>
              {line}
            </Text>
          ))}
        </View>

        <Text style={styles.interestsTitle}>Intressen</Text>
        <View style={styles.chipRow}>
          {profile.interests.map((interest) => (
            <View key={interest} style={styles.chip}>
              <Text style={styles.chipText}>{interest}</Text>
            </View>
          ))}
        </View>

        <Pressable style={styles.contactButton}>
          <Text style={styles.contactButtonText}>Skapa kontakt</Text>
        </Pressable>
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
    height: 175,
  },
  bannerPlaceholder: {
    backgroundColor: colors.jättevit,
  },
  settingsButton: {
    position: 'absolute',
    top: 48,
    right: 24,
  },
  settingsIcon: {
    fontSize: 28,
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
    marginTop: 8,
  },
  bioLine: {
    fontSize: 16,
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
