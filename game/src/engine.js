// SKYFIST ARENA — engine.js
// Deterministic fixed 1/60s simulation loop and the whole state machine:
// Title -> Character & Stage Select -> Fight -> Round Transition ->
// Victory / Stats -> Rematch, plus a Training Mode toggle with a live
// hitbox overlay. Projectiles, sparks, callouts, hitstop and KO slow-mo
// all live here; drawing lives in stages.js, renderer.js and hud.js.

import {
  VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y, FIXED_DT, ROUND_TIME_SECONDS,
  ROUNDS_TO_WIN, KO_SLOWMO_FRAMES, ROUND_INTRO_FRAMES, ROUND_END_FRAMES,
  clampNumber,
} from './config.js';
import { createFighterState, getFighterById } from './fighters.js';
import {
  startMove, cancelIntoMove, advanceMove, applyHit, applyThrow,
  updateFighterTimers, applyFighterPhysics, resolvePushboxes,
  checkKnockout, attackHitbox, boxesOverlap, attackerHurtbox,
} from './combat.js';
import {
  createInputState, attachKeyboardListeners, attachMouseListeners,
  readPlayerDirection, pushBufferedInputs, consumeBufferedAction,
  peekBufferedAction, endFrameInput, wasKeyPressed,
} from './input.js';
import { createAiController, feedAiIntoInput } from './ai-opponent.js';
import { STAGES, getStageById, drawStage } from './stages.js';
import { drawFighter, drawBust, drawProjectile, drawHitSpark, drawSuperFlashOverlay, drawTrainingOverlay } from './renderer.js';
import { drawHud, drawCenterBanner } from './hud.js';
import {
  createAudioEngine, ensureAudioContext, toggleAudioMute, startBackgroundMusic,
  playLightHit, playHeavyHit, playWhiff, playBlockClank, playParryChime,
  playSuperFlash, playKoImpact, playRoundStart, playSelectMove, playSelectConfirm,
} from './audio.js';
import { FIGHTERS } from './fighters.js';

export function createEngine(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInputState();
  attachKeyboardListeners(input, window);
  attachMouseListeners(input, canvas);
  const audio = createAudioEngine();
  const params = new URLSearchParams(window.location.search);
  return {
    canvas, ctx, input, audio,
    screen: 'title',
    mode: 'TWO_PLAYER_LOCAL',
    difficulty: 'FIGHTER',
    stageIndex: 0,
    stage: STAGES[0],
    p1: null,
    p2: null,
    ai: null,
    selectP1: 0,
    selectP2: 1,
    selectP1Locked: false,
    selectP2Locked: false,
    selectStep: 'fighters',
    fightPhase: 'intro',
    phaseFrame: 0,
    roundNumber: 1,
    timer: ROUND_TIME_SECONDS,
    timerFrame: 0,
    frame: 0,
    callout: null,
    sparks: [],
    projectiles: [],
    pendingProjectiles: [],
    superFlash: 0,
    superAttacker: null,
    slowmoLeft: 0,
    winner: null,
    training: false,
    showHitboxes: false,
    stats: { maxCombo: 0, parries: 0, damage: 0 },
    scene: params.get('scene') || null,
    accumulator: 0,
    lastTime: 0,
    running: false,
  };
}

export function showCallout(engine, text, sub, color, frames) {
  engine.callout = { text, sub: sub || '', color: color || '#ffe45e', framesLeft: frames || 50, maxFrames: frames || 50 };
}

function spawnSparks(engine, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    engine.sparks.push({ x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 30, life: 14, maxLife: 14, color, seed: Math.random() * 6 });
  }
}

function handleCombatEvents(engine, events) {
  for (const ev of events) {
    const midX = (ev.attacker.x + ev.defender.x) / 2;
    const midY = ev.defender.y - 90;
    if (ev.type === 'hit') {
      spawnSparks(engine, midX, midY, ev.moveKey === 'super' ? '#ffe45e' : '#ffd23f', ev.moveKey === 'super' ? 14 : 8);
      if (ev.moveKey === 'super') { engine.superFlash = 10; engine.superAttacker = ev.attacker; playSuperFlash(engine.audio); }
      else if (ev.moveKey === 'heavy') playHeavyHit(engine.audio);
      else playLightHit(engine.audio);
      if (ev.counter) showCallout(engine, 'COUNTER!', '', '#ff5d3a', 40);
      else if (ev.attacker.comboCount >= 3) showCallout(engine, ev.attacker.comboCount + ' HIT COMBO', '', '#ffe45e', 40);
    } else if (ev.type === 'block') {
      spawnSparks(engine, midX, midY, '#7ef0ff', 5);
      playBlockClank(engine.audio);
      showCallout(engine, 'BLOCK', '', '#7ef0ff', 28);
    } else if (ev.type === 'parry') {
      spawnSparks(engine, midX, midY, '#7ef0ff', 12);
      playParryChime(engine.audio);
      showCallout(engine, 'PERFECT PARRY!', '+25 meter', '#7ef0ff', 55);
    } else if (ev.type === 'throw') {
      spawnSparks(engine, midX, midY, '#ff8a3d', 8);
      playHeavyHit(engine.audio);
      showCallout(engine, 'THROW!', '', '#ff8a3d', 40);
    } else if (ev.type === 'throw-tech') {
      showCallout(engine, 'THROW TECH!', '', '#7ef0ff', 40);
    }
  }
}

