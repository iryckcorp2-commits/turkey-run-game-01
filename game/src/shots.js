// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays
// the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (jump when an obstacle is close, duck under
// a swinging knife), so the frame is what a short game really looks like and
// the same seed always gives the same frame.

import { FIELD, STEP } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER, KIND_KNIFE } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 14;
const KITCHEN_SECONDS = 95;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Jump distance per obstacle kind: the turkey must be high enough while
 * its whole body crosses the obstacle, so wide and tall ones are jumped
 * later, near the top of the arc. Tuned for the slowest run speed. */
const JUMP_AT = { fence: 110, hay: 80, oven: 65, knife: 0 };

/** The nearest obstacle ahead of the turkey, if any. */
function nextObstacle(state) {
  let nearest = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.x + obstacle.width < state.turkey.x) continue;
    if (nearest === null || obstacle.x < nearest.x) nearest = obstacle;
  }
  return nearest;
}

/** Jump for fences, hay and ovens; duck for the carving knife. Ducking
 * wins over jumping: leaping into a swinging knife is worse than meeting
 * a fence on the ground. */
function autopilot(state) {
  for (const obstacle of state.obstacles) {
    if (obstacle.kind !== KIND_KNIFE) continue;
    const gap = obstacle.x - (state.turkey.x + 64);
    // Keep ducking until the whole knife has passed the turkey's front.
    if (gap < 170 && gap > -100) return { jump: false, duck: true };
  }
  const obstacle = nextObstacle(state);
  if (obstacle === null || obstacle.kind === KIND_KNIFE) return { jump: false, duck: false };
  const gap = obstacle.x - (state.turkey.x + 64);
  const onGround = state.turkey.onGround;
  const jumpAt = JUMP_AT[obstacle.kind] ?? 150;
  return { jump: onGround && gap < jumpAt && gap > -10, duck: false };
}

/** Step forward until an obstacle is in frame, so the shot shows the game. */
function settle(world) {
  for (let guard = 0; guard < 300; guard += 1) {
    const obstacle = nextObstacle(world.state);
    if (obstacle !== null && obstacle.x - world.state.turkey.x < 650) return;
    if (world.step(STEP, autopilot(world.state), false) & EVENT_OVER) return;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. Any unknown name stages the title screen.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, { jump: false, duck: false }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'kitchen' ? KITCHEN_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    const events = world.step(STEP, autopilot(world.state), false);
    if (events & EVENT_OVER) break;
  }
  if (!world.state.over && !world.state.escaped) settle(world);
  if (world.state.escaped) return { screen: SCREEN_ESCAPED, best: Math.floor(world.state.score) };
  if (world.state.over) return { screen: SCREEN_CAUGHT, best: Math.floor(world.state.score) };
  return { screen: SCREEN_PLAY, best: Math.floor(world.state.score) };
}
