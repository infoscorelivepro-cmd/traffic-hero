import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import GoldButton from '../components/GoldButton';
import CurrencyBar from '../components/CurrencyBar';
import { NativeAd } from '../lib/services/AdService';
import { theme } from '../lib/theme';

const HERO_CARS = [
  { color: '#E53935', dir: '▶' },
  { color: '#1E88E5', dir: '▲' },
  { color: '#F5C542', dir: '◀' },
];

export default function HomeScreen({ progress, onPlay, onLevels, onShop, onToggleSound }) {
  const float = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    ).start();
  }, []);
  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Pressable onPress={onToggleSound} style={styles.iconBtn}>
          <Text style={styles.iconText}>{progress.sound ? '🔊' : '🔇'}</Text>
        </Pressable>
        <CurrencyBar coins={progress.coins} gems={progress.gems} onPress={onShop} />
      </View>

      <View style={styles.hero}>
        <Text style={styles.title}>TRAFFIC</Text>
        <Text style={[styles.title, styles.titleBig]}>JAM</Text>
        <Text style={styles.tagline}>Clear the road. One tap at a time.</Text>
        <Animated.View style={[styles.cars, { transform: [{ translateY }] }]}>
          {HERO_CARS.map((c, i) => (
            <View key={i} style={[styles.heroCar, { backgroundColor: c.color }]}>
              <View style={styles.heroShine} />
              <Text style={styles.heroArrow}>{c.dir}</Text>
            </View>
          ))}
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <GoldButton title={`▶  PLAY`} subtitle={`LEVEL ${progress.unlocked}`} onPress={onPlay} />
        <View style={styles.row}>
          <GoldButton title="LEVELS" variant="dark" small onPress={onLevels} style={{ flex: 1 }} />
          <GoldButton title="SHOP" variant="dark" small onPress={onShop} style={{ flex: 1 }} />
        </View>
        {!progress.noAds && (
          <GoldButton title="REMOVE ADS" variant="gem" small onPress={onShop} />
        )}
      </View>

      <NativeAd />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'space-between' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: { backgroundColor: theme.card, borderRadius: 20, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 18 },
  hero: { alignItems: 'center', marginTop: 10 },
  title: {
    color: theme.gold,
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: 6,
    textShadowColor: 'rgba(245,197,66,0.55)',
    textShadowRadius: 18,
  },
  titleBig: { fontSize: 72, marginTop: -10 },
  tagline: { color: theme.textDim, marginTop: 6, fontSize: 14 },
  cars: { flexDirection: 'row', marginTop: 28, gap: 12 },
  heroCar: {
    width: 64,
    height: 64,
    borderRadius: 16,
    borderBottomWidth: 6,
    borderBottomColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
  },
  heroShine: { position: 'absolute', top: 4, left: 6, right: 6, height: '30%', backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 8 },
  heroArrow: { color: '#fff', fontSize: 24, fontWeight: '900' },
  actions: { gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
});
