// Punto unico verso il portale. La build sceglie l'adapter con la "mode" di Vite:
// `vite build --mode crazygames` o `--mode poki`; qualsiasi altra mode è il sito normale.
// Gli adapter non usati non finiscono nel bundle.
import type { PortalAdapter } from './types';
import { web } from './web';

let impl: PortalAdapter = web;
let playing = false;
let adHooks = { start: () => {}, end: () => {} };

export const PORTAL = import.meta.env.MODE === 'crazygames' || import.meta.env.MODE === 'poki' ? import.meta.env.MODE : 'web';

export async function initPortal() {
  try {
    // Confronti diretti con MODE: Vite li risolve in build e toglie l'adapter che non serve.
    if (import.meta.env.MODE === 'crazygames') impl = (await import('./crazygames')).crazygames;
    else if (import.meta.env.MODE === 'poki') impl = (await import('./poki')).poki;
    await impl.init();
  } catch (e) {
    console.warn('SDK del portale non disponibile, si gioca senza pubblicità', e);
    impl = web;
  }
}

export const portal = {
  get name() {
    return impl.name;
  },
  get hasRewarded() {
    return impl.hasRewarded;
  },
  get externalLinks() {
    return impl.externalLinks;
  },
  store: () => impl.store(),
  loadingFinished: () => impl.loadingFinished(),
  happytime: () => impl.happytime(),
  onMuteRequest: (fn: (m: boolean) => void) => impl.onMuteRequest(fn),
  /** Chi gestisce audio e input durante i video. */
  setAdHooks(start: () => void, end: () => void) {
    adHooks = { start, end };
  },
  /** Segnala inizio/fine del gioco vero (costruzione e corsa dei treni). Chiamate doppie ignorate. */
  setPlaying(on: boolean) {
    if (on === playing) return;
    playing = on;
    if (on) impl.gameplayStart();
    else impl.gameplayStop();
  },
  async commercialBreak(): Promise<boolean> {
    this.setPlaying(false);
    let shown = false;
    try {
      shown = await impl.commercialBreak(() => {
        shown = true;
        adHooks.start();
      });
    } finally {
      if (shown) adHooks.end();
    }
    return shown;
  },
  async rewardedBreak(): Promise<boolean> {
    this.setPlaying(false);
    let started = false;
    try {
      return await impl.rewardedBreak(() => {
        started = true;
        adHooks.start();
      });
    } finally {
      if (started) adHooks.end();
    }
  },
};