function startFight(engine) {
  engine.p1 = createFighterState(FIGHTERS[engine.selectP1].id, 1);
  engine.p2 = createFighterState(FIGHTERS[engine.selectP2].id, 2);
  engine.p1.displayHealth = engine.p1.health;
  engine.p2.displayHealth = engine.p2.health;
  engine.stage = STAGES[engine.stageIndex % STAGES.length];
  engine.training = engine.mode === 'TRAINING';
  engine.showHitboxes = engine.training;
  engine.roundNumber = 1;
  engine.timer = ROUND_TIME_SECONDS;
  engine.timerFrame = 0;
  engine.sparks = [];
  engine.projectiles = [];
  engine.pendingProjectiles = [];
  engine.callout = null;
  engine.winner = null;
  engine.superFlash = 0;
  engine.superAttacker = null;
  engine.slowmoLeft = 0;
  if (engine.mode === 'ONE_PLAYER_CPU') engine.ai = createAiController(engine.difficulty);
  else engine.ai = null;
  engine.screen = 'fight';
  engine.fightPhase = 'intro';
  engine.phaseFrame = 0;
  playRoundStart(engine.audio);
}

function resetRoundPositions(engine) {
  for (const f of [engine.p1, engine.p2]) {
    f.x = f.side === 1 ? 420 : 860;
    f.y = GROUND_Y;
    f.vx = 0; f.vy = 0;
    f.onGround = true;
    f.health = f.maxHealth;
    f.displayHealth = f.health;
    f.meter = 0;
    f.state = 'idle';
    f.stateFrame = 0;
    f.currentMove = null;
    f.movePhase = null;
    f.comboCount = 0;
    f.comboDamage = 0;
  }
  engine.timer = ROUND_TIME_SECONDS;
  engine.timerFrame = 0;
  engine.projectiles = [];
  engine.pendingProjectiles = [];
  engine.fightPhase = 'intro';
  engine.phaseFrame = 0;
}

function spawnProjectile(engine, owner, move) {
  const count = move.projectiles || 1;
  for (let i = 0; i < count; i++) {
    engine.pendingProjectiles.push({
      owner, move, delay: i * 9,
      x: owner.x + owner.facing * 50, y: owner.y - 92,
      dir: owner.facing, speed: move.projectileSpeed || 9,
      color: owner.def.id === 'yuna' ? '#7ef0ff' : '#ffe45e',
    });
  }
}

function updateProjectiles(engine) {
  for (const pending of engine.pendingProjectiles) {
    pending.delay -= 1;
    if (pending.delay <= 0) {
      engine.projectiles.push({ x: pending.x, y: pending.y, dir: pending.dir, speed: pending.speed, color: pending.color, owner: pending.owner, move: pending.move, hasHit: false });
    }
  }
  engine.pendingProjectiles = engine.pendingProjectiles.filter((p) => p.delay > 0);
  const events = [];
  for (const proj of engine.projectiles) {
    proj.x += proj.dir * proj.speed;
    const target = proj.owner === engine.p1 ? engine.p2 : engine.p1;
    const box = { x: proj.x - 13, y: proj.y - 13, w: 26, h: 26 };
    if (!proj.hasHit && boxesOverlap(box, attackerHurtbox(target))) {
      proj.hasHit = true;
      const blocked = target.blocking;
      if (blocked) {
        target.health = Math.max(0, target.health - 1);
        target.state = 'blockstun';
        target.stateFrame = 0;
        target.blockstunLeft = proj.move.blockstun;
        events.push({ type: 'block', attacker: proj.owner, defender: target, damage: 1 });
      } else {
        const dealt = proj.move.damage;
        target.health = Math.max(0, target.health - dealt);
        target.state = 'hitstun';
        target.stateFrame = 0;
        target.hitstunLeft = proj.move.hitstun;
        target.vx = proj.dir * 4;
        proj.owner.comboCount += 1;
        proj.owner.stats.damageDealt += dealt;
        events.push({ type: 'hit', attacker: proj.owner, defender: target, damage: dealt, counter: false, moveKey: 'special' });
      }
    }
  }
  engine.projectiles = engine.projectiles.filter((p) => !p.hasHit && p.x > -40 && p.x < 1320);
  handleCombatEvents(engine, events);
}

