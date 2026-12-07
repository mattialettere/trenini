import type { PortalAdapter } from './types';

/** Sito normale (GitHub Pages, itch.io): nessun SDK, nessuna pubblicità. */
export const web: PortalAdapter = {
  name: 'web',
  hasRewarded: false,
  externalLinks: true,
  init: async () => {},
  store: () => null,
  loadingFinished() {},
  gameplayStart() {},
  gameplayStop() {},
  commercialBreak: async () => false,
  rewardedBreak: async () => false,
  happytime() {},
  onMuteRequest() {},
};
