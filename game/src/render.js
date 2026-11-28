// All the drawing: a 2D canvas turkey, the chasing farmer, the farmyard,
// the barnyard and the farmhouse kitchen, plus the HUD and the screens.
// Everything is drawn with canvas paths, so the game needs no image files.

import { ESCAPE_DISTANCE, FIELD, FARMER, FONT, PALETTE, STAGES, TURKEY } from './config.js';
import { KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawTurkey(ctx, x, y, height, time, ducking) {
  const runCycle = Math.sin(time * 14);
  const legSwing = ducking ? 0 : runCycle * 8;
  ctx.save();
  ctx.translate(x, y);
  // Tail feathers.
  ctx.fillStyle = PALETTE.tail[0];
  for (let index = -1; index <= 1; index += 1) {
    ctx.save();
    ctx.translate(-14, 8);
    ctx.rotate(index * 0.5 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, height - 8);
  ctx.lineTo(-6 + legSwing, height);
  ctx.moveTo(8, height - 8);
  ctx.lineTo(8 - legSwing, height);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkey;
  ctx.beginPath();
  ctx.ellipse(4, height - 22, 30, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBelly;
  ctx.beginPath();
  ctx.ellipse(12, height - 16, 18, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak and wattle.
  ctx.fillStyle = PALETTE.head;
  ctx.beginPath();
  ctx.arc(30, height - 44, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(38, height - 46);
  ctx.lineTo(50, height - 42);
  ctx.lineTo(38, height - 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(34, height - 34, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(32, height - 47, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, x, y, time) {
  const bob = Math.sin(time * 10) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  // Legs and overalls.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -52, 12, 52);
  ctx.fillRect(4, -52, 12, 52);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-18, -84, 38, 36);
  // Reaching arms.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(14, -76);
  ctx.lineTo(38, -62);
  ctx.moveTo(14, -68);
  ctx.lineTo(36, -50);
  ctx.stroke();
  // Head and hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(2, -96, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.fillRect(-12, -108, 28, 6);
  ctx.fillRect(-8, -122, 20, 16);
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(6, -98, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawObstacle(ctx, obstacle, time) {
  const { kind, x, y, width, height } = obstacle;
  if (kind === KIND_FENCE) {
    ctx.fillStyle = '#8a6a3b';
    ctx.fillRect(x, y, width, 8);
    ctx.fillRect(x, y + 22, width, 8);
    ctx.fillRect(x + 4, y, 8, height);
    ctx.fillRect(x + width - 12, y, 8, height);
  } else if (kind === KIND_HAY) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height, width / 2, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a87c22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height, width / 2 - 10, Math.PI, 0);
    ctx.stroke();
  } else if (kind === KIND_OVEN) {
    ctx.fillStyle = PALETTE.ovenBody;
    roundRect(ctx, x, y, width, height, 8);
    ctx.fill();
    ctx.fillStyle = '#22242c';
    roundRect(ctx, x + 10, y + 14, width - 20, 44, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 52);
    ctx.quadraticCurveTo(x + width / 2, y + 10 + Math.sin(time * 9) * 6, x + width - 18, y + 52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e0d0';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', x + width / 2, y + height - 12);
  } else if (kind === KIND_KNIFE) {
    // A carving knife dangling on a rope from above, swinging gently. Its
    // tip hangs just above a ducking turkey's head and below a standing
    // one's: duck under it, never jump into it.
    const tipY = FIELD.groundY - 45 + Math.sin(obstacle.swing) * 15;
    const cx = x + width / 2;
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, tipY - 80);
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, tipY - 40);
    ctx.rotate(Math.sin(obstacle.swing) * 0.08);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-8, -40);
    ctx.lineTo(8, -40);
    ctx.lineTo(0, 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-8, -66, 16, 26);
    ctx.restore();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * window.devicePixelRatio));
    canvas.height = Math.max(1, Math.floor(rect.height * window.devicePixelRatio));
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  function panel(ctx2, x, y, width, height) {
    ctx2.fillStyle = PALETTE.panel;
    roundRect(ctx2, x, y, width, height, 14);
    ctx2.fill();
  }

  function drawHud(state, best) {
    const stage = STAGES[state.stage];
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`Score ${Math.floor(state.score)}`, 24, 44);
    ctx.fillText(`${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m`, 24, 78);
    ctx.textAlign = 'right';
    ctx.fillText(stage.name, FIELD.width - 24, 44);
    ctx.font = `18px ${FONT}`;
    ctx.fillText(`Best ${best}`, FIELD.width - 24, 74);
    for (let index = 0; index < 3; index += 1) {
      ctx.fillStyle = index < state.lives ? PALETTE.heart : 'rgba(255,255,255,0.25)';
      const cx = FIELD.width - 40 - index * 34;
      ctx.beginPath();
      ctx.arc(cx - 6, 104, 8, 0, Math.PI * 2);
      ctx.arc(cx + 6, 104, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 13, 106);
      ctx.lineTo(cx, 122);
      ctx.lineTo(cx + 13, 106);
      ctx.closePath();
      ctx.fill();
    }
    const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(24, 96, 300, 8);
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(24, 96, 300 * progress, 8);
  }

  function drawWorld(state) {
    const stage = STAGES[state.stage];
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, stage.sky[0]);
    gradient.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun and clouds.
    ctx.fillStyle = 'rgba(255, 240, 200, 0.9)';
    ctx.beginPath();
    ctx.arc(1080, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const cloud of [{ x: 200, y: 90 }, { x: 620, y: 60 }, { x: 900, y: 150 }]) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, 70, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + 40, cloud.y + 6, 50, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distant barn and fence line.
    ctx.fillStyle = 'rgba(90, 40, 20, 0.55)';
    ctx.fillRect(80, 420, 180, 120);
    ctx.beginPath();
    ctx.moveTo(60, 420);
    ctx.lineTo(170, 350);
    ctx.lineTo(280, 420);
    ctx.closePath();
    ctx.fill();
    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    // Corn and obstacles.
    for (const corn of state.corns) {
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(corn.x + corn.size / 2, corn.y + corn.size / 2, 9, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(corn.x + 2, corn.y + corn.size - 4);
      ctx.lineTo(corn.x + corn.size / 2, corn.y + corn.size + 8);
      ctx.lineTo(corn.x + corn.size - 2, corn.y + corn.size - 4);
      ctx.closePath();
      ctx.fill();
    }
    for (const obstacle of state.obstacles) drawObstacle(ctx, obstacle, state.time);
    // Farmer, then Gobble (turkey in front).
    drawFarmer(ctx, state.farmer.x + FARMER.width / 2, FIELD.groundY, state.time);
    const turkey = state.turkey;
    const blink = turkey.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
    if (!blink) {
      drawTurkey(ctx, turkey.x, turkey.y, turkey.ducking ? TURKEY.duckHeight : TURKEY.standHeight, state.time, turkey.ducking);
    }
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(229, 83, 75, ${state.flash * 0.8})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
  }

  function drawTitle(state, best) {
    drawWorld(state);
    panel(ctx, 290, 150, 700, 330);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 64px ${FONT}`;
    ctx.fillText("Gobble's Great Escape", 640, 230);
    ctx.font = `26px ${FONT}`;
    ctx.fillText('A turkey runs from Thanksgiving dinner.', 640, 278);
    ctx.fillText('Jump the fences, hay and oven. Duck the carving knife.', 640, 316);
    ctx.fillText('Grab corn. Outrun the farmer for 1000 metres.', 640, 354);
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillStyle = '#f2c94c';
    ctx.fillText('Space / click to jump, Down to duck, Enter to start', 640, 408);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `20px ${FONT}`;
    ctx.fillText(`Best score ${best}   •   P pauses   •   M mutes`, 640, 448);
  }

  function drawPaused() {
    panel(ctx, 440, 250, 400, 140);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 44px ${FONT}`;
    ctx.fillText('Paused', 640, 310);
    ctx.font = `22px ${FONT}`;
    ctx.fillText('Press P or Space to keep running', 640, 350);
  }

  function drawCaught(state, best) {
    panel(ctx, 330, 170, 620, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 58px ${FONT}`;
    ctx.fillText('CAUGHT!', 640, 250);
    ctx.font = `26px ${FONT}`;
    ctx.fillText('The farmer got Gobble. Thanksgiving dinner is served.', 640, 300);
    ctx.fillText(`Score ${Math.floor(state.score)}   •   Distance ${Math.floor(state.distance)} m   •   Best ${best}`, 640, 340);
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillStyle = '#f2c94c';
    ctx.fillText('Press Space or click to run again', 640, 410);
  }

  function drawEscaped(state, best) {
    panel(ctx, 330, 170, 620, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `bold 58px ${FONT}`;
    ctx.fillText('ESCAPED!', 640, 250);
    ctx.font = `26px ${FONT}`;
    ctx.fillText('Gobble ran 1000 metres. No Thanksgiving dinner today!', 640, 300);
    ctx.fillText(`Score ${Math.floor(state.score)}   •   Best ${best}`, 640, 340);
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillStyle = '#f2c94c';
    ctx.fillText('Press Space or click to run again', 640, 410);
  }

  return {
    draw(state, screen, best) {
      resize();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PALETTE.backdrop;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
      if (screen === SCREEN_TITLE) drawTitle(state, best);
      else {
        drawWorld(state);
        drawHud(state, best);
        if (screen === SCREEN_PAUSED) drawPaused();
        else if (screen === SCREEN_CAUGHT) drawCaught(state, best);
        else if (screen === SCREEN_ESCAPED) drawEscaped(state, best);
      }
    },
  };
}
