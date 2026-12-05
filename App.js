import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, View, Platform, StatusBar as RNStatusBar } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import HomeScreen from './screens/HomeScreen';
import LevelsScreen from './screens/LevelsScreen';
import GameScreen from './screens/GameScreen';
import ShopScreen from './screens/ShopScreen';
import { loadProgress, saveProgress, applyWin } from './lib/storage/progress';
import { TOTAL_LEVELS } from './lib/game/levels';
import { initAds, setNoAds, showInterstitial } from './lib/services/AdService';
import { initPurchases, isSubscribed, onSubscriptionChange } from './lib/services/PurchaseService';
import { initSounds, setSoundEnabled } from './lib/services/SoundService';
import { theme } from './lib/theme';

const INTERSTITIAL_EVERY = 2; // livelli completati tra un interstitial e l'altro

export default function App() {
  const [progress, setProgress] = useState(null);
  const [screen, setScreen] = useState('home');
  const [levelId, setLevelId] = useState(1);
  const wins = useRef(0);
  const lastAdAt = useRef(0);

  // Caricamento iniziale: progresso salvato + servizi.
  useEffect(() => {
    (async () => {
      const saved = await loadProgress();
      setProgress(saved);
      setSoundEnabled(saved.sound);
      initSounds();
      await initPurchases();
      const subscribed = await isSubscribed();
      await initAds();
      if (typeof subscribed === "boolean" && subscribed !== saved.noAds) update({ noAds: subscribed });
      else setNoAds(saved.noAds);
    })();
    // Rinnovi e scadenze dell'abbonamento arrivano anche mentre l'app è aperta.
    return onSubscriptionChange((active) => update({ noAds: active }));
  }, []);

  // Aggiorna e salva. `patch` può essere un oggetto o una funzione (p) => oggetto.
  const update = useCallback((patch) => {
    setProgress((prev) => {
      const next = { ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) };
      saveProgress(next);
      setNoAds(next.noAds);
      setSoundEnabled(next.sound);
      return next;
    });
  }, []);

  const startLevel = (id) => {
    setLevelId(id);
    setScreen('game');
  };

  const onWin = (id, stars, reward) => {
    setProgress((prev) => {
      const next = applyWin(prev, id, stars, TOTAL_LEVELS, reward);
      saveProgress(next);
      return next;
    });
    wins.current += 1;
  };

  const afterLevel = async (go) => {
    // Interstitial solo dopo una vittoria, ogni INTERSTITIAL_EVERY livelli completati.
    if (!progress.noAds && wins.current - lastAdAt.current >= INTERSTITIAL_EVERY) {
      lastAdAt.current = wins.current;
      await showInterstitial();
    }
    go();
  };

  const onSpend = ({ coins = 0, gems = 0 }) => update((p) => ({ coins: p.coins - coins, gems: p.gems - gems }));

  if (!progress) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={theme.gold} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      {screen === 'home' && (
        <HomeScreen
          progress={progress}
          onPlay={() => startLevel(Math.min(progress.unlocked, TOTAL_LEVELS))}
          onLevels={() => setScreen('levels')}
          onShop={() => setScreen('shop')}
          onToggleSound={() => update((p) => ({ sound: !p.sound }))}
        />
      )}
      {screen === 'levels' && (
        <LevelsScreen progress={progress} onSelect={startLevel} onBack={() => setScreen('home')} onShop={() => setScreen('shop')} />
      )}
      {screen === 'game' && (
        <GameScreen
          key={levelId}
          levelId={levelId}
          progress={progress}
          onWin={onWin}
          onSpend={onSpend}
          onNext={() => afterLevel(() => setLevelId((id) => Math.min(id + 1, TOTAL_LEVELS)))}
          onBack={() => afterLevel(() => setScreen('levels'))}
        />
      )}
      {screen === 'shop' && <ShopScreen progress={progress} onBack={() => setScreen('home')} onUpdate={update} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  center: { alignItems: 'center', justifyContent: 'center' },
});
