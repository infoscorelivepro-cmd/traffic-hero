# Traffic Jam

Puzzle di traffico: tocca le auto per farle uscire nella direzione della freccia. Se un'altra auto è davanti, l'auto urta e torna indietro (la mossa conta comunque). Obiettivo: liberare la griglia entro il limite di mosse.

## Avvio

```bash
npm install
npx expo start        # Expo Go su telefono
npm run web           # anteprima nel browser
npm test              # test del motore, dei livelli e del salvataggio
```

## Struttura

| Percorso | Contenuto |
|---|---|
| `App.js` | Navigazione tra schermate, caricamento/salvataggio progresso |
| `screens/` | Home, Livelli, Gioco, Shop |
| `components/` | Griglia, auto animate, bottoni oro, schermata vittoria |
| `lib/game/engine.js` | Regole di movimento e blocco, risolutore |
| `lib/game/generator.js` | Generatore deterministico di livelli risolvibili |
| `lib/game/levels.json` | 50 livelli (rigenera con `node scripts/generate-levels.mjs`) |
| `lib/storage/progress.js` | Progresso su AsyncStorage (livelli, stelle, monete, gemme) |
| `lib/services/` | Pubblicità, acquisti, suoni |
