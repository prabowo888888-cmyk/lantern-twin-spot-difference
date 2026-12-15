// scene.js — draws the dusk harbor, one panel at a time. The same function
// paints both panels; the Twin is painted with a set of "lie" flags switched
// on (see differences.js), so every difference is a deliberate, fair change
// buried in a busy scene rather than a rendering accident.

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,180,80,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
// Deterministic pseudo-random from a seed, so both panels share every star.
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function drawSky(c, f, density) {
  const g = c.createLinearGradient(0, 0, 0, 262);
  g.addColorStop(0, '#241b4d'); g.addColorStop(0.45, '#5b2a63');
  g.addColorStop(0.78, '#b44a63'); g.addColorStop(1, '#f08a4b');
  rect(c, 0, 0, 620, 262, g);
  const rnd = seeded(12345);
  const stars = density >= 3 ? 90 : 60;
  for (let i = 0; i < stars; i++) {
    const x = rnd() * 620, y = rnd() * 150, r = rnd() * 1.4 + 0.4;
    circle(c, x, y, r, `rgba(255,244,214,${0.35 + rnd() * 0.6})`);
  }
  // One named bright star (a level-3 lie removes it).
  if (!f.starGone) {
    glow(c, 392, 44, 16, 'rgba(255,240,190,0.55)');
    poly(c, [[392, 34], [395, 41], [402, 44], [395, 47], [392, 54], [389, 47], [382, 44], [389, 41]], '#fff3c4');
  }
  // Moon: crescent in the Original, full disc in the Twin.
  glow(c, 540, 54, 44, 'rgba(255,226,160,0.35)');
  circle(c, 540, 54, 21, '#ffe9b0');
  if (!f.fullMoon) circle(c, 551, 47, 18, '#33204f');
  else { circle(c, 533, 48, 4, '#f2d488'); circle(c, 547, 62, 3, '#f2d488'); }
  // Distant hills.
  poly(c, [[0, 262], [0, 208], [90, 178], [190, 214], [300, 186], [430, 220], [540, 196], [620, 224], [620, 262]], '#3a2456');
}

