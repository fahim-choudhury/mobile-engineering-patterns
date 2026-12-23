import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from './theme';

type Props = {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'plain';
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function Button({ title, onPress, kind = 'primary', disabled = false, accessibilityLabel }: Props) {
  return (
    <Pressable
      role="button"
      aria-label={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles[kind], (pressed || disabled) && styles.dimmed]}
    >
      <Text style={[styles.label, kind === 'primary' && styles.onPrimary]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center' },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primarySoft },
  plain: {},
  dimmed: { opacity: 0.5 },
  label: { color: colors.primary, fontSize: 15, fontWeight: '600' },
  onPrimary: { color: 'white' },
});