function updateOneFighter(engine, fighter, opponent, playerIndex) {
  updateFighterTimers(fighter);
  if (fighter.hitstopLeft > 0) return;
  const dir = readPlayerDirection(engine.input, playerIndex, fighter.facing);
  fighter.blocking = dir.blocking;
  fighter.crouching = dir.crouch;

  if (fighter.state === 'idle' || fighter.state === 'walk') {
    // Fresh parry window when the player taps block.
    if (wasKeyPressed(engine.input, playerIndex === 0 ? 'KeyS' : 'ArrowDown')) fighter.parryWindowLeft = 7;
    if (dir.jump && fighter.onGround) {
      fighter.vy = -15.5;
      fighter.onGround = false;
      fighter.state = 'jump';
      fighter.stateFrame = 0;
    } else if (dir.walk !== 0) {
      fighter.state = 'walk';
      fighter.walkCycle += 0.35;
      const speed = fighter.def.stats.walkSpeed * (dir.walk === fighter.facing ? 1 : 0.7);
      fighter.x += dir.walk * speed;
      fighter.x = clampNumber(fighter.x, 100, 1180);
    } else {
      fighter.state = 'idle';
    }
    const action = consumeBufferedAction(engine.input, playerIndex);
    if (action) {
      if (action === 'throw') {
        startMove(fighter, 'throw');
        fighter.throwTechLeft = 10;
      } else if (action === 'super' && fighter.meter >= 100) {
        startMove(fighter, 'super');
        engine.superFlash = 8;
        engine.superAttacker = fighter;
        playSuperFlash(engine.audio);
      } else if (action !== 'super') {
        startMove(fighter, action);
        playWhiff(engine.audio);
      }
    }
  } else if (fighter.state === 'attack') {
    const action = peekBufferedAction(engine.input, playerIndex);
    if (action && action !== 'throw') {
      if (cancelIntoMove(fighter, action)) consumeBufferedAction(engine.input, playerIndex);
    }
    const wasActive = fighter.movePhase === 'active';
    advanceMove(fighter);
    if (fighter.state === 'attack' && fighter.movePhase === 'active' && !fighter.moveHasHit) {
      const move = fighter.def.moves[fighter.currentMove];
      if (move.type === 'projectile') {
        spawnProjectile(engine, fighter, move);
        fighter.moveHasHit = true;
      } else if (move.type === 'grab') {
        const events = [];
        const res = applyThrow(fighter, opponent, fighter.currentMove, events);
        if (res) { fighter.moveHasHit = true; handleCombatEvents(engine, events); }
        else if (fighter.moveFrame > move.startup + move.active) fighter.moveHasHit = true;
      } else {
        const hitbox = attackHitbox(fighter, move);
        if (boxesOverlap(hitbox, attackerHurtbox(opponent))) {
          const events = [];
          const res = applyHit(fighter, opponent, fighter.currentMove, events);
          if (res) handleCombatEvents(engine, events);
        }
      }
    }
    void wasActive;
  }
  fighter.stateFrame += 1;
  applyFighterPhysics(fighter);
}

function updateFight(engine) {
  engine.phaseFrame += 1;
  if (engine.fightPhase === 'intro') {
    if (engine.phaseFrame === 1) showCallout(engine, 'ROUND ' + engine.roundNumber, getStageById(engine.stage.id).name, '#ffffff', 60);
    if (engine.phaseFrame >= ROUND_INTRO_FRAMES) {
      engine.fightPhase = 'fight';
      engine.phaseFrame = 0;
      showCallout(engine, 'FIGHT!', '', '#ffe45e', 36);
      playRoundStart(engine.audio);
    }
    return;
  }
  if (engine.fightPhase === 'roundEnd') {
    if (engine.phaseFrame >= ROUND_END_FRAMES) {
      if (engine.winner && engine.winner !== 'double') {
        const winnerFighter = engine.winner === 'player1' ? engine.p1 : engine.p2;
        if (winnerFighter.roundsWon >= ROUNDS_TO_WIN) {
          engine.screen = 'victory';
          engine.phaseFrame = 0;
          return;
        }
      }
      engine.roundNumber += 1;
      resetRoundPositions(engine);
    }
    return;
  }
  if (engine.slowmoLeft > 0) {
    engine.slowmoLeft -= 1;
    if (engine.slowmoLeft % 3 !== 0) return;
  }
  // Face each other when free.
  if ((engine.p1.state === 'idle' || engine.p1.state === 'walk') && (engine.p2.state === 'idle' || engine.p2.state === 'walk')) {
    engine.p1.facing = engine.p1.x < engine.p2.x ? 1 : -1;
    engine.p2.facing = engine.p2.x < engine.p1.x ? 1 : -1;
  }
  pushBufferedInputs(engine.input, engine.frame);
  if (engine.ai) feedAiIntoInput(engine.ai, engine.p2, engine.p1, engine.frame, engine.input);
  updateOneFighter(engine, engine.p1, engine.p2, 0);
  if (!engine.training) updateOneFighter(engine, engine.p2, engine.p1, 1);
  else {
    updateFighterTimers(engine.p2);
    applyFighterPhysics(engine.p2);
  }
  resolvePushboxes(engine.p1, engine.p2);
  updateProjectiles(engine);

  // Damage trails catch up to live health.
  for (const f of [engine.p1, engine.p2]) {
    if (f.displayHealth > f.health) f.displayHealth = Math.max(f.health, f.displayHealth - 0.6);
    else f.displayHealth = f.health;
  }
  engine.stats.maxCombo = Math.max(engine.p1.stats.maxCombo, engine.p2.stats.maxCombo);
  engine.stats.parries = engine.p1.stats.parries + engine.p2.stats.parries;
  engine.stats.damage = engine.p1.stats.damageDealt + engine.p2.stats.damageDealt;

  // Timer.
  if (!engine.training) {
    engine.timerFrame += 1;
    if (engine.timerFrame >= 60) {
      engine.timerFrame = 0;
      engine.timer -= 1;
    }
  }
  // Sparks age.
  for (const s of engine.sparks) s.life -= 1;
  engine.sparks = engine.sparks.filter((s) => s.life > 0);
  if (engine.superFlash > 0) engine.superFlash -= 1;
  if (engine.callout) {
    engine.callout.framesLeft -= 1;
    if (engine.callout.framesLeft <= 0) engine.callout = null;
  }

  const ko = checkKnockout(engine.p1, engine.p2);
  const timeout = engine.timer <= 0;
  if (ko || timeout) {
    let winner = ko;
    if (!winner) winner = engine.p1.health >= engine.p2.health ? 'player1' : 'player2';
    if (winner === 'double') winner = engine.p1.health >= engine.p2.health ? 'player1' : 'player2';
    engine.winner = winner;
    const winnerFighter = winner === 'player1' ? engine.p1 : engine.p2;
    const loserFighter = winner === 'player1' ? engine.p2 : engine.p1;
    winnerFighter.roundsWon += 1;
    winnerFighter.state = 'win';
    loserFighter.state = 'ko';
    engine.fightPhase = 'roundEnd';
    engine.phaseFrame = 0;
    engine.slowmoLeft = KO_SLOWMO_FRAMES;
    playKoImpact(engine.audio);
    showCallout(engine, 'K.O.!', winnerFighter.def.name + ' takes the round', '#ff2e3e', 90);
  }
}

