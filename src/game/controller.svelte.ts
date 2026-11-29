/**
 * Pengawal permainan: menyambungkan enjin, AI dan UI.
 * Keadaan sebenar sentiasa daripada enjin; `display` hanya untuk animasi dan disegerakkan
 * semula dengan `state.board` selepas setiap langkah.
 */
import type { AiDecision } from '../ai/choose';
import type { CharacterId } from '../ai/personalities';
import { houseOf, ownerOf, type Player } from '../engine/board';
import { QUICK_RULES, TRADITIONAL_RULES } from '../engine/config';
import type { GameEvent } from '../engine/events';
import {
  applyMove,
  createGame,
  type GameState,
  holesWithSeeds,
  legalMoves,
  startNextRound,
} from '../engine/rules';
import { applySimultaneous, simulLegalMoves, simulPending } from '../engine/simultaneous';
import { t } from '../i18n/ms';
import type { GameStats } from './progression';
import type { MatchSetup, Speed } from './types';

/** Antara muka AI minimum (AiClient atau tiruan dalam ujian). */
export interface AiThinker {
  think(state: GameState, character: CharacterId, player: Player): Promise<AiDecision>;
}

export interface ControllerOptions {
  ai?: AiThinker;
  speed?: Speed;
  /** Masa fikir minimum AI (ms) supaya terasa semula jadi. */
  minThinkMs?: number;
  /** Dipanggil setiap kali keadaan stabil (untuk simpan / rekod). */
  onSettled?: (setup: MatchSetup, state: GameState, ctrl: GameController) => void;
  /** Dipanggil untuk setiap event semasa animasi (audio, dialog, petua). */
  onEvent?: (e: GameEvent, ctrl: GameController, mover: Player) => void;
  /** Dipanggil apabila AI mula berfikir dan apabila keputusan dibuat (dialog karakter). */
  onAi?: (phase: 'start' | 'decided', p: Player, ctrl: GameController, d?: AiDecision) => void;
}

export interface Hand {
  pos: number;
  count: number;
}

export interface Toast {
  id: number;
  text: string;
  player: Player;
  kind: 'extra' | 'capture' | 'dead' | 'tip';
}

const SPEED_FACTOR: Record<Speed, number> = { normal: 1, fast: 0.5, instant: 0 };

export function rulesFor(setup: MatchSetup) {
  return setup.rules === 'quick' ? QUICK_RULES : TRADITIONAL_RULES;
}

export class GameController {
  readonly setup: MatchSetup;
  /** Keadaan enjin (tidak berubah — sentiasa diganti, jadi guna $state.raw). */
  state: GameState = $state.raw() as GameState;
  /** Papan yang dipaparkan (mengikut animasi). */
  display: number[] = $state([]);
  hands: [Hand | null, Hand | null] = $state([null, null]);
  lastPos: number | null = $state(null);
  animating = $state(false);
  thinking: Player | null = $state(null);
  /** Pilihan fasa serentak yang sudah dibuat (belum dijalankan). */
  picks: Partial<Record<Player, number>> = $state({});
  toasts: Toast[] = $state([]);
  speed: Speed = $state('normal');
  readonly startedAt = Date.now();
  /** Statistik permainan ini (untuk ganjaran & misi). */
  stats: GameStats = { captures: [0, 0], bestCapture: [0, 0], extraTurns: [0, 0] };

  private ai?: AiThinker;
  private opts: ControllerOptions;
  private skipping = false;
  private generation = 0;
  private toastId = 0;

  constructor(setup: MatchSetup, opts: ControllerOptions = {}, state?: GameState) {
    this.setup = setup;
    this.opts = opts;
    this.ai = opts.ai;
    this.speed = opts.speed ?? 'normal';
    this.state = state ?? createGame(rulesFor(setup));
    this.display = this.state.board.slice();
  }

