/**
 * Maklum balas permainan: bunyi, ekspresi & dialog karakter, petua kali pertama.
 * Dipanggil oleh GameController melalui onEvent.
 */
import type { AiDecision } from '../ai/choose';
import type { CharacterId } from '../ai/personalities';
import type { Expression } from '../data/avatars';
import { type DialogSituation, line } from '../data/dialog';
import type { Player } from '../engine/board';
import type { GameEvent } from '../engine/events';
import { sfx } from '../services/audio';
import type { GameController } from './controller.svelte';
import { markHint } from './progress.svelte';

export const feedback = $state({
  bubble: null as { text: string; player: Player; id: number } | null,
  expr: ['neutral', 'neutral'] as [Expression, Expression],
});

let bubbleId = 0;
let exprTimers: [ReturnType<typeof setTimeout>?, ReturnType<typeof setTimeout>?] = [];
let lastBubble = 0;

export function resetFeedback(): void {
  feedback.bubble = null;
  feedback.expr = ['neutral', 'neutral'];
}

export function setExpr(p: Player, e: Expression, ms = 1800): void {
  feedback.expr[p] = e;
  clearTimeout(exprTimers[p]);
  if (ms > 0) exprTimers[p] = setTimeout(() => (feedback.expr[p] = 'neutral'), ms);
}

/** Paparkan dialog karakter AI pemain p (dihadkan kekerapan supaya tidak mengganggu). */
export function say(ctrl: GameController, p: Player, s: DialogSituation, force = false): void {
  const ch = ctrl.setup.players[p].character as CharacterId | undefined;
  if (!ch) return;
  const now = Date.now();
  if (!force && now - lastBubble < 3500) return;
  lastBubble = now;
  const id = ++bubbleId;
  feedback.bubble = { text: line(ch, s), player: p, id };
  sfx('pop');
  setTimeout(() => {
    if (feedback.bubble?.id === id) feedback.bubble = null;
  }, 3200);
}

const HINTS: Record<string, string> = {
  relay:
    'Main bersambung: buah terakhir jatuh di lubang berisi, jadi semua buah diangkat & agihan diteruskan.',
  capture:
    'Tembak! Buah terakhir di lubang kosong sendiri (selepas lepasi rumah) mengambil buah lawan bertentangan.',
  extra: 'Buah terakhir masuk rumah sendiri = giliran tambahan!',
  burnt: 'Lubang hangus 🔥 tidak boleh diisi dan dilangkau semua pemain pada pusingan ini.',
};

function hint(ctrl: GameController, id: keyof typeof HINTS, p: Player) {
  if (!ctrl.isHuman(p)) return;
  if (markHint(id)) ctrl.toast(HINTS[id], p, 'tip');
}

/** Dialog semasa AI berfikir / tersilap (jarang, supaya tidak mengganggu). */
export function onAi(
  phase: 'start' | 'decided',
  p: Player,
  ctrl: GameController,
  d?: AiDecision,
): void {
  if (phase === 'start' && Math.random() < 0.12) say(ctrl, p, 'thinking');
  if (phase === 'decided' && d?.mistake && Math.random() < 0.5) say(ctrl, p, 'aiMistake');
}

export function onGameEvent(e: GameEvent, ctrl: GameController, mover: Player): void {
  const ai: Player | null = ctrl.setup.mode === 'ai' ? 1 : null;
  switch (e.type) {
    case 'pickup':
      sfx('pickup');
      if (e.relay) hint(ctrl, 'relay', mover);
      break;
    case 'sow':
      sfx('seed');
      break;
    case 'capture':
      sfx('capture');
      hint(ctrl, 'capture', e.player);
      if (ai !== null) {
        if (e.player === ai) {
          setExpr(ai, 'happy');
          if (e.count >= 4) say(ctrl, ai, 'aiCapture');
        } else {
          setExpr(ai, 'surprised');
          if (e.count >= 6) say(ctrl, ai, 'playerGood');
        }
      } else setExpr(e.player, 'happy');
      break;
    case 'extraTurn':
    case 'simChoose': {
      sfx('extra');
      const players = e.type === 'extraTurn' ? [e.player] : e.players;
      for (const p of players) {
        hint(ctrl, 'extra', p);
        setExpr(p, 'happy', 1200);
        if (p === ai && Math.random() < 0.35) say(ctrl, ai, 'aiExtra');
      }
      break;
    }
    case 'turnEnd':
    case 'simDead':
      if (e.reason !== 'capture') sfx('dead');
      break;
  }
}
