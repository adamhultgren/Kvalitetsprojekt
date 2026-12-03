import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';

type Props = {
  title: string;
  subtitle?: string | null;
  subtitleColor?: string | null;
  imageUrl?: string | null;
  onPress?: () => void;
};

export function SearchResultRow({ title, subtitle, subtitleColor, imageUrl, onPress }: Props) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarPlaceholder]} />
      )}
      <View style={styles.textColumn}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: subtitleColor ?? colors.dämpadText }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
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
  title: {
    fontSize: 17,
    color: colors.supersvart,
  },
  subtitle: {
    fontSize: 17,
  },
});