  /** Mulakan (atau sambung) aliran permainan — panggil selepas UI dipasang. */
  start(): void {
    void this.afterSettled();
  }

  dispose(): void {
    this.generation++;
    this.skipping = true;
  }

  isHuman(p: Player): boolean {
    return this.setup.players[p].kind === 'human';
  }

  nameOf(p: Player): string {
    return this.setup.players[p].name;
  }

  /** Lubang yang boleh ditekan oleh manusia `p` sekarang. */
  selectable(p: Player): number[] {
    if (this.animating || !this.isHuman(p)) return [];
    if (this.state.phase === 'simultaneous') return simulLegalMoves(this.state, p);
    if (this.state.phase === 'playing' && this.state.current === p) return legalMoves(this.state);
    return [];
  }

  /** Pemain yang perlu bertindak sekarang. */
  get waitingFor(): Player[] {
    if (this.state.phase === 'simultaneous') return simulPending(this.state);
    if (this.state.phase === 'playing') return [this.state.current];
    return [];
  }

  tap(hole: number): void {
    const p = ownerOf(hole, this.state.config.holesPerSide);
    if (!this.selectable(p).includes(hole)) return;
    if (this.state.phase === 'simultaneous') {
      this.picks = { ...this.picks, [p]: hole };
      void this.tryStartSimul();
    } else {
      const before = this.state;
      const r = applyMove(before, hole);
      void this.commit(before, r.state, r.events);
    }
  }

  /** Langkau animasi semasa. */
  skip(): void {
    if (this.animating) this.skipping = true;
  }

  nextRound(): void {
    if (this.state.phase !== 'roundOver') return;
    this.state = startNextRound(this.state);
    this.display = this.state.board.slice();
    void this.afterSettled();
  }

  /** Bilangan lubang yang akan hangus pada pusingan seterusnya bagi pemain p. */
  burntNextRound(p: Player): number {
    const n = this.state.config.holesPerSide;
    const filled = Math.floor(this.state.board[houseOf(p, n)] / this.state.config.seedsPerHole);
    return Math.max(0, n - filled);
  }

  // ───────────────────────── dalaman ─────────────────────────

  private async tryStartSimul(): Promise<void> {
    const s = this.state;
    if (s.phase !== 'simultaneous') return;
    const pending = simulPending(s);
    if (!pending.every((p) => this.picks[p] !== undefined)) return;
    const choices: Partial<Record<Player, number>> = {};
    for (const p of pending) choices[p] = this.picks[p];
    this.picks = {};
    const r = applySimultaneous(s, choices);
    await this.commit(s, r.state, r.events);
  }

  private async commit(before: GameState, after: GameState, events: GameEvent[]): Promise<void> {
    const gen = this.generation;
    this.animating = true;
    await this.play(before, events, gen);
    if (gen !== this.generation) return;
    this.state = after;
    this.display = after.board.slice();
    this.hands = [null, null];
    this.animating = false;
    this.skipping = false;
    await this.afterSettled();
  }

  private async afterSettled(): Promise<void> {
    const gen = this.generation;
    const s = this.state;
    this.opts.onSettled?.(this.setup, s, this);
    if (s.phase === 'playing' && !this.isHuman(s.current)) {
      const p = s.current;
      const d = await this.think(p);
      if (!d || gen !== this.generation || this.state !== s) return;
      const r = applyMove(s, d.move);
      await this.commit(s, r.state, r.events);
    } else if (s.phase === 'simultaneous') {
      for (const p of simulPending(s)) {
        if (this.isHuman(p)) continue;
        const d = await this.think(p);
        if (!d || gen !== this.generation || this.state !== s) return;
        this.picks = { ...this.picks, [p]: d.move };
      }
      await this.tryStartSimul();
    }
  }

