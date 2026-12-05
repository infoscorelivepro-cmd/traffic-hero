# Pubblicità, abbonamenti e pubblicazione

Il codice è pronto. Per guadagnare davvero servono i **tuoi** account: finché mancano, il gioco usa gli ID di test di Google (gli annunci si vedono ma non pagano) e gli acquisti sono simulati solo in sviluppo.

> **Expo Go non basta**: AdMob e RevenueCat sono moduli nativi. In Expo Go il gioco funziona con segnaposto; per provare annunci e acquisti veri serve una build (`eas build --profile development`).

## 1. AdMob (pubblicità)

1. Su [admob.google.com](https://admob.google.com) crea due app (Android e iOS) chiamate "Traffic Jam".
2. Per ogni app crea 4 unità pubblicitarie: **Banner** (schermata di gioco), **Interstitial** (fine livello), **Rewarded** (+5 mosse), **Native avanzato** (home).
3. In `app.json`, sostituisci `androidAppId` e `iosAppId` (ora sono quelli di test `ca-app-pub-3940256099942544~...`) con gli **App ID** delle tue app (formato `ca-app-pub-XXXX~YYYY`).
4. Gli **ID delle unità** (formato `ca-app-pub-XXXX/ZZZZ`) vanno nelle variabili `EXPO_PUBLIC_ADMOB_*` (vedi `.env.example`).
5. In AdMob → Privacy e messaggi, attiva il messaggio **GDPR** (obbligatorio in UE): l'app lo mostra da sola al primo avvio.

## 2. RevenueCat (abbonamento No Ads + gemme)

1. Crea i prodotti negli store:
   - **Abbonamenti** (stesso gruppo): settimanale €1.99, mensile €4.99.
   - **Consumabili**: `gems_small` (50 gemme), `gems_medium` (300), `gems_large` (800). Prezzi suggeriti €0.99 / €4.99 / €9.99.
2. Su [app.revenuecat.com](https://app.revenuecat.com) crea il progetto, collega App Store Connect e Google Play, importa i prodotti.
3. Crea l'entitlement **`no_ads`** e assegnagli i due abbonamenti.
4. Crea un offering **current** con i pacchetti *Weekly* e *Monthly*.
5. Copia le **Public SDK key** (iOS `appl_...`, Android `goog_...`) in `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.

## 3. Build e pubblicazione con Expo (EAS)

```bash
npm install -g eas-cli
eas login                     # con il tuo account Expo
eas init                      # collega il progetto (aggiunge projectId in app.json)
eas env:create                # inserisci le variabili EXPO_PUBLIC_* (oppure dal sito expo.dev)
eas build --profile preview --platform android   # APK da installare e provare
eas build --profile production --platform all    # build per gli store
eas submit --platform android                    # / ios
```

Servono anche: account **Google Play Console** (25 $ una tantum) e **Apple Developer** (99 $/anno), una **privacy policy** pubblica (obbligatoria con AdMob), e la dichiarazione "contiene annunci" negli store.

## Dove sta il codice

| File | Cosa fa |
|---|---|
| `lib/config/monetization.js` | ID annunci, chiavi RevenueCat, prodotti gemme |
| `lib/services/AdService.js` | Consenso GDPR, banner, interstitial, rewarded, native |
| `lib/services/PurchaseService.js` | Abbonamento, gemme, ripristino acquisti |