function drawGull(c, x, y, s, color = '#2c1e44') {
  c.beginPath();
  c.moveTo(x - 13 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.strokeStyle = color; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}

function drawLighthouse(c, f) {
  // Beam first, behind everything else in the sky.
  if (!f.beamOff) {
    const g = c.createLinearGradient(82, 78, 300, 120);
    g.addColorStop(0, 'rgba(255,232,150,0.75)'); g.addColorStop(1, 'rgba(255,232,150,0)');
    poly(c, [[82, 72], [310, 58], [310, 150], [82, 88]], g);
  }
  poly(c, [[38, 268], [126, 268], [108, 240], [56, 240]], '#241838'); // rocks
  // Tapered tower with painted stripes.
  const stripes = ['#f4ead8', '#d84a4a', '#f4ead8', f.tealStripe ? '#2a9d8f' : '#d84a4a', '#f4ead8'];
  for (let i = 0; i < 5; i++) {
    const y0 = 104 + i * 28, y1 = y0 + 28;
    const w0 = 17 + i * 2.2, w1 = 17 + (i + 1) * 2.2;
    poly(c, [[82 - w0, y0], [82 + w0, y0], [82 + w1, y1], [82 - w1, y1]], stripes[i]);
  }
  rect(c, 62, 96, 40, 9, '#2c1e44');                       // gallery
  rect(c, 70, 74, 24, 23, f.beamOff ? '#4a3a5e' : '#ffe28a'); // lamp room
  line(c, 76, 74, 76, 97, '#2c1e44', 2); line(c, 88, 74, 88, 97, '#2c1e44', 2);
  poly(c, [[64, 74], [100, 74], [82, 56]], '#b03a4a');    // cap
  circle(c, 82, 54, 3.5, '#ffd166');
  if (!f.beamOff) glow(c, 82, 85, 34, 'rgba(255,226,138,0.8)');
  rect(c, 76, 216, 12, 22, '#3a2456');                     // door
  circle(c, 82, 132, 5, '#ffd166');                        // window
}

function drawBuilding(c, x, w, roofY, wall, roof, windows) {
  rect(c, x, roofY + 16, w, 262 - roofY - 16, wall);
  poly(c, [[x - 5, roofY + 18], [x + w + 5, roofY + 18], [x + w - 12, roofY], [x + 12, roofY]], roof);
  for (const [wx, wy, lit] of windows) {
    rect(c, wx, wy, 13, 17, lit ? '#ffd166' : '#33244d');
    line(c, wx + 6.5, wy, wx + 6.5, wy + 17, 'rgba(44,30,68,0.8)', 1.6);
    if (lit) glow(c, wx + 6, wy + 8, 15, 'rgba(255,209,102,0.35)');
  }
}

function drawTown(c, f, density) {
  drawBuilding(c, 122, 84, 150, '#7d4668', '#3a2456',
    [[136, 182, true], [162, 196, !f.darkWindow], [136, 220, false], [178, 224, true]]);
  drawBuilding(c, 212, 78, 162, '#8a5069', '#452a5e',
    [[226, 190, false], [240, 202, !!f.litWindow2], [262, 188, true], [262, 224, density >= 2]]);
  // Clock tower.
  rect(c, 300, 150, 46, 112, '#6e4069');
  poly(c, [[294, 152], [352, 152], [323, 118]], '#2c1e44');
  circle(c, 323, 176, 16, '#f4ead8');
  circle(c, 323, 176, 16, null); c.strokeStyle = '#2c1e44'; c.lineWidth = 3; c.stroke();
  if (f.clockHands) { line(c, 323, 176, 323, 164, '#2c1e44', 3); line(c, 323, 176, 332, 182, '#2c1e44', 3); }
  else { line(c, 323, 176, 315, 167, '#2c1e44', 3); line(c, 323, 176, 323, 188, '#2c1e44', 3); }
  rect(c, 315, 224, 16, 38, '#3a2456');
  drawBuilding(c, 354, 92, 156, '#85506b', '#3a2456',
    [[368, 188, true], [396, 188, false], [420, 192, true], [382, 224, density >= 3], [414, 226, true]]);
  drawBuilding(c, 452, 84, 146, '#74446a', '#452a5e',
    [[466, 180, false], [494, 182, true], [466, 218, true], [500, 220, false]]);
  drawBuilding(c, 540, 74, 164, '#7f4868', '#3a2456',
    [[552, 194, true], [580, 196, false], [566, 222, density >= 2]]);
  // Chimneys + smoke.
  rect(c, 196, 146, 14, 26, '#4a2a52'); rect(c, 193, 142, 20, 7, '#33244d');
  if (!f.smokeGone) {
    for (let i = 0; i < 4; i++) circle(c, 203 + i * 7, 132 - i * 11, 6 + i * 2.4, `rgba(240,220,235,${0.55 - i * 0.11})`);
  }
  rect(c, 440, 158, 13, 24, '#4a2a52'); rect(c, 437, 154, 19, 7, '#33244d');
  if (f.extraPot) { rect(c, 456, 158, 13, 24, '#4a2a52'); rect(c, 453, 154, 19, 7, '#33244d'); }
  // The teal door that turns purple.
  rect(c, 531, 240, 19, 34, f.purpleDoor ? '#8e44ad' : '#2a9d8f');
  circle(c, 546, 258, 2.2, '#ffd166');
}

function lantern(c, x, y, color, r = 9) {
  glow(c, x, y, r * 2.6, 'rgba(255,190,90,0.4)');
  c.beginPath(); c.ellipse(x, y, r * 0.78, r, 0, 0, Math.PI * 2);
  c.fillStyle = color; c.fill();
  c.strokeStyle = 'rgba(90,40,30,0.55)'; c.lineWidth = 1.2;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.max(1.5, r * 0.78 * (1 - Math.abs(k))), r, 0, 0, Math.PI * 2); c.stroke();
  }
  rect(c, x - 4, y - r - 3, 8, 4, '#7a2e35'); rect(c, x - 4, y + r - 1, 8, 4, '#7a2e35');
  line(c, x, y + r + 3, x, y + r + 9, '#e8b34b', 2);
}