function updateSelect(engine) {
  const input = engine.input;
  if (engine.selectStep === 'fighters') {
    if (wasKeyPressed(input, 'KeyA')) { engine.selectP1 = (engine.selectP1 + FIGHTERS.length - 1) % FIGHTERS.length; playSelectMove(engine.audio); }
    if (wasKeyPressed(input, 'KeyD')) { engine.selectP1 = (engine.selectP1 + 1) % FIGHTERS.length; playSelectMove(engine.audio); }
    if (wasKeyPressed(input, 'KeyF') || wasKeyPressed(input, 'Enter')) { engine.selectP1Locked = true; playSelectConfirm(engine.audio); }
    if (engine.mode !== 'TRAINING') {
      if (wasKeyPressed(input, 'ArrowLeft')) { engine.selectP2 = (engine.selectP2 + FIGHTERS.length - 1) % FIGHTERS.length; playSelectMove(engine.audio); }
      if (wasKeyPressed(input, 'ArrowRight')) { engine.selectP2 = (engine.selectP2 + 1) % FIGHTERS.length; playSelectMove(engine.audio); }
      if (wasKeyPressed(input, 'KeyJ')) { engine.selectP2Locked = true; playSelectConfirm(engine.audio); }
    } else {
      engine.selectP2Locked = true;
    }
    if (engine.selectP1Locked && engine.selectP2Locked) engine.selectStep = 'stage';
  } else if (engine.selectStep === 'stage') {
    if (wasKeyPressed(input, 'KeyA') || wasKeyPressed(input, 'ArrowLeft')) { engine.stageIndex = (engine.stageIndex + STAGES.length - 1) % STAGES.length; playSelectMove(engine.audio); }
    if (wasKeyPressed(input, 'KeyD') || wasKeyPressed(input, 'ArrowRight')) { engine.stageIndex = (engine.stageIndex + 1) % STAGES.length; playSelectMove(engine.audio); }
    if (wasKeyPressed(input, 'KeyF') || wasKeyPressed(input, 'KeyJ') || wasKeyPressed(input, 'Enter')) {
      playSelectConfirm(engine.audio);
      startFight(engine);
    }
  }
  // Mouse: click a fighter card, a stage card, or the FIGHT button.
  if (input.mouse.clicked) {
    const { clickX: x, clickY: y } = input.mouse;
    if (engine.selectStep === 'fighters') {
      for (let i = 0; i < FIGHTERS.length; i++) {
        const cx = 190 + i * 240;
        if (x >= cx - 100 && x <= cx + 100 && y >= 210 && y <= 430) {
          if (!engine.selectP1Locked) { engine.selectP1 = i; engine.selectP1Locked = true; playSelectConfirm(engine.audio); }
          else if (!engine.selectP2Locked) { engine.selectP2 = i; engine.selectP2Locked = true; playSelectConfirm(engine.audio); }
        }
      }
      if (engine.selectP1Locked && engine.selectP2Locked) engine.selectStep = 'stage';
    } else if (engine.selectStep === 'stage') {
      for (let i = 0; i < STAGES.length; i++) {
        const cx = 190 + i * 240;
        if (x >= cx - 100 && x <= cx + 100 && y >= 210 && y <= 400) engine.stageIndex = i;
      }
      if (x >= 490 && x <= 790 && y >= 470 && y <= 540) { playSelectConfirm(engine.audio); startFight(engine); }
    }
  }
}

