import { CATALOG_MAP, isTerrainKind } from './catalog';
import { drawAnimalUnit } from './sprites/animals';
import { drawArmyUnit } from './sprites/army';
import { drawBossUnit } from './sprites/boss';
import { drawDoraemonUnit } from './sprites/doraemon';
import { INK, makeSpriteCtx } from './sprites/helpers';
import { drawHorrorUnit } from './sprites/horror';
import { drawMythicalUnit } from './sprites/mythical';
import { drawScifiUnit } from './sprites/scifi';
import { EntityKind, TeamId, TerrainItem, TerrainKind, Unit, UnitKind } from './types';

export function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  teamMode: boolean
): void {
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, 0, width, height);

  // Subtle warm dot grid like a crisp drafting sketchbook
  const step = 28;
  ctx.fillStyle = 'rgba(30, 41, 59, 0.08)';
  for (let x = step / 2; x < width; x += step) {
    for (let y = step / 2; y < height; y += step) {
      ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
    }
  }

  // Team battle subtle tinted field split
  if (teamMode) {
    const mid = width / 2;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.032)';
    ctx.fillRect(0, 0, mid, height);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.032)';
    ctx.fillRect(mid, 0, mid, height);

    // Center dashed ink divider
    ctx.save();
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(mid, 0);
    ctx.lineTo(mid, height);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawTerrainSurface(
  ctx: CanvasRenderingContext2D,
  item: TerrainItem,
  time: number
): void {
  if (item.kind !== 'water' && item.kind !== 'ice') return;
  ctx.save();
  ctx.translate(item.x, item.y);

  if (item.kind === 'water') {
    const r = item.radius;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.58)';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(14, 165, 233, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 2, r * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Gentle animated ripple arc
    const wave = Math.sin(time * 2.4 + item.variant * 3) * 3;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, -r * 0.22 + wave * 0.5);
    ctx.quadraticCurveTo(0, -r * 0.38 + wave * 0.5, r * 0.35, -r * 0.2 + wave * 0.5);
    ctx.stroke();
  } else if (item.kind === 'ice') {
    const r = item.radius;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp diagonal ice sheen
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.48, -r * 0.2);
    ctx.lineTo(-r * 0.1, -r * 0.52);
    ctx.moveTo(-r * 0.2, r * 0.38);
    ctx.lineTo(r * 0.4, -r * 0.15);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawTerrainProp(
  ctx: CanvasRenderingContext2D,
  item: TerrainItem,
  time: number
): void {
  if (item.kind === 'water' || item.kind === 'ice') return;
  ctx.save();
  ctx.translate(item.x, item.y);
  drawTerrainPropShape(ctx, item.kind, item.radius, item.armed, item.hp / item.maxHp, time, item.rotation, item.variant);
  ctx.restore();
}

const wallCacheCanvas =
  typeof document !== 'undefined' ? document.createElement('canvas') : null;
let wallCacheKey = '';

/**
 * Renders all alive wall segments as a seamless connected stone fortress wall:
 * nearby wall nodes link automatically into continuous brick walls with shared
 * outer ink borders, mortar lines, sunlit capstone ridge, and tower merlons.
 * Cached to an offscreen canvas so the O(N^2) edge build + 7 passes only run
 * when walls change or the viewport resizes.
 */
export function drawConnectedWalls(
  ctx: CanvasRenderingContext2D,
  walls: TerrainItem[],
  width?: number,
  height?: number,
  version?: number
): void {
  if (walls.length === 0) return;

  if (wallCacheCanvas && width && height && version !== undefined) {
    const rw = Math.max(1, Math.round(width));
    const rh = Math.max(1, Math.round(height));
    const key = `${version}_${rw}_${rh}_${walls.length}`;
    if (key !== wallCacheKey) {
      if (wallCacheCanvas.width !== rw || wallCacheCanvas.height !== rh) {
        wallCacheCanvas.width = rw;
        wallCacheCanvas.height = rh;
      }
      const wctx = wallCacheCanvas.getContext('2d');
      if (wctx) {
        wctx.clearRect(0, 0, rw, rh);
        renderConnectedWallsRaw(wctx, walls);
      }
      wallCacheKey = key;
    }
    ctx.drawImage(wallCacheCanvas, 0, 0, width, height);
    return;
  }

  renderConnectedWallsRaw(ctx, walls);
}

