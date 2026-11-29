// SKYFIST ARENA — game/main.js
// Clean bootstrap: find the canvas, size it to the 1280x720 playfield,
// create the engine, expose a small debug hook for playtesting, and start
// the fixed-timestep loop. All game logic lives in src/; this file only
// wires the canvas to the engine and starts it.

import { VIEW_WIDTH, VIEW_HEIGHT } from './src/config.js';
import { createEngine, startEngine } from './src/engine.js';

function bootstrapSkyfistArena() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) throw new Error('SKYFIST ARENA: canvas #game-canvas not found');
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  const engine = createEngine(canvas);
  // Debug hook for playtesting only: lets a test read live state and drive
  // the engine without touching the game itself.
  window.SKYFIST = {
    engine,
    version: '1.0.0',
    screen: () => engine.screen,
    fighters: () => [engine.p1, engine.p2].filter(Boolean).map((f) => ({
      name: f.def.name,
      health: f.health,
      meter: f.meter,
      state: f.state,
      x: Math.round(f.x),
    })),
  };
  startEngine(engine);
  return engine;
}

bootstrapSkyfistArena();
