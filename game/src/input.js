// input.js — mouse and keyboard, translated into game actions. Clicks land
// on either panel or on the HUD buttons; the arrow keys steer a magnifier
// ring, Tab swaps panels, Enter guesses, H hints, R restarts, 1–3 pick a
// level. Coordinates are converted from page space into the 1280x480 view.

import { PANELS, BUTTONS, VIEW_W, VIEW_H } from './render.js';

function viewPoint(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) * (VIEW_W / box.width),
    y: (event.clientY - box.top) * (VIEW_H / box.height),
  };
}
const inside = (b, p) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

/** Wire DOM events to the game's action callbacks. */
export function attachInput(canvas, actions) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = viewPoint(canvas, event);
    if (inside(BUTTONS.hint, p)) return actions.hint();
    if (inside(BUTTONS.restart, p)) return actions.restart();
    for (let i = 0; i < BUTTONS.levels.length; i++) {
      if (inside(BUTTONS.levels[i], p)) return actions.setLevel(i);
    }
    for (let i = 0; i < PANELS.length; i++) {
      const panel = PANELS[i];
      const x = p.x - panel.x, y = p.y - panel.y;
      if (x >= 0 && x <= 620 && y >= 0 && y <= 396) return actions.guess(i, x, y);
    }
  });

  const held = new Set();
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', ' '].includes(key)) event.preventDefault();
    if (key === 'Tab') actions.swapPanel();
    else if (key === 'Enter' || key === ' ') actions.confirm();
    else if (key === 'h' || key === 'H') actions.hint();
    else if (key === 'r' || key === 'R') actions.restart();
    else if (key >= '1' && key <= '3') actions.setLevel(Number(key) - 1);
    else if (key.startsWith('Arrow')) held.add(key);
  });
  window.addEventListener('keyup', (event) => held.delete(event.key));
  window.addEventListener('blur', () => held.clear());
  return held; // the game loop reads held arrows each frame
}
