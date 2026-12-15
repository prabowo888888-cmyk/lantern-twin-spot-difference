// game.js — state and rules for Lantern Twin: Harbor of Small Lies. Two
// near-identical harbor panels hide a set of small lies; find them all
// before the timer bar drains. Streaks pay bonus points, wrong clicks cost
// five seconds, and a hint pulses one quadrant of the scene for 150 points.

import { LEVELS } from './differences.js';
import { drawFrame, VIEW_W, VIEW_H } from './render.js';
import { attachInput } from './input.js';
import { HarborAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const audio = new HarborAudio();
const params = new URLSearchParams(location.search);
const shotMode = params.has('shot');

const state = {
  now: 0, levelIndex: 0, level: LEVELS[0], phase: 'playing',
  found: new Set(), foundAt: {}, wrongs: [], floaters: [],
  score: 0, streak: 0, timeLeft: LEVELS[0].seconds,
  hint: null, hintCooldown: 0, shake: 0, penaltyFlash: 0,
  toast: null, lastLabel: '', lastTickSecond: -1,
  cursor: { panel: 1, x: 310, y: 198 },
};

function announce(msg) { if (status) status.textContent = msg; }

function startLevel(index, keepScore = false) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.phase = 'playing';
  state.found = new Set();
  state.foundAt = {};
  state.wrongs = [];
  state.floaters = [];
  state.streak = 0;
  state.timeLeft = state.level.seconds;
  state.hint = null;
  state.hintCooldown = 0;
  state.toast = null;
  state.lastLabel = '';
  if (!keepScore) state.score = 0;
  announce(`${state.level.name}. Find ${state.level.diffs.length} differences.`);
}

function floater(panel, x, y, str, color) {
  const px = (panel === 0 ? 12 : 648) + x;
  state.floaters.push({ x: px, y: 78 + y, str, color, at: state.now });
}

function guess(panel, x, y) {
  audio.wake();
  if (state.phase !== 'playing') return;
  state.cursor = { panel, x, y };
  const hit = state.level.diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.foundAt[hit.id] = state.now;
    state.streak += 1;
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    state.lastLabel = hit.label;
    state.toast = { str: hit.label, until: state.now + 2.6 };
    floater(panel, hit.x, hit.y - 34, `+${points}`, '#ffd166');
    audio.found(state.streak);
    const remaining = state.level.diffs.length - state.found.size;
    announce(`Found: ${hit.label}. ${remaining} remaining.`);
    if (remaining === 0) {
      state.phase = 'won';
      state.score += Math.ceil(state.timeLeft) * 2; // time bonus
      audio.win();
      announce(`Level cleared. Score ${state.score}.`);
    }
  } else {
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.shake = 1;
    state.penaltyFlash = 1.2;
    state.wrongs.push({ panel, x, y, at: state.now });
    floater(panel, x, y - 22, '−5s', '#ff8a8a');
    audio.wrong();
    announce('Not a difference. Five seconds lost.');
  }
}

function useHint() {
  audio.wake();
  if (state.phase !== 'playing' || state.hintCooldown > 0) return;
  const unfound = state.level.diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hint = { id: pick.id, until: state.now + 3.2 };
  state.hintCooldown = 12;
  state.score = Math.max(0, state.score - 150);
  audio.hint();
  announce('Hint: watch the pulsing quadrant.');
}

const actions = {
  guess,
  hint: useHint,
  restart: () => { audio.wake(); audio.click(); startLevel(state.levelIndex); },
  setLevel: (i) => { audio.wake(); audio.click(); startLevel(i); },
  swapPanel: () => { state.cursor.panel = state.cursor.panel === 0 ? 1 : 0; },
  confirm: () => {
    if (state.phase === 'won' && state.levelIndex < 2) {
      startLevel(state.levelIndex + 1, true);
    } else if (state.phase !== 'playing') {
      startLevel(state.levelIndex);
    } else {
      guess(state.cursor.panel, state.cursor.x, state.cursor.y);
    }
  },
};
const heldArrows = attachInput(canvas, actions);

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
  canvas.width = VIEW_W; canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

// Deterministic screenshot states (?shot=cover|level3|hint|won): the game's
// own renderer, posed mid-hunt so the cover shows markers, remaining count,
// timer pressure and the hint button at a glance. Normal play ignores this.
function poseForShot() {
  const shot = params.get('shot');
  const level = Math.min(2, Math.max(0, Number(params.get('level') || 1) - 1));
  startLevel(level);
  state.now = 2.4;
  const foundCount = Number(params.get('found') || 3);
  state.level.diffs.slice(0, foundCount).forEach((d, i) => {
    state.found.add(d.id);
    state.foundAt[d.id] = state.now - 0.4 - i * 0.05;
  });
  state.score = Number(params.get('score') || 425);
  state.streak = Number(params.get('streak') || 3);
  state.timeLeft = Number(params.get('time') || state.level.seconds * 0.62);
  const last = state.level.diffs[Math.max(0, foundCount - 1)];
  if (last) {
    state.lastLabel = last.label;
    state.toast = { str: last.label, until: state.now + 99 };
  }
  if (shot === 'hint') {
    const target = state.level.diffs[foundCount] || state.level.diffs[0];
    state.hint = { id: target.id, until: state.now + 99 };
    state.toast = null;
  }
  if (shot === 'won') {
    state.level.diffs.forEach((d) => { state.found.add(d.id); state.foundAt[d.id] = state.now - 1; });
    state.phase = 'won';
    state.toast = null;
  }
  state.cursor = { panel: 1, x: 356, y: 104 };
  drawFrame(ctx, state);
}

if (shotMode) {
  poseForShot();
} else {
  startLevel(0);
  let previous = performance.now();
  const frame = (stamp) => {
    const dt = Math.min(0.05, (stamp - previous) / 1000);
    previous = stamp;
    state.now += dt;
    if (state.phase === 'playing') {
      state.timeLeft -= dt;
      const whole = Math.ceil(state.timeLeft);
      if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
        state.lastTickSecond = whole;
        audio.tick();
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.phase = 'lost';
        audio.lose();
        announce('Time up.');
      }
    }
    state.hintCooldown = Math.max(0, state.hintCooldown - dt);
    state.shake = Math.max(0, state.shake - dt * 3.2);
    state.penaltyFlash = Math.max(0, state.penaltyFlash - dt);
    state.wrongs = state.wrongs.filter((w) => state.now - w.at < 1);
    state.floaters = state.floaters.filter((f) => state.now - f.at < 1.4);
    const speed = 260 * dt;
    if (heldArrows.has('ArrowLeft')) state.cursor.x -= speed;
    if (heldArrows.has('ArrowRight')) state.cursor.x += speed;
    if (heldArrows.has('ArrowUp')) state.cursor.y -= speed;
    if (heldArrows.has('ArrowDown')) state.cursor.y += speed;
    state.cursor.x = Math.max(8, Math.min(612, state.cursor.x));
    state.cursor.y = Math.max(8, Math.min(388, state.cursor.y));
    drawFrame(ctx, state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
