import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Board from '../components/Board';
import WinModal from '../components/WinModal';
import GoldButton from '../components/GoldButton';
import { computeMove, freeCars, moveLimit } from '../lib/game/engine';
import { getLevel, TOTAL_LEVELS } from '../lib/game/levels';
import { starsFor, rewardFor } from '../lib/storage/progress';
import { BannerAd, showRewarded } from '../lib/services/AdService';
import { play } from '../lib/services/SoundService';
import { theme } from '../lib/theme';

const HINT_COST = 20; // monete
const EXTRA_MOVES = 5;
const EXTRA_MOVES_GEMS = 5;

export default function GameScreen({ levelId, progress, onWin, onNext, onBack, onSpend }) {
  const level = getLevel(levelId);
  const { width } = useWindowDimensions();
  const [cars, setCars] = useState(level.cars);
  const [moves, setMoves] = useState(0);
  const [limit, setLimit] = useState(moveLimit(level));
  const [busy, setBusy] = useState(false);
  const [hintId, setHintId] = useState(null);
  const [result, setResult] = useState(null); // { stars, reward } quando vinto
  const [outOfMoves, setOutOfMoves] = useState(false);
  const carRefs = useRef({});

  const reset = useCallback(() => {
    carRefs.current = {};
    setCars(level.cars);
    setMoves(0);
    setLimit(moveLimit(level));
    setHintId(null);
    setResult(null);
    setOutOfMoves(false);
    setBusy(false);
  }, [level]);

  useEffect(reset, [levelId]);

  const finishMove = (nextCars, usedMoves) => {
    setBusy(false);
    if (nextCars.length === 0) {
      const stars = starsFor(usedMoves, level.cars.length);
      const reward = rewardFor(stars);
      play('win');
      setResult({ stars, reward });
      onWin(levelId, stars, reward);
    } else if (usedMoves >= limit) {
      play('lose');
      setOutOfMoves(true);
    }
  };

  const onCarPress = (carId) => {
    if (busy || result || outOfMoves) return;
    const move = computeMove(level, cars, carId);
    if (move.type === 'invalid') return;
    const used = moves + 1;
    setMoves(used);
    setHintId(null);
    setBusy(true);
    const ref = carRefs.current[carId];
    if (move.type === 'exit') {
      play('exit');
      const nextCars = cars.filter((c) => c.id !== carId);
      const done = () => {
        setCars(nextCars);
        finishMove(nextCars, used);
      };
      ref ? ref.exit(move.distance, done) : done();
    } else {
      play('bump');
      const done = () => finishMove(cars, used);
      ref ? ref.bump(move.distance, done) : done();
    }
  };

  const onHint = () => {
    if (progress.coins < HINT_COST || busy) return;
    const free = freeCars(level, cars);
    if (!free.length) return;
    onSpend({ coins: HINT_COST });
    setHintId(free[0].id);
  };

  const extraMovesWithAd = async () => {
    const ok = await showRewarded();
    if (ok) {
      setLimit((l) => l + EXTRA_MOVES);
      setOutOfMoves(false);
    }
  };

  const extraMovesWithGems = () => {
    if (progress.gems < EXTRA_MOVES_GEMS) return;
    onSpend({ gems: EXTRA_MOVES_GEMS });
    setLimit((l) => l + EXTRA_MOVES);
    setOutOfMoves(false);
  };

  const left = Math.max(0, limit - moves);
  const boardSize = Math.min(width - 32, 480);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.round}>
          <Text style={styles.roundText}>‹</Text>
        </Pressable>
        <View style={styles.levelBadge}>
          <Text style={styles.levelLabel}>LEVEL</Text>
          <Text style={styles.levelNum}>{levelId}</Text>
        </View>
        <Pressable onPress={reset} style={styles.round}>
          <Text style={styles.roundText}>↻</Text>
        </Pressable>
      </View>

      <View style={styles.stats}>
        <Stat label="MOVES" value={left} warn={left <= 2} />
        <Stat label="CARS" value={cars.length} />
        <Stat label="🪙" value={progress.coins} />
      </View>

      <View style={styles.boardWrap}>
        <Board level={level} cars={cars} size={boardSize} onCarPress={onCarPress} carRefs={carRefs} hintId={hintId} />
      </View>

      <View style={styles.tools}>
        <GoldButton title={`💡 HINT · ${HINT_COST}🪙`} variant="dark" small onPress={onHint} disabled={progress.coins < HINT_COST} style={{ flex: 1 }} />
      </View>

      <BannerAd />

      <WinModal
        visible={!!result}
        level={levelId}
        stars={result?.stars || 0}
        reward={result?.reward || 0}
        isLast={levelId >= TOTAL_LEVELS}
        onNext={onNext}
        onLevels={onBack}
      />

      <Modal visible={outOfMoves} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.card}>
            <Text style={styles.outTitle}>OUT OF MOVES</Text>
            <Text style={styles.outText}>{cars.length} cars still stuck. Get {EXTRA_MOVES} more moves?</Text>
            <GoldButton title={`▶ WATCH AD · +${EXTRA_MOVES}`} onPress={extraMovesWithAd} style={styles.full} />
            <GoldButton
              title={`💎 ${EXTRA_MOVES_GEMS} · +${EXTRA_MOVES}`}
              variant="gem"
              small
              disabled={progress.gems < EXTRA_MOVES_GEMS}
              onPress={extraMovesWithGems}
              style={[styles.full, { marginTop: 10 }]}
            />
            <GoldButton title="RETRY" variant="dark" small onPress={reset} style={[styles.full, { marginTop: 10 }]} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Stat({ label, value, warn }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, warn && { color: theme.danger }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.card, borderWidth: 1, borderColor: theme.cardBorder, alignItems: 'center', justifyContent: 'center' },
  roundText: { color: theme.gold, fontSize: 24, fontWeight: '900' },
  levelBadge: { alignItems: 'center' },
  levelLabel: { color: theme.textDim, fontSize: 12, fontWeight: '800', letterSpacing: 3 },
  levelNum: { color: theme.gold, fontSize: 32, fontWeight: '900', textShadowColor: 'rgba(245,197,66,0.5)', textShadowRadius: 10 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: theme.card, borderRadius: 14, borderWidth: 1, borderColor: theme.cardBorder, paddingVertical: 8, alignItems: 'center' },
  statLabel: { color: theme.textDim, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  statValue: { color: theme.text, fontSize: 22, fontWeight: '900' },
  boardWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tools: { flexDirection: 'row', gap: 10 },
  overlay: { flex: 1, backgroundColor: 'rgba(5,8,20,0.82)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  card: { alignSelf: 'stretch', backgroundColor: theme.card, borderRadius: 24, borderWidth: 2, borderColor: theme.danger, padding: 24, alignItems: 'center' },
  outTitle: { color: theme.danger, fontSize: 26, fontWeight: '900', letterSpacing: 2 },
  outText: { color: theme.textDim, textAlign: 'center', marginVertical: 14 },
  full: { alignSelf: 'stretch' },
});
