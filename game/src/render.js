// render.js — paints the whole frame: HUD with the remaining counter and the
// draining timer bar, the two harbor panels, found markers on both, hint
// pulses, the keyboard magnifier, floating score text, and end overlays.

import { drawHarbor } from './scene.js';
import { twinFlags } from './differences.js';

export const VIEW_W = 1280;
export const VIEW_H = 480;
export const PANELS = [
  { x: 12, y: 78, label: 'ORIGINAL' },
  { x: 648, y: 78, label: 'TWIN' },
];
export const BUTTONS = {
  hint: { x: 1012, y: 10, w: 118, h: 40, label: '💡 Hint −150' },
  restart: { x: 1142, y: 10, w: 126, h: 40, label: '↻ Restart' },
  levels: [0, 1, 2].map((i) => ({ x: 846 + i * 52, y: 10, w: 44, h: 40, label: String(i + 1) })),
};

const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, str, x, y, size, color, align = 'left', weight = 700) {
  c.font = `${weight} ${size}px ${FONT}`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = color; c.fillText(str, x, y);
}

function drawButton(c, b, { active = false, disabled = false } = {}) {
  rr(c, b.x, b.y, b.w, b.h, 10);
  c.fillStyle = disabled ? '#3a2c4e' : active ? '#e8845c' : '#4a3566';
  c.fill();
  c.strokeStyle = active ? '#ffd166' : 'rgba(255,209,102,0.45)';
  c.lineWidth = active ? 2.5 : 1.5; c.stroke();
  text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.w < 60 ? 19 : 16.5,
    disabled ? '#8d7fa8' : '#fff3d6', 'center');
}

function drawHud(c, s) {
  const g = c.createLinearGradient(0, 0, 0, 72);
  g.addColorStop(0, '#2b1d47'); g.addColorStop(1, '#1d1433');
  c.fillStyle = g; c.fillRect(0, 0, VIEW_W, 72);
  text(c, '🏮 Lantern Twin', 16, 22, 25, '#ffe9b0');
  text(c, `${s.level.name.split('·')[0].trim()} · click either panel where they differ`, 16, 47, 14.5, '#c9b8e8', 'left', 500);
  // The counter the whole hunt hangs on.
  const remaining = s.level.diffs.length - s.found.size;
  rr(c, 442, 5, 304, 50, 12);
  c.fillStyle = remaining === 0 ? '#2a9d8f' : '#3a2456'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.stroke();
  text(c, `Remaining: ${remaining}`, 594, 21, 27, '#ffffff', 'center', 800);
  text(c, `Found ${s.found.size}/${s.level.diffs.length}   ·   Score ${s.score}` +
    (s.streak > 1 ? `   ·   🔥 streak ×${s.streak}` : ''), 594, 43, 14, '#ffd9a0', 'center', 600);
  text(c, 'Level', 818, 30, 14, '#c9b8e8', 'right', 600);
  BUTTONS.levels.forEach((b, i) => drawButton(c, b, { active: i === s.levelIndex }));
  drawButton(c, BUTTONS.hint, { disabled: s.hintCooldown > 0 || s.phase !== 'playing' });
  if (s.hintCooldown > 0 && s.phase === 'playing') {
    text(c, `${Math.ceil(s.hintCooldown)}s`, BUTTONS.hint.x + BUTTONS.hint.w / 2, 30, 15, '#e8dcc8', 'center');
  }
  drawButton(c, BUTTONS.restart);
  // Timer bar: full width, drains, heats up as it empties.
  const frac = Math.max(0, s.timeLeft / s.level.seconds);
  c.fillStyle = '#120b24'; c.fillRect(0, 58, VIEW_W, 13);
  const hue = frac > 0.45 ? '#57c785' : frac > 0.22 ? '#ffb347' : '#e84a4a';
  const pulse = frac <= 0.22 ? 0.75 + 0.25 * Math.sin(s.now * 10) : 1;
  c.globalAlpha = pulse; c.fillStyle = hue;
  c.fillRect(0, 58, VIEW_W * frac, 13); c.globalAlpha = 1;
  const mm = Math.floor(s.timeLeft / 60), ss = Math.floor(s.timeLeft % 60);
  text(c, `⏱ ${mm}:${String(ss).padStart(2, '0')}`, 1246, 64.5, 13.5, '#ffffff', 'right', 800);
  if (s.penaltyFlash > 0) text(c, '−5s', 1180, 64.5, 14, '#ff8a8a', 'right', 800);
}

function marker(c, x, y, now, fresh) {
  const pulse = 1 + 0.1 * Math.sin(now * 5);
  c.beginPath(); c.arc(x, y, 27 * pulse, 0, Math.PI * 2);
  c.strokeStyle = '#ffd166'; c.lineWidth = 4.5; c.stroke();
  c.beginPath(); c.arc(x, y, 31 * pulse, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,120,80,0.85)'; c.lineWidth = 2.5; c.stroke();
  if (fresh > 0) { // expanding shockwave ring right after the find
    c.beginPath(); c.arc(x, y, 30 + (1 - fresh) * 46, 0, Math.PI * 2);
    c.strokeStyle = `rgba(255,209,102,${fresh * 0.8})`; c.lineWidth = 3; c.stroke();
  }
  // Check badge at the ring's shoulder.
  circleBadge(c, x + 24, y - 24);
}
function circleBadge(c, x, y) {
  c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2);
  c.fillStyle = '#2a9d8f'; c.fill();
  c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.stroke();
  c.beginPath(); c.moveTo(x - 5.5, y + 0.5); c.lineTo(x - 1.5, y + 4.5); c.lineTo(x + 6, y - 4.5);
  c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}

