// SKYFIST ARENA — config.js
// One home for every number the fight runs on: fixed timestep, arena size,
// physics tuning, round rules and the two players' keyboard maps.
// Nothing here touches the network; the whole game runs from static files.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 600;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 1210;

export const FIXED_FPS = 60;
export const FIXED_DT = 1 / FIXED_FPS;
export const MAX_FRAME_SKIP = 5;

export const GRAVITY = 0.85;
export const WALK_BACK_SPEED = 2.6;
export const AIR_CONTROL = 0.35;
export const PUSHBOX_HALF_WIDTH = 34;
export const PUSHBOX_HEIGHT = 132;
export const FIGHTER_HEIGHT = 132;

export const ROUND_TIME_SECONDS = 99;
export const ROUNDS_TO_WIN = 2;
export const MAX_HEALTH = 100;
export const MAX_METER = 100;
export const SUPER_COST = 100;
export const CHIP_DAMAGE_RATIO = 0.12;
export const PARRY_WINDOW_FRAMES = 7;
export const PARRY_METER_REWARD = 25;
export const THROW_TECH_WINDOW_FRAMES = 10;
export const THROW_RANGE = 78;
export const INPUT_BUFFER_FRAMES = 8;
export const HITSTOP_LIGHT_FRAMES = 4;
export const HITSTOP_HEAVY_FRAMES = 7;
export const HITSTOP_SUPER_FRAMES = 12;
export const KO_SLOWMO_FRAMES = 70;
export const ROUND_INTRO_FRAMES = 90;
export const ROUND_END_FRAMES = 110;

// Damage scaling: each extra hit in one combo multiplies damage by this,
// floored so long combos still feel rewarding instead of tickling.
export const COMBO_SCALING_PER_HIT = 0.88;
export const COMBO_SCALING_FLOOR = 0.35;

export const PLAYER_ONE_KEYS = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  light: 'KeyF',
  heavy: 'KeyG',
  special: 'KeyH',
  super: 'KeyR',
  throw: 'KeyT',
};

export const PLAYER_TWO_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  light: 'KeyJ',
  heavy: 'KeyK',
  special: 'KeyL',
  super: 'KeyU',
  throw: 'KeyI',
};

export const GAME_MODES = ['TWO_PLAYER_LOCAL', 'ONE_PLAYER_CPU', 'TRAINING'];
export const MODE_LABELS = {
  TWO_PLAYER_LOCAL: '2P LOCAL',
  ONE_PLAYER_CPU: '1P VS CPU',
  TRAINING: 'TRAINING',
};

export const DIFFICULTIES = ['ROOKIE', 'FIGHTER', 'CHAMPION'];

export function clampNumber(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerpNumber(a, b, t) {
  return a + (b - a) * t;
}
