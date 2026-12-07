# Trainland

Un puzzle rilassante di treni su isole sospese, giocabile nel browser (prima di tutto dal telefono).
Posi pochi binari sulla griglia, premi **Via!** e guardi i treni consegnare latte, carbone, legname e passeggeri.

Stato: **80 livelli** in quattro mondi (campagna, neve, deserto, costa), 20 per mondo, di difficoltà crescente: scambi,
ponti, gallerie, incroci, fattorie, miniere e boschi dove i treni vuoti caricano la merce, semafori e passaggi
a livello (trattore, gatto delle nevi, diligenza).

La costa aggiunge una regola nuova per livello: consegne in ordine, binari già posati, scorte strette, treni
lunghi, scarichi dove lasciare il vagone di coda, scambi a tempo, ponti levatoi per le barche, passerelle che
reggono un solo treno, stazioni con capienza, piattaforme girevoli per tornare indietro, isole separate da un
crepaccio (solo viadotti) e depositi che mandano treni a ripetizione.

Monete e negozio: le stelle danno monete (1 stella 10, 2 stelle 20, 3 stelle 50; rigiocando si prende solo la
differenza). Tra un livello e l'altro si apre il negozio, dove si comprano bonus da usare durante la costruzione:
pezzo extra, semaforo extra, orologio (+3 al tempo per la stella) e suggerimento (posa un pezzo della soluzione).
Le monete si guadagnano solo giocando: niente acquisti con soldi veri.

## Sviluppo

```sh
npm install
npm run dev      # server locale
npm test         # test della logica di gioco (Vitest)
npm run build    # sito statico in dist/
```

Il sito viene pubblicato su GitHub Pages da `.github/workflows/pages.yml`.

## itch.io

La build è già pronta per itch.io: `vite.config.ts` usa `base: './'`, quindi tutti i percorsi sono relativi e il gioco funziona anche dentro l'iframe di itch.

- `.github/workflows/itch.yml` (manuale da Actions, o con un tag `v*`) fa test e build, salva lo zip `trainland-itch-html5` tra gli artefatti del run e, se configurato, lo carica con butler nel canale `html5`.
- Configurazione nel repo: segreto `BUTLER_API_KEY` (chiave API di itch.io) e variabile `ITCH_TARGET` (es. `utente/trainland`).
- I `.glb` vanno solo dentro lo zip HTML5 giocabile nel browser: non caricarli mai come download separati. I crediti CC BY 4.0 vanno anche nella descrizione della pagina (vedi `CREDITS.md`).

## CrazyGames e Poki

Build separate per i due portali, con il loro SDK. Il sito GitHub Pages e lo zip per itch.io restano come prima.

```sh
npm run build:portals          # dist-crazygames/, dist-poki/ e gli zip trainland-crazygames.zip, trainland-poki.zip
npm run build:portals -- poki  # uno solo
```

- `src/portal/` è l'adapter: il gioco chiama solo `portal.*` (inizio/fine partita, pausa pubblicitaria, video con
  ricompensa, salvataggio). `vite build --mode crazygames` o `--mode poki` sceglie l'SDK; il sito normale usa
  l'adapter vuoto `web.ts`, senza pubblicità.
- Pubblicità: una pausa pubblicitaria quando si preme **Avanti** dopo un livello vinto (il portale decide se
  mostrarla), e nel negozio un **video facoltativo** che dà 30 monete, al massimo ogni 2 minuti, mai nello stesso
  passaggio tra due livelli in cui è appena stata mostrata una pausa. Nessun acquisto con soldi veri.
- Sui portali i crediti CC BY restano, ma come testo senza link esterni; sparisce la scritta "Anteprima".
- CrazyGames: progressi nel modulo dati dell'SDK (al primo avvio copia quelli già nel browser). Alla consegna
  scegliere l'opzione "Progress Save". Il festeggiamento del sito parte solo alla prima vittoria dell'ultimo
  livello di un mondo.
- Caricamento: nelle build dei portali `scripts/portal-models.ts` copia solo gli 83 modelli usati, toglie
  animazioni e scheletri e li comprime con meshopt (da 24 MB a 4,4 MB, geometria identica). All'avvio si
  scaricano circa 1-3 MB.
- Se l'SDK non si carica (adblock, altro dominio) il gioco parte lo stesso, senza video.
- Prove: CrazyGames su `localhost` mostra video finti; su altri domini aggiungere `?useLocalSdk=true`. Poki va
  provato caricando lo zip nel Poki Inspector. Gli zip escono anche dal workflow
  `.github/workflows/portals.yml` (artefatti del run).

## Struttura

- `src/core/` logica di gioco pura e deterministica: griglia, pezzi, simulazione a tick, stelle. Nessuna dipendenza da Three.js.
- `src/render/` scena Three.js: isola, binari, treni, camera isometrica.
- `src/levels/` livelli in JSON, ognuno con una soluzione di riferimento da 3 stelle verificata dai test.
- `scripts/solve.ts` strumento per chi crea livelli: disegna la soluzione da `scripts/solutions.json` come farebbe
  un giocatore, la simula e con `--write` aggiorna soluzione e obiettivi del livello
- `scripts/design.ts` progettista automatico per i livelli di neve (`N..`) e deserto (`D..`): da una bozza
  (terreno, depositi, stazioni, treni) trova i percorsi, imposta gli scambi, prova i semafori e scrive soluzione,
  obiettivi e scorte
  (`npx vite-node scripts/solve.ts [id] --write`).
- `src/i18n/` testi in italiano e inglese.
- `tests/` test unitari della logica.

## Modelli 3D

I modelli low-poly sono di [Polyfork](https://polyfork.dev), file GLB sotto licenza
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). L'elenco con la riga di credito di ogni modello è in
[CREDITS.md](CREDITS.md) e nella pagina Crediti del gioco. Le curve e gli scambi sono ottenuti piegando il modello
"Straight Track". Per riscaricare i modelli: `npm run models` (legge `scripts/models.json`).

Polyfork non è affiliato a questo progetto.
