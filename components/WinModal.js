import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, Modal, StyleSheet, Text, View } from 'react-native';
import GoldButton from './GoldButton';
import { theme } from '../lib/theme';

const CONFETTI_COLORS = ['#F5C542', '#E53935', '#1E88E5', '#43A047', '#8E24AA', '#FFFFFF'];
const { width: SW, height: SH } = Dimensions.get('window');

function Confetti({ index }) {
  const fall = useRef(new Animated.Value(0)).current;
  const x = useRef(Math.random() * SW).current;
  const drift = useRef((Math.random() - 0.5) * 120).current;
  const size = useRef(6 + Math.random() * 6).current;
  useEffect(() => {
    Animated.timing(fall, {
      toValue: 1,
      duration: 1800 + Math.random() * 1200,
      delay: index * 25,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, []);
  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [-40, SH * 0.9] });
  const translateX = fall.interpolate({ inputRange: [0, 1], outputRange: [0, drift] });
  const rotate = fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${360 + index * 40}deg`] });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x,
        top: 0,
        width: size,
        height: size * 1.6,
        borderRadius: 2,
        backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        transform: [{ translateY }, { translateX }, { rotate }],
      }}
    />
  );
}

function Star({ filled, delay }) {
  const s = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(s, { toValue: 1, delay, useNativeDriver: true, bounciness: 18, speed: 8 }).start();
  }, []);
  const rotate = s.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] });
  return (
    <Animated.Text style={[styles.star, { opacity: filled ? 1 : 0.25, transform: [{ scale: s }, { rotate }] }]}>
      ★
    </Animated.Text>
  );
}

// Schermata vittoria: coriandoli, stelle che entrano una alla volta, monete che contano.
export default function WinModal({ visible, level, stars, reward, onNext, onLevels, isLast }) {
  const card = useRef(new Animated.Value(0)).current;
  const coins = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = React.useState(0);

  useEffect(() => {
    if (!visible) return undefined;
    card.setValue(0);
    coins.setValue(0);
    Animated.spring(card, { toValue: 1, useNativeDriver: true, bounciness: 12 }).start();
    Animated.timing(coins, { toValue: reward, duration: 900, delay: 700, useNativeDriver: false }).start();
    const id = coins.addListener(({ value }) => setShown(Math.round(value)));
    return () => coins.removeListener(id);
  }, [visible]);

  if (!visible) return null;
  const scale = card.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.overlay}>
        {Array.from({ length: 40 }, (_, i) => (
          <Confetti key={i} index={i} />
        ))}
        <Animated.View style={[styles.card, { opacity: card, transform: [{ scale }] }]}>
          <Text style={styles.title}>LEVEL {level}</Text>
          <Text style={styles.subtitle}>COMPLETE!</Text>
          <View style={styles.stars}>
            {[1, 2, 3].map((i) => (
              <Star key={i} filled={i <= stars} delay={250 + i * 180} />
            ))}
          </View>
          <View style={styles.rewardRow}>
            <Text style={styles.reward}>🪙 +{shown}</Text>
          </View>
          {!isLast && <GoldButton title="NEXT" onPress={onNext} style={{ alignSelf: 'stretch' }} />}
          <GoldButton title="LEVELS" variant="dark" small onPress={onLevels} style={{ alignSelf: 'stretch', marginTop: 10 }} />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(5,8,20,0.82)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  card: {
    alignSelf: 'stretch',
    backgroundColor: theme.card,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: theme.gold,
    padding: 24,
    alignItems: 'center',
  },
  title: { color: theme.textDim, fontSize: 16, fontWeight: '800', letterSpacing: 3 },
  subtitle: { color: theme.gold, fontSize: 34, fontWeight: '900', letterSpacing: 2, marginTop: 4 },
  stars: { flexDirection: 'row', marginVertical: 16 },
  star: { fontSize: 54, color: theme.gold, marginHorizontal: 4, textShadowColor: 'rgba(245,197,66,0.6)', textShadowRadius: 12 },
  rewardRow: { backgroundColor: theme.bgAlt, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 8, marginBottom: 20 },
  reward: { color: theme.gold, fontSize: 22, fontWeight: '900' },
});
