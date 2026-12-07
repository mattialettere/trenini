// CrazyGames HTML5 SDK v3: https://docs.crazygames.com/sdk/intro/
import type { PortalAdapter, Store } from './types';

const sdk = () => (window as any).CrazyGames?.SDK;
let active = false;

function requestAd(type: 'midgame' | 'rewarded', onStart: () => void): Promise<boolean> {
  if (!active) return Promise.resolve(false);
  return new Promise((resolve) => {
    let started = false;
    try {
      sdk().ad.requestAd(type, {
        adStarted: () => {
          started = true;
          onStart();
        },
        adFinished: () => resolve(started || type === 'rewarded'),
        // Nessun premio in caso di errore (adblock, nessun annuncio, attesa tra due video).
        adError: () => resolve(false),
      });
    } catch {
      resolve(false);
    }
  });
}

export const crazygames: PortalAdapter = {
  name: 'crazygames',
  get hasRewarded() {
    return active;
  },
  externalLinks: false,
  async init() {
    const s = sdk();
    if (!s) return;
    await s.init();
    // Fuori dai domini CrazyGames l'SDK è "disabled" e ogni chiamata darebbe errore.
    active = s.environment === 'crazygames' || s.environment === 'local';
    if (active) s.game.loadingStart();
  },
  store(): Store | null {
    if (!active) return null;
    const data = sdk().data;
    return {
      getItem: (k) => {
        const v = data.getItem(k);
        if (v != null) return v;
        // Prima volta col modulo dati: porta con sé i progressi già salvati nel browser.
        try {
          const old = localStorage.getItem(k);
          if (old != null) data.setItem(k, old);
          return old;
        } catch {
          return null;
        }
      },
      setItem: (k, v) => data.setItem(k, v),
    };
  },
  loadingFinished() {
    if (active) sdk().game.loadingStop();
  },
  gameplayStart() {
    if (active) sdk().game.gameplayStart();
  },
  gameplayStop() {
    if (active) sdk().game.gameplayStop();
  },
  commercialBreak: (onStart) => requestAd('midgame', onStart),
  rewardedBreak: (onStart) => requestAd('rewarded', onStart),
  happytime() {
    if (active) sdk().game.happytime();
  },
  onMuteRequest(fn) {
    if (!active) return;
    const game = sdk().game;
    fn(!!game.settings?.muteAudio);
    game.addSettingsChangeListener?.((st: any) => fn(!!st.muteAudio));
  },
};
