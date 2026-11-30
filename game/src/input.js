// SKYFIST ARENA — input.js

import { INPUT_BUFFER_FRAMES, PLAYER_ONE_KEYS, PLAYER_TWO_KEYS } from './config.js';

export function createInputState() {
  return {
    keysDown: new Set(),
    pressedThisFrame: new Set(),
    bufferP1: [],
    bufferP2: [],
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
  };
}

export function attachKeyboardListeners(input, target) {
  const down = (e) => {
    if (e.repeat) return;
    input.keysDown.add(e.code);
    input.pressedThisFrame.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  };
  const up = (e) => { input.keysDown.delete(e.code); };
  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  return () => {
    target.removeEventListener('keydown', down);
    target.removeEventListener('keyup', up);
  };
}

export function attachMouseListeners(input, canvas) {
  const move = (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
  };
  const click = (e) => {
    move(e);
    input.mouse.clicked = true;
    input.mouse.clickX = input.mouse.x;
    input.mouse.clickY = input.mouse.y;
  };
  canvas.addEventListener('mousemove', move);
  canvas.addEventListener('click', click);
  return () => {
    canvas.removeEventListener('mousemove', move);
    canvas.removeEventListener('click', click);
  };
}

function keyMapFor(playerIndex) {
  return playerIndex === 0 ? PLAYER_ONE_KEYS : PLAYER_TWO_KEYS;
}

export function readPlayerDirection(input, playerIndex, facing) {
  const keys = keyMapFor(playerIndex);
  const left = input.keysDown.has(keys.left);
  const right = input.keysDown.has(keys.right);
  const jump = input.keysDown.has(keys.jump) || input.pressedThisFrame.has(keys.jump);
  const blockHeld = input.keysDown.has(keys.block);
  let walk = 0;
  if (left && !right) walk = -1;
  if (right && !left) walk = 1;
  const blocking = blockHeld ? (facing === 1 ? 'left' : 'right') : null;
  const awayHeld = (facing === 1 && left) || (facing === -1 && right);
  return { walk, jump, blockHeld, blocking: awayHeld ? (facing === 1 ? 'left' : 'right') : blocking, crouch: blockHeld };
}

export function pushBufferedInputs(input, frame) {
  const actions = [
    ['light', PLAYER_ONE_KEYS.light, PLAYER_TWO_KEYS.light],
    ['heavy', PLAYER_ONE_KEYS.heavy, PLAYER_TWO_KEYS.heavy],
    ['special', PLAYER_ONE_KEYS.special, PLAYER_TWO_KEYS.special],
    ['super', PLAYER_ONE_KEYS.super, PLAYER_TWO_KEYS.super],
    ['throw', PLAYER_ONE_KEYS.throw, PLAYER_TWO_KEYS.throw],
  ];
  for (const [action, p1, p2] of actions) {
    if (input.pressedThisFrame.has(p1)) input.bufferP1.push({ action: action === 'special' && input.keysDown.has(PLAYER_ONE_KEYS.heavy) ? 'exspecial' : action, frame });
    if (input.pressedThisFrame.has(p2)) input.bufferP2.push({ action: action === 'special' && input.keysDown.has(PLAYER_TWO_KEYS.heavy) ? 'exspecial' : action, frame });
  }
  const cutoff = frame - INPUT_BUFFER_FRAMES;
  const keep = (b) => b.frame > cutoff || (b.action === 'exspecial' && b.frame > frame - 20);
  input.bufferP1 = input.bufferP1.filter(keep);
  input.bufferP2 = input.bufferP2.filter(keep);
}

export function consumeExSpecial(input, playerIndex) {
  const buf = playerIndex === 0 ? input.bufferP1 : input.bufferP2;
  const idx = buf.findIndex((b) => b.action === 'exspecial');
  if (idx < 0) return false;
  buf.splice(0, idx + 1);
  return true;
}

export function consumeBufferedAction(input, playerIndex) {
  const buf = playerIndex === 0 ? input.bufferP1 : input.bufferP2;
  if (buf.length === 0) return null;
  return buf.shift().action;
}

export function peekBufferedAction(input, playerIndex) {
  const buf = playerIndex === 0 ? input.bufferP1 : input.bufferP2;
  return buf.length > 0 ? buf[0].action : null;
}

export function endFrameInput(input) {
  input.pressedThisFrame.clear();
  input.mouse.clicked = false;
}

export function wasKeyPressed(input, code) {
  return input.pressedThisFrame.has(code);
}

export function isKeyDown(input, code) {
  return input.keysDown.has(code);
}
