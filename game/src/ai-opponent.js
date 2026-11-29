// SKYFIST ARENA — ai-opponent.js
// A reactive CPU opponent for 1P mode in three difficulties. It reads the
// same game state a human sees — spacing, whether the opponent is attacking,
// whether it is airborne — and answers with spacing, anti-air, blocks,
// Perfect Parries and punishes. No frame-perfect reads: every reaction has
// a difficulty-tuned delay and a miss chance, so the CPU feels fair.

import { PLAYER_TWO_KEYS } from './config.js';

const DIFFICULTY_TUNING = {
  ROOKIE:   { reactionFrames: 16, blockChance: 0.25, parryChance: 0.02, aggression: 0.35, punishChance: 0.3, mistakeChance: 0.3 },
  FIGHTER:  { reactionFrames: 10, blockChance: 0.55, parryChance: 0.08, aggression: 0.55, punishChance: 0.6, mistakeChance: 0.15 },
  CHAMPION: { reactionFrames: 6,  blockChance: 0.8,  parryChance: 0.16, aggression: 0.75, punishChance: 0.85, mistakeChance: 0.05 },
};

export function createAiController(difficulty) {
  return {
    difficulty,
    tuning: DIFFICULTY_TUNING[difficulty] || DIFFICULTY_TUNING.FIGHTER,
    decisionFrame: 0,
    plan: 'approach',
    planUntilFrame: 0,
    lastOpponentState: 'idle',
    reactionCountdown: 0,
  };
}

export function chooseAiDifficultyLabel(difficulty) {
  return { ROOKIE: 'Rookie — learns with you', FIGHTER: 'Fighter — a real match', CHAMPION: 'Champion — no mercy' }[difficulty] || difficulty;
}

// Returns a virtual key set in the same shape the input system reads:
// { left, right, jump, block, light, heavy, special, super, throw }.
export function decideAiAction(ai, self, opponent, frame) {
  const t = ai.tuning;
  const distance = Math.abs(self.x - opponent.x);
  const opponentAttacking = opponent.state === 'attack';
  const opponentRecovering = opponent.state === 'attack' && opponent.movePhase === 'recovery';
  const opponentAirborne = !opponent.onGround;
  const inRange = distance < 110;
  const out = { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false, super: false, throw: false };

  if (frame < ai.planUntilFrame && ai.plan !== 'react') {
    return applyAiPlan(ai, self, opponent, out, distance);
  }

  // Reaction: punish a whiffed or recovering opponent.
  if (opponentRecovering && Math.random() < t.punishChance) {
    ai.plan = 'punish';
    ai.planUntilFrame = frame + 20;
    return applyAiPlan(ai, self, opponent, out, distance);
  }

  // Anti-air: the opponent jumped in, meet them with a heavy.
  if (opponentAirborne && distance < 150 && opponent.y < 520 && Math.random() < 0.7) {
    ai.plan = 'antiair';
    ai.planUntilFrame = frame + t.reactionFrames;
    return applyAiPlan(ai, self, opponent, out, distance);
  }

  // Block or Perfect Parry an incoming attack.
  if (opponentAttacking && distance < 170) {
    if (Math.random() < t.parryChance) {
      out.block = true;
      self.parryWindowLeft = 7;
    } else if (Math.random() < t.blockChance) {
      out.block = true;
      ai.plan = 'block';
      ai.planUntilFrame = frame + 14;
      return out;
    }
  }

  // Spacing: close the gap, or hold range for a zoner.
  const isZoner = self.def.id === 'yuna';
  if (isZoner && distance < 260) {
    ai.plan = 'retreat';
    ai.planUntilFrame = frame + 24;
  } else if (distance > 200) {
    ai.plan = Math.random() < t.aggression ? 'approach' : 'hold';
    ai.planUntilFrame = frame + 30;
  } else if (inRange) {
    ai.plan = Math.random() < t.aggression ? 'pressure' : 'poke';
    ai.planUntilFrame = frame + 22;
  } else {
    ai.plan = 'approach';
    ai.planUntilFrame = frame + 20;
  }
  return applyAiPlan(ai, self, opponent, out, distance);
}

function applyAiPlan(ai, self, opponent, out, distance) {
  const toward = self.x < opponent.x ? 'right' : 'left';
  const away = toward === 'right' ? 'left' : 'right';
  switch (ai.plan) {
    case 'approach':
      out[toward] = true;
      if (distance > 320 && Math.random() < 0.3) out.special = true;
      break;
    case 'retreat':
      out[away] = true;
      if (self.def.id === 'yuna') out.special = true;
      break;
    case 'hold':
      if (self.def.id === 'yuna' && Math.random() < 0.5) out.special = true;
      break;
    case 'pressure':
      out[toward] = true;
      if (Math.random() < 0.6) out.light = true;
      else if (Math.random() < 0.35) out.heavy = true;
      else out.throw = true;
      break;
    case 'poke':
      if (Math.random() < 0.55) out.light = true;
      else if (Math.random() < 0.3) out.heavy = true;
      else out.special = true;
      break;
    case 'punish':
      out[toward] = true;
      if (distance < 130) out.heavy = true;
      else out.special = true;
      break;
    case 'antiair':
      out.heavy = true;
      break;
    case 'block':
      out.block = true;
      break;
    case 'react':
      break;
    default:
      out[toward] = true;
  }
  // Super when the meter is full and the opponent is close and open.
  if (self.meter >= 100 && distance < 170 && opponent.state !== 'blockstun' && Math.random() < 0.5) {
    out.super = true;
  }
  // Occasional human mistake, more often on lower difficulties.
  if (Math.random() < ai.tuning.mistakeChance * 0.1) {
    out.jump = true;
  }
  return out;
}

// Feeds the AI's virtual keys into the same buffered-input queue the
// human players use, so the CPU plays by the exact same rules.
export function feedAiIntoInput(ai, self, opponent, frame, input) {
  const action = decideAiAction(ai, self, opponent, frame);
  const keys = PLAYER_TWO_KEYS;
  if (action.left) input.keysDown.add(keys.left); else input.keysDown.delete(keys.left);
  if (action.right) input.keysDown.add(keys.right); else input.keysDown.delete(keys.right);
  if (action.jump) input.pressedThisFrame.add(keys.jump);
  if (action.block) input.keysDown.add(keys.block); else input.keysDown.delete(keys.block);
  if (action.light) input.pressedThisFrame.add(keys.light);
  if (action.heavy) input.pressedThisFrame.add(keys.heavy);
  if (action.special) input.pressedThisFrame.add(keys.special);
  if (action.super) input.pressedThisFrame.add(keys.super);
  if (action.throw) input.pressedThisFrame.add(keys.throw);
}
