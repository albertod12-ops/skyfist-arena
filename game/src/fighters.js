// SKYFIST ARENA — fighters.js
// Four original fighters. Each one is an archetype with its own silhouette,
// palette, walk speed, health, and a full frame-data table: every normal,
// special, Super Art and throw lists startup / active / recovery / damage /
// hitstun / blockstun, so the matchup is something you can actually learn.
// No names, art or moves are copied from any commercial game.

export const FIGHTERS = [
  {
    id: 'kira',
    name: 'KIRA',
    title: 'Skyblade',
    archetype: 'Balanced',
    blurb: 'Clean fundamentals. Every tool is honest, every punish is real.',
    colors: { skin: '#f2c79b', gi: '#0fb5a6', giDark: '#0a7f76', accent: '#ffe45e', hair: '#12303a', belt: '#ffe45e' },
    silhouette: 'slim',
    scarf: '#19d3c5',
    stats: { walkSpeed: 4.1, jumpVelocity: -15.5, maxHealth: 100, weight: 1.0 },
    moves: {
      light:   { name: 'Sky Jab',      startup: 5,  active: 3, recovery: 7,  damage: 5,  range: 62,  hitstun: 11, blockstun: 8,  knockback: 2, type: 'mid' },
      heavy:   { name: 'Rising Knee',  startup: 11, active: 4, recovery: 14, damage: 11, range: 74,  hitstun: 17, blockstun: 12, knockback: 5, type: 'mid' },
      special: { name: 'Cyclone Kick', startup: 13, active: 6, recovery: 16, damage: 13, range: 92,  hitstun: 19, blockstun: 13, knockback: 7, type: 'mid', lunges: 150 },
      super:   { name: 'SKYFALL BLADES', startup: 9, active: 14, recovery: 24, damage: 34, range: 120, hitstun: 26, blockstun: 18, knockback: 10, type: 'mid' },
      throw:   { name: 'Cloud Toss',   startup: 4,  active: 2, recovery: 18, damage: 12, range: 78,  hitstun: 20, blockstun: 0,  knockback: 9, type: 'grab' },
    },
  },
  {
    id: 'bront',
    name: 'BRONT',
    title: 'Anvil',
    archetype: 'Heavy Grappler',
    blurb: 'Slow feet, huge hands. One clean grab ends the round.',
    colors: { skin: '#d99a6c', gi: '#e4572e', giDark: '#9c2f14', accent: '#ffd23f', hair: '#2b1a12', belt: '#3a3a3a' },
    silhouette: 'heavy',
    scarf: '#ff8a3d',
    stats: { walkSpeed: 2.9, jumpVelocity: -13.5, maxHealth: 120, weight: 1.35 },
    moves: {
      light:   { name: 'Anvil Chop',   startup: 7,  active: 3, recovery: 10, damage: 7,  range: 66,  hitstun: 12, blockstun: 9,  knockback: 3, type: 'mid' },
      heavy:   { name: 'Quake Slam',   startup: 16, active: 5, recovery: 20, damage: 16, range: 84,  hitstun: 21, blockstun: 15, knockback: 8, type: 'mid' },
      special: { name: 'Iron Clutch',  startup: 8,  active: 3, recovery: 22, damage: 20, range: 82,  hitstun: 24, blockstun: 0,  knockback: 12, type: 'grab', lunges: 90 },
      super:   { name: 'AVALANCHE SLAM', startup: 12, active: 10, recovery: 30, damage: 42, range: 110, hitstun: 30, blockstun: 20, knockback: 14, type: 'grab' },
      throw:   { name: 'Boulder Toss', startup: 5,  active: 2, recovery: 20, damage: 14, range: 82,  hitstun: 22, blockstun: 0,  knockback: 11, type: 'grab' },
    },
  },
  {
    id: 'yuna',
    name: 'YUNA',
    title: 'Gale',
    archetype: 'Zoner',
    blurb: 'Fights from a screen away. Her wind bolt is a question you must answer.',
    colors: { skin: '#f7d7b0', gi: '#7b5cff', giDark: '#4a2fb8', accent: '#7ef0ff', hair: '#241a3d', belt: '#7ef0ff' },
    silhouette: 'slim',
    scarf: '#b79cff',
    stats: { walkSpeed: 3.8, jumpVelocity: -15.0, maxHealth: 95, weight: 0.9 },
    moves: {
      light:   { name: 'Gale Flick',   startup: 6,  active: 3, recovery: 8,  damage: 5,  range: 60,  hitstun: 11, blockstun: 8,  knockback: 2, type: 'mid' },
      heavy:   { name: 'Storm Sweep',  startup: 13, active: 4, recovery: 16, damage: 10, range: 80,  hitstun: 16, blockstun: 12, knockback: 5, type: 'low' },
      special: { name: 'Gale Bolt',    startup: 14, active: 2, recovery: 20, damage: 9,  range: 900, hitstun: 15, blockstun: 11, knockback: 4, type: 'projectile', projectileSpeed: 9 },
      super:   { name: 'TEMPEST WALL', startup: 11, active: 18, recovery: 26, damage: 30, range: 900, hitstun: 24, blockstun: 16, knockback: 8, type: 'projectile', projectileSpeed: 12, projectiles: 3 },
      throw:   { name: 'Zephyr Flip',  startup: 4,  active: 2, recovery: 18, damage: 11, range: 76,  hitstun: 20, blockstun: 0,  knockback: 9, type: 'grab' },
    },
  },
  {
    id: 'rex',
    name: 'REX',
    title: 'Volt',
    archetype: 'Rushdown',
    blurb: 'Never stops moving. Blink and the round is already over.',
    colors: { skin: '#e8b48a', gi: '#ffc300', giDark: '#b8860b', accent: '#1d3557', hair: '#1d3557', belt: '#1d3557' },
    silhouette: 'athletic',
    scarf: '#ff5d3a',
    stats: { walkSpeed: 5.0, jumpVelocity: -16.0, maxHealth: 90, weight: 0.85 },
    moves: {
      light:   { name: 'Volt Jab',     startup: 4,  active: 2, recovery: 6,  damage: 4,  range: 58,  hitstun: 10, blockstun: 7,  knockback: 1, type: 'mid' },
      heavy:   { name: 'Spark Upper',  startup: 10, active: 4, recovery: 13, damage: 10, range: 70,  hitstun: 18, blockstun: 12, knockback: 6, type: 'mid', launches: true },
      special: { name: 'Blitz Dash',   startup: 8,  active: 8, recovery: 14, damage: 12, range: 130, hitstun: 18, blockstun: 12, knockback: 7, type: 'mid', lunges: 260 },
      super:   { name: 'THUNDER RUSH', startup: 7,  active: 16, recovery: 22, damage: 36, range: 150, hitstun: 26, blockstun: 18, knockback: 11, type: 'mid', lunges: 320 },
      throw:   { name: 'Static Slam',  startup: 4,  active: 2, recovery: 17, damage: 11, range: 78,  hitstun: 20, blockstun: 0,  knockback: 9, type: 'grab' },
    },
  },
];

