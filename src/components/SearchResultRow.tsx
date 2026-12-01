import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { colors } from '@/constants/colors';
import type { SearchEntry } from '@/types/search';

type Props = {
  entry: SearchEntry;
  onRemove?: () => void;
};

export function SearchResultRow({ entry, onRemove }: Props) {
  return (
    <Pressable style={styles.row}>
      {entry.avatarUrl ? (
        <Image source={{ uri: entry.avatarUrl }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarPlaceholder]} />
      )}
      <View style={styles.textColumn}>
        <Text style={styles.name}>{entry.name}</Text>
        <Text style={[styles.organization, { color: entry.organizationColor }]}>
          {entry.organizationName}
        </Text>
      </View>
      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={12}>
          <SymbolView
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            size={20}
            tintColor={colors.supersvart}
          />
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.jättevit,
    borderRadius: 12,
    marginHorizontal: 8,
    marginBottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    backgroundColor: colors.bakgrundsgrå,
  },
  textColumn: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    color: colors.supersvart,
  },
  organization: {
    fontSize: 17,
  },
});