function renderConnectedWallsRaw(
  ctx: CanvasRenderingContext2D,
  walls: TerrainItem[]
): void {
  if (walls.length === 0) return;

  const baseR = walls[0].radius || 18;
  const connectDist = baseR * 3.15;
  const connectDistSq = connectDist * connectDist;
  const wallThick = baseR * 1.38;
  const capThick = wallThick * 0.62;

  // Build neighbor edges between nearby wall nodes
  const edges: [TerrainItem, TerrainItem, number, number, number][] = [];
  for (let i = 0; i < walls.length; i++) {
    const a = walls[i];
    for (let j = i + 1; j < walls.length; j++) {
      const b = walls[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dSq = dx * dx + dy * dy;
      if (dSq > 1 && dSq <= connectDistSq) {
        edges.push([a, b, dx, dy, Math.sqrt(dSq)]);
      }
    }
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Soft unified ground drop shadow
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.lineWidth = wallThick + 4;
  ctx.beginPath();
  for (const [a, b] of edges) {
    ctx.moveTo(a.x + 2, a.y + 7);
    ctx.lineTo(b.x + 2, b.y + 7);
  }
  ctx.stroke();
  for (const w of walls) {
    ctx.beginPath();
    ctx.arc(w.x + 2, w.y + 7, wallThick * 0.54, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pass 2: Seamless outer dark ink border (both front wall face + top)
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = wallThick + 4.4;
  ctx.beginPath();
  for (const [a, b] of edges) {
    ctx.moveTo(a.x, a.y + 3);
    ctx.lineTo(b.x, b.y + 3);
  }
  ctx.stroke();
  ctx.lineWidth = wallThick + 4.4;
  ctx.beginPath();
  for (const [a, b] of edges) {
    ctx.moveTo(a.x, a.y - 3);
    ctx.lineTo(b.x, b.y - 3);
  }
  ctx.stroke();
  for (const w of walls) {
    ctx.beginPath();
    ctx.arc(w.x, w.y + 3, wallThick * 0.5 + 2.2, 0, Math.PI * 2);
    ctx.arc(w.x, w.y - 3, wallThick * 0.5 + 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pass 3: Lower vertical stone facade (slightly darker for 3D wall height)
  ctx.strokeStyle = '#64748B';
  ctx.fillStyle = '#64748B';
  ctx.lineWidth = wallThick;
  ctx.beginPath();
  for (const [a, b] of edges) {
    ctx.moveTo(a.x, a.y + 3);
    ctx.lineTo(b.x, b.y + 3);
  }
  ctx.stroke();
  for (const w of walls) {
    const damaged = w.hp / w.maxHp < 0.5;
    ctx.fillStyle = damaged ? '#475569' : '#64748B';
    ctx.beginPath();
    ctx.arc(w.x, w.y + 3, wallThick * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pass 4: Upper sunlit stone wall body
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = wallThick;
  ctx.beginPath();
  for (const [a, b] of edges) {
    ctx.moveTo(a.x, a.y - 3);
    ctx.lineTo(b.x, b.y - 3);
  }
  ctx.stroke();
  for (const w of walls) {
    const damaged = w.hp / w.maxHp < 0.5;
    ctx.fillStyle = damaged ? '#788496' : '#94A3B8';
    ctx.beginPath();
    ctx.arc(w.x, w.y - 3, wallThick * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pass 5: Lighter top walkway capstone ridge
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = capThick;
  ctx.beginPath();
  for (const [a, b] of edges) {
    ctx.moveTo(a.x, a.y - 4);
    ctx.lineTo(b.x, b.y - 4);
  }
  ctx.stroke();
  ctx.fillStyle = '#CBD5E1';
  for (const w of walls) {
    ctx.beginPath();
    ctx.arc(w.x, w.y - 4, capThick * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pass 6: Crisp stone mortar brick joints along every connected span
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.36)';
  ctx.lineWidth = 1.3;
  for (const [a, b, dx, dy, dist] of edges) {
    const nx = (-dy / dist) * (wallThick * 0.44);
    const ny = (dx / dist) * (wallThick * 0.44);
    const count = Math.max(1, Math.floor(dist / 13));
    for (let k = 1; k <= count; k++) {
      const t = k / (count + 1);
      const px = a.x + dx * t;
      const py = a.y + dy * t - 3;
      ctx.beginPath();
      ctx.moveTo(px - nx, py - ny);
      ctx.lineTo(px + nx, py + ny);
      ctx.stroke();
    }
  }

  // Pass 7: Subtle sunlit rim shine & battle cracks on damaged nodes
  for (const w of walls) {
    const hpRatio = w.hp / w.maxHp;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(w.x - 2.5, w.y - 6, capThick * 0.25, capThick * 0.14, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Small square battlement stone accent on tower centers
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(w.x - 4, w.y - 8, 8, 7);

    if (hpRatio < 0.7) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(w.x - 5, w.y - 6);
      ctx.lineTo(w.x + 1, w.y - 1);
      ctx.lineTo(w.x + 5, w.y + 4);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawTerrainPropShape(
  ctx: CanvasRenderingContext2D,
  kind: TerrainKind,
  radius: number,
  armed: boolean,
  hpRatio: number,
  time: number,
  rotation: number,
  variant: number
): void {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (kind === 'wall') {
    const s = radius * 1.65;
    const h = radius * 1.25;
    // shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.beginPath();
    ctx.roundRect(-s / 2 + 2, -h / 2 + 5, s, h, 4);
    ctx.fill();

    // brick body
    ctx.fillStyle = hpRatio < 0.5 ? '#788496' : '#94A3B8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-s / 2, -h / 2, s, h, 4);
    ctx.fill();
    ctx.stroke();

    // top highlight bevel
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.roundRect(-s / 2 + 2, -h / 2 + 2, s - 4, h * 0.36, 2);
    ctx.fill();

    // brick lines
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-s / 2, 0);
    ctx.lineTo(s / 2, 0);
    ctx.moveTo(0, -h / 2);
    ctx.lineTo(0, 0);
    ctx.moveTo(-s * 0.25, 0);
    ctx.lineTo(-s * 0.25, h / 2);
    ctx.moveTo(s * 0.28, 0);
    ctx.lineTo(s * 0.28, h / 2);
    ctx.stroke();

    // cracks when damaged
    if (hpRatio < 0.65) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-5, -5);
      ctx.lineTo(1, 2);
      ctx.lineTo(6, 7);
      ctx.stroke();
    }
  } else if (kind === 'mine') {
    const r = radius;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 3, r * 1.05, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // bolts/nubs
    ctx.fillStyle = '#64748B';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.78;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // blinking LED
    const blink = armed ? Math.sin(time * 24) > 0 : Math.sin(time * 4 + variant * 5) > 0.3;
    ctx.fillStyle = blink ? '#EF4444' : '#7F1D1D';
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (kind === 'banana') {
    ctx.rotate(rotation);
    // shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // three cartoon banana peel flaps
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(-11, -3, -12, 6);
    ctx.quadraticCurveTo(-5, 3, -1, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(11, -3, 12, 6);
    ctx.quadraticCurveTo(5, 3, 1, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-2, -5);
    ctx.quadraticCurveTo(0, 5, 1, 8);
    ctx.quadraticCurveTo(4, 3, 2, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // stem
    ctx.fillStyle = '#713F12';
    ctx.beginPath();
    ctx.arc(0, -6.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'barrel') {
    const r = radius;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.15)';
    ctx.beginPath();
    ctx.ellipse(1, r * 0.6, r * 0.9, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // drum
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-r * 0.78, -r * 0.92, r * 1.56, r * 1.65, 5);
    ctx.fill();
    ctx.stroke();

    // metal bands
    ctx.fillStyle = '#334155';
    ctx.fillRect(-r * 0.78, -r * 0.2, r * 1.56, 3.2);
    ctx.fillRect(-r * 0.78, r * 0.36, r * 1.56, 3.2);

    // warning flame diamond
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(4.5, -r * 0.12);
    ctx.lineTo(0, r * 0.28);
    ctx.lineTo(-4.5, -r * 0.12);
    ctx.closePath();
    ctx.fill();

    // top rim
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.85, r * 0.76, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (kind === 'tree') {
    const r = radius;
    // soft shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.13)';
    ctx.beginPath();
    ctx.ellipse(2, r * 0.55, r * 0.92, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // trunk
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-4.5, -2, 9, r * 0.72, 2);
    ctx.fill();
    ctx.stroke();

    // swaying leafy canopy
    const sway = Math.sin(time * 1.8 + variant * 4) * 1.2;
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(-6 + sway * 0.6, -6, r * 0.62, 0, Math.PI * 2);
    ctx.arc(6 + sway * 0.6, -5, r * 0.58, 0, Math.PI * 2);
    ctx.arc(sway, -13, r * 0.64, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // inner brighter leaf tuft
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(-3 + sway, -14, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'water') {
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.48, -2);
    ctx.quadraticCurveTo(-radius * 0.1, -6, radius * 0.48, -2);
    ctx.moveTo(-radius * 0.35, 5);
    ctx.quadraticCurveTo(0, 1, radius * 0.35, 5);
    ctx.stroke();
  } else if (kind === 'ice') {
    ctx.fillStyle = '#BAE6FD';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.45, -radius * 0.1);
    ctx.lineTo(-radius * 0.05, -radius * 0.5);
    ctx.moveTo(-radius * 0.18, radius * 0.42);
    ctx.lineTo(radius * 0.42, -radius * 0.18);
    ctx.stroke();
  }
}

export function drawUnit(
  ctx: CanvasRenderingContext2D,
  unit: Unit,
  time: number,
  teamMode: boolean,
  darkMap = false
): void {
  const isFlying =
    unit.kind === 'dragon' ||
    unit.kind === 'ufo' ||
    unit.kind === 'drone' ||
    unit.kind === 'ghost' ||
    unit.kind === 'reaper' ||
    unit.kind === 'dorami';
  const speedSq = unit.vx * unit.vx + unit.vy * unit.vy;
  const moving = speedSq > 16;
  const bob =
    unit.kind === 'tank'
      ? moving
        ? Math.sin(time * 24 + unit.id) * 0.6
        : 0
      : moving
      ? Math.abs(Math.sin(unit.walkPhase)) *
        (unit.kind === 'frog' || unit.kind === 'slime' ? 5.5 : 2.8)
      : Math.sin(time * 2.8 + unit.id) * 0.85;
  const flyHeight = isFlying
    ? (unit.kind === 'ghost' || unit.kind === 'reaper' ? 8 : 15) +
      Math.sin(time * 4 + unit.id) * 3.5
    : 0;
  // Subtle alive breathing squash-and-stretch
  const breath = moving ? 0 : Math.sin(time * 3.2 + unit.id * 1.7) * 0.032;

  ctx.save();
  ctx.translate(unit.x, unit.y);

  // Subtle ambient glow aura for energy, magic, sci-fi & boss characters
  const auraColor =
    unit.kind === 'saitama' && unit.seriousWindup > 0
      ? 'rgba(250, 204, 21, 0.45)'
      : unit.kind === 'godzilla'
      ? 'rgba(56, 189, 248, 0.28)'
      : unit.kind === 'dragon'
      ? 'rgba(249, 115, 22, 0.3)'
      : unit.kind === 'ufo'
      ? 'rgba(52, 211, 153, 0.26)'
      : unit.kind === 'saber'
      ? 'rgba(34, 211, 238, 0.24)'
      : unit.kind === 'overlord' || unit.kind === 'mage' || unit.kind === 'reaper'
      ? 'rgba(168, 85, 247, 0.24)'
      : unit.kind === 'ghost'
      ? 'rgba(226, 232, 240, 0.2)'
      : unit.kind === 'plasma' || unit.kind === 'doraemon'
      ? 'rgba(56, 189, 248, 0.28)'
      : unit.kind === 'shizuka'
      ? 'rgba(244, 114, 182, 0.28)'
      : unit.kind === 'dorami' || unit.kind === 'nobita'
      ? 'rgba(250, 204, 21, 0.26)'
      : unit.kind === 'jaian'
      ? 'rgba(249, 115, 22, 0.24)'
      : unit.kind === 'suneo'
      ? 'rgba(20, 184, 166, 0.22)'
      : null;

  if (auraColor) {
    const auraR = unit.radius * (darkMap ? 1.95 : 1.55) * (1 + Math.sin(time * 5 + unit.id) * 0.05);
    const ay = -flyHeight * 0.5;
    ctx.save();
    ctx.fillStyle = auraColor;
    ctx.globalAlpha = darkMap ? 0.55 : 0.42;
    ctx.beginPath();
    ctx.arc(0, ay, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = darkMap ? 0.72 : 0.58;
    ctx.beginPath();
    ctx.arc(0, ay, auraR * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Saitama Serious Punch dramatic manga speed-ring!
  if (unit.kind === 'saitama' && unit.seriousWindup > 0) {
    const pulse = 1 + Math.sin(time * 40) * 0.14;
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -4, unit.radius * 2.4 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Radiating anime pressure spikes
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + time * 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * unit.radius * 1.4, -4 + Math.sin(a) * unit.radius * 1.4);
      ctx.lineTo(Math.cos(a) * unit.radius * 3.1 * pulse, -4 + Math.sin(a) * unit.radius * 3.1 * pulse);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ground contact shadow (aligned cleanly beneath articulated legs/feet)
  const shadowScale = isFlying ? Math.max(0.65, 1 - flyHeight * 0.012) : 1;
  ctx.fillStyle = darkMap ? 'rgba(0, 0, 0, 0.38)' : 'rgba(15, 23, 42, 0.18)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    unit.radius * (unit.kind === 'tank' ? 0.56 : unit.kind === 'snake' || unit.kind === 'piranha' || unit.kind === 'slime' ? 0.62 : 0.88),
    unit.radius * (isFlying ? 0.92 : unit.kind === 'tank' ? 1.18 : 0.9) * shadowScale,
    unit.radius * 0.37 * shadowScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Crisp subtle base halo on dark maps so dark units never blend in
  if (darkMap && !teamMode) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, unit.radius * 0.65, unit.radius * 0.95, unit.radius * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Imperial Boss floor sigil ring so Boss units unmistakably stand out as strongest
  const isBossUnit = CATALOG_MAP[unit.kind]?.category === 'boss';
  if (isBossUnit) {
    const bossRingColor =
      unit.kind === 'saitama'
        ? '#FACC15'
        : unit.kind === 'godzilla'
        ? '#38BDF8'
        : unit.kind === 'golem'
        ? '#34D399'
        : unit.kind === 'kong'
        ? '#F59E0B'
        : '#C084FC';
    const pulse = 1 + Math.sin(time * 4.5 + unit.id) * 0.05;
    ctx.save();
    ctx.translate(0, unit.radius * 0.65);
    ctx.strokeStyle = bossRingColor;
    ctx.globalAlpha = darkMap ? 0.72 : 0.6;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -time * 18;
    ctx.beginPath();
    ctx.ellipse(0, 0, unit.radius * 1.18 * pulse, unit.radius * 0.52 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = darkMap ? 0.24 : 0.16;
    ctx.fillStyle = bossRingColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, unit.radius * 1.02 * pulse, unit.radius * 0.44 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Team ring indicator in Team Battle mode
  if (teamMode && (unit.team === 'red' || unit.team === 'blue')) {
    ctx.strokeStyle = unit.team === 'red' ? '#EF4444' : '#3B82F6';
    ctx.lineWidth = darkMap ? 2.6 : 2.3;
    ctx.beginPath();
    ctx.ellipse(0, unit.radius * 0.65, unit.radius * 1.0, unit.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Vertical lift + slip spin + spawn/polymorph pop + subtle breathing
  const popScale = 1 + unit.polyPop * 0.45;
  ctx.translate(0, -bob - flyHeight);
  if (unit.slipTimer > 0) {
    ctx.rotate(time * 18 + unit.id);
  }
  ctx.scale(
    unit.facing * unit.scale * popScale * (1 - breath * 0.5),
    unit.scale * popScale * (1 + breath)
  );

  // Slight attack lunge
  if (unit.lungeTimer > 0) {
    ctx.translate(Math.sin((unit.lungeTimer / 0.16) * Math.PI) * (unit.kind === 'saitama' ? 10 : 5.5), 0);
  }

  // Draw the creature / soldier body
  drawUnitSprite(
    ctx,
    unit.kind,
    unit.team,
    time,
    unit.walkPhase,
    unit.id,
    unit.hitFlash > 0,
    unit.fearTimer > 0 || unit.seriousWindup > 0
  );

  // Freeze icy crystal overlay
  if (unit.freezeTimer > 0) {
    ctx.fillStyle = 'rgba(125, 211, 252, 0.42)';
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-unit.radius * 0.85, -unit.radius * 1.15, unit.radius * 1.7, unit.radius * 1.75, 5);
    ctx.fill();
    ctx.stroke();
  }

  // Poison green bubble halo
  if (unit.poisonTimer > 0) {
    ctx.fillStyle = 'rgba(132, 204, 22, 0.9)';
    ctx.beginPath();
    ctx.arc(-4, -unit.radius - 4 + Math.sin(time * 8 + unit.id) * 2, 2.5, 0, Math.PI * 2);
    ctx.arc(4, -unit.radius - 2 + Math.cos(time * 8 + unit.id) * 2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Doraemon Small Light purple shrink sparkle ring
  if (unit.shrinkTimer && unit.shrinkTimer > 0) {
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.9)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(0, -2, unit.radius * 1.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Burn flame halo
  if (unit.burnTimer > 0) {
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(-4.5, -unit.radius * 0.6);
    ctx.lineTo(0, -unit.radius - 7 - Math.random() * 4);
    ctx.lineTo(4.5, -unit.radius * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(-2.2, -unit.radius * 0.6);
    ctx.lineTo(0, -unit.radius - 3 - Math.random() * 2);
    ctx.lineTo(2.2, -unit.radius * 0.6);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // Crisp rounded health bar only when damaged
  if (unit.hp < unit.maxHp && unit.hp > 0) {
    const bw = Math.max(20, unit.radius * 2.0);
    const bh = 4;
    const bx = unit.x - bw / 2;
    const by = unit.y - unit.radius - flyHeight - bob - 12;
    const pct = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 2.5);
    ctx.fill();
    ctx.fillStyle = pct > 0.5 ? '#22C55E' : pct > 0.25 ? '#F59E0B' : '#EF4444';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw * pct, bh, 2);
    ctx.fill();
  }
}

export function drawUnitSprite(
  ctx: CanvasRenderingContext2D,
  kind: UnitKind,
  team: TeamId,
  time: number,
  walkPhase: number,
  idSeed: number,
  flash = false,
  specialState = false
): void {
  const s = makeSpriteCtx(ctx, team, time, walkPhase, idSeed, flash, specialState);
  s.ink();
  ctx.lineWidth = 2;

  if (drawArmyUnit(s, kind)) return;
  if (drawAnimalUnit(s, kind)) return;
  if (drawMythicalUnit(s, kind)) return;
  if (drawBossUnit(s, kind)) return;
  if (drawScifiUnit(s, kind)) return;
  if (drawDoraemonUnit(s, kind)) return;
  drawHorrorUnit(s, kind);
}

// Icon cache for UI buttons & live tally
const iconCache = new Map<string, string>();

export function getEntityIconUrl(kind: EntityKind, size = 44): string {
  const key = `v11_${kind}_${size}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  const dpr = 2;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(dpr, dpr);

  ctx.save();
  const cx = size / 2;
  const cy = size / 2 + 2;
  ctx.translate(cx, cy);

  if (isTerrainKind(kind)) {
    const item = CATALOG_MAP[kind];
    const scale = kind === 'water' || kind === 'ice' ? 0.56 : kind === 'tree' ? 0.72 : kind === 'wall' ? 0.9 : 0.92;
    ctx.scale(scale, scale);
    if (kind === 'tree') ctx.translate(0, 6);
    drawTerrainPropShape(ctx, kind, item.radius, false, 1, 0, 0, 0);
  } else {
    const scaleMap: Partial<Record<UnitKind, number>> = {
      giant: 0.49,
      dragon: 0.5,
      cavalry: 0.68,
      gorilla: 0.72,
      rat: 1.16,
      boar: 0.84,
      cheetah: 0.86,
      frog: 0.94,
      skeleton: 0.9,
      snake: 0.92,
      mage: 0.76,
      necromancer: 0.78,
      tank: 0.6,
      saitama: 0.82,
      kong: 0.46,
      godzilla: 0.44,
      reaper: 0.56,
      overlord: 0.49,
      golem: 0.43,
      mech: 0.58,
      ufo: 0.64,
      alien: 0.78,
      clown: 0.72,
      werewolf: 0.68,
      chainsaw: 0.74,
      doll: 0.84,
      saber: 0.78,
      roman: 0.78,
      archer: 0.8,
      laserbot: 0.78,
      plasma: 0.82,
      vampire: 0.8,
      mummy: 0.82,
      zombie: 0.86,
      soldier: 0.82,
      sniper: 0.78,
      grenadier: 0.82,
      civilian: 0.84,
      ninja: 0.82,
      doraemon: 0.74,
      nobita: 0.8,
      shizuka: 0.8,
      jaian: 0.72,
      suneo: 0.8,
      dorami: 0.68,
    };
    const s = scaleMap[kind] ?? 0.86;
    ctx.scale(s, s);
    ctx.translate(
      0,
      kind === 'kong' || kind === 'godzilla' || kind === 'golem' || kind === 'giant'
        ? 2
        : kind === 'mage' ||
          kind === 'overlord' ||
          kind === 'necromancer' ||
          kind === 'roman' ||
          kind === 'laserbot' ||
          kind === 'alien' ||
          kind === 'doraemon' ||
          kind === 'dorami'
        ? 5
        : kind === 'dragon' || kind === 'tank'
        ? 6
        : 2
    );
    drawUnitSprite(ctx, kind, 'free', 0, 0.35, 1, false, false);
  }

  ctx.restore();
  const url = canvas.toDataURL('image/png');
  iconCache.set(key, url);
  return url;
}