export function getFighterById(id) {
  return FIGHTERS.find((f) => f.id === id) || FIGHTERS[0];
}

export function listFighterFrameData(fighter) {
  return Object.entries(fighter.moves).map(([key, m]) => ({
    move: key,
    name: m.name,
    startup: m.startup,
    active: m.active,
    recovery: m.recovery,
    damage: m.damage,
    range: m.range,
    hitstun: m.hitstun,
    blockstun: m.blockstun,
    type: m.type,
  }));
}

export function createFighterState(fighterId, side) {
  const def = getFighterById(fighterId);
  return {
    def,
    side,
    x: side === 1 ? 420 : 860,
    y: 600,
    vx: 0,
    vy: 0,
    facing: side === 1 ? 1 : -1,
    onGround: true,
    health: def.stats.maxHealth,
    maxHealth: def.stats.maxHealth,
    meter: 0,
    state: 'idle',
    stateFrame: 0,
    currentMove: null,
    movePhase: null,
    moveFrame: 0,
    moveHasHit: false,
    blocking: false,
    blockingLow: false,
    hitstunLeft: 0,
    blockstunLeft: 0,
    crouching: false,
    parryFlash: 0,
    parryWindowLeft: 0,
    hitstopLeft: 0,
    comboCount: 0,
    comboDamage: 0,
    roundsWon: 0,
    walkCycle: 0,
    attackLunge: 0,
    invulnerableFrames: 0,
    throwTechLeft: 0,
    stats: { damageDealt: 0, maxCombo: 0, parries: 0, throwsLanded: 0, blocks: 0 },
  };
}
