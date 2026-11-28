// The world: Gobble runs right on his own, the farmer chases from the left,
// obstacles scroll in from the right. Jump the fence, hay bale and oven;
// duck under the swinging carving knife. Grab corn for points. Three
// stumbles and the farmer catches Gobble; reach 1000 metres and he escapes.

import { CORN, ESCAPE_DISTANCE, FARMER, FIELD, LIVES, OBSTACLE, RUN, STAGES, TURKEY } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_CAUGHT = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_OVER = EVENT_CAUGHT | EVENT_ESCAPED;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const state = {
    distance: 0,
    score: 0,
    lives: LIVES,
    speed: RUN.startSpeed,
    stage: 0,
    time: 0,
    turkey: { x: TURKEY.x, y: FIELD.groundY - TURKEY.height, vy: 0, onGround: true, ducking: false, invulnerable: 0 },
    farmer: { x: FARMER.startX },
    obstacles: [],
    corns: [],
    nextSpawn: 500,
    flash: 0,
    over: false,
    escaped: false,
  };

  function stageFor(distance) {
    for (let index = 0; index < STAGES.length; index += 1) {
      if (distance < STAGES[index].until) return index;
    }
    return STAGES.length - 1;
  }

  function spawnObstacle() {
    const stage = state.stage;
    const kinds = stage === 0 ? [KIND_FENCE, KIND_HAY] : stage === 1 ? [KIND_FENCE, KIND_HAY, KIND_KNIFE] : [KIND_OVEN, KIND_KNIFE, KIND_HAY];
    const kind = random.pick(kinds);
    const size = OBSTACLE[kind];
    const obstacle = { kind, x: FIELD.width + 40, width: size.width, height: size.height, active: true, swing: random.range(0, Math.PI * 2) };
    obstacle.y = kind === KIND_KNIFE ? FIELD.groundY - 190 : FIELD.groundY - size.height;
    state.obstacles.push(obstacle);
    if (random.next() < 0.7) {
      state.corns.push({ x: FIELD.width + 40 + random.range(60, 160), y: FIELD.groundY - CORN.height - random.range(0, 60), size: CORN.size, active: true });
    }
    state.nextSpawn = FIELD.width + 40 + random.range(OBSTACLE.spawnGapMin, OBSTACLE.spawnGapMax);
  }

  function turkeyBox() {
    const turkey = state.turkey;
    const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.standHeight;
    return { x: turkey.x, y: turkey.y + (TURKEY.standHeight - height), width: TURKEY.width, height };
  }

  function stumble() {
    state.lives -= 1;
    state.turkey.invulnerable = 1.5;
    state.flash = 0.35;
    state.farmer.x += FARMER.gainOnStumble;
    if (state.lives <= 0) {
      state.over = true;
      return EVENT_CAUGHT;
    }
    return EVENT_HIT;
  }

  return {
    state,
    reset() {
      state.distance = 0;
      state.score = 0;
      state.lives = LIVES;
      state.speed = RUN.startSpeed;
      state.stage = 0;
      state.time = 0;
      state.turkey.x = TURKEY.x;
      state.turkey.y = FIELD.groundY - TURKEY.height;
      state.turkey.vy = 0;
      state.turkey.onGround = true;
      state.turkey.ducking = false;
      state.turkey.invulnerable = 0;
      state.farmer.x = FARMER.startX;
      state.obstacles.length = 0;
      state.corns.length = 0;
      state.nextSpawn = 500;
      state.flash = 0;
      state.over = false;
      state.escaped = false;
    },
    /**
     * Advance the world one fixed step. `input` is { jump, duck }.
     * `attract` keeps the title screen alive: the turkey runs in place and
     * nothing can hurt him. Returns an event bitmask.
     */
    step(dt, input, attract) {
      if (state.over || state.escaped) return EVENT_NONE;
      state.time += dt;
      const turkey = state.turkey;
      let events = EVENT_NONE;

      state.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.distance * RUN.speedPerMetre);
      const scroll = state.speed * dt;
      state.distance += (scroll / 50) * (attract ? 0.5 : 1);
      state.stage = stageFor(state.distance);
      if (state.distance >= ESCAPE_DISTANCE) {
        state.escaped = true;
        return EVENT_ESCAPED;
      }

      // Turkey physics: jump, fall, duck.
      turkey.ducking = Boolean(input.duck) && turkey.onGround;
      if (input.jump && turkey.onGround && !turkey.ducking) {
        turkey.vy = TURKEY.jumpVelocity;
        turkey.onGround = false;
      }
      if (!turkey.onGround) {
        turkey.vy += TURKEY.gravity * dt;
        turkey.y += turkey.vy * dt;
        if (turkey.y >= FIELD.groundY - TURKEY.height) {
          turkey.y = FIELD.groundY - TURKEY.height;
          turkey.vy = 0;
          turkey.onGround = true;
        }
      }
      if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
      if (state.flash > 0) state.flash -= dt;

      // The farmer gains on every stumble and falls back while Gobble runs clean.
      if (!attract) state.farmer.x = Math.max(FARMER.startX, state.farmer.x - FARMER.fallBackPerSecond * dt);
      if (state.farmer.x >= FARMER.catchX) {
        state.over = true;
        return EVENT_CAUGHT;
      }

      // Spawn and scroll obstacles and corn.
      state.nextSpawn -= scroll;
      if (state.nextSpawn <= 0) spawnObstacle();
      const box = turkeyBox();
      for (let index = state.obstacles.length - 1; index >= 0; index -= 1) {
        const obstacle = state.obstacles[index];
        obstacle.x -= scroll;
        if (obstacle.kind === KIND_KNIFE) obstacle.swing += dt * 3.2;
        if (obstacle.x + obstacle.width < -20) {
          state.obstacles.splice(index, 1);
          continue;
        }
        if (attract || turkey.invulnerable > 0) continue;
        // The knife's blade hangs in a fixed band above the ground: a
        // standing turkey's head is in it, a ducking turkey's is not.
        const hitBox = obstacle.kind === KIND_KNIFE
          ? { x: obstacle.x, y: FIELD.groundY - 95, width: obstacle.width, height: 50 }
          : { x: obstacle.x + 6, y: obstacle.y, width: obstacle.width - 12, height: obstacle.height };
        if (overlaps(box, hitBox)) {
          obstacle.active = false;
          state.obstacles.splice(index, 1);
          events |= stumble();
          if (events & EVENT_CAUGHT) return events;
        }
      }
      for (let index = state.corns.length - 1; index >= 0; index -= 1) {
        const corn = state.corns[index];
        corn.x -= scroll;
        if (corn.x + corn.size < -20) {
          state.corns.splice(index, 1);
          continue;
        }
        if (!attract && overlaps(box, { x: corn.x, y: corn.y, width: corn.size, height: corn.size })) {
          state.corns.splice(index, 1);
          state.score += CORN.points;
          events |= EVENT_CORN;
        }
      }
      // Distance points accrue fractionally; the HUD shows the floor.
      state.score += scroll / 50;
      return events;
    },
  };
}
