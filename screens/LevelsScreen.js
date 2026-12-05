import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { LEVELS } from '../lib/game/levels';
import { theme } from '../lib/theme';
import CurrencyBar from '../components/CurrencyBar';

export default function LevelsScreen({ progress, onSelect, onBack, onShop }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.title}>LEVELS</Text>
        <CurrencyBar coins={progress.coins} gems={progress.gems} onPress={onShop} />
      </View>
      <FlatList
        data={LEVELS}
        numColumns={4}
        keyExtractor={(l) => String(l.id)}
        contentContainerStyle={{ paddingBottom: 30 }}
        columnWrapperStyle={{ gap: 10 }}
        renderItem={({ item }) => {
          const locked = item.id > progress.unlocked;
          const stars = progress.stars[item.id] || 0;
          return (
            <Pressable
              disabled={locked}
              onPress={() => onSelect(item.id)}
              style={[styles.tile, locked && styles.locked, item.id === progress.unlocked && styles.current]}
            >
              <Text style={[styles.num, locked && { color: theme.textDim }]}>{locked ? '🔒' : item.id}</Text>
              <Text style={styles.stars}>
                {[1, 2, 3].map((i) => (i <= stars ? '★' : '☆')).join('')}
              </Text>
              <Text style={styles.size}>{item.rows}×{item.cols}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.card, alignItems: 'center', justifyContent: 'center' },
  backText: { color: theme.gold, fontSize: 28, fontWeight: '900', marginTop: -4 },
  title: { color: theme.gold, fontSize: 24, fontWeight: '900', letterSpacing: 3 },
  tile: {
    flex: 1,
    aspectRatio: 1,
    marginBottom: 10,
    borderRadius: 16,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    borderBottomWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locked: { opacity: 0.5 },
  current: { borderColor: theme.gold },
  num: { color: theme.text, fontSize: 22, fontWeight: '900' },
  stars: { color: theme.gold, fontSize: 12, marginTop: 2 },
  size: { color: theme.textDim, fontSize: 10, marginTop: 2 },
});
