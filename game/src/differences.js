// differences.js — the three hunts. Each difference names the scene flag the
// Twin panel flips, where it sits in panel coordinates (620x396), how generous
// the click radius is, and a plain label shown once it is found. Level 1 lies
// are bold, level 2 hides in the crowd, level 3 whispers.

export const PANEL_W = 620;
export const PANEL_H = 396;

export const LEVELS = [
  {
    name: 'Level 1 · First Dusk',
    seconds: 150,
    density: 1,
    diffs: [
      { id: 'beam',    flag: 'beamOff',     x: 170, y: 95,  r: 42, label: 'The lighthouse beam went out' },
      { id: 'moon',    flag: 'fullMoon',    x: 540, y: 54,  r: 34, label: 'The crescent moon filled in' },
      { id: 'lantern', flag: 'pinkLantern', x: 307, y: 90,  r: 32, label: 'One lantern blushes pink' },
      { id: 'awning',  flag: 'tealAwning',  x: 212, y: 222, r: 40, label: 'The market awning changed colour' },
      { id: 'sail',    flag: 'redSail',     x: 412, y: 288, r: 40, label: 'The big sail turned red' },
      { id: 'gull',    flag: 'extraGull',   x: 438, y: 96,  r: 34, label: 'A third gull joined the sky' },
      { id: 'cat',     flag: 'catGone',     x: 486, y: 318, r: 36, label: 'The dock cat slipped away' },
    ],
  },
  {
    name: 'Level 2 · Market Hour',
    seconds: 180,
    density: 2,
    diffs: [
      { id: 'stripe',  flag: 'tealStripe',  x: 82,  y: 150, r: 34, label: 'A lighthouse stripe turned teal' },
      { id: 'window',  flag: 'darkWindow',  x: 168, y: 204, r: 30, label: 'A lit window went dark' },
      { id: 'bunting', flag: 'buntingSwap', x: 286, y: 130, r: 32, label: 'One bunting flag swapped colour' },
      { id: 'smoke',   flag: 'smokeGone',   x: 212, y: 122, r: 32, label: 'The chimney smoke vanished' },
      { id: 'flag',    flag: 'flagFlip',    x: 400, y: 236, r: 30, label: 'The boat flag flies the other way' },
      { id: 'sign',    flag: 'fishFlip',    x: 508, y: 222, r: 32, label: 'The fish sign turned around' },
      { id: 'buoy',    flag: 'greenBuoy',   x: 258, y: 340, r: 30, label: 'The buoy changed from red to green' },
      { id: 'star',    flag: 'crateStar',   x: 96,  y: 332, r: 32, label: 'A star appeared on the crate' },
      { id: 'reflect', flag: 'reflectGone', x: 470, y: 340, r: 32, label: 'A lantern lost its reflection' },
    ],
  },
  {
    name: 'Level 3 · Harbor of Small Lies',
    seconds: 210,
    density: 3,
    diffs: [
      { id: 'star2',   flag: 'starGone',    x: 392, y: 44,  r: 28, label: 'One bright star is missing' },
      { id: 'bulb',    flag: 'bulbOut',     x: 470, y: 77,  r: 28, label: 'A string bulb burned out' },
      { id: 'window2', flag: 'litWindow2',  x: 246, y: 210, r: 28, label: 'A dark window lit up' },
      { id: 'door',    flag: 'purpleDoor',  x: 540, y: 257, r: 30, label: 'The teal door turned purple' },
      { id: 'flower',  flag: 'flowerSwap',  x: 142, y: 278, r: 28, label: 'The pot flowers changed colour' },
      { id: 'porthole',flag: 'extraPort',   x: 416, y: 333, r: 28, label: 'The hull grew a third porthole' },
      { id: 'anchor',  flag: 'anchorGone',  x: 560, y: 338, r: 30, label: 'The anchor by the post is gone' },
      { id: 'rope',    flag: 'ropeSwap',    x: 196, y: 350, r: 28, label: 'The rope coil turned blue' },
      { id: 'clock',   flag: 'clockHands',  x: 323, y: 176, r: 30, label: 'The tower clock tells a new time' },
      { id: 'sail2',   flag: 'patchSail',   x: 132, y: 306, r: 32, label: 'A patch appeared on the small sail' },
      { id: 'tail',    flag: 'catTail',     x: 472, y: 308, r: 30, label: 'The cat tail curls the other way' },
      { id: 'chimney', flag: 'extraPot',    x: 462, y: 170, r: 30, label: 'A second chimney pot appeared' },
    ],
  },
];

/** Scene flags for the Twin panel of a level: every listed lie switched on. */
export function twinFlags(level) {
  const flags = {};
  for (const d of level.diffs) flags[d.flag] = true;
  return flags;
}
