// SKYFIST ARENA — game/main.js

import { VIEW_WIDTH, VIEW_HEIGHT } from './src/config.js';
import { createEngine, startEngine } from './src/engine.js';

function bootstrapSkyfistArena() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) throw new Error('SKYFIST ARENA: canvas #game-canvas not found');
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  const engine = createEngine(canvas);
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
