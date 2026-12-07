// Avvio: prima l'SDK del portale (se c'è) e il suo salvataggio, poi il gioco.
// Il gioco legge i salvataggi già al caricamento dei moduli, per questo è importato dopo.
import { initPortal, portal } from './portal';
import { useStore } from './save';

(async () => {
  await initPortal();
  const s = portal.store();
  if (s) useStore(s);
  await import('./main');
})();
