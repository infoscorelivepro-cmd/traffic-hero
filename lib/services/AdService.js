// Pubblicità con AdMob (react-native-google-mobile-ads).
//
// - In Expo Go il modulo nativo non esiste: si mostrano segnaposto e le
//   funzioni simulano il risultato, così il gioco resta provabile.
// - In una build (EAS / dev client) usa AdMob vero, con gli ID configurati in
//   lib/config/monetization.js oppure, se mancano, gli ID di test di Google.
// - Prima di caricare annunci chiede il consenso GDPR (UMP) dove richiesto.
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { ADMOB_UNITS } from '../config/monetization';
import { theme } from '../theme';

let GMA = null;
try {
  GMA = require('react-native-google-mobile-ads');
} catch (e) {
  GMA = null; // Expo Go o web
}

let noAds = false;
let ready = false;
let canRequestAds = false;
const listeners = new Set();
let interstitial = null;
let interstitialLoaded = false;

const unit = (key, testKey) => ADMOB_UNITS[key] || (GMA ? GMA.TestIds[testKey] : null);

function notify() {
  listeners.forEach((fn) => fn());
}

/** true se si stanno usando ID di test (nessun guadagno). */
export function usingTestAds() {
  return !ADMOB_UNITS.banner || !ADMOB_UNITS.interstitial || !ADMOB_UNITS.rewarded;
}

export async function initAds() {
  if (!GMA) return;
  try {
    const consent = await GMA.AdsConsent.gatherConsent();
    canRequestAds = consent.canRequestAds;
  } catch (e) {
    // se il modulo di consenso fallisce, AdMob mostrerà annunci non personalizzati
    canRequestAds = true;
  }
  if (!canRequestAds) return;
  try {
    await GMA.default().initialize();
    ready = true;
    loadInterstitial();
    notify();
  } catch (e) {
    ready = false;
  }
}

export function setNoAds(value) {
  noAds = value;
  notify();
}

function loadInterstitial() {
  if (!ready || noAds) return;
  interstitial = GMA.InterstitialAd.createForAdRequest(unit('interstitial', 'INTERSTITIAL'));
  interstitialLoaded = false;
  interstitial.addAdEventListener(GMA.AdEventType.LOADED, () => {
    interstitialLoaded = true;
  });
  interstitial.load();
}

/** Interstitial a fine livello. Risolve quando l'annuncio è chiuso (o subito se non pronto). */
export function showInterstitial() {
  if (noAds) return Promise.resolve(false);
  if (!GMA || !ready || !interstitial || !interstitialLoaded) return Promise.resolve(false);
  return new Promise((resolve) => {
    const ad = interstitial;
    const finish = (shown) => {
      ad.removeAllListeners();
      loadInterstitial(); // prepara il prossimo
      resolve(shown);
    };
    ad.addAdEventListener(GMA.AdEventType.CLOSED, () => finish(true));
    ad.addAdEventListener(GMA.AdEventType.ERROR, () => finish(false));
    ad.show().catch(() => finish(false));
  });
}

/**
 * Rewarded (+mosse). Risolve true solo se l'utente ha guardato l'annuncio fino
 * alla ricompensa. Mostrato anche agli abbonati: è una scelta dell'utente.
 */
export function showRewarded() {
  if (!GMA) return Promise.resolve(true); // Expo Go: simulato
  if (!ready) return Promise.resolve(false);
  return new Promise((resolve) => {
    const ad = GMA.RewardedAd.createForAdRequest(unit('rewarded', 'REWARDED'));
    let earned = false;
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      ad.removeAllListeners();
      resolve(earned);
    };
    const timeout = setTimeout(done, 15000); // nessun annuncio disponibile
    ad.addAdEventListener(GMA.RewardedAdEventType.LOADED, () => {
      clearTimeout(timeout);
      ad.show().catch(done);
    });
    ad.addAdEventListener(GMA.RewardedAdEventType.EARNED_REWARD, () => {
      earned = true;
    });
    ad.addAdEventListener(GMA.AdEventType.CLOSED, done);
    ad.addAdEventListener(GMA.AdEventType.ERROR, () => {
      clearTimeout(timeout);
      done();
    });
    ad.load();
  });
}

function useAdState() {
  const [, force] = useState(0);
  useEffect(() => {
    const fn = () => force((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return { show: !noAds, live: !!GMA && ready };
}

function Placeholder({ label, height }) {
  return (
    <View style={[styles.box, { height }]}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

/** Banner adattivo per la schermata di gioco. */
export function BannerAd() {
  const { show, live } = useAdState();
  if (!show) return null;
  if (!live) return GMA ? null : <Placeholder label="AD · Banner" height={50} />;
  return (
    <View style={styles.banner}>
      <GMA.BannerAd unitId={unit('banner', 'ADAPTIVE_BANNER')} size={GMA.BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
    </View>
  );
}

/** Native ad per la home, nello stile delle card del gioco. */
export function NativeAd() {
  const { show, live } = useAdState();
  const [ad, setAd] = useState(null);

  useEffect(() => {
    if (!show || !live) return undefined;
    let current = null;
    let cancelled = false;
    GMA.NativeAd.createForAdRequest(unit('native', 'NATIVE'))
      .then((loaded) => {
        if (cancelled) loaded.destroy();
        else {
          current = loaded;
          setAd(loaded);
        }
      })
      .catch(() => setAd(null));
    return () => {
      cancelled = true;
      current?.destroy();
    };
  }, [show, live]);

  if (!show) return null;
  if (!live) return GMA ? null : <Placeholder label="AD · Native" height={90} />;
  if (!ad) return null;

  const { NativeAdView, NativeAsset, NativeAssetType } = GMA;
  return (
    <NativeAdView nativeAd={ad} style={styles.native}>
      <View style={styles.nativeRow}>
        {ad.icon ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: ad.icon.url }} style={styles.nativeIcon} />
          </NativeAsset>
        ) : null}
        <View style={{ flex: 1 }}>
          <View style={styles.adBadge}>
            <Text style={styles.adBadgeText}>AD</Text>
          </View>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text style={styles.nativeHeadline} numberOfLines={1}>{ad.headline}</Text>
          </NativeAsset>
          <NativeAsset assetType={NativeAssetType.BODY}>
            <Text style={styles.nativeBody} numberOfLines={2}>{ad.body}</Text>
          </NativeAsset>
        </View>
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <Text style={styles.nativeCta}>{ad.callToAction}</Text>
        </NativeAsset>
      </View>
    </NativeAdView>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: theme.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: theme.textDim, fontSize: 12 },
  banner: { alignItems: 'center' },
  native: { backgroundColor: theme.card, borderRadius: 16, borderWidth: 1, borderColor: theme.cardBorder, padding: 12 },
  nativeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nativeIcon: { width: 48, height: 48, borderRadius: 10 },
  adBadge: { alignSelf: 'flex-start', backgroundColor: theme.gold, borderRadius: 4, paddingHorizontal: 4, marginBottom: 2 },
  adBadgeText: { color: '#3A2A00', fontSize: 9, fontWeight: '900' },
  nativeHeadline: { color: theme.text, fontWeight: '800' },
  nativeBody: { color: theme.textDim, fontSize: 12 },
  nativeCta: {
    backgroundColor: theme.gold,
    color: '#3A2A00',
    fontWeight: '900',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    overflow: 'hidden',
  },
});
