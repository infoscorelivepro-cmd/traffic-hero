import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme, shadow } from '../lib/theme';

// Bottone oro con effetto "pressione" 3D, coerente con la home.
export default function GoldButton({ title, subtitle, onPress, variant = 'gold', style, disabled, small }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v) => Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 8 }).start();
  const colors = VARIANTS[variant] || VARIANTS.gold;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => to(0.95)}
      onPressOut={() => to(1)}
      style={style}
    >
      <Animated.View style={{ transform: [{ scale }], opacity: disabled ? 0.5 : 1 }}>
        <View style={[styles.base, small && styles.small, { backgroundColor: colors.bg, borderBottomColor: colors.edge }, shadow]}>
          <View style={[styles.shine, { backgroundColor: colors.shine }]} />
          <Text style={[styles.title, small && styles.titleSmall, { color: colors.text }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: colors.text }]}>{subtitle}</Text> : null}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const VARIANTS = {
  gold: { bg: theme.gold, edge: theme.goldDark, shine: 'rgba(255,255,255,0.35)', text: '#3A2A00' },
  dark: { bg: theme.card, edge: '#0A0F22', shine: 'rgba(255,255,255,0.06)', text: theme.text },
  gem: { bg: '#29B6F6', edge: '#0277BD', shine: 'rgba(255,255,255,0.3)', text: '#00263A' },
  green: { bg: '#4CAF50', edge: '#2E7D32', shine: 'rgba(255,255,255,0.3)', text: '#fff' },
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 28,
    alignItems: 'center',
    borderBottomWidth: 5,
    overflow: 'hidden',
  },
  small: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 14, borderBottomWidth: 4 },
  shine: { position: 'absolute', top: 0, left: 0, right: 0, height: '45%' },
  title: { fontSize: 22, fontWeight: '900', letterSpacing: 1.5 },
  titleSmall: { fontSize: 15, letterSpacing: 0.5 },
  subtitle: { fontSize: 12, fontWeight: '700', opacity: 0.8, marginTop: 2 },
});
