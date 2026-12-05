// Traffic Jam – motore di gioco (logica pura, nessuna dipendenza da React).
//
// Regole:
// - Ogni auto occupa `length` celle in linea e punta nella direzione `dir`
//   ('up' | 'down' | 'left' | 'right'). Le auto orizzontali puntano
//   left/right, quelle verticali up/down.
// - Toccando un'auto, questa si muove SOLO nella direzione della freccia.
// - Se tutte le celle tra il muso dell'auto e il bordo sono libere, l'auto
//   esce dalla griglia e viene rimossa.
// - Se c'è un'altra auto sul percorso, l'auto avanza fino all'ostacolo,
//   "urta" e torna al suo posto: la mossa viene comunque contata.
// - Il livello è vinto quando tutte le auto sono uscite.
//
// Coordinate: `row`/`col` indicano la cella in alto a sinistra dell'auto.

export const DIRS = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 },
};

export function isHorizontal(dir) {
  return dir === 'left' || dir === 'right';
}

/** Celle occupate da un'auto, in ordine alto→basso / sinistra→destra. */
export function carCells(car) {
  const cells = [];
  const horiz = isHorizontal(car.dir);
  for (let i = 0; i < car.length; i++) {
    cells.push(horiz ? { row: car.row, col: car.col + i } : { row: car.row + i, col: car.col });
  }
  return cells;
}

/** Cella del muso (quella più avanti nella direzione della freccia). */
export function frontCell(car) {
  const cells = carCells(car);
  return car.dir === 'right' || car.dir === 'down' ? cells[cells.length - 1] : cells[0];
}

function key(r, c) {
  return r * 100 + c;
}

/** Mappa cella -> id auto. */
export function buildOccupancy(cars) {
  const occ = new Map();
  for (const car of cars) {
    for (const { row, col } of carCells(car)) occ.set(key(row, col), car.id);
  }
  return occ;
}

function inside(level, r, c) {
  return r >= 0 && r < level.rows && c >= 0 && c < level.cols;
}

/**
 * Calcola il risultato del tocco su un'auto, senza modificare lo stato.
 * Ritorna:
 *  { type: 'exit', distance }                       l'auto esce (distance = celle fino al bordo)
 *  { type: 'blocked', distance, blockerId }         l'auto urta `blockerId` dopo `distance` celle libere
 *  { type: 'invalid' }                              id non trovato
 */
export function computeMove(level, cars, carId) {
  const car = cars.find((c) => c.id === carId);
  if (!car) return { type: 'invalid' };
  const occ = buildOccupancy(cars);
  const { dr, dc } = DIRS[car.dir];
  let { row: r, col: c } = frontCell(car);
  let distance = 0;
  for (;;) {
    r += dr;
    c += dc;
    if (!inside(level, r, c)) return { type: 'exit', distance };
    const other = occ.get(key(r, c));
    if (other !== undefined && other !== car.id) {
      return { type: 'blocked', distance, blockerId: other };
    }
    distance++;
  }
}

/** Applica il tocco. Ritorna { cars, result } con le auto aggiornate (immutabile). */
export function applyMove(level, cars, carId) {
  const result = computeMove(level, cars, carId);
  if (result.type === 'exit') {
    return { cars: cars.filter((c) => c.id !== carId), result };
  }
  return { cars, result };
}

export function isWon(cars) {
  return cars.length === 0;
}

/** Auto che in questo momento possono uscire. */
export function freeCars(level, cars) {
  return cars.filter((car) => computeMove(level, cars, car.id).type === 'exit');
}

/**
 * Verifica la struttura di un livello: auto dentro la griglia,
 * nessuna sovrapposizione, direzioni e lunghezze valide.
 * Ritorna un array di errori (vuoto se il livello è valido).
 */
export function validateLevel(level) {
  const errors = [];
  if (!(level.rows > 0 && level.cols > 0)) errors.push('dimensioni griglia non valide');
  const seen = new Map();
  const ids = new Set();
  for (const car of level.cars || []) {
    if (ids.has(car.id)) errors.push(`id duplicato ${car.id}`);
    ids.add(car.id);
    if (!DIRS[car.dir]) errors.push(`auto ${car.id}: direzione "${car.dir}" non valida`);
    if (!(car.length >= 1)) errors.push(`auto ${car.id}: lunghezza non valida`);
    for (const { row, col } of carCells(car)) {
      if (!inside(level, row, col)) errors.push(`auto ${car.id}: fuori griglia (${row},${col})`);
      const k = key(row, col);
      if (seen.has(k)) errors.push(`auto ${car.id} sovrapposta a ${seen.get(k)} in (${row},${col})`);
      seen.set(k, car.id);
    }
  }
  if (!level.cars || level.cars.length === 0) errors.push('nessuna auto');
  return errors;
}

/**
 * Risolve il livello. Poiché un'auto bloccata non cambia posizione, far uscire
 * un'auto non può mai bloccarne un'altra: il livello è risolvibile se e solo se
 * c'è sempre almeno un'auto libera. Una strategia golosa è quindi ottima e la
 * soluzione minima usa esattamente un tocco per auto.
 *
 * Ritorna { solvable, order, stuck } dove `order` è una sequenza vincente di id
 * e `stuck` le auto che restano bloccate (in ciclo) se non risolvibile.
 */
export function solve(level) {
  let cars = level.cars.slice();
  const order = [];
  while (cars.length) {
    const free = freeCars(level, cars);
    if (!free.length) return { solvable: false, order, stuck: cars.map((c) => c.id) };
    const id = free[0].id;
    order.push(id);
    cars = cars.filter((c) => c.id !== id);
  }
  return { solvable: true, order, stuck: [] };
}

/** Mosse a disposizione: minimo indispensabile + margine. */
export function moveLimit(level, slack = 3) {
  return level.cars.length + slack;
}
