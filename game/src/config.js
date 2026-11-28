// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size. Gobble the turkey runs right on his own;
// the player jumps and ducks. The farmer chases from the left edge.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** How far Gobble must run to escape Thanksgiving dinner, in metres. */
export const ESCAPE_DISTANCE = 1000;

export const TURKEY = {
  x: 260,
  width: 64,
  height: 58,
  standHeight: 58,
  duckHeight: 34,
  jumpVelocity: -1050,
  gravity: 2600,
};

export const FARMER = {
  width: 70,
  height: 108,
  startX: 30,
  catchX: 190,
  gainOnStumble: 86,
  fallBackPerSecond: 26,
};

export const RUN = {
  startSpeed: 300,
  maxSpeed: 560,
  speedPerMetre: 0.28,
  stumbleSlow: 0.55,
};

export const LIVES = 3;

/** Obstacles. Fence and hay are jumped; the knife is ducked under; the oven is jumped. */
export const OBSTACLE = {
  fence: { width: 46, height: 52 },
  hay: { width: 74, height: 56 },
  oven: { width: 84, height: 88 },
  knife: { width: 30, height: 150 },
  spawnGapMin: 300,
  spawnGapMax: 620,
};

export const CORN = { size: 26, points: 10, height: 96 };

/** Stage borders in metres: farmyard, then barnyard, then the farmhouse kitchen. */
export const STAGES = [
  { until: 300, name: 'Farmyard', sky: ['#f7b267', '#f4845f'], ground: '#7a5230', grass: '#c98f2e' },
  { until: 700, name: 'Barnyard', sky: ['#e07a5f', '#8d5a7a'], ground: '#5e3d24', grass: '#a86f1f' },
  { until: Infinity, name: 'Kitchen', sky: ['#f4d58d', '#d9a05b'], ground: '#8a5a3b', grass: '#b98a4e' },
];

export const PALETTE = {
  backdrop: '#2b1d12',
  turkey: '#8a5230',
  turkeyBelly: '#d9a05b',
  tail: ['#a0522d', '#d2691e', '#e8a33c'],
  head: '#e8e0d0',
  beak: '#e8a33c',
  wattle: '#e5534b',
  farmerHat: '#6b4a2f',
  farmerShirt: '#4a7a3f',
  farmerOveralls: '#3b5b8a',
  farmerSkin: '#e8b98a',
  knifeBlade: '#d7dce3',
  knifeHandle: '#5a3a22',
  ovenBody: '#4a4a52',
  ovenFire: '#ff7b2f',
  corn: '#f2c94c',
  cornHusk: '#5a8a3a',
  panel: 'rgba(20, 14, 8, 0.72)',
  text: '#fff3e0',
  muted: '#e8c9a0',
  heart: '#e5534b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-escape.best';
