import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { colors } from '@/constants/colors';

type Item = {
  id: string;
  name: string;
};

type Props = {
  items: Item[];
  selectedIds: string[];
  onToggle: (id: string) => void;
};

// A white card with tappable rows and a checkmark on the selected ones.
export function CheckList({ items, selectedIds, onToggle }: Props) {
  return (
    <View style={styles.list}>
      {items.map((item, index) => (
        <Pressable
          key={item.id}
          style={({ pressed }) => [
            styles.item,
            index > 0 && styles.separator,
            pressed && styles.pressed,
          ]}
          onPress={() => onToggle(item.id)}
        >
          <Text style={styles.itemText}>{item.name}</Text>
          {selectedIds.includes(item.id) && (
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={18}
              tintColor={colors.apples_tråkiga_standardblå}
            />
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: colors.jättevit,
    borderRadius: 26,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
  },
  separator: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.pilgrå,
  },
  pressed: {
    opacity: 0.6,
  },
  itemText: {
    fontSize: 17,
    color: colors.supersvart,
  },
});
