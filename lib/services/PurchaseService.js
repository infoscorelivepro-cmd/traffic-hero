// Abbonamenti e acquisti: segnaposto simulato. Sostituito con RevenueCat
// (react-native-purchases) nella PR dedicata; l'interfaccia resta identica.

export const PLANS = [
  { id: 'weekly', title: 'Weekly', price: '€1.99', period: '/ week' },
  { id: 'monthly', title: 'Monthly', price: '€4.99', period: '/ month', best: true },
];

export const GEM_PACKS = [
  { id: 'gems_small', gems: 50, price: '€0.99' },
  { id: 'gems_medium', gems: 300, price: '€4.99', best: true },
  { id: 'gems_large', gems: 800, price: '€9.99' },
];

export async function initPurchases() {}

/** true/false se lo store risponde, null se non verificabile (qui: simulato). */
export async function isSubscribed() {
  return null;
}

export async function getPlans() {
  return PLANS;
}

export async function getGemPacks() {
  return GEM_PACKS;
}

/** Ritorna { ok: boolean, cancelled?: boolean }. */
export async function buySubscription(planId) {
  return { ok: true, simulated: true };
}

export async function buyGems(packId) {
  return { ok: true, simulated: true };
}

export async function restorePurchases() {
  return false;
}
