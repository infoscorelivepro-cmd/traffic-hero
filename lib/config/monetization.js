// Configurazione monetizzazione.
//
// Gli ID reali NON stanno nel codice: si impostano come variabili d'ambiente
// (file .env in locale, oppure "EAS environment variables" per le build).
// Finché un ID manca si usano gli ID di TEST di Google: gli annunci compaiono
// ma non generano guadagni. Vedi MONETIZATION.md.
import { Platform } from 'react-native';

const env = process.env;
const pick = (ios, android) => (Platform.OS === 'ios' ? ios : android) || null;

export const ADMOB_UNITS = {
  banner: pick(env.EXPO_PUBLIC_ADMOB_BANNER_IOS, env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID),
  interstitial: pick(env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS, env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID),
  rewarded: pick(env.EXPO_PUBLIC_ADMOB_REWARDED_IOS, env.EXPO_PUBLIC_ADMOB_REWARDED_ANDROID),
  native: pick(env.EXPO_PUBLIC_ADMOB_NATIVE_IOS, env.EXPO_PUBLIC_ADMOB_NATIVE_ANDROID),
};

export const REVENUECAT_API_KEY = pick(env.EXPO_PUBLIC_REVENUECAT_IOS_KEY, env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY);

// Nome dell'entitlement creato su RevenueCat che toglie la pubblicità.
export const NO_ADS_ENTITLEMENT = 'no_ads';

// Prodotti consumabili (gemme): gli ID devono coincidere con App Store Connect / Play Console.
export const GEM_PRODUCTS = [
  { id: 'gems_small', gems: 50, fallbackPrice: '€0.99' },
  { id: 'gems_medium', gems: 300, fallbackPrice: '€4.99', best: true },
  { id: 'gems_large', gems: 800, fallbackPrice: '€9.99' },
];