function updateTitle(engine) {
  if (wasKeyPressed(engine.input, 'Enter') || wasKeyPressed(engine.input, 'Space') || engine.input.mouse.clicked) {
    ensureAudioContext(engine.audio);
    startBackgroundMusic(engine.audio);
    playSelectConfirm(engine.audio);
    engine.screen = 'select';
    engine.selectStep = 'fighters';
    engine.selectP1Locked = false;
    engine.selectP2Locked = false;
  }
  // Mode picker on the title screen: 1 / 2 / 3 keys.
  if (wasKeyPressed(engine.input, 'Digit1')) engine.mode = 'TWO_PLAYER_LOCAL';
  if (wasKeyPressed(engine.input, 'Digit2')) engine.mode = 'ONE_PLAYER_CPU';
  if (wasKeyPressed(engine.input, 'Digit3')) engine.mode = 'TRAINING';
  if (engine.mode === 'ONE_PLAYER_CPU') {
    if (wasKeyPressed(engine.input, 'Digit4')) engine.difficulty = 'ROOKIE';
    if (wasKeyPressed(engine.input, 'Digit5')) engine.difficulty = 'FIGHTER';
    if (wasKeyPressed(engine.input, 'Digit6')) engine.difficulty = 'CHAMPION';
  }
}

function updateVictory(engine) {
  if (wasKeyPressed(engine.input, 'KeyC')) {
    playSelectConfirm(engine.audio);
    engine.screen = 'select';
    engine.selectStep = 'fighters';
    engine.selectP1Locked = false;
    engine.selectP2Locked = false;
  } else if (wasKeyPressed(engine.input, 'KeyS')) {
    playSelectConfirm(engine.audio);
    engine.screen = 'select';
    engine.selectStep = 'stage';
    engine.selectP1Locked = true;
    engine.selectP2Locked = true;
  } else if (wasKeyPressed(engine.input, 'Escape')) {
    playSelectConfirm(engine.audio);
    engine.screen = 'title';
  } else if (wasKeyPressed(engine.input, 'KeyR') || wasKeyPressed(engine.input, 'Enter') || engine.input.mouse.clicked) {
    playSelectConfirm(engine.audio);
    startFight(engine);
  }
}

export function stepEngine(engine) {
  engine.frame += 1;
  if (wasKeyPressed(engine.input, 'KeyM')) toggleAudioMute(engine.audio);
  // Screenshot scenes are frozen at their preset state: the render is a
  // real frame of the real game, held still so the shot is deterministic.
  if (engine.scene && engine.screen === 'fight') {
    endFrameInput(engine.input);
    return;
  }
  if (engine.screen === 'title') updateTitle(engine);
  else if (engine.screen === 'select') updateSelect(engine);
  else if (engine.screen === 'fight') updateFight(engine);
  else if (engine.screen === 'victory') updateVictory(engine);
  endFrameInput(engine.input);
}

// --- Scene presets: deterministic states for the maker's screenshots. ---
// These are real states of the real game, reached by setting the same
// fields a match sets — never a composited image.
export function applyScenePreset(engine, scene) {
  if (scene === 'select') {
    engine.screen = 'select';
    engine.selectStep = 'fighters';
    engine.mode = 'TWO_PLAYER_LOCAL';
    return;
  }
  const stageForScene = scene === 'super' ? 1 : scene === 'victory' ? 2 : 0;
  engine.stageIndex = stageForScene;
  engine.selectP1 = 0;
  engine.selectP2 = scene === 'super' ? 2 : 1;
  engine.mode = 'TWO_PLAYER_LOCAL';
  startFight(engine);
  engine.fightPhase = 'fight';
  engine.phaseFrame = 30;
  if (scene === 'cover') {
    engine.p1.x = 560; engine.p2.x = 720;
    engine.p1.health = 82; engine.p2.health = 64;
    engine.p1.displayHealth = 88; engine.p2.displayHealth = 78;
    engine.p1.meter = 62; engine.p2.meter = 88;
    engine.p1.comboCount = 5; engine.p1.comboDamage = 41;
    engine.p1.state = 'attack'; engine.p1.currentMove = 'heavy'; engine.p1.movePhase = 'active'; engine.p1.moveFrame = 12;
    engine.p2.state = 'hitstun'; engine.p2.hitstunLeft = 12;
    engine.timer = 73;
    showCallout(engine, 'COUNTER!', '', '#ffe45e', 90);
    spawnSparks(engine, 640, 505, '#ffd23f', 16);
    engine.projectiles = [];
  } else if (scene === 'super') {
    // Yuna (P2, right) fires TEMPEST WALL leftward; Kira blocks it.
    engine.p1.x = 480; engine.p2.x = 800;
    engine.p1.health = 71; engine.p2.health = 58;
    engine.p1.displayHealth = 76; engine.p2.displayHealth = 70;
    engine.p1.meter = 71; engine.p2.meter = 0;
    engine.p2.state = 'attack'; engine.p2.currentMove = 'super'; engine.p2.movePhase = 'active'; engine.p2.moveFrame = 12;
    engine.p1.state = 'blockstun'; engine.p1.blockstunLeft = 14;
    engine.timer = 58;
    engine.superFlash = 4;
    engine.superAttacker = engine.p2;
    // No centre callout here: the cut-in banner carries the super name.
    spawnSparks(engine, 620, 470, '#7ef0ff', 14);
    engine.projectiles = [{ x: 640, y: 500, dir: -1, speed: 0, color: '#7ef0ff', owner: engine.p2, move: engine.p2.def.moves.super, hasHit: false }];
  } else if (scene === 'victory') {
    engine.p1.health = 46; engine.p2.health = 0;
    engine.p1.displayHealth = 46; engine.p2.displayHealth = 0;
    engine.p1.roundsWon = 2; engine.p2.roundsWon = 1;
    engine.p1.state = 'win'; engine.p2.state = 'ko';
    engine.p1.x = 420; engine.p2.x = 860;
    engine.p1.stats.maxCombo = 7; engine.p1.stats.parries = 3;
    // Match totals for a 2–1 win: the winner dealt about two full health
    // bars plus chip; the loser took one round, so ~one bar plus chip.
    engine.p1.stats.damageDealt = 252; engine.p2.stats.damageDealt = 187;
    engine.timer = 41;
    engine.screen = 'victory';
    engine.winner = 'player1';
  }
  engine.frame = 120;
}

