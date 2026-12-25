import { TeamId } from '../types';

export const INK = '#162033';

export function teamTint(team: TeamId, fallback: string): string {
  if (team === 'red') return '#EF4444';
  if (team === 'blue') return '#3B82F6';
  return fallback;
}

export function teamAccent(team: TeamId, fallback: string): string {
  if (team === 'red') return '#B91C1C';
  if (team === 'blue') return '#1D4ED8';
  return fallback;
}

export function teamLight(team: TeamId, fallback: string): string {
  if (team === 'red') return '#FCA5A5';
  if (team === 'blue') return '#93C5FD';
  return fallback;
}

export interface SpriteCtx {
  ctx: CanvasRenderingContext2D;
  team: TeamId;
  time: number;
  walkPhase: number;
  idSeed: number;
  flash: boolean;
  special: boolean;
  fill: (color: string) => void;
  ink: () => void;
}

export function makeSpriteCtx(
  ctx: CanvasRenderingContext2D,
  team: TeamId,
  time: number,
  walkPhase: number,
  idSeed: number,
  flash: boolean,
  special: boolean
): SpriteCtx {
  const fill = (c: string) => {
    ctx.fillStyle = flash ? '#FFFFFF' : c;
  };
  const ink = () => {
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
  };
  return { ctx, team, time, walkPhase, idSeed, flash, special, fill, ink };
}

/** Smooth linear gradient helper (returns '#FFFFFF' when flashing) */
export function linGrad(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  c0: string,
  c1: string,
  c2?: string,
  flash = false
): string | CanvasGradient {
  if (flash) return '#FFFFFF';
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  g.addColorStop(0, c0);
  if (c2) {
    g.addColorStop(0.52, c1);
    g.addColorStop(1, c2);
  } else {
    g.addColorStop(1, c1);
  }
  return g;
}

/** Soft radial glow bloom for fire, energy cores, eyes, and magic */
export function radialGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  innerColor: string,
  midColor?: string
): void {
  const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
  g.addColorStop(0, innerColor);
  if (midColor) g.addColorStop(0.5, midColor);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Animated two-tone stylized flame tongue */
export function drawFlame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  outerColor: string,
  innerColor: string,
  pulse = 1
): void {
  const s = scale * pulse;
  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, y);
  ctx.quadraticCurveTo(x - 4.5 * s, y - 5 * s, x, y - 10 * s);
  ctx.quadraticCurveTo(x + 4.5 * s, y - 5 * s, x + 3 * s, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = innerColor;
  ctx.beginPath();
  ctx.moveTo(x - 1.5 * s, y - 0.5 * s);
  ctx.quadraticCurveTo(x - 2 * s, y - 3.5 * s, x, y - 6.2 * s);
  ctx.quadraticCurveTo(x + 2 * s, y - 3.5 * s, x + 1.5 * s, y - 0.5 * s);
  ctx.closePath();
  ctx.fill();
}

/** Crisp cartoon/anime eyes with dual specular catchlights, iris tint, and optional angry brow */
export function drawEyes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r = 1.6,
  angry = false,
  pupilColor = INK
): void {
  ctx.fillStyle = pupilColor;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (r >= 0.95) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.32, Math.max(0.45, r * 0.38), 0, Math.PI * 2);
    ctx.fill();
    if (r >= 1.25) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(x + r * 0.28, y + r * 0.28, Math.max(0.28, r * 0.18), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (angry) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.3, r * 0.88);
    ctx.beginPath();
    ctx.moveTo(x - r * 1.55, y - r * 1.55);
    ctx.lineTo(x + r * 1.45, y - r * 0.55);
    ctx.stroke();
  }
}

/** Glowing eye with smooth radial bloom halo */
export function drawGlowEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  haloColor?: string
): void {
  if (haloColor) {
    radialGlow(ctx, x, y, r * 2.7, haloColor);
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.25, Math.max(0.4, r * 0.4), 0, Math.PI * 2);
  ctx.fill();
}

