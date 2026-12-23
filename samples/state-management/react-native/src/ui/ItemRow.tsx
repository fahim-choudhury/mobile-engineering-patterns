import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';

type Props = { emoji: string; title: string; subtitle: string; children: ReactNode };

export function ItemRow({ emoji, title, subtitle, children }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.emoji} aria-hidden>
        {emoji}
      </Text>
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  emoji: { fontSize: 30 },
  texts: { flex: 1 },
  title: { fontSize: 17, color: colors.text },
  subtitle: { fontSize: 15, color: colors.textMuted },
});