function drawPanel(c, s, index) {
  const p = PANELS[index];
  const shake = s.shake > 0 ? Math.sin(s.now * 70) * 4 * s.shake : 0;
  c.save();
  c.translate(p.x + shake, p.y);
  rr(c, -3, -3, 626, 402, 12);
  c.fillStyle = '#ffd166'; c.fill();
  c.save();
  rr(c, 0, 0, 620, 396, 9); c.clip();
  drawHarbor(c, index === 1 ? twinFlags(s.level) : {}, s.level.density);
  // Hint: a breathing dashed quadrant around one unfound lie, both panels.
  if (s.hint && s.hint.until > s.now) {
    const d = s.level.diffs.find((v) => v.id === s.hint.id);
    if (d && !s.found.has(d.id)) {
      const qx = d.x < 310 ? 6 : 314, qy = d.y < 198 ? 6 : 204;
      const a = 0.55 + 0.45 * Math.sin(s.now * 6);
      c.setLineDash([12, 8]); c.lineDashOffset = -s.now * 30;
      rr(c, qx, qy, 300, 186, 14);
      c.strokeStyle = `rgba(255,235,150,${a})`; c.lineWidth = 4; c.stroke();
      c.setLineDash([]);
      text(c, '✦ hint', qx + 14, qy + 168, 17, `rgba(255,240,180,${a})`, 'left', 800);
    }
  }
  for (const d of s.level.diffs) {
    if (s.found.has(d.id)) marker(c, d.x, d.y, s.now, Math.max(0, 1 - (s.now - (s.foundAt[d.id] || 0)) * 1.6));
  }
  for (const w of s.wrongs) {
    if (w.panel !== index) continue;
    const a = Math.max(0, 1 - (s.now - w.at) / 0.9);
    c.strokeStyle = `rgba(255,80,80,${a})`; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(w.x - 13, w.y - 13); c.lineTo(w.x + 13, w.y + 13);
    c.moveTo(w.x + 13, w.y - 13); c.lineTo(w.x - 13, w.y + 13);
    c.stroke();
  }
  c.restore();
  // Panel label tab.
  rr(c, 10, 8, index === 0 ? 118 : 74, 28, 8);
  c.fillStyle = 'rgba(24,14,44,0.82)'; c.fill();
  c.strokeStyle = 'rgba(255,209,102,0.7)'; c.lineWidth = 1.5; c.stroke();
  text(c, p.label, 10 + (index === 0 ? 59 : 37), 23, 15, '#ffe9b0', 'center', 800);
  // Keyboard magnifier ring on the active panel.
  if (s.cursor.panel === index && s.phase === 'playing') {
    const { x, y } = s.cursor;
    c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(x, y, 34, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(60,30,90,0.65)'; c.lineWidth = 2; c.stroke();
    line2(c, x - 8, y, x + 8, y); line2(c, x, y - 8, x, y + 8);
    line2(c, x + 22, y + 22, x + 38, y + 38); // magnifier handle
  }
  c.restore();
}
function line2(c, x1, y1, x2, y2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.5; c.lineCap = 'round'; c.stroke();
}

function drawOverlay(c, s) {
  if (s.phase === 'playing') return;
  c.fillStyle = 'rgba(16,9,34,0.62)';
  c.fillRect(0, 71, VIEW_W, VIEW_H - 71);
  const won = s.phase === 'won';
  rr(c, 390, 150, 500, 196, 20);
  const g = c.createLinearGradient(0, 150, 0, 346);
  g.addColorStop(0, '#3a2456'); g.addColorStop(1, '#241738');
  c.fillStyle = g; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke();
  text(c, won ? '🎉 Every lie found!' : '🌙 The harbor keeps its secrets',
    640, 196, 31, '#ffe9b0', 'center', 800);
  text(c, won
    ? `${s.level.name} cleared · Score ${s.score} · ${Math.ceil(s.timeLeft)}s to spare`
    : `Found ${s.found.size} of ${s.level.diffs.length} · Score ${s.score}`,
    640, 234, 17.5, '#e8dcc8', 'center', 600);
  if (s.lastLabel) text(c, `Last find: ${s.lastLabel}`, 640, 264, 15.5, '#c9b8e8', 'center', 500);
  const next = won && s.levelIndex < 2;
  text(c, next ? 'Press Enter for the next level · R to replay'
    : won ? 'You beat the Harbor of Small Lies! Press R to play again'
    : 'Press R or Restart to try again', 640, 306, 17, '#ffd166', 'center', 700);
}

/** Paint one full frame from the game state. */
export function drawFrame(c, s) {
  c.fillStyle = '#17102b'; c.fillRect(0, 0, VIEW_W, VIEW_H);
  drawPanel(c, s, 0);
  drawPanel(c, s, 1);
  drawHud(c, s);
  for (const fl of s.floaters) {
    const age = s.now - fl.at;
    if (age < 0 || age > 1.3) continue;
    text(c, fl.str, fl.x, fl.y - age * 42, 21, fl.color, 'center', 800);
  }
  if (s.toast && s.toast.until > s.now && s.phase === 'playing') {
    const w = Math.max(300, s.toast.str.length * 9.5 + 44);
    rr(c, 640 - w / 2, 428, w, 40, 12);
    c.fillStyle = 'rgba(24,14,44,0.9)'; c.fill();
    c.strokeStyle = '#2a9d8f'; c.lineWidth = 2; c.stroke();
    text(c, `✓ ${s.toast.str}`, 640, 449, 17, '#d8ffe9', 'center', 700);
  }
  drawOverlay(c, s);
}
