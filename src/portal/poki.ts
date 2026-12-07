// Poki SDK v2: https://sdk.poki.com/html5
import type { PortalAdapter } from './types';

const sdk = () => (window as any).PokiSDK;
let active = false;

export const poki: PortalAdapter = {
  name: 'poki',
  get hasRewarded() {
    return active;
  },
  externalLinks: false,
  async init() {
    if (!sdk()) return;
    // Poki consiglia di far partire il gioco anche se init fallisce (es. adblock).
    try {
      await sdk().init();
      active = true;
    } catch {
      active = false;
    }
  },
  store: () => null,
  loadingFinished() {
    if (active) sdk().gameLoadingFinished();
  },
  gameplayStart() {
    if (active) sdk().gameplayStart();
  },
  gameplayStop() {
    if (active) sdk().gameplayStop();
  },
  async commercialBreak(onStart) {
    if (!active) return false;
    let started = false;
    try {
      await sdk().commercialBreak(() => {
        started = true;
        onStart();
      });
    } catch {
      // ignorato: si continua a giocare
    }
    return started;
  },
  async rewardedBreak(onStart) {
    if (!active) return false;
    try {
      return !!(await sdk().rewardedBreak({ size: 'medium', onStart }));
    } catch {
      return false;
    }
  },
  happytime() {},
  onMuteRequest() {},
};