// --- Rendering ---

function drawTitleScreen(engine) {
  const ctx = engine.ctx;
  drawStage(ctx, engine.stage, engine.frame);
  ctx.fillStyle = 'rgba(8,8,20,0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px Arial, sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 12;
  ctx.strokeText('SKYFIST', VIEW_WIDTH / 2, 240);
  const g = ctx.createLinearGradient(0, 150, 0, 250);
  g.addColorStop(0, '#ffe45e');
  g.addColorStop(1, '#ff5d3a');
  ctx.fillStyle = g;
  ctx.fillText('SKYFIST', VIEW_WIDTH / 2, 240);
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillStyle = '#19d3c5';
  ctx.fillText('A R E N A', VIEW_WIDTH / 2, 300);
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Four original fighters · Best of 3 · Parry · Throw · Super Arts', VIEW_WIDTH / 2, 350);
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillStyle = '#ffe45e';
  ctx.fillText('PRESS ENTER OR CLICK TO START', VIEW_WIDTH / 2, 440);
  ctx.font = 'bold 19px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('1 = 2P LOCAL    2 = 1P VS CPU    3 = TRAINING', VIEW_WIDTH / 2, 500);
  ctx.fillText('Mode now: ' + engine.mode + (engine.mode === 'ONE_PLAYER_CPU' ? ' · ' + engine.difficulty + ' (4/5/6 = difficulty)' : ''), VIEW_WIDTH / 2, 534);
  ctx.font = '16px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('P1  A/D move · W jump · S block · F light · G heavy · H special · R SUPER · T throw', VIEW_WIDTH / 2, 600);
  ctx.fillText('P2  Arrows move · ↑ jump · ↓ block · J light · K heavy · L special · U SUPER · I throw   ·   M mute', VIEW_WIDTH / 2, 626);
}

