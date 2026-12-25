export type MapId = 'paper' | 'grass' | 'desert' | 'snow' | 'lava' | 'night';
export type WeatherId = 'clear' | 'rain' | 'snow' | 'storm' | 'sandstorm';

export interface MapDef {
  id: MapId;
  name: string;
  swatch: string;
  accent: string;
  dark: boolean;
  uiTone: 'light' | 'dark';
}

export interface WeatherDef {
  id: WeatherId;
  name: string;
  effectHint: string;
}

export const MAPS: MapDef[] = [
  {
    id: 'paper',
    name: 'Giấy vẽ',
    swatch: '#FAF8F4',
    accent: '#CBD5E1',
    dark: false,
    uiTone: 'light',
  },
  {
    id: 'grass',
    name: 'Đồng cỏ',
    swatch: '#86B86C',
    accent: '#5B8F45',
    dark: false,
    uiTone: 'light',
  },
  {
    id: 'desert',
    name: 'Sa mạc',
    swatch: '#EBC88B',
    accent: '#C99752',
    dark: false,
    uiTone: 'light',
  },
  {
    id: 'snow',
    name: 'Tuyết trắng',
    swatch: '#E8F1F8',
    accent: '#B9D2E6',
    dark: false,
    uiTone: 'light',
  },
  {
    id: 'lava',
    name: 'Núi lửa',
    swatch: '#2C2422',
    accent: '#EA580C',
    dark: true,
    uiTone: 'dark',
  },
  {
    id: 'night',
    name: 'Ban đêm',
    swatch: '#1B253A',
    accent: '#6366F1',
    dark: true,
    uiTone: 'dark',
  },
];

export const WEATHERS: WeatherDef[] = [
  { id: 'clear', name: 'Quang đãng', effectHint: 'Thời tiết bình thường' },
  { id: 'rain', name: 'Mưa rào', effectHint: 'Dập tắt lửa nhanh' },
  { id: 'snow', name: 'Bão tuyết', effectHint: 'Làm chậm nhẹ quân bộ' },
  { id: 'storm', name: 'Sấm sét', effectHint: 'Sét đánh nổ ngẫu nhiên' },
  { id: 'sandstorm', name: 'Bão cát', effectHint: 'Gió thổi bụi mù trời' },
];

export const MAP_MAP: Record<MapId, MapDef> = Object.fromEntries(
  MAPS.map((m) => [m.id, m])
) as Record<MapId, MapDef>;

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Offscreen background cache for buttery 60 FPS even on complex textured maps
export class MapRenderer {
  private cacheCanvas: HTMLCanvasElement | null = null;
  private cacheKey = '';
  private lavaEmbers: { nx: number; ny: number; speed: number; r: number; yellow: boolean; phase: number }[] = [];
  private fireflies: { nx: number; ny: number; phase: number }[] = [];

  constructor() {
    const er = seededRand(77);
    for (let i = 0; i < 16; i++) {
      this.lavaEmbers.push({
        nx: er(),
        ny: er(),
        speed: 18 + er() * 14,
        r: 1.6 + er() * 2.2,
        yellow: i % 2 === 0,
        phase: i,
      });
    }
    const fr = seededRand(99);
    for (let i = 0; i < 20; i++) {
      this.fireflies.push({
        nx: fr(),
        ny: fr(),
        phase: i,
      });
    }
  }