function drawStrings(c, f, density) {
  // Lantern string sagging across the top of the market.
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, x = 108 + t * 452, y = 40 + Math.sin(t * Math.PI) * 34;
    pts.push([x, y]);
  }
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts) c.lineTo(p[0], p[1]);
  c.strokeStyle = 'rgba(30,20,50,0.85)'; c.lineWidth = 2; c.stroke();
  const spots = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92];
  spots.forEach((t, i) => {
    const x = 108 + t * 452, y = 40 + Math.sin(t * Math.PI) * 34;
    line(c, x, y, x, y + 7, '#2c1e44', 2);
    const isPink = f.pinkLantern && i === 3;         // x≈318, y≈66+7
    const isOut = f.bulbOut && i === 6;              // x≈470… nudged below
    lantern(c, x, y + 17, isPink ? '#ff7eb6' : isOut ? '#5a4a6e' : i % 2 ? '#ffb347' : '#ff8c5a', 10);
  });
  // Bunting under the string.
  const bunting = ['#e84a6f', '#ffd166', '#2a9d8f', '#f4ead8', '#e84a6f', '#ffd166', '#2a9d8f', '#f4ead8', '#e84a6f'];
  c.beginPath(); c.moveTo(150, 104);
  c.quadraticCurveTo(320, 140, 500, 104);
  c.strokeStyle = 'rgba(30,20,50,0.8)'; c.lineWidth = 2; c.stroke();
  bunting.forEach((col, i) => {
    const t = (i + 0.5) / bunting.length;
    const x = 150 + t * 350, y = 104 + Math.sin(t * Math.PI) * 26;
    const fill = f.buntingSwap && i === 3 ? '#2a9d8f' : col; // x≈286… see note in render
    poly(c, [[x - 9, y], [x + 9, y], [x, y + 17]], fill);
  });
  if (density >= 2) { lantern(c, 128, 150, '#ffb347', 8); lantern(c, 584, 140, '#ff8c5a', 8); }
  if (density >= 3) { lantern(c, 70, 300, '#ffd166', 7); lantern(c, 596, 296, '#ffb347', 7); }
}

function stall(c, x, awningA, awningB, goods) {
  rect(c, x, 246, 96, 52, '#4a2c44');                       // counter body
  rect(c, x - 4, 242, 104, 8, '#6e4530');                  // counter top
  line(c, x + 4, 246, x + 4, 214, '#3a2456', 4); line(c, x + 92, 246, x + 92, 214, '#3a2456', 4);
  for (let i = 0; i < 6; i++) {                            // striped awning
    const ax = x - 8 + i * 19;
    poly(c, [[ax, 232], [ax + 19, 232], [ax + 15, 210], [ax + 4, 210]], i % 2 ? awningB : awningA);
    circle(c, ax + 9.5, 233, 9.5, i % 2 ? awningB : awningA);
  }
  goods.forEach((g, i) => {                                // jars & fruit piles
    const gx = x + 14 + i * 22;
    if (g === 'jar') { rect(c, gx - 5, 230, 10, 13, '#c96f4a'); rect(c, gx - 3.5, 226, 7, 5, '#8a4a30'); }
    else { circle(c, gx - 5, 238, 5, g); circle(c, gx + 5, 238, 5, g); circle(c, gx, 232, 5, g); }
  });
  glow(c, x + 48, 252, 40, 'rgba(255,190,90,0.22)');
}

function drawMarket(c, f, density) {
  rect(c, 0, 258, 620, 56, '#4a3050');                     // quay
  rect(c, 0, 258, 620, 5, '#6e4a63');
  stall(c, 164, f.tealAwning ? '#2a9d8f' : '#e84a6f', '#f4ead8', ['#ffb347', 'jar', '#e84a6f', '#ffd166']);
  stall(c, 356, '#f08a4b', '#f4ead8', ['jar', '#9bc53d', 'jar', '#ff8c5a']);
  if (density >= 2) stall(c, 452, '#7a5ea8', '#f4ead8', ['#ffd166', 'jar', '#e84a6f']);
  // Fish sign on a post by the right stall; the Twin flips the fish.
  line(c, 508, 262, 508, 200, '#3a2456', 5);
  rect(c, 482, 202, 52, 40, '#f4ead8');
  c.strokeStyle = '#7a2e35'; c.lineWidth = 3; c.strokeRect(482, 202, 52, 40);
  const dir = f.fishFlip ? -1 : 1, fx = 508, fy = 222;
  c.beginPath(); c.ellipse(fx, fy, 15, 8, 0, 0, Math.PI * 2); c.fillStyle = '#2a9d8f'; c.fill();
  poly(c, [[fx - 14 * dir, fy], [fx - 24 * dir, fy - 8], [fx - 24 * dir, fy + 8]], '#21867a');
  circle(c, fx + 9 * dir, fy - 2, 2.2, '#fff');
  // Flower pot by the left stall.
  poly(c, [[130, 282], [154, 282], [149, 300], [135, 300]], '#b05a3a');
  const petals = f.flowerSwap ? '#b388ff' : '#ff7eb6';
  for (const [dx, dy] of [[-7, -8], [0, -13], [7, -8], [-4, -3], [5, -3]]) {
    line(c, 142, 284, 142 + dx, 284 + dy, '#3f7a4a', 2);
    circle(c, 142 + dx, 282 + dy, 4.5, petals); circle(c, 142 + dx, 282 + dy, 1.8, '#ffd166');
  }
}

