// Pubblicità: segnaposto. Sostituito con AdMob reale (react-native-google-mobile-ads)
// nella PR dedicata; l'interfaccia resta identica.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';

let noAds = false;

export async function initAds() {}
export function setNoAds(value) {
  noAds = value;
}

/** Interstitial a fine livello. Risolve quando la pubblicità è chiusa. */
export async function showInterstitial() {
  return !noAds;
}

/** Rewarded: risolve true se l'utente ha guadagnato la ricompensa. */
export async function showRewarded() {
  return true;
}

function Placeholder({ label, height }) {
  if (noAds) return null;
  return (
    <View style={[styles.box, { height }]}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

export function BannerAd() {
  return <Placeholder label="AD · Banner" height={50} />;
}

export function NativeAd() {
  return <Placeholder label="AD · Native" height={90} />;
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
});