/** Richly shaded rounded body with gradient depth, top rim light, and crisp ink outline */
export function drawCelRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  base: string,
  flash = false,
  shadeColor = 'rgba(15, 23, 42, 0.24)',
  hiColor = 'rgba(255, 255, 255, 0.32)',
  lineWidth = 1.9
): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = flash ? '#FFFFFF' : base;
  ctx.fill();
  if (!flash) {
    ctx.clip();
    // Crisp flat upper sheen & lower cel shadow (avoids per-frame gradient allocations)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(x, y, w, h * 0.4);
    ctx.fillStyle = shadeColor;
    ctx.fillRect(x, y + h * 0.7, w, h * 0.35);
    // Top-left glossy rim highlight
    ctx.fillStyle = hiColor;
    ctx.beginPath();
    ctx.roundRect(x + 1.2, y + 1.2, w * 0.74, Math.max(2, h * 0.22), Math.max(1, r * 0.5));
    ctx.fill();
    // Subtle warm bottom bounce light
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + h - 1.5);
    ctx.lineTo(x + w - 2, y + h - 1.5);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
}

/** Richly shaded sphere/head with volumetric radial depth, crescent shadow, rim bounce, and glossy specular */
export function drawCelCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  base: string,
  flash = false,
  shadeColor = 'rgba(15, 23, 42, 0.2)',
  hiColor = 'rgba(255, 255, 255, 0.48)',
  lineWidth = 1.85
): void {
  if (!flash && r >= 3.5) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = base;
    ctx.fill();
    ctx.clip();
    // Crisp lower crescent cel shadow (no expensive radial gradient allocation)
    ctx.fillStyle = shadeColor;
    ctx.beginPath();
    ctx.arc(x + r * 0.24, y + r * 0.36, r * 0.98, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(x - r * 0.1, y - r * 0.14, r * 0.9, 0, Math.PI * 2);
    ctx.fill();
    // Soft bottom bounce reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.ellipse(x + r * 0.18, y + r * 0.62, r * 0.48, r * 0.18, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Crisp dual specular catchlight
    ctx.fillStyle = hiColor;
    ctx.beginPath();
    ctx.ellipse(x - r * 0.34, y - r * 0.36, r * 0.36, r * 0.2, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(x - r * 0.12, y - r * 0.56, Math.max(0.6, r * 0.09), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = flash ? '#FFFFFF' : base;
    ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

/** Animated pair of REAL two-segment articulated legs (thigh + knee + shin + grounded boot!) */
export function drawBoots(
  ctx: CanvasRenderingContext2D,
  walkPhase: number,
  color: string,
  y = 4.5,
  stride = 4.5,
  w = 4.4,
  h = 7.8,
  flash = false,
  pantColor?: string
): void {
  const leg = Math.sin(walkPhase);
  const backLift = Math.max(0, -Math.cos(walkPhase)) * 2.2;
  const frontLift = Math.max(0, Math.cos(walkPhase)) * 2.2;
  const hipY = y - 1.5;
  const thighLen = h * 0.62;
  const shinLen = h * 0.72;
  const legW = Math.max(3.2, w * 0.78);
  const trouser = flash ? '#FFFFFF' : (pantColor ?? '#334155');
  const boot = flash ? '#FFFFFF' : color;

  const drawOneLeg = (
    hipX: number,
    swing: number,
    lift: number,
    isBack: boolean
  ) => {
    const footX = hipX + swing * stride;
    const footY = hipY + thighLen + shinLen - lift;
    // Knee naturally bends forward in facing (+x) direction
    const kneeX = (hipX + footX) * 0.5 + 1.4 + Math.max(0, swing) * 1.6;
    const kneeY = hipY + thighLen * 0.94 - lift * 0.45;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Thigh (upper leg)
    ctx.strokeStyle = INK;
    ctx.lineWidth = legW + 2.4;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.stroke();
    ctx.strokeStyle = trouser;
    ctx.lineWidth = legW;
    ctx.stroke();
    if (!flash && isBack) {
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.stroke();
    }

    // Shin (lower leg)
    ctx.strokeStyle = INK;
    ctx.lineWidth = legW + 2.2;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(footX, footY - 1.2);
    ctx.stroke();
    ctx.strokeStyle = boot;
    ctx.lineWidth = legW - 0.3;
    ctx.stroke();
    if (!flash && isBack) {
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.stroke();
    }

    // Grounded shaped boot/foot pointing forward (+x)
    const footLen = Math.max(4.6, w * 1.22);
    const footH = Math.max(2.9, legW * 0.78);
    ctx.fillStyle = boot;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(footX - footLen * 0.34, footY - footH * 0.65, footLen, footH, 1.8);
    ctx.fill();
    if (!flash && isBack) {
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fill();
    }
    ctx.stroke();
    // Crisp sole & toe highlight on front boot
    if (!flash && !isBack) {
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.beginPath();
      ctx.ellipse(footX + footLen * 0.2, footY - footH * 0.32, footLen * 0.22, footH * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  // Back leg first (depth!)
  drawOneLeg(-2.4, -leg, backLift, true);
  // Front leg second
  drawOneLeg(2.2, leg, frontLift, false);
}

/** Articulated bent arm connecting shoulder to hand/weapon */
export function drawArm(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  hx: number,
  hy: number,
  thickness: number,
  sleeveColor: string,
  handColor: string,
  flash = false
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = thickness + 2.4;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.strokeStyle = flash ? '#FFFFFF' : sleeveColor;
  ctx.lineWidth = thickness;
  ctx.stroke();
  drawCelCircle(ctx, hx, hy, Math.max(1.8, thickness * 0.6), handColor, flash, 'rgba(0,0,0,0.22)', 'rgba(255,255,255,0.38)', 1.2);
  ctx.restore();
}

/**
 * Sculpted anatomical muscular arm with bulging deltoid shoulder, tapered bicep,
 * heavy forearm, optional wrist cuff/wrap, and real clenched fist with curled fingers.
 */
export function drawMuscleArm(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  hx: number,
  hy: number,
  upperW: number,
  foreW: number,
  colorTop: string,
  colorBot: string,
  fistColor: string,
  flash = false,
  options?: {
    isBack?: boolean;
    fistScale?: number;
    furTufts?: boolean;
    bracerColor?: string;
    fistAngle?: number;
  }
): void {
  const isBack = options?.isBack ?? false;
  const fistScale = options?.fistScale ?? 1.0;
  const bracerColor = options?.bracerColor;
  const fistAngle = options?.fistAngle ?? Math.atan2(hy - ey, hx - ex);

  const drawTaperedLimb = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    r1: number,
    r2: number,
    bulge: number
  ) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;

    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.quadraticCurveTo(
      mx + nx * (Math.max(r1, r2) + bulge),
      my + ny * (Math.max(r1, r2) + bulge),
      x2 + nx * r2,
      y2 + ny * r2
    );
    ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    ctx.quadraticCurveTo(
      mx - nx * (Math.max(r1, r2) * 0.92 + bulge * 0.45),
      my - ny * (Math.max(r1, r2) * 0.92 + bulge * 0.45),
      x1 - nx * r1,
      y1 - ny * r1
    );
    ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    ctx.closePath();

    ctx.fillStyle = linGrad(ctx, x1, y1, x2, y2, colorTop, colorBot, undefined, flash);
    ctx.fill();
    if (!flash) {
      ctx.save();
      ctx.clip();
      // Crisp cel rim highlight along outer muscle ridge
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = Math.max(1.4, r1 * 0.36);
      ctx.beginPath();
      ctx.moveTo(x1 + nx * r1 * 0.65, y1 + ny * r1 * 0.65);
      ctx.quadraticCurveTo(
        mx + nx * (Math.max(r1, r2) * 0.68 + bulge * 0.72),
        my + ny * (Math.max(r1, r2) * 0.68 + bulge * 0.72),
        x2 + nx * r2 * 0.65,
        y2 + ny * r2 * 0.65
      );
      ctx.stroke();
      // Deep inner shadow groove
      ctx.fillStyle = isBack ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.moveTo(x1 - nx * r1 * 0.2, y1 - ny * r1 * 0.2);
      ctx.quadraticCurveTo(
        mx - nx * (Math.max(r1, r2) * 0.55),
        my - ny * (Math.max(r1, r2) * 0.55),
        x2 - nx * r2 * 0.2,
        y2 - ny * r2 * 0.2
      );
      ctx.lineTo(x2 - nx * r2 * 1.4, y2 - ny * r2 * 1.4);
      ctx.lineTo(x1 - nx * r1 * 1.4, y1 - ny * r1 * 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.stroke();
  };

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Upper arm: heavy deltoid tapering through bulging bicep into elbow
  drawTaperedLimb(sx, sy, ex, ey, upperW * 0.62, upperW * 0.44, upperW * 0.16);

  // Forearm: thick powerhouse tapering down to muscular wrist
  drawTaperedLimb(ex, ey, hx, hy, foreW * 0.52, foreW * 0.36, foreW * 0.18);

  // Optional fur edge tufts on outer ape bicep/forearm
  if (options?.furTufts && !flash) {
    ctx.fillStyle = colorTop;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    const fx = (ex + sx) * 0.5;
    const fy = (ey + sy) * 0.5;
    const side = sx >= 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(fx + side * upperW * 0.38, fy - 2);
    ctx.lineTo(fx + side * (upperW * 0.72), fy + 0.5);
    ctx.lineTo(fx + side * upperW * 0.36, fy + 2.8);
    ctx.stroke();
  }

  // Optional leather/iron wrist bracer wrapping forearm
  if (bracerColor) {
    const bx = ex + (hx - ex) * 0.72;
    const by = ey + (hy - ey) * 0.72;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.atan2(hy - ey, hx - ex));
    drawCelRect(
      ctx,
      -foreW * 0.24,
      -foreW * 0.42,
      foreW * 0.48,
      foreW * 0.84,
      1.6,
      bracerColor,
      flash,
      'rgba(0,0,0,0.34)',
      'rgba(255,255,255,0.35)',
      1.45
    );
    ctx.restore();
  }

  // Sculpted clenched fist / knuckle hand with curled fingers & thumb!
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(fistAngle);
  const fw = foreW * 0.62 * fistScale;
  const fh = foreW * 0.5 * fistScale;
  // Palm block
  ctx.beginPath();
  ctx.roundRect(-fw * 0.45, -fh * 0.85, fw * 1.35, fh * 1.7, Math.max(2, fh * 0.45));
  ctx.fillStyle = flash ? '#FFFFFF' : fistColor;
  ctx.fill();
  if (!flash) {
    ctx.save();
    ctx.clip();
    if (isBack) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(-fw, -fh, fw * 3, fh * 2);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.24)';
      ctx.fillRect(-fw * 0.35, -fh * 0.82, fw * 1.1, fh * 0.52);
    }
    ctx.restore();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.75;
  ctx.stroke();

  // 3 curled finger knuckle creases across front of fist
  if (!flash) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    for (const fy of [-fh * 0.34, fh * 0.08, fh * 0.48]) {
      ctx.beginPath();
      ctx.moveTo(fw * 0.16, fy);
      ctx.lineTo(fw * 0.84, fy);
      ctx.stroke();
    }
    // Locked thumb ridge on top-back of fist
    ctx.fillStyle = fistColor;
    ctx.beginPath();
    ctx.roundRect(-fw * 0.25, -fh * 0.98, fw * 0.62, fh * 0.48, fh * 0.22);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

/** Tapered heroic waisted torso path (much sleeker than boxy rectangles!) */
export function drawHeroTorso(
  ctx: CanvasRenderingContext2D,
  topW: number,
  botW: number,
  topY: number,
  botY: number,
  topColor: string,
  botColor: string,
  flash = false
): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-topW / 2, topY + 2);
  ctx.quadraticCurveTo(0, topY - 1.5, topW / 2, topY + 2);
  ctx.lineTo(botW / 2, botY - 1);
  ctx.quadraticCurveTo(0, botY + 2.2, -botW / 2, botY - 1);
  ctx.closePath();
  ctx.fillStyle = linGrad(ctx, -topW / 2, topY, botW / 2, botY, topColor, botColor, undefined, flash);
  ctx.fill();
  if (!flash) {
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.ellipse(-topW * 0.16, topY + (botY - topY) * 0.28, topW * 0.34, (botY - topY) * 0.24, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-topW / 2, topY + 2);
  ctx.quadraticCurveTo(0, topY - 1.5, topW / 2, topY + 2);
  ctx.lineTo(botW / 2, botY - 1);
  ctx.quadraticCurveTo(0, botY + 2.2, -botW / 2, botY - 1);
  ctx.closePath();
  ctx.stroke();
}

/** Articulated quadruped/beast leg (thigh + knee/hock + paw/hoof) */
export function drawBeastLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  footX: number,
  footY: number,
  thickness: number,
  color: string,
  footColor: string,
  flash = false,
  isBack = false
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = thickness + 2.4;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();
  ctx.strokeStyle = flash ? '#FFFFFF' : color;
  ctx.lineWidth = thickness;
  ctx.stroke();
  if (!flash && isBack) {
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.stroke();
  }
  ctx.fillStyle = flash ? '#FFFFFF' : footColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(footX + 1.2, footY + 0.5, thickness * 0.72, thickness * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Sweeping gradient-shaded dual-layered cape attached at shoulder */
export function drawCape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  drop: number,
  wave: number,
  outer: string,
  inner: string,
  flash = false
): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.85;
  // Inner billowing shadow lining
  ctx.fillStyle = linGrad(ctx, x, y, x - len, y + drop, outer, inner, undefined, flash);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - len * 0.62, y + drop * 0.18 + wave, x - len, y + drop + wave);
  ctx.quadraticCurveTo(x - len * 0.68, y + drop * 1.18 + wave * 0.7, x - len * 0.36, y + drop * 1.1 + wave * 0.5);
  ctx.lineTo(x + 1, y + drop * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Outer wind-sculpted fold
    ctx.fillStyle = linGrad(ctx, x, y, x - len * 0.8, y + drop * 0.85, outer, inner, undefined, false);
    ctx.beginPath();
    ctx.moveTo(x + 0.5, y);
    ctx.quadraticCurveTo(x - len * 0.54, y + drop * 0.12 + wave * 0.82, x - len * 0.84, y + drop * 0.78 + wave * 0.82);
    ctx.quadraticCurveTo(x - len * 0.52, y + drop * 0.96 + wave * 0.52, x - len * 0.22, y + drop * 0.88 + wave * 0.42);
    ctx.lineTo(x + 1, y + drop * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp fold rim highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 1, y + 1);
    ctx.quadraticCurveTo(x - len * 0.48, y + drop * 0.14 + wave * 0.76, x - len * 0.76, y + drop * 0.68 + wave * 0.76);
    ctx.stroke();
  }
}

/** Four-point star sparkle */
export function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  color: string,
  stroke = false
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : outerR * 0.38;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/** Expressive anime eye with curved lash, gradient iris, pupil, and twin sparkle catchlights */
export function drawAnimeEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  irisTop: string,
  irisBot: string,
  flash = false,
  happy = false,
  angry = false,
  inkColor = INK
): void {
  if (flash) return;
  ctx.save();
  if (happy) {
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(1.5, rx * 0.72);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + ry * 0.2, rx * 0.9, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
    return;
  }
  // Crisp white sclera
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Gradient iris
  const ig = ctx.createLinearGradient(x, y - ry * 0.8, x, y + ry * 0.85);
  ig.addColorStop(0, irisTop);
  ig.addColorStop(1, irisBot);
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.14, y + ry * 0.05, rx * 0.68, ry * 0.76, 0, 0, Math.PI * 2);
  ctx.fill();
  // Deep pupil
  ctx.fillStyle = '#0B1120';
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.18, y + ry * 0.04, rx * 0.36, ry * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lower crescent jewel glow inside iris
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.14, y + ry * 0.52, rx * 0.36, ry * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Primary + secondary glossy sparkles
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(x - rx * 0.18, y - ry * 0.3, Math.max(0.6, rx * 0.34), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + rx * 0.36, y + ry * 0.32, Math.max(0.35, rx * 0.16), 0, Math.PI * 2);
  ctx.fill();
  // Bold upper lash curve
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = Math.max(1.5, rx * 0.65);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, rx * 1.04, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  if (angry) {
    ctx.lineWidth = Math.max(1.6, rx * 0.68);
    ctx.beginPath();
    ctx.moveTo(x - rx * 1.25, y - ry * 1.25);
    ctx.lineTo(x + rx * 1.15, y - ry * 0.52);
    ctx.stroke();
  }
  ctx.restore();
}

/** Soft rosy anime cheek blush */
export function drawSoftBlush(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx = 1.9,
  ry = 1.0,
  color = 'rgba(251, 113, 133, 0.55)'
): void {
  const g = ctx.createRadialGradient(x, y, 0.2, x, y, rx * 1.15);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(251, 113, 133, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 1.15, ry * 1.25, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Curved glossy anime hair halo highlight ("angel ring") */
export function drawHairSheen(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  startA: number,
  endA: number,
  color = 'rgba(255, 255, 255, 0.42)',
  width = 2
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, startA, endA);
  ctx.stroke();
  ctx.restore();
}

/** Sculpted anime sneaker & sock articulated leg (much sharper than plain pill boots!) */
export function drawAnimeLegs(
  ctx: CanvasRenderingContext2D,
  walkPhase: number,
  hipY: number,
  stride: number,
  legLen: number,
  legW: number,
  thighColor: string,
  sockColor: string | null,
  shoeTop: string,
  soleColor: string,
  flash = false,
  inkColor = INK
): void {
  const swing = Math.sin(walkPhase);
  const backLift = Math.max(0, -Math.cos(walkPhase)) * 2.5;
  const frontLift = Math.max(0, Math.cos(walkPhase)) * 2.5;

  const drawSingle = (hx: number, s: number, lift: number, isBack: boolean) => {
    const fx = hx + s * stride;
    const fy = hipY + legLen - lift;
    const kx = (hx + fx) * 0.5 + 1.3 + Math.max(0, s) * 1.8;
    const ky = hipY + legLen * 0.48 - lift * 0.45;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Upper thigh / leg outline
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = legW + 2.5;
    ctx.beginPath();
    ctx.moveTo(hx, hipY);
    ctx.lineTo(kx, ky);
    ctx.lineTo(fx, fy - 1.5);
    ctx.stroke();

    // Leg fill
    ctx.strokeStyle = flash ? '#FFFFFF' : thighColor;
    ctx.lineWidth = legW;
    ctx.stroke();

    // Crisp white sock cuff on lower shin
    if (sockColor && !flash) {
      const sx = kx + (fx - kx) * 0.38;
      const sy = ky + (fy - 1.5 - ky) * 0.38;
      ctx.strokeStyle = sockColor;
      ctx.lineWidth = legW - 0.1;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(fx, fy - 1.5);
      ctx.stroke();
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(sx - legW * 0.52, sy);
      ctx.lineTo(sx + legW * 0.52, sy);
      ctx.stroke();
    }

    if (!flash && isBack) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = legW + 0.4;
      ctx.beginPath();
      ctx.moveTo(hx, hipY);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy - 1.5);
      ctx.stroke();
    }

    // Sculpted sneaker with curved toe, rubber sole & highlight
    const shoeW = Math.max(6.2, legW * 1.9);
    const shoeH = Math.max(3.6, legW * 1.05);
    ctx.beginPath();
    ctx.moveTo(fx - shoeW * 0.36, fy + 0.6);
    ctx.lineTo(fx - shoeW * 0.32, fy - shoeH * 0.58);
    ctx.quadraticCurveTo(fx + shoeW * 0.25, fy - shoeH * 0.92, fx + shoeW * 0.68, fy - shoeH * 0.22);
    ctx.quadraticCurveTo(fx + shoeW * 0.72, fy + 0.8, fx + shoeW * 0.52, fy + 0.9);
    ctx.lineTo(fx - shoeW * 0.34, fy + 0.9);
    ctx.closePath();
    ctx.fillStyle = flash ? '#FFFFFF' : shoeTop;
    ctx.fill();
    if (!flash) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = soleColor;
      ctx.fillRect(fx - shoeW * 0.4, fy - 0.1, shoeW * 1.2, 2);
      if (isBack) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
        ctx.fillRect(fx - shoeW * 0.4, fy - shoeH, shoeW * 1.2, shoeH + 2);
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(fx + shoeW * 0.2, fy - shoeH * 0.45, shoeW * 0.22, shoeH * 0.16, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  };

  drawSingle(-2.6, -swing, backLift, true);
  drawSingle(2.4, swing, frontLift, false);
}

/** Cute heart shape for Shizuka / Dorami healing spells & accents */
export function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  stroke = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.7);
  ctx.bezierCurveTo(-size * 1.15, -size * 0.05, -size * 0.95, -size * 0.95, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.95, -size * 0.95, size * 1.15, -size * 0.05, 0, size * 0.7);
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(0.8, size * 0.16);
    ctx.stroke();
  }
  ctx.restore();
}
