import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../lib/theme';

export default function CurrencyBar({ coins, gems, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.pill}>
        <Text style={styles.icon}>🪙</Text>
        <Text style={styles.value}>{coins}</Text>
      </View>
      <View style={styles.pill}>
        <Text style={styles.icon}>💎</Text>
        <Text style={[styles.value, { color: theme.gem }]}>{gems}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderColor: theme.cardBorder,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  icon: { fontSize: 14, marginRight: 6 },
  value: { color: theme.gold, fontWeight: '800', fontSize: 15 },
});
