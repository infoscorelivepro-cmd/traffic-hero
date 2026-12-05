import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import GoldButton from '../components/GoldButton';
import CurrencyBar from '../components/CurrencyBar';
import {
  getPlans,
  getGemPacks,
  buySubscription,
  buyGems,
  restorePurchases,
} from '../lib/services/PurchaseService';
import { theme } from '../lib/theme';

// Cambio gemme -> monete (economia interna, nessun acquisto reale).
const COIN_PACKS = [
  { id: 'coins_200', coins: 200, gems: 10 },
  { id: 'coins_700', coins: 700, gems: 30 },
];

export default function ShopScreen({ progress, onBack, onUpdate }) {
  const [plans, setPlans] = useState([]);
  const [packs, setPacks] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getPlans().then(setPlans);
    getGemPacks().then(setPacks);
  }, []);

  const run = async (fn) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      Alert.alert('Purchase failed', String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  const subscribe = (plan) =>
    run(async () => {
      const res = await buySubscription(plan.id);
      if (res.ok) onUpdate({ noAds: true });
      else if (res.error) Alert.alert('Purchase failed', res.error);
    });

  const gems = (pack) =>
    run(async () => {
      const res = await buyGems(pack.id);
      if (res.ok) onUpdate((p) => ({ gems: p.gems + pack.gems }));
      else if (res.error) Alert.alert('Purchase failed', res.error);
    });

  const coins = (pack) => {
    if (progress.gems < pack.gems) return;
    onUpdate((p) => ({ gems: p.gems - pack.gems, coins: p.coins + pack.coins }));
  };

  const restore = () =>
    run(async () => {
      const active = await restorePurchases();
      onUpdate({ noAds: active });
      Alert.alert(active ? 'Subscription restored' : 'No active subscription found');
    });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.title}>SHOP</Text>
        <CurrencyBar coins={progress.coins} gems={progress.gems} />
      </View>
      <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 30 }}>
        <View style={[styles.section, styles.vip]}>
          <Text style={styles.sectionTitle}>👑 NO ADS PASS</Text>
          {progress.noAds ? (
            <Text style={styles.active}>Active — enjoy ad-free play!</Text>
          ) : (
            <>
              <Text style={styles.desc}>Remove all ads. Cancel anytime.</Text>
              {plans.map((plan) => (
                <GoldButton
                  key={plan.id}
                  title={`${plan.price} ${plan.period}`}
                  subtitle={plan.best ? 'BEST VALUE' : plan.title.toUpperCase()}
                  variant={plan.best ? 'gold' : 'dark'}
                  onPress={() => subscribe(plan)}
                  disabled={busy}
                  style={{ marginTop: 10 }}
                />
              ))}
            </>
          )}
          {!progress.noAds && (
            <Text style={styles.legal}>
              Auto-renewing subscription. Payment is charged to your store account and renews automatically
              unless cancelled at least 24 hours before the end of the period. Manage or cancel in your store
              account settings.
            </Text>
          )}
          <Pressable onPress={restore} style={{ marginTop: 12 }}>
            <Text style={styles.link}>Restore purchases</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💎 GEMS</Text>
          <View style={styles.grid}>
            {packs.map((pack) => (
              <Pressable key={pack.id} onPress={() => gems(pack)} disabled={busy} style={[styles.item, pack.best && styles.itemBest]}>
                <Text style={styles.itemIcon}>💎</Text>
                <Text style={styles.itemQty}>{pack.gems}</Text>
                <Text style={styles.itemPrice}>{pack.price}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🪙 COINS</Text>
          <View style={styles.grid}>
            {COIN_PACKS.map((pack) => (
              <Pressable
                key={pack.id}
                onPress={() => coins(pack)}
                style={[styles.item, progress.gems < pack.gems && { opacity: 0.5 }]}
              >
                <Text style={styles.itemIcon}>🪙</Text>
                <Text style={styles.itemQty}>{pack.coins}</Text>
                <Text style={styles.itemPrice}>💎 {pack.gems}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.card, alignItems: 'center', justifyContent: 'center' },
  backText: { color: theme.gold, fontSize: 28, fontWeight: '900', marginTop: -4 },
  title: { color: theme.gold, fontSize: 24, fontWeight: '900', letterSpacing: 3 },
  section: { backgroundColor: theme.card, borderRadius: 20, borderWidth: 1, borderColor: theme.cardBorder, padding: 16 },
  vip: { borderColor: theme.gold, borderWidth: 2 },
  sectionTitle: { color: theme.gold, fontSize: 18, fontWeight: '900', letterSpacing: 1.5 },
  desc: { color: theme.textDim, marginTop: 4 },
  active: { color: theme.success, marginTop: 8, fontWeight: '800' },
  legal: { color: theme.textDim, fontSize: 10, marginTop: 12, lineHeight: 14 },
  link: { color: theme.textDim, textAlign: 'center', textDecorationLine: 'underline' },
  grid: { flexDirection: 'row', gap: 10, marginTop: 12 },
  item: { flex: 1, backgroundColor: theme.bgAlt, borderRadius: 16, borderWidth: 1, borderColor: theme.cardBorder, paddingVertical: 14, alignItems: 'center' },
  itemBest: { borderColor: theme.gem },
  itemIcon: { fontSize: 26 },
  itemQty: { color: theme.text, fontSize: 18, fontWeight: '900', marginTop: 4 },
  itemPrice: { color: theme.gold, fontWeight: '800', marginTop: 2 },
});