function drawWater(c, f) {
  const g = c.createLinearGradient(0, 312, 0, 396);
  g.addColorStop(0, '#274b73'); g.addColorStop(1, '#14263f');
  rect(c, 0, 312, 620, 84, g);
  const rnd = seeded(777);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 600, y = 318 + rnd() * 70, w = 8 + rnd() * 26;
    line(c, x, y, x + w, y, `rgba(255,${170 + (rnd() * 60) | 0},110,${0.12 + rnd() * 0.3})`, 2);
  }
  // Lantern reflections: vertical shimmering dashes under the string.
  const refl = [150, 235, 318, 405, 470, 540];
  refl.forEach((x, i) => {
    if (f.reflectGone && x === 470) return;
    for (let k = 0; k < 5; k++) {
      const w = 16 - k * 2.4;
      line(c, x - w / 2 + (k % 2 ? 3 : -3), 322 + k * 9, x + w / 2 + (k % 2 ? 3 : -3), 322 + k * 9,
        `rgba(255,190,100,${0.5 - k * 0.09})`, 3);
    }
    void i;
  });
  // Moon path.
  for (let k = 0; k < 6; k++) line(c, 528 - k * 2, 320 + k * 11, 556 + k * 2, 320 + k * 11, 'rgba(255,233,176,0.28)', 3);
  // Buoy bobbing left of the big boat.
  circle(c, 258, 340, 11, f.greenBuoy ? '#2a9d8f' : '#e84a4a');
  rect(c, 247, 336, 22, 7, '#f4ead8');
  circle(c, 258, 326, 4, '#ffd166'); line(c, 258, 330, 258, 334, '#2c1e44', 3);
}

function boat(c, x, y, s, sail, f, opts = {}) {
  line(c, x, y - 92 * s, x, y + 6 * s, '#3a2a20', 4 * s);              // mast
  poly(c, [[x + 4 * s, y - 88 * s], [x + 4 * s, y - 14 * s], [x + 52 * s, y - 14 * s]], sail);
  poly(c, [[x - 4 * s, y - 80 * s], [x - 4 * s, y - 14 * s], [x - 38 * s, y - 14 * s]], '#f4ead8');
  if (opts.patch) { rect(c, x + 12 * s, y - 44 * s, 15 * s, 13 * s, '#e84a6f'); }
  if (opts.flag) {
    const d = f.flagFlip ? -1 : 1;
    poly(c, [[x, y - 92 * s], [x + 26 * s * d, y - 86 * s], [x, y - 79 * s]], '#ffd166');
  }
  poly(c, [[x - 56 * s, y], [x + 60 * s, y], [x + 44 * s, y + 24 * s], [x - 40 * s, y + 24 * s]], opts.hull || '#7a3b4a');
  rect(c, x - 56 * s, y - 4 * s, 116 * s, 7 * s, '#a85a4a');
  const ports = opts.ports || 2;
  for (let i = 0; i < ports; i++) {
    circle(c, x - 24 * s + i * 24 * s, y + 11 * s, 5.5 * s, '#ffd166');
    c.strokeStyle = '#3a2a20'; c.lineWidth = 2 * s; c.stroke();
  }
  lantern(c, x + 54 * s, y - 16 * s, '#ffb347', 7 * s);
}

