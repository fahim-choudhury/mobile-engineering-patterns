import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../cart/cartStore';

// #region message-effect
export function MessageBanner() {
  const message = useCart((cart) => cart.message);
  const messageShown = useCart((cart) => cart.messageShown);
  const [banner, setBanner] = useState<{ text: string } | null>(null); // element state

  useEffect(() => {
    if (message === null) return;
    setBanner({ text: message });
    AccessibilityInfo.announceForAccessibility(message);
    messageShown(); // clear it now, so a remounted screen can't show it again
  }, [message, messageShown]);

  useEffect(() => {
    if (banner === null) return;
    const timer = setTimeout(() => setBanner(null), 2500);
    return () => clearTimeout(timer);
  }, [banner]);
  // #endregion

  const { top } = useSafeAreaInsets();
  if (banner === null) return null;
  return (
    <View style={[styles.position, { top: top + 8 }]} pointerEvents="none">
      <Text style={styles.banner}>{banner.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  position: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  banner: {
    backgroundColor: '#26312C',
    color: 'white',
    fontSize: 15,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 22,
    overflow: 'hidden',
  },
});