  private async think(p: Player): Promise<AiDecision | null> {
    const character = this.setup.players[p].character;
    if (!this.ai || !character) return null;
    this.thinking = p;
    this.opts.onAi?.('start', p, this);
    try {
      const minMs = this.opts.minThinkMs ?? 600;
      const [d] = await Promise.all([this.ai.think(this.state, character, p), sleep(minMs)]);
      this.opts.onAi?.('decided', p, this, d);
      return d;
    } catch {
      // Sandaran: pilih lubang sah pertama supaya permainan tidak tersekat.
      const legal = holesWithSeeds(this.state, p);
      return legal.length ? ({ move: legal[0] } as AiDecision) : null;
    } finally {
      this.thinking = null;
    }
  }

  private track(e: GameEvent): void {
    const st = this.stats;
    if (e.type === 'capture') {
      st.captures[e.player]++;
      st.bestCapture[e.player] = Math.max(st.bestCapture[e.player], e.count);
    } else if (e.type === 'extraTurn') st.extraTurns[e.player]++;
    else if (e.type === 'simChoose') for (const p of e.players) st.extraTurns[p]++;
  }

  /** Paparkan mesej ringkas (cth. petua) pada panel pemain. */
  toast(text: string, player: Player, kind: Toast['kind']): void {
    const id = ++this.toastId;
    this.toasts = [...this.toasts, { id, text, player, kind }];
    setTimeout(
      () => {
        this.toasts = this.toasts.filter((x) => x.id !== id);
      },
      kind === 'tip' ? 3600 : 1400,
    );
  }

  /** Mainkan semula event enjin sebagai animasi pada `display`. */
  private async play(before: GameState, events: GameEvent[], gen: number): Promise<void> {
    const n = before.config.holesPerSide;
    const d = before.board.slice();
    this.display = d;
    const factor = SPEED_FACTOR[this.speed];
    const sows = events.filter((e) => e.type === 'sow').length;
    // Rantaian panjang dipercepat: jumlah animasi sekitar ≤ 7 saat pada kelajuan normal.
    const step = factor === 0 ? 0 : Math.max(28, Math.min(150, 7000 / Math.max(1, sows))) * factor;
    const fast = () => this.skipping || gen !== this.generation || step === 0;
    const owner = (e: { player?: Player }): Player => e.player ?? before.current;

    for (const e of events) {
      if (gen !== this.generation) return;
      this.track(e);
      this.opts.onEvent?.(e, this, owner(e as { player?: Player }));
      switch (e.type) {
        case 'pickup': {
          this.display[e.pos] = 0;
          this.hands[owner(e)] = { pos: e.pos, count: e.count };
          if (!fast()) await sleep(step * 1.5);
          break;
        }
        case 'sow': {
          this.display[e.pos]++;
          const h = this.hands[owner(e)];
          if (h) this.hands[owner(e)] = { pos: e.pos, count: Math.max(0, h.count - 1) };
          this.lastPos = e.pos;
          if (!fast()) await sleep(step);
          break;
        }
        case 'capture': {
          if (!fast()) await sleep(step * 2);
          this.display[e.from] = 0;
          this.display[e.target] = 0;
          this.display[houseOf(e.player, n)] += e.count;
          this.toast(t.play.capture(e.count), e.player, 'capture');
          if (!fast()) await sleep(step * 4);
          break;
        }
        case 'extraTurn':
          this.hands[e.player] = null;
          this.toast(t.play.extraTurn, e.player, 'extra');
          break;
        case 'simChoose':
          for (const p of e.players) {
            this.hands[p] = null;
            this.toast(t.play.extraTurn, p, 'extra');
          }
          break;
        case 'simDead':
          this.hands[e.player] = null;
          if (e.reason !== 'capture') this.toast(t.play.dead, e.player, 'dead');
          break;
        case 'turnEnd':
          this.hands[e.player] = null;
          if (e.reason !== 'capture') this.toast(t.play.dead, e.player, 'dead');
          break;
        default:
          break;
      }
    }
    if (!fast()) await sleep(step * 2);
  }
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
