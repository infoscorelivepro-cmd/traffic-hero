// Abbonamenti e acquisti con RevenueCat (react-native-purchases).
//
// - Abbonamento "No Ads" (settimanale €1.99 / mensile €4.99): sono i pacchetti
//   dell'offering "current" su RevenueCat, che sbloccano l'entitlement `no_ads`.
// - Gemme: prodotti consumabili (GEM_PRODUCTS in lib/config/monetization.js).
// - Senza chiave RevenueCat: in sviluppo gli acquisti sono simulati, in una
//   build di produzione sono disattivati (nessun regalo per errore).
import { Platform } from 'react-native';
import { REVENUECAT_API_KEY, NO_ADS_ENTITLEMENT, GEM_PRODUCTS } from '../config/monetization';

let Purchases = null;
try {
  Purchases = require('react-native-purchases').default;
} catch (e) {
  Purchases = null;
}

const SIMULATED = !REVENUECAT_API_KEY || !Purchases || Platform.OS === 'web';
const DEV = typeof __DEV__ !== 'undefined' && __DEV__;

export const FALLBACK_PLANS = [
  { id: 'weekly', title: 'Weekly', price: '€1.99', period: '/ week' },
  { id: 'monthly', title: 'Monthly', price: '€4.99', period: '/ month', best: true },
];

let configured = false;
let packages = {}; // id piano -> PurchasesPackage
let gemProducts = {}; // id prodotto -> PurchasesStoreProduct
const subscriptionListeners = new Set();

export function purchasesAvailable() {
  return !SIMULATED || DEV;
}

export function isSimulated() {
  return SIMULATED;
}

export async function initPurchases() {
  if (SIMULATED || configured) return;
  try {
    Purchases.configure({ apiKey: REVENUECAT_API_KEY });
    configured = true;
    Purchases.addCustomerInfoUpdateListener((info) => {
      const active = hasNoAds(info);
      subscriptionListeners.forEach((fn) => fn(active));
    });
  } catch (e) {
    configured = false;
  }
}

/** Chiamato quando lo stato dell'abbonamento cambia (rinnovo, scadenza...). */
export function onSubscriptionChange(fn) {
  subscriptionListeners.add(fn);
  return () => subscriptionListeners.delete(fn);
}

function hasNoAds(info) {
  return !!info?.entitlements?.active?.[NO_ADS_ENTITLEMENT];
}

/** true/false se lo store risponde, null se non verificabile (simulato o offline). */
export async function isSubscribed() {
  if (!configured) return null;
  try {
    return hasNoAds(await Purchases.getCustomerInfo());
  } catch (e) {
    return null;
  }
}

const PERIOD = { WEEKLY: '/ week', MONTHLY: '/ month', ANNUAL: '/ year' };

export async function getPlans() {
  if (!configured) return FALLBACK_PLANS;
  try {
    const offerings = await Purchases.getOfferings();
    const available = offerings.current?.availablePackages || [];
    if (!available.length) return FALLBACK_PLANS;
    packages = {};
    return available.map((pkg) => {
      packages[pkg.identifier] = pkg;
      return {
        id: pkg.identifier,
        title: pkg.product.title,
        price: pkg.product.priceString,
        period: PERIOD[pkg.packageType] || '',
        best: pkg.packageType === 'MONTHLY',
      };
    });
  } catch (e) {
    return FALLBACK_PLANS;
  }
}

export async function getGemPacks() {
  const base = GEM_PRODUCTS.map((p) => ({ id: p.id, gems: p.gems, price: p.fallbackPrice, best: p.best }));
  if (!configured) return base;
  try {
    const products = await Purchases.getProducts(
      GEM_PRODUCTS.map((p) => p.id),
      Purchases.PRODUCT_CATEGORY.NON_SUBSCRIPTION,
    );
    gemProducts = {};
    products.forEach((p) => (gemProducts[p.identifier] = p));
    return base.map((p) => (gemProducts[p.id] ? { ...p, price: gemProducts[p.id].priceString } : p));
  } catch (e) {
    return base;
  }
}

function simulated() {
  if (DEV) return { ok: true, simulated: true };
  return { ok: false, error: 'Purchases are not available right now.' };
}

function failure(e) {
  if (e?.userCancelled) return { ok: false, cancelled: true };
  return { ok: false, error: e?.message || 'Purchase failed' };
}

/** Ritorna { ok, cancelled?, error? }. */
export async function buySubscription(planId) {
  if (!configured) return simulated();
  const pkg = packages[planId];
  if (!pkg) return { ok: false, error: 'Plan not available' };
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return { ok: hasNoAds(customerInfo) };
  } catch (e) {
    return failure(e);
  }
}

export async function buyGems(productId) {
  if (!configured) return simulated();
  const product = gemProducts[productId];
  if (!product) return { ok: false, error: 'Product not available' };
  try {
    await Purchases.purchaseStoreProduct(product);
    return { ok: true };
  } catch (e) {
    return failure(e);
  }
}

export async function restorePurchases() {
  if (!configured) return false;
  try {
    return hasNoAds(await Purchases.restorePurchases());
  } catch (e) {
    return false;
  }
}
