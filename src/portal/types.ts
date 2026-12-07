// Interfaccia comune ai portali (CrazyGames, Poki) e al sito normale. Il gioco parla solo con questa.

export interface Store {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface PortalAdapter {
  readonly name: 'web' | 'crazygames' | 'poki';
  /** Ci sono video con ricompensa (solo sui portali con SDK attivo). */
  readonly hasRewarded: boolean;
  /** Link verso altri siti ammessi (sui portali no). */
  readonly externalLinks: boolean;
  /** Avvia l'SDK. Se fallisce il gioco parte comunque, senza pubblicità. */
  init(): Promise<void>;
  /** Dove salvare i progressi; null = localStorage del browser. */
  store(): Store | null;
  loadingFinished(): void;
  gameplayStart(): void;
  gameplayStop(): void;
  /** Pausa pubblicitaria. Risolve a fine pausa; true se un video è stato davvero mostrato. */
  commercialBreak(onStart: () => void): Promise<boolean>;
  /** Video con ricompensa. true solo se il giocatore l'ha visto fino in fondo. */
  rewardedBreak(onStart: () => void): Promise<boolean>;
  /** Festeggiamento del sito (con parsimonia: fine di un mondo). */
  happytime(): void;
  /** Il portale chiede di tenere l'audio spento (impostazione del sito). */
  onMuteRequest(fn: (muted: boolean) => void): void;
}