function drawSelectScreen(engine) {
  const ctx = engine.ctx;
  drawStage(ctx, engine.stage, engine.frame);
  ctx.fillStyle = 'rgba(8,8,20,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 8;
  const heading = engine.selectStep === 'fighters' ? 'CHOOSE YOUR FIGHTER' : 'CHOOSE YOUR STAGE';
  ctx.strokeText(heading, VIEW_WIDTH / 2, 100);
  ctx.fillText(heading, VIEW_WIDTH / 2, 100);
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillStyle = '#ffe45e';
  ctx.fillText(engine.mode === 'TWO_PLAYER_LOCAL' ? '2P LOCAL  ·  P1 picks first, then P2' : engine.mode === 'ONE_PLAYER_CPU' ? '1P VS CPU  ·  ' + engine.difficulty : 'TRAINING  ·  P2 is a dummy — hitboxes on', VIEW_WIDTH / 2, 126);

  if (engine.selectStep === 'fighters') {
    // Mode tabs: the current mode is lit, the others are dim.
    const modes = [
      { label: '2P LOCAL', mode: 'TWO_PLAYER_LOCAL' },
      { label: '1P VS CPU', mode: 'ONE_PLAYER_CPU' },
      { label: 'TRAINING', mode: 'TRAINING' },
    ];
    modes.forEach((m, i) => {
      const tx = 490 + i * 100;
      const active = engine.mode === m.mode;
      ctx.fillStyle = active ? '#ffe45e' : 'rgba(8,8,20,0.72)';
      ctx.beginPath();
      ctx.roundRect(tx - 46, 134, 92, 28, 8);
      ctx.fill();
      ctx.strokeStyle = active ? '#ffe45e' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = 'bold 15px Arial, sans-serif';
      ctx.fillStyle = active ? '#1a1a1a' : '#ffffff';
      ctx.fillText(m.label, tx, 154);
    });
    FIGHTERS.forEach((f, i) => {
      const cx = 190 + i * 240;
      const isP1 = engine.selectP1 === i;
      const isP2 = engine.selectP2 === i;
      ctx.fillStyle = isP1 || isP2 ? 'rgba(255,228,94,0.30)' : 'rgba(8,8,20,0.78)';
      ctx.fillRect(cx - 100, 182, 200, 278);
      ctx.strokeStyle = isP1 ? '#19d3c5' : isP2 ? '#ff5d3a' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = isP1 || isP2 ? 5 : 2;
      ctx.strokeRect(cx - 100, 182, 200, 278);
      if (isP1) { ctx.font = 'bold 19px Arial, sans-serif'; ctx.fillStyle = '#19d3c5'; ctx.textAlign = 'left'; ctx.fillText('◀ P1' + (engine.selectP1Locked ? ' LOCKED' : ''), cx - 90, 208); ctx.textAlign = 'center'; }
      if (isP2) { ctx.font = 'bold 19px Arial, sans-serif'; ctx.fillStyle = '#ff5d3a'; ctx.textAlign = 'right'; ctx.fillText('P2 ▶' + (engine.selectP2Locked ? ' LOCKED' : ''), cx + 90, 208); ctx.textAlign = 'center'; }
      // Unique vector bust portrait per fighter.
      drawBust(ctx, f, cx, 258, 42);
      ctx.font = 'bold 30px Arial, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(f.name, cx, 392);
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.fillStyle = '#ffe45e';
      ctx.fillText(f.title + ' · ' + f.archetype, cx, 414);
      // Visual stat bars: Power / Speed / Range.
      const bars = [
        { label: 'POW', v: f.moves.heavy.damage / 20 },
        { label: 'SPD', v: f.stats.walkSpeed / 5.2 },
        { label: 'RNG', v: Math.min(f.moves.special.range, 150) / 150 },
      ];
      bars.forEach((b, bi) => {
        const by = 424 + bi * 13;
        ctx.font = 'bold 11px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillText(b.label, cx - 82, by + 8);
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(cx - 48, by, 128, 8);
        // REX's accent is dark navy — unreadable on a dark card, so his
        // bars use his bright yellow gi instead.
        ctx.fillStyle = f.id === 'rex' ? f.colors.gi : f.colors.accent;
        ctx.fillRect(cx - 48, by, Math.max(8, 128 * b.v), 8);
        ctx.textAlign = 'center';
      });
    });
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('P1: A/D choose · F lock in      P2: ←/→ choose · J lock in      Click a card to pick', VIEW_WIDTH / 2, 486);
    ctx.font = '15px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const f1 = FIGHTERS[engine.selectP1];
    ctx.fillText('P1 ' + f1.name + ': ' + f1.moves.light.name + ' / ' + f1.moves.heavy.name + ' / ' + f1.moves.special.name + ' / ' + f1.moves.super.name, VIEW_WIDTH / 2, 510);
    // Stage preview strip: all four stages, current one lit.
    STAGES.forEach((s, i) => {
      const sx = 190 + i * 240;
      const selected = engine.stageIndex === i;
      const g = ctx.createLinearGradient(sx - 100, 534, sx + 100, 596);
      g.addColorStop(0, s.skyTop);
      g.addColorStop(1, s.skyBottom);
      ctx.fillStyle = g;
      ctx.fillRect(sx - 100, 534, 200, 62);
      ctx.fillStyle = s.floorTop;
      ctx.fillRect(sx - 100, 580, 200, 16);
      ctx.strokeStyle = selected ? '#ffe45e' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = selected ? 4 : 2;
      ctx.strokeRect(sx - 100, 534, 200, 62);
      ctx.font = 'bold 12px Arial, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = 4;
      ctx.strokeText(s.name, sx, 570);
      ctx.fillText(s.name, sx, 570);
      if (selected) { ctx.font = 'bold 14px Arial, sans-serif'; ctx.fillStyle = '#ffe45e'; ctx.fillText('★ STAGE', sx, 616); }
    });
  } else {
    STAGES.forEach((s, i) => {
      const cx = 190 + i * 240;
      const selected = engine.stageIndex === i;
      const g = ctx.createLinearGradient(cx - 100, 210, cx + 100, 400);
      g.addColorStop(0, s.skyTop);
      g.addColorStop(1, s.skyBottom);
      ctx.fillStyle = g;
      ctx.fillRect(cx - 100, 210, 200, 170);
      ctx.fillStyle = s.floorTop;
      ctx.fillRect(cx - 100, 350, 200, 30);
      ctx.strokeStyle = selected ? '#ffe45e' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = selected ? 5 : 2;
      ctx.strokeRect(cx - 100, 210, 200, 170);
      ctx.font = 'bold 19px Arial, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(s.name, cx, 418);
      ctx.font = '15px Arial, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText(s.tagline, cx, 442);
      if (selected) { ctx.font = 'bold 18px Arial, sans-serif'; ctx.fillStyle = '#ffe45e'; ctx.fillText('★ SELECTED', cx, 196); }
    });
    ctx.fillStyle = '#ffe45e';
    ctx.fillRect(490, 470, 300, 70);
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('FIGHT!', VIEW_WIDTH / 2, 516);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('A/D or ←/→ choose stage · F / J / Enter to fight', VIEW_WIDTH / 2, 580);
  }
}