  public drawMap(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    mapId: MapId,
    teamMode: boolean,
    time: number
  ): void {
    const key = `${mapId}_${Math.round(width)}_${Math.round(height)}`;
    if (!this.cacheCanvas || this.cacheKey !== key) {
      this.buildCache(width, height, mapId);
      this.cacheKey = key;
    }
    if (this.cacheCanvas) {
      ctx.drawImage(this.cacheCanvas, 0, 0, width, height);
    }

    // Subtle animated environmental life (batched draws, precomputed seeds)
    if (mapId === 'lava') {
      const pulse = 0.08 + Math.sin(time * 2.5) * 0.04;
      ctx.fillStyle = `rgba(249, 115, 22, ${pulse})`;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(253, 224, 71, 0.7)';
      ctx.beginPath();
      for (const e of this.lavaEmbers) {
        if (!e.yellow) continue;
        const bx = e.nx * width + Math.sin(time * 2 + e.phase) * 10;
        const by = (e.ny * height - time * e.speed) % height;
        const y = by < 0 ? by + height : by;
        ctx.moveTo(bx + e.r, y);
        ctx.arc(bx, y, e.r, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.fillStyle = 'rgba(249, 115, 22, 0.65)';
      ctx.beginPath();
      for (const e of this.lavaEmbers) {
        if (e.yellow) continue;
        const bx = e.nx * width + Math.sin(time * 2 + e.phase) * 10;
        const by = (e.ny * height - time * e.speed) % height;
        const y = by < 0 ? by + height : by;
        ctx.moveTo(bx + e.r, y);
        ctx.arc(bx, y, e.r, 0, Math.PI * 2);
      }
      ctx.fill();
    } else if (mapId === 'night') {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.34)';
      ctx.beginPath();
      for (const f of this.fireflies) {
        if (Math.sin(time * 3 + f.phase * 1.7) >= 0) continue;
        const x = f.nx * width + Math.sin(time * 0.8 + f.phase) * 18;
        const y = f.ny * height + Math.cos(time * 0.6 + f.phase * 2) * 14;
        ctx.moveTo(x + 2.1, y);
        ctx.arc(x, y, 2.1, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.fillStyle = 'rgba(254, 240, 138, 0.56)';
      ctx.beginPath();
      for (const f of this.fireflies) {
        if (Math.sin(time * 3 + f.phase * 1.7) < 0) continue;
        const x = f.nx * width + Math.sin(time * 0.8 + f.phase) * 18;
        const y = f.ny * height + Math.cos(time * 0.6 + f.phase * 2) * 14;
        ctx.moveTo(x + 2.3, y);
        ctx.arc(x, y, 2.3, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // Team battle subtle tinted field split
    if (teamMode) {
      const mid = width / 2;
      const isDark = MAP_MAP[mapId].dark;
      ctx.fillStyle = isDark ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.042)';
      ctx.fillRect(0, 0, mid, height);
      ctx.fillStyle = isDark ? 'rgba(59, 130, 246, 0.08)' : 'rgba(59, 130, 246, 0.042)';
      ctx.fillRect(mid, 0, mid, height);

      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.34)' : 'rgba(30, 41, 59, 0.24)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(mid, 0);
      ctx.lineTo(mid, height);
      ctx.stroke();
      ctx.restore();
    }
  }

  private buildCache(width: number, height: number, mapId: MapId): void {
    if (typeof document === 'undefined') return;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(width));
    c.height = Math.max(1, Math.round(height));
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const rand = seededRand(
      mapId === 'paper' ? 1 : mapId === 'grass' ? 2 : mapId === 'desert' ? 3 : mapId === 'snow' ? 4 : mapId === 'lava' ? 5 : 6
    );

    switch (mapId) {
      case 'paper': {
        ctx.fillStyle = '#FAF8F4';
        ctx.fillRect(0, 0, width, height);
        const step = 28;
        ctx.fillStyle = 'rgba(30, 41, 59, 0.085)';
        for (let x = step / 2; x < width; x += step) {
          for (let y = step / 2; y < height; y += step) {
            ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
          }
        }
        // Subtle sketchbook edge vignette
        const vig = ctx.createRadialGradient(
          width / 2,
          height / 2,
          Math.min(width, height) * 0.35,
          width / 2,
          height / 2,
          Math.max(width, height) * 0.72
        );
        vig.addColorStop(0, 'rgba(255,255,255,0)');
        vig.addColorStop(1, 'rgba(180,165,140,0.12)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);
        break;
      }

      case 'grass': {
        // Warm sunlit meadow gradient
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, '#96C775');
        grad.addColorStop(0.55, '#82B565');
        grad.addColorStop(1, '#6FA254');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Soft dappled sunlit patches
        for (let i = 0; i < 26; i++) {
          const x = rand() * width;
          const y = rand() * height;
          const r = 45 + rand() * 95;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(190, 232, 130, 0.16)' : 'rgba(62, 110, 44, 0.12)';
          ctx.beginPath();
          ctx.ellipse(x, y, r, r * 0.6, rand() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle dirt battle trail across the middle
        ctx.fillStyle = 'rgba(194, 159, 108, 0.34)';
        ctx.beginPath();
        ctx.moveTo(0, height * 0.56);
        ctx.bezierCurveTo(width * 0.3, height * 0.44, width * 0.68, height * 0.64, width, height * 0.49);
        ctx.lineTo(width, height * 0.59);
        ctx.bezierCurveTo(width * 0.68, height * 0.74, width * 0.3, height * 0.54, 0, height * 0.65);
        ctx.closePath();
        ctx.fill();

        // Crisp hand-drawn grass blades
        ctx.strokeStyle = 'rgba(46, 86, 34, 0.38)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        for (let i = 0; i < 95; i++) {
          const gx = rand() * width;
          const gy = rand() * height;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx - 3, gy - 6);
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx + 3, gy - 5);
          ctx.stroke();
        }

        // Tiny wildflowers
        const flowerColors = ['#FEF08A', '#FFFFFF', '#FBCFE8', '#BAE6FD'];
        for (let i = 0; i < 42; i++) {
          const fx = rand() * width;
          const fy = rand() * height;
          ctx.fillStyle = flowerColors[i % flowerColors.length];
          ctx.beginPath();
          ctx.arc(fx, fy, 2.3 + rand() * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#EAB308';
          ctx.beginPath();
          ctx.arc(fx, fy, 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'desert': {
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#F3D8A4');
        grad.addColorStop(0.5, '#E8C17F');
        grad.addColorStop(1, '#DDA964');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Sweeping sand dune bands
        for (let i = 0; i < 6; i++) {
          const y0 = (height / 6) * i + 20;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 240, 200, 0.22)' : 'rgba(180, 122, 54, 0.14)';
          ctx.beginPath();
          ctx.moveTo(0, y0);
          ctx.bezierCurveTo(
            width * 0.25,
            y0 - 38 + rand() * 76,
            width * 0.72,
            y0 - 42 + rand() * 84,
            width,
            y0 + (rand() - 0.5) * 40
          );
          ctx.lineTo(width, y0 + 55);
          ctx.lineTo(0, y0 + 55);
          ctx.closePath();
          ctx.fill();
        }

        // Little wind ripples & sandstone pebbles
        ctx.strokeStyle = 'rgba(161, 98, 7, 0.2)';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 45; i++) {
          const rx = rand() * width;
          const ry = rand() * height;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.quadraticCurveTo(rx + 14, ry - 4, rx + 28, ry);
          ctx.stroke();
        }
        for (let i = 0; i < 55; i++) {
          const px = rand() * width;
          const py = rand() * height;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(146, 88, 36, 0.35)' : 'rgba(255, 245, 220, 0.45)';
          ctx.beginPath();
          ctx.ellipse(px, py, 2 + rand() * 3.5, 1.5 + rand() * 2, rand(), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'snow': {
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, '#F1F7FC');
        grad.addColorStop(0.5, '#E3EFF8');
        grad.addColorStop(1, '#CFE2F2');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Soft snowdrifts
        for (let i = 0; i < 16; i++) {
          const x = rand() * width;
          const y = rand() * height;
          const r = 60 + rand() * 110;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.55)' : 'rgba(148, 184, 218, 0.22)';
          ctx.beginPath();
          ctx.ellipse(x, y, r, r * 0.42, -0.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Delicate frozen lake sheen lines
        ctx.strokeStyle = 'rgba(125, 175, 215, 0.32)';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 24; i++) {
          const x = rand() * width;
          const y = rand() * height;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 14 + rand() * 18, y + (rand() - 0.5) * 14);
          ctx.lineTo(x + 26 + rand() * 16, y + (rand() - 0.5) * 18);
          ctx.stroke();
        }
        break;
      }

      case 'lava': {
        const grad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          80,
          width / 2,
          height / 2,
          Math.max(width, height) * 0.72
        );
        grad.addColorStop(0, '#3D2C29');
        grad.addColorStop(0.65, '#29201E');
        grad.addColorStop(1, '#1A1412');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Basalt stone cracks filled with glowing magma
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < 9; i++) {
          let x = rand() * width;
          let y = rand() * height;
          const pts: [number, number][] = [[x, y]];
          for (let s = 0; s < 5; s++) {
            x += (rand() - 0.5) * 150;
            y += (rand() - 0.5) * 110;
            pts.push([x, y]);
          }
          // Outer ember glow
          ctx.strokeStyle = 'rgba(234, 88, 12, 0.28)';
          ctx.lineWidth = 12;
          ctx.beginPath();
          pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.stroke();
          // Bright magma core
          ctx.strokeStyle = '#F97316';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        // Scorched volcanic gravel
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.28)' : 'rgba(120,90,80,0.2)';
          ctx.beginPath();
          ctx.arc(rand() * width, rand() * height, 1.8 + rand() * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'night': {
        const grad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.35,
          60,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.72
        );
        grad.addColorStop(0, '#273552');
        grad.addColorStop(0.6, '#1B253A');
        grad.addColorStop(1, '#111827');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Subtle moonlit courtyard flagstones
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.lineWidth = 1.2;
        const tile = 54;
        for (let x = 0; x < width; x += tile) {
          for (let y = 0; y < height; y += tile) {
            const ox = (Math.floor(y / tile) % 2) * (tile / 2);
            ctx.strokeRect(x + ox + 2, y + 2, tile - 4, tile - 4);
          }
        }

        // Faint stars/mist speckles
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = 'rgba(199, 210, 254, 0.14)';
          ctx.beginPath();
          ctx.arc(rand() * width, rand() * height, 1 + rand() * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
    }

    this.cacheCanvas = c;
  }
}

// Live animated Weather overlay & storm lightning manager
interface WeatherDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
  size: number;
  drift: number;
  alpha: number;
}

interface LightningBolt {
  points: [number, number][];
  life: number;
  maxLife: number;
}

export class WeatherSystem {
  private weather: WeatherId = 'clear';
  private drops: WeatherDrop[] = [];
  private width = 1280;
  private height = 720;
  private lightningFlash = 0;
  private lightningCooldown = 3.2;
  private bolts: LightningBolt[] = [];

  public setWeather(weather: WeatherId): void {
    if (this.weather === weather) return;
    this.weather = weather;
    this.bolts = [];
    this.lightningFlash = 0;
    this.lightningCooldown = 2.4 + Math.random() * 2;
    this.seedDrops();
  }

  public getWeather(): WeatherId {
    return this.weather;
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.seedDrops();
  }

  private seedDrops(): void {
    this.drops = [];
    const count =
      this.weather === 'rain'
        ? 80
        : this.weather === 'storm'
        ? 105
        : this.weather === 'snow'
        ? 68
        : this.weather === 'sandstorm'
        ? 85
        : 0;

    for (let i = 0; i < count; i++) {
      this.drops.push({
        x: Math.random() * (this.width + 200) - 100,
        y: Math.random() * this.height,
        speed:
          this.weather === 'rain' || this.weather === 'storm'
            ? 520 + Math.random() * 240
            : this.weather === 'sandstorm'
            ? 380 + Math.random() * 200
            : 45 + Math.random() * 55,
        len: 12 + Math.random() * 14,
        size: 1.8 + Math.random() * 3.2,
        drift: (Math.random() - 0.5) * 40,
        alpha: 0.25 + Math.random() * 0.45,
      });
    }
  }

  // Returns an optional lightning strike position when a storm bolt hits!
  public update(dt: number, simActive: boolean): { strike?: { x: number; y: number } } {
    let strike: { x: number; y: number } | undefined;

    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.2);
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= dt;
      if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
    }

    for (const d of this.drops) {
      if (this.weather === 'rain' || this.weather === 'storm') {
        d.x -= d.speed * 0.22 * dt;
        d.y += d.speed * dt;
        if (d.y > this.height + 20) {
          d.y = -20;
          d.x = Math.random() * (this.width + 220);
        }
      } else if (this.weather === 'snow') {
        d.x += (Math.sin(d.y * 0.02) * 32 + d.drift * 0.4) * dt;
        d.y += d.speed * dt;
        if (d.y > this.height + 10) {
          d.y = -10;
          d.x = Math.random() * this.width;
        }
        if (d.x < -15) d.x = this.width + 10;
        if (d.x > this.width + 15) d.x = -10;
      } else if (this.weather === 'sandstorm') {
        d.x += d.speed * dt;
        d.y += (Math.sin(d.x * 0.015) * 28 + 30) * dt;
        if (d.x > this.width + 40) {
          d.x = -40;
          d.y = Math.random() * this.height;
        }
        if (d.y > this.height + 10) d.y = -10;
      }
    }

    if (this.weather === 'storm' && simActive) {
      this.lightningCooldown -= dt;
      if (this.lightningCooldown <= 0) {
        this.lightningCooldown = 3.2 + Math.random() * 2.8;
        const tx = 80 + Math.random() * Math.max(120, this.width - 160);
        const ty = 100 + Math.random() * Math.max(120, this.height - 260);
        this.spawnBolt(tx, ty);
        strike = { x: tx, y: ty };
      }
    }

    return { strike };
  }

  private spawnBolt(tx: number, ty: number): void {
    const pts: [number, number][] = [];
    const segments = 8;
    const startX = tx + (Math.random() - 0.5) * 140;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const jitter = i === 0 || i === segments ? 0 : (Math.random() - 0.5) * 46;
      pts.push([startX + (tx - startX) * t + jitter, ty * t]);
    }
    this.bolts.push({ points: pts, life: 0.24, maxLife: 0.24 });
    this.lightningFlash = 0.72;
  }

  public render(ctx: CanvasRenderingContext2D, mapId: MapId): void {
    if (this.weather === 'clear') return;
    const isDark = MAP_MAP[mapId].dark;

    ctx.save();
    // Subtle atmospheric color veil
    if (this.weather === 'rain') {
      ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.22)' : 'rgba(100, 116, 139, 0.14)';
      ctx.fillRect(0, 0, this.width, this.height);
    } else if (this.weather === 'storm') {
      ctx.fillStyle = isDark ? 'rgba(10, 14, 28, 0.34)' : 'rgba(51, 65, 85, 0.24)';
      ctx.fillRect(0, 0, this.width, this.height);
    } else if (this.weather === 'snow') {
      ctx.fillStyle = isDark ? 'rgba(186, 230, 253, 0.08)' : 'rgba(224, 242, 254, 0.18)';
      ctx.fillRect(0, 0, this.width, this.height);
    } else if (this.weather === 'sandstorm') {
      ctx.fillStyle = 'rgba(217, 159, 82, 0.22)';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Particles
    if (this.weather === 'rain' || this.weather === 'storm') {
      ctx.strokeStyle = isDark ? 'rgba(186, 230, 253, 0.55)' : 'rgba(59, 130, 246, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const d of this.drops) {
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
      }
      ctx.stroke();
    } else if (this.weather === 'snow') {
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      for (const d of this.drops) {
        if (d.alpha >= 0.48) continue;
        ctx.moveTo(d.x + d.size, d.y);
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      for (const d of this.drops) {
        if (d.alpha < 0.48) continue;
        ctx.moveTo(d.x + d.size, d.y);
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (this.weather === 'sandstorm') {
      ctx.fillStyle = 'rgba(245, 198, 120, 0.52)';
      const c0 = Math.cos(0.08);
      const s0 = Math.sin(0.08);
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      for (const d of this.drops) {
        if (d.alpha >= 0.48) continue;
        const rx = d.size * 3.5;
        ctx.moveTo(d.x + rx * c0, d.y + rx * s0);
        ctx.ellipse(d.x, d.y, rx, d.size * 0.9, 0.08, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      for (const d of this.drops) {
        if (d.alpha < 0.48) continue;
        const rx = d.size * 3.5;
        ctx.moveTo(d.x + rx * c0, d.y + rx * s0);
        ctx.ellipse(d.x, d.y, rx, d.size * 0.9, 0.08, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Lightning bolts & brief flash
    for (const b of this.bolts) {
      const a = Math.max(0, b.life / b.maxLife);
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)';
      ctx.lineWidth = 10 * a;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      b.points.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5 * a;
      ctx.stroke();
    }

    if (this.lightningFlash > 0.01) {
      ctx.globalAlpha = this.lightningFlash * 0.45;
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }
}
