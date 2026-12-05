import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { DIRS, isHorizontal } from '../lib/game/engine';

const ARROWS = { up: '▲', down: '▼', left: '◀', right: '▶' };

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `rgb(${r},${g},${b})`;
}

// Auto "3D" (carrozzeria, bordo scuro, riflesso, parabrezza) con animazioni
// di uscita e di urto. La logica del movimento sta in lib/game/engine.js.
const Car = forwardRef(function Car({ car, cell, gap, onPress, hint }, ref) {
  const offset = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const appear = useRef(new Animated.Value(0)).current;
  const { dr, dc } = DIRS[car.dir];
  const horiz = isHorizontal(car.dir);

  useEffect(() => {
    Animated.spring(appear, { toValue: 1, useNativeDriver: true, delay: car.id * 30, bounciness: 10 }).start();
  }, []);

  useEffect(() => {
    if (!hint) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 350, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hint]);

  useImperativeHandle(ref, () => ({
    // Uscita: accelera fuori dalla griglia (curva ease-in, tipo Bézier).
    exit(distance, done) {
      const px = (distance + car.length + 2) * (cell + gap);
      Animated.timing(offset, {
        toValue: px,
        duration: 260 + distance * 45,
        easing: Easing.bezier(0.55, 0, 0.85, 0.35),
        useNativeDriver: true,
      }).start(done);
    },
    // Urto: avanza fino all'ostacolo, rimbalza e torna al posto.
    bump(distance, done) {
      const px = distance * (cell + gap) + gap + 4;
      Animated.sequence([
        Animated.timing(offset, { toValue: px, duration: 90 + distance * 40, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.parallel([
          Animated.spring(offset, { toValue: 0, useNativeDriver: true, bounciness: 12, speed: 14 }),
          Animated.timing(shake, { toValue: 0, duration: 200, useNativeDriver: true }),
        ]),
      ]).start(done);
    },
  }));

  const width = horiz ? car.length * cell + (car.length - 1) * gap : cell;
  const height = horiz ? cell : car.length * cell + (car.length - 1) * gap;
  const tx = Animated.multiply(offset, dc);
  const ty = Animated.multiply(offset, dr);
  const rotate = shake.interpolate({ inputRange: [0, 1], outputRange: ['0deg', horiz ? '3deg' : '-3deg'] });
  const color = car.color || '#E53935';
  const windshieldStyle = {
    up: { top: '12%', left: '18%', right: '18%', height: Math.min(cell * 0.28, 16) },
    down: { bottom: '12%', left: '18%', right: '18%', height: Math.min(cell * 0.28, 16) },
    left: { left: '10%', top: '18%', bottom: '18%', width: Math.min(cell * 0.28, 16) },
    right: { right: '10%', top: '18%', bottom: '18%', width: Math.min(cell * 0.28, 16) },
  }[car.dir];

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          left: car.col * (cell + gap),
          top: car.row * (cell + gap),
          width,
          height,
          transform: [{ translateX: tx }, { translateY: ty }, { rotate }, { scale: Animated.multiply(appear, pulse) }],
        },
      ]}
    >
      <Pressable onPress={() => onPress(car.id)} style={StyleSheet.absoluteFill} hitSlop={4}>
        <View style={[styles.body, { backgroundColor: color, borderColor: shade(color, -60) }]}>
          <View style={[styles.shine, horiz ? styles.shineH : styles.shineV]} />
          <View style={[styles.windshield, windshieldStyle]} />
          <View style={styles.arrowBadge}>
            <Text style={[styles.arrow, { fontSize: Math.max(12, cell * 0.32) }]}>{ARROWS[car.dir]}</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
});

export default Car;

const styles = StyleSheet.create({
  wrap: { position: 'absolute', padding: 2 },
  body: {
    flex: 1,
    borderRadius: 12,
    borderBottomWidth: 5,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  shine: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.28)', borderRadius: 8 },
  shineH: { top: 3, left: 6, right: 6, height: '30%' },
  shineV: { top: 6, bottom: 6, left: 3, width: '30%' },
  windshield: { position: 'absolute', backgroundColor: 'rgba(20,30,60,0.55)', borderRadius: 4 },
  arrowBadge: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 20,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  arrow: { color: '#fff', fontWeight: '900' },
});