function drawDock(c, f, density) {
  // Foreground dock planks.
  rect(c, 0, 362, 620, 34, '#4a3226');
  for (let x = 0; x < 620; x += 46) line(c, x, 362, x - 8, 396, 'rgba(30,18,12,0.6)', 3);
  rect(c, 0, 362, 620, 4, '#6e4a30');
  // Crates and barrels, left.
  rect(c, 66, 318, 56, 46, '#8a5a36'); c.strokeStyle = '#5e3c22'; c.lineWidth = 3; c.strokeRect(66, 318, 56, 46);
  line(c, 66, 318, 122, 364, '#5e3c22', 3); line(c, 122, 318, 66, 364, '#5e3c22', 3);
  if (f.crateStar) {
    poly(c, [[94, 328], [98, 338], [108, 338], [100, 344], [103, 354], [94, 348], [85, 354], [88, 344], [80, 338], [90, 338]], '#ffd166');
  }
  rect(c, 40, 338, 34, 28, '#75502f'); c.strokeRect(40, 338, 34, 28);
  for (const bx of [138, 168]) {
    c.beginPath(); c.ellipse(bx, 342, 15, 23, 0, 0, Math.PI * 2); c.fillStyle = '#7a4a2e'; c.fill();
    line(c, bx - 14, 330, bx + 14, 330, '#4a2c1a', 3); line(c, bx - 15, 352, bx + 15, 352, '#4a2c1a', 3);
  }
  // Rope coil.
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.ellipse(196, 356 - i * 5, 20 - i * 4, 8 - i * 1.6, 0, 0, Math.PI * 2);
    c.strokeStyle = f.ropeSwap ? '#4a7ab5' : '#c9a86a'; c.lineWidth = 4; c.stroke();
  }
  // Right: crate stack the cat owns, anchor, post with lantern.
  rect(c, 452, 326, 68, 40, '#8a5a36'); c.strokeStyle = '#5e3c22'; c.strokeRect(452, 326, 68, 40);
  line(c, 452, 326, 520, 366, '#5e3c22', 3); line(c, 520, 326, 452, 366, '#5e3c22', 3);
  rect(c, 524, 340, 40, 28, '#75502f'); c.strokeRect(524, 340, 40, 28);
  line(c, 574, 366, 574, 300, '#3a2a20', 6);
  lantern(c, 574, 292, '#ffb347', 10);
  if (!f.anchorGone) {
    c.strokeStyle = '#9aa7b8'; c.lineWidth = 5; c.lineCap = 'round';
    line(c, 560, 318, 560, 356, '#9aa7b8', 5);
    c.beginPath(); c.arc(560, 342, 16, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    circle(c, 560, 314, 6, null); c.stroke();
    line(c, 546, 328, 574, 328, '#9aa7b8', 4);
  }
  if (density >= 3) { rect(c, 232, 344, 36, 24, '#75502f'); c.strokeRect(232, 344, 36, 24); }
}

function drawCat(c, f) {
  if (f.catGone) return;
  const x = 486, y = 326; // sitting on the right crate
  c.fillStyle = '#2c2438';
  c.beginPath(); c.ellipse(x, y - 12, 13, 15, 0, 0, Math.PI * 2); c.fill();       // body
  circle(c, x - 2, y - 32, 10, '#2c2438');                                        // head
  poly(c, [[x - 11, y - 38], [x - 9, y - 48], [x - 3, y - 41]], '#2c2438');       // ears
  poly(c, [[x + 1, y - 41], [x + 6, y - 48], [x + 7, y - 37]], '#2c2438');
  // Tail curls left in the Original, right in the Twin.
  c.beginPath();
  if (f.catTail) { c.moveTo(x + 10, y - 4); c.quadraticCurveTo(x + 30, y - 6, x + 26, y - 24); }
  else { c.moveTo(x - 12, y - 4); c.quadraticCurveTo(x - 30, y - 8, x - 24, y - 26); }
  c.strokeStyle = '#2c2438'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
  circle(c, x - 5, y - 33, 1.8, '#ffd166'); circle(c, x + 2, y - 33, 1.8, '#ffd166'); // eyes
}

/** Paint one harbor panel. flags = the Twin's lies ({} for the Original). */
export function drawHarbor(c, flags, density) {
  const f = flags || {};
  c.save();
  c.beginPath(); c.rect(0, 0, 620, 396); c.clip();
  drawSky(c, f, density);
  drawGull(c, 398, 78, 1); drawGull(c, 470, 118, 0.8);
  if (f.extraGull) drawGull(c, 438, 96, 0.95, '#3a2456');
  if (density >= 2) drawGull(c, 250, 60, 0.7);
  drawLighthouse(c, f);
  drawTown(c, f, density);
  drawStrings(c, f, density);
  drawMarket(c, f, density);
  drawWater(c, f);
  boat(c, 118, 332, 0.72, '#f7e8c9', f, { patch: !!f.patchSail, hull: '#4a5e7a' });
  boat(c, 392, 322, 1, f.redSail ? '#d84a4a' : '#fdf3d8', f,
    { flag: true, ports: f.extraPort ? 3 : 2, hull: '#7a3b4a' });
  drawDock(c, f, density);
  drawCat(c, f);
  if (density >= 3) { // fireflies drifting over the quay
    const rnd = seeded(4242);
    for (let i = 0; i < 22; i++) circle(c, rnd() * 620, 240 + rnd() * 120, 1.8, 'rgba(255,240,170,0.75)');
  }
  c.restore();
}