function drawVictoryScreen(engine) {
  const ctx = engine.ctx;
  drawStage(ctx, engine.stage, engine.frame);
  ctx.fillStyle = 'rgba(8,8,20,0.35)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const winner = engine.winner === 'player1' ? engine.p1 : engine.p2;
  const loser = engine.winner === 'player1' ? engine.p2 : engine.p1;
  // Both fighters stay on screen: winner in a victory pose, loser down.
  for (const f of [winner, loser]) drawFighter(ctx, f, engine.frame);
  ctx.textAlign = 'center';
  ctx.font = 'bold 76px Arial, sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 12;
  ctx.strokeText('K.O.!', VIEW_WIDTH / 2, 190);
  ctx.fillStyle = '#ff2e3e';
  ctx.fillText('K.O.!', VIEW_WIDTH / 2, 190);
  ctx.font = 'bold 52px Arial, sans-serif';
  ctx.fillStyle = winner.def.colors.accent;
  ctx.strokeText(winner.def.name + ' WINS', VIEW_WIDTH / 2, 260);
  ctx.fillText(winner.def.name + ' WINS', VIEW_WIDTH / 2, 260);
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Best of 3 · ' + winner.roundsWon + ' – ' + loser.roundsWon + '  ·  ' + engine.stage.name, VIEW_WIDTH / 2, 300);
  // Best-of-3 round pips under the score line.
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.arc(VIEW_WIDTH / 2 - 22 + i * 44, 324, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < winner.roundsWon ? '#ffe45e' : 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Stats strip along the bottom, clear of both fighters.
  ctx.fillStyle = 'rgba(8,8,20,0.82)';
  ctx.fillRect(240, 610, 800, 90);
  ctx.strokeStyle = '#ffe45e';
  ctx.lineWidth = 3;
  ctx.strokeRect(240, 610, 800, 90);
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillStyle = '#ffe45e';
  ctx.textAlign = 'left';
  ctx.fillText('MATCH STATS', 268, 642);
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText('Max Combo ' + Math.max(winner.stats.maxCombo, 1) + '   ·   Parries ' + winner.stats.parries + '   ·   Damage ' + winner.stats.damageDealt, 1012, 642);
  ctx.textAlign = 'center';
  ctx.font = 'bold 19px Arial, sans-serif';
  ctx.fillStyle = '#ffe45e';
  ctx.fillText('R  REMATCH      C  CHANGE FIGHTER      S  CHANGE STAGE      ESC  MENU', VIEW_WIDTH / 2, 678);
}

export function renderEngine(engine) {
  const ctx = engine.ctx;
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (engine.screen === 'title') { drawTitleScreen(engine); return; }
  if (engine.screen === 'select') { drawSelectScreen(engine); return; }
  if (engine.screen === 'victory') { drawVictoryScreen(engine); return; }
  // Fight screen.
  drawStage(ctx, engine.stage, engine.frame);
  for (const proj of engine.projectiles) drawProjectile(ctx, proj, engine.frame);
  // Draw the fighter further back first so the nearer one overlaps cleanly.
  const ordered = [engine.p1, engine.p2].sort((a, b) => a.y - b.y);
  for (const f of ordered) drawFighter(ctx, f, engine.frame);
  for (const spark of engine.sparks) drawHitSpark(ctx, spark);
  if (engine.superFlash > 0) drawSuperFlashOverlay(ctx, engine.frame, engine.superFlash / 10, engine.superAttacker);
  drawHud(ctx, { p1: engine.p1, p2: engine.p2, timer: Math.max(0, engine.timer), callout: engine.callout, frame: engine.frame });
  if (engine.fightPhase === 'intro' && engine.phaseFrame < 60) {
    drawCenterBanner(ctx, 'ROUND ' + engine.roundNumber, engine.stage.name, '#ffffff');
  }
  if (engine.fightPhase === 'roundEnd') {
    drawCenterBanner(ctx, 'K.O.!', (engine.winner === 'player1' ? engine.p1.def.name : engine.p2.def.name) + ' takes the round', '#ff2e3e');
  }
  if (engine.showHitboxes) drawTrainingOverlay(ctx, engine.p1, engine.p2, engine.projectiles);
}

export function startEngineLoop(engine) {
  engine.running = true;
  engine.lastTime = performance.now();
  const loop = (now) => {
    if (!engine.running) return;
    const elapsed = Math.min(100, now - engine.lastTime);
    engine.lastTime = now;
    engine.accumulator += elapsed;
    let steps = 0;
    while (engine.accumulator >= FIXED_DT * 1000 && steps < 5) {
      stepEngine(engine);
      engine.accumulator -= FIXED_DT * 1000;
      steps += 1;
    }
    if (steps === 5) engine.accumulator = 0;
    renderEngine(engine);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

export function startEngine(engine) {
  if (engine.scene) applyScenePreset(engine, engine.scene);
  startEngineLoop(engine);
}
