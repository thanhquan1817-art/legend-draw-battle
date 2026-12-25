import { CATALOG_MAP, isTerrainKind, isUnitKind } from './catalog';
import {
  MAP_MAP,
  MapId,
  MapRenderer,
  WeatherId,
  WeatherSystem,
} from './environment';
import {
  drawConnectedWalls,
  drawTerrainProp,
  drawTerrainSurface,
  drawUnit,
} from './renderer';
import { sound } from './sound';
import {
  BattlePreset,
  BattleSnapshot,
  BrushSize,
  Corpse,
  Decal,
  EntityKind,
  FloatingText,
  Particle,
  Projectile,
  TeamId,
  TerrainItem,
  TerrainKind,
  Unit,
  UnitKind,
} from './types';

interface SavedSetupEntity {
  kind: EntityKind;
  team: TeamId;
  x: number;
  y: number;
}

const MAX_UNITS = 360;
const MAX_TERRAIN = 280;
const MAX_PARTICLES = 160;
const MAX_FLOATING_TEXTS = 28;
const CELL_SIZE = 72;

export class BattleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private units: Unit[] = [];
  private terrain: TerrainItem[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private decals: Decal[] = [];
  private floatingTexts: FloatingText[] = [];
  private corpses: Corpse[] = [];
  private pendingExplosions: {
    x: number;
    y: number;
    radius: number;
    damage: number;
    team: TeamId;
    delay: number;
  }[] = [];
  private worldFx: {
    kind: 'door' | 'small_light' | 'violin_wave' | 'quake' | 'tractor_beam';
    x: number;
    y: number;
    angle: number;
    radius: number;
    life: number;
    maxLife: number;
    color: string;
  }[] = [];

  private nextId = 1;
  private currentStrokeId = 1;
  private strokeHistory: number[] = [];

  private teamMode = false;
  private phase: 'sandbox' | 'setup' | 'fighting' | 'finished' = 'sandbox';
  private winner: 'red' | 'blue' | 'draw' | null = null;
  private paused = false;
  private speed: 1 | 2 = 1;
  private savedSetup: SavedSetupEntity[] | null = null;

  private time = 0;
  private screenShake = 0;
  private rafId: number | null = null;
  private lastFrameTime = 0;
  private snapshotAccum = 0;
  private onSnapshot: (snap: BattleSnapshot) => void;

  // Pointer brush preview
  private hoverPos: { x: number; y: number } | null = null;
  private lastPaintPos: { x: number; y: number } | null = null;
  private selectedKind: EntityKind = 'soldier';
  private isEraser = false;
  private brushSize: BrushSize = 'md';
  private lockedTeam: 'auto' | 'red' | 'blue' = 'auto';

  // Spatial grid for fast neighbor queries (pooled bucket arrays)
  private grid = new Map<number, Unit[]>();
  private terrainGrid = new Map<number, TerrainItem[]>();

  // Reusable per-frame render buffers & wall cache version
  private wallsVersion = 1;
  private wallsDirty = true;
  private aliveWalls: TerrainItem[] = [];
  private groundQueue: ({ y: number; unit: Unit; prop: null } | { y: number; unit: null; prop: TerrainItem })[] = [];
  private airUnits: Unit[] = [];
  private unitById = new Map<number, Unit>();

  // Maps & live weather
  private mapId: MapId = 'paper';
  private mapRenderer = new MapRenderer();
  private weatherSystem = new WeatherSystem();

  constructor(canvas: HTMLCanvasElement, onSnapshot: (snap: BattleSnapshot) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context');
    }
    this.ctx = ctx;
    this.onSnapshot = onSnapshot;
    this.resize();
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastFrameTime = performance.now();
    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;

      const simActive =
        !this.paused && (this.phase === 'sandbox' || this.phase === 'fighting');
      const steps = this.speed === 2 ? 2 : 1;
      for (let s = 0; s < steps; s++) {
        this.time += rawDt * (simActive ? 1 : 0.35);
        const wRes = this.weatherSystem.update(rawDt, simActive);
        if (wRes.strike && simActive) {
          this.handleLightningStrike(wRes.strike.x, wRes.strike.y);
        }
        if (simActive) {
          this.update(rawDt);
        } else {
          // Keep soft pop/decay animations responsive while setting up
          this.updateVisualsOnly(rawDt);
        }
      }

      this.render();

      this.snapshotAccum += rawDt;
      if (this.snapshotAccum >= 0.18) {
        this.snapshotAccum = 0;
        this.emitSnapshot();
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
    this.emitSnapshot();
  }

  public stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth);
    this.height = Math.max(240, rect.height || window.innerHeight);
    const maxDpr = this.width * this.height > 1_400_000 ? 1.25 : 1.5;
    this.dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.weatherSystem.resize(this.width, this.height);
  }

  // Controls exposed to React UI
  public setTool(kind: EntityKind, eraser: boolean): void {
    this.selectedKind = kind;
    this.isEraser = eraser;
  }

  public setMap(mapId: MapId): void {
    this.mapId = mapId;
  }

  public setWeather(weatherId: WeatherId): void {
    this.weatherSystem.setWeather(weatherId);
  }

  public setBrushSize(size: BrushSize): void {
    this.brushSize = size;
  }

  public setLockedTeam(team: 'auto' | 'red' | 'blue'): void {
    this.lockedTeam = team;
  }

  public setHoverPos(pos: { x: number; y: number } | null): void {
    this.hoverPos = pos;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.emitSnapshot();
  }

  public togglePause(): void {
    this.paused = !this.paused;
    this.emitSnapshot();
  }

  public toggleSpeed(): void {
    this.speed = this.speed === 1 ? 2 : 1;
    this.emitSnapshot();
  }

  public setTeamMode(enabled: boolean): void {
    if (this.teamMode === enabled) return;
    this.teamMode = enabled;
    this.winner = null;
    this.projectiles = [];
    this.corpses = [];
    this.floatingTexts = [];
    this.paused = false;

    if (enabled) {
      this.phase = 'setup';
      // Auto-assign existing units based on which side of the divider they are on
      const mid = this.width / 2;
      for (const u of this.units) {
        u.team = u.x < mid ? 'red' : 'blue';
        u.facing = u.team === 'red' ? 1 : -1;
        u.aimingTargetId = null;
        u.aimTimer = 0;
        u.vx = 0;
        u.vy = 0;
      }
      this.savedSetup = null;
    } else {
      this.phase = 'sandbox';
      for (const u of this.units) {
        u.team = 'free';
      }
      this.savedSetup = null;
    }
    this.emitSnapshot();
  }

  public startTeamBattle(): void {
    if (!this.teamMode) return;
    if (this.units.length === 0) return;
    sound.unlock();
    sound.horn();
    // Save setup snapshot so player can tweak or replay the exact battle
    this.savedSetup = [
      ...this.units.map((u) => ({ kind: u.kind as EntityKind, team: u.team, x: u.x, y: u.y })),
      ...this.terrain.map((t) => ({ kind: t.kind as EntityKind, team: 'free' as TeamId, x: t.x, y: t.y })),
    ];
    this.phase = 'fighting';
    this.winner = null;
    this.paused = false;
    this.emitSnapshot();
  }

  public replaySavedSetup(): void {
    if (!this.savedSetup || this.savedSetup.length === 0) return;
    this.clearField(false);
    this.teamMode = true;
    this.phase = 'setup';
    this.winner = null;
    this.paused = false;
    for (const item of this.savedSetup) {
      if (isTerrainKind(item.kind)) {
        this.spawnTerrain(item.kind, item.x, item.y, 0);
      } else {
        this.spawnUnit(item.kind, item.team, item.x, item.y, 0);
      }
    }
    this.emitSnapshot();
  }

  public clearField(resetSaved = true): void {
    this.units = [];
    this.terrain = [];
    this.aliveWalls = [];
    this.wallsDirty = true;
    this.wallsVersion++;
    this.projectiles = [];
    this.particles = [];
    this.decals = [];
    this.floatingTexts = [];
    this.corpses = [];
    this.pendingExplosions = [];
    this.worldFx = [];
    this.strokeHistory = [];
    this.winner = null;
    this.paused = false;
    if (this.teamMode) {
      this.phase = 'setup';
    } else {
      this.phase = 'sandbox';
    }
    if (resetSaved) {
      this.savedSetup = null;
    }
    this.emitSnapshot();
  }

  public loadPreset(preset: BattlePreset): void {
    sound.unlock();
    this.clearField(true);
    this.teamMode = preset.teamMode;
    this.phase = preset.teamMode ? 'setup' : 'sandbox';
    const items = preset.build();
    const topSafe = 74;
    const bottomSafe = 128;
    const usableH = Math.max(220, this.height - topSafe - bottomSafe);
    const strokeId = ++this.currentStrokeId;
    this.strokeHistory.push(strokeId);

    for (const p of items) {
      const x = Math.max(28, Math.min(this.width - 28, p.nx * this.width));
      const y = Math.max(topSafe, Math.min(this.height - bottomSafe, topSafe + p.ny * usableH));
      if (isTerrainKind(p.kind)) {
        this.spawnTerrain(p.kind, x, y, strokeId);
      } else {
        const team: TeamId = preset.teamMode ? p.team ?? (x < this.width / 2 ? 'red' : 'blue') : 'free';
        this.spawnUnit(p.kind, team, x, y, strokeId);
      }
    }
    if (preset.teamMode) {
      this.savedSetup = [
        ...this.units.map((u) => ({ kind: u.kind as EntityKind, team: u.team, x: u.x, y: u.y })),
        ...this.terrain.map((t) => ({ kind: t.kind as EntityKind, team: 'free' as TeamId, x: t.x, y: t.y })),
      ];
      // Start team preset immediately after a beat or let user press Start!
      // Starting immediately in sandbox, keeping setup ready in team mode feels crisp and faithful.
    }
    sound.pop();
    this.emitSnapshot();
  }

  public undoLastStroke(): void {
    const lastStroke = this.strokeHistory.pop();
    if (!lastStroke) return;
    this.units = this.units.filter((u) => u.spawnStrokeId !== lastStroke);
    const beforeT = this.terrain.length;
    this.terrain = this.terrain.filter((t) => t.spawnStrokeId !== lastStroke);
    if (this.terrain.length !== beforeT) {
      this.wallsDirty = true;
      this.wallsVersion++;
    }
    sound.erase();
    this.emitSnapshot();
  }

  // Drawing pointer API
  public beginStroke(x: number, y: number, forceErase = false): void {
    sound.unlock();
    this.lastPaintPos = { x, y };
    if (this.isEraser || forceErase) {
      this.eraseAt(x, y);
      return;
    }
    const strokeId = ++this.currentStrokeId;
    this.strokeHistory.push(strokeId);
    if (this.strokeHistory.length > 60) {
      this.strokeHistory.shift();
    }
    this.paintAt(x, y, strokeId);
    this.emitSnapshot();
  }

  public continueStroke(x: number, y: number, forceErase = false): void {
    if (this.isEraser || forceErase) {
      this.eraseAt(x, y);
      this.lastPaintPos = { x, y };
      return;
    }
    const prev = this.lastPaintPos;
    if (!prev) {
      this.beginStroke(x, y);
      return;
    }
    const item = CATALOG_MAP[this.selectedKind];
    const spacingMult = this.brushSize === 'sm' ? 1.15 : this.brushSize === 'lg' ? 0.72 : 0.95;
    const minDist =
      this.selectedKind === 'wall'
        ? Math.max(18, item.radius * 1.15)
        : item.spacing * spacingMult;
    const dx = x - prev.x;
    const dy = y - prev.y;
    const dist = Math.hypot(dx, dy);
    if (dist < minDist) return;

    const strokeId = this.currentStrokeId;
    const steps = Math.floor(dist / minDist);
    for (let i = 1; i <= steps; i++) {
      const px = prev.x + (dx * i) / steps;
      const py = prev.y + (dy * i) / steps;
      this.paintAt(px, py, strokeId);
    }
    this.lastPaintPos = { x: prev.x + (dx * steps) / steps, y: prev.y + (dy * steps) / steps };
  }

  public endStroke(): void {
    this.lastPaintPos = null;
    this.emitSnapshot();
  }

  private getBrushRadius(): number {
    return this.brushSize === 'sm' ? 0 : this.brushSize === 'lg' ? 32 : 16;
  }

  private paintAt(x: number, y: number, strokeId: number): void {
    const spread = this.getBrushRadius();
    const count =
      this.selectedKind === 'water' || this.selectedKind === 'ice' || this.selectedKind === 'wall'
        ? 1
        : this.brushSize === 'lg'
        ? isTerrainKind(this.selectedKind)
          ? 2
          : this.selectedKind === 'dragon' || this.selectedKind === 'giant'
          ? 1
          : 3
        : this.brushSize === 'md'
        ? this.selectedKind === 'rat'
          ? 2
          : 1
        : 1;

    let spawnedAny = false;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const jitter = count === 1 ? 0 : Math.random() * spread;
      const px = Math.max(20, Math.min(this.width - 20, x + Math.cos(angle) * jitter));
      const py = Math.max(20, Math.min(this.height - 20, y + Math.sin(angle) * jitter));

      if (isTerrainKind(this.selectedKind)) {
        if (this.spawnTerrain(this.selectedKind, px, py, strokeId)) spawnedAny = true;
      } else {
        const team: TeamId = this.teamMode
          ? this.lockedTeam === 'auto'
            ? px < this.width / 2
              ? 'red'
              : 'blue'
            : this.lockedTeam
          : 'free';
        if (this.spawnUnit(this.selectedKind, team, px, py, strokeId)) spawnedAny = true;
      }
    }

    if (spawnedAny) {
      sound.pop();
    }
  }

  private eraseAt(x: number, y: number): void {
    const r = this.brushSize === 'lg' ? 52 : this.brushSize === 'sm' ? 24 : 36;
    const rSq = r * r;
    const beforeU = this.units.length;
    const beforeT = this.terrain.length;
    this.units = this.units.filter((u) => {
      const dx = u.x - x;
      const dy = u.y - y;
      return dx * dx + dy * dy > rSq;
    });
    this.terrain = this.terrain.filter((t) => {
      const dx = t.x - x;
      const dy = t.y - y;
      return dx * dx + dy * dy > rSq;
    });
    if (this.units.length < beforeU || this.terrain.length < beforeT) {
      if (this.terrain.length < beforeT) {
        this.wallsDirty = true;
        this.wallsVersion++;
      }
      sound.erase();
      this.emitSnapshot();
    }
  }

  private spawnTerrain(kind: TerrainKind, x: number, y: number, strokeId: number): boolean {
    if (this.terrain.length >= MAX_TERRAIN) return false;
    const spec = CATALOG_MAP[kind];
    // Prevent tight stacking of identical terrain patches
    const minDupDist =
      kind === 'water' || kind === 'ice'
        ? 16
        : kind === 'wall'
        ? spec.radius * 0.85
        : spec.radius * 1.1;
    const minDupSq = minDupDist * minDupDist;
    for (let i = this.terrain.length - 1; i >= Math.max(0, this.terrain.length - 40); i--) {
      const t = this.terrain[i];
      if (t.kind === kind) {
        const dx = t.x - x;
        const dy = t.y - y;
        if (dx * dx + dy * dy < minDupSq) return false;
      }
    }
    const hp =
      kind === 'wall' ? 180 : kind === 'barrel' ? 35 : kind === 'tree' ? 120 : 9999;
    this.terrain.push({
      id: this.nextId++,
      kind,
      x,
      y,
      radius: spec.radius,
      hp,
      maxHp: hp,
      armed: false,
      armTimer: 0,
      triggerFlash: 0,
      rotation: (Math.random() - 0.5) * 0.9,
      variant: Math.random(),
      spawnStrokeId: strokeId,
      alive: true,
    });
    if (kind === 'wall') {
      this.wallsDirty = true;
      this.wallsVersion++;
    }
    this.spawnDust(x, y, kind === 'water' ? '#7DD3FC' : kind === 'ice' ? '#E0F2FE' : '#CBD5E1', 3);
    return true;
  }

  private spawnUnit(
    kind: UnitKind,
    team: TeamId,
    x: number,
    y: number,
    strokeId: number,
    opts?: { isMiniSlime?: boolean; originalKind?: UnitKind; scale?: number }
  ): Unit | null {
    if (this.units.length >= MAX_UNITS) return null;
    const spec = CATALOG_MAP[kind];
    const scale = opts?.scale ?? (opts?.isMiniSlime ? 0.62 : 1);
    const maxHp = Math.round((spec.hp ?? 60) * (opts?.isMiniSlime ? 0.52 : 1));
    const unit: Unit = {
      id: this.nextId++,
      kind,
      team,
      x,
      y,
      vx: 0,
      vy: 0,
      facing: team === 'blue' ? -1 : team === 'red' ? 1 : Math.random() > 0.5 ? 1 : -1,
      hp: maxHp,
      maxHp,
      radius: spec.radius * scale,
      scale,
      speed: (spec.speed ?? 60) * (0.94 + Math.random() * 0.12),
      damage: Math.round((spec.damage ?? 12) * (opts?.isMiniSlime ? 0.65 : 1)),
      range: spec.range ?? 28,
      cooldown: spec.cooldown ?? 0.8,
      attackTimer: Math.random() * 0.25,
      specialTimer: kind === 'ufo' ? 2.6 + Math.random() * 1.6 : 1.5 + Math.random() * 1.5,
      walkPhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      lungeTimer: 0,
      slipTimer: 0,
      slipCooldown: 0,
      poisonTimer: 0,
      poisonTick: 0,
      burnTimer: 0,
      burnTick: 0,
      freezeTimer: 0,
      fearTimer: 0,
      chargeCooldown: 0,
      aimingTargetId: null,
      aimTimer: 0,
      dashTimer: 0,
      seriousWindup: 0,
      seriousTargetX: x,
      seriousTargetY: y,
      turretAngle: 0,
      hasBlockedRecently: 0,
      polyPop: 1,
      isMiniSlime: opts?.isMiniSlime,
      originalKind: opts?.originalKind,
      spawnStrokeId: strokeId,
      alive: true,
    };
    this.units.push(unit);
    this.spawnDust(x, y, team === 'red' ? '#FCA5A5' : team === 'blue' ? '#93C5FD' : '#D6D3D1', 4);
    return unit;
  }

  // Spatial hashing helpers
  private cellKey(cx: number, cy: number): number {
    return ((cx + 500) << 12) | (cy + 500);
  }

  private rebuildGrids(): void {
    for (const bucket of this.grid.values()) {
      bucket.length = 0;
    }
    for (const u of this.units) {
      if (!u.alive) continue;
      const cx = Math.floor(u.x / CELL_SIZE);
      const cy = Math.floor(u.y / CELL_SIZE);
      const key = this.cellKey(cx, cy);
      let bucket = this.grid.get(key);
      if (!bucket) {
        bucket = [];
        this.grid.set(key, bucket);
      }
      bucket.push(u);
    }

    for (const bucket of this.terrainGrid.values()) {
      bucket.length = 0;
    }
    for (const t of this.terrain) {
      if (!t.alive) continue;
      const cx = Math.floor(t.x / CELL_SIZE);
      const cy = Math.floor(t.y / CELL_SIZE);
      const key = this.cellKey(cx, cy);
      let bucket = this.terrainGrid.get(key);
      if (!bucket) {
        bucket = [];
        this.terrainGrid.set(key, bucket);
      }
      bucket.push(t);
    }
  }

  private queryNearbyUnits(x: number, y: number, radius: number): Unit[] {
    const res: Unit[] = [];
    const rCells = Math.ceil(radius / CELL_SIZE);
    const cx0 = Math.floor(x / CELL_SIZE);
    const cy0 = Math.floor(y / CELL_SIZE);
    for (let dx = -rCells; dx <= rCells; dx++) {
      for (let dy = -rCells; dy <= rCells; dy++) {
        const bucket = this.grid.get(this.cellKey(cx0 + dx, cy0 + dy));
        if (!bucket) continue;
        for (const u of bucket) {
          res.push(u);
        }
      }
    }
    return res;
  }

  private queryNearbyTerrain(x: number, y: number, radius: number): TerrainItem[] {
    const res: TerrainItem[] = [];
    const rCells = Math.ceil(radius / CELL_SIZE);
    const cx0 = Math.floor(x / CELL_SIZE);
    const cy0 = Math.floor(y / CELL_SIZE);
    for (let dx = -rCells; dx <= rCells; dx++) {
      for (let dy = -rCells; dy <= rCells; dy++) {
        const bucket = this.terrainGrid.get(this.cellKey(cx0 + dx, cy0 + dy));
        if (!bucket) continue;
        for (const t of bucket) {
          res.push(t);
        }
      }
    }
    return res;
  }

  private sameFaction(a: UnitKind, b: UnitKind): boolean {
    if (a === b) return true;
    // Alien & UFO always fight together as one extraterrestrial faction!
    if ((a === 'alien' && b === 'ufo') || (a === 'ufo' && b === 'alien')) return true;
    // The Doraemon gang always sticks together!
    const doraSet =
      a === 'doraemon' || a === 'nobita' || a === 'shizuka' || a === 'jaian' || a === 'suneo' || a === 'dorami';
    const doraSetB =
      b === 'doraemon' || b === 'nobita' || b === 'shizuka' || b === 'jaian' || b === 'suneo' || b === 'dorami';
    if (doraSet && doraSetB) return true;
    return false;
  }

  private isBoss(kind: UnitKind): boolean {
    return CATALOG_MAP[kind].category === 'boss';
  }

  private isEnemy(a: Unit, b: Unit): boolean {
    if (a.id === b.id || !b.alive) return false;
    if (this.teamMode) {
      return a.team !== b.team;
    }
    // In free-for-all sandbox, same species (and Alien + UFO!) team up nicely!
    return !this.sameFaction(a.kind, b.kind);
  }

  private findTarget(u: Unit): Unit | null {
    // Search expanding radius using spatial grid, fallback to full scan if needed
    const nearby = this.queryNearbyUnits(u.x, u.y, Math.max(260, u.range + 40));
    let best: Unit | null = null;
    let bestDistSq = Infinity;

    for (const other of nearby) {
      if (!this.isEnemy(u, other)) continue;
      const dx = other.x - u.x;
      const dy = other.y - u.y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = other;
      }
    }
    if (best) return best;

    // Fallback scan across entire battlefield
    for (const other of this.units) {
      if (!this.isEnemy(u, other)) continue;
      const dx = other.x - u.x;
      const dy = other.y - u.y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = other;
      }
    }
    return best;
  }

  private updateVisualsOnly(dt: number): void {
    for (const u of this.units) {
      if (u.polyPop > 0) u.polyPop = Math.max(0, u.polyPop - dt * 4);
    }
    this.updateParticlesAndText(dt);
  }

  private update(dt: number): void {
    this.screenShake = Math.max(0, this.screenShake - dt * 28);
    this.rebuildGrids();

    // Process delayed chain explosions deterministically with sim clock
    for (let i = this.pendingExplosions.length - 1; i >= 0; i--) {
      const pe = this.pendingExplosions[i];
      pe.delay -= dt;
      if (pe.delay <= 0) {
        this.pendingExplosions.splice(i, 1);
        this.explode(pe.x, pe.y, pe.radius, pe.damage, pe.team);
      }
    }

    // Update armed mines
    for (const t of this.terrain) {
      if (!t.alive) continue;
      if (t.kind === 'mine' && t.armed) {
        t.armTimer -= dt;
        if (t.armTimer <= 0) {
          t.alive = false;
          this.explode(t.x, t.y, 82, 85, 'free');
        }
      }
    }

    // Update units
    const unitsSnapshot = this.units.slice();
    for (const u of unitsSnapshot) {
      if (!u.alive) continue;
      this.updateUnit(u, dt);
    }

    // Update projectiles
    this.updateProjectiles(dt);

    // Decay corpses (for Necromancer raising)
    for (let i = this.corpses.length - 1; i >= 0; i--) {
      this.corpses[i].timer -= dt;
      if (this.corpses[i].timer <= 0 || this.corpses[i].raised) {
        this.corpses.splice(i, 1);
      }
    }

    // Clean dead entities
    this.units = this.units.filter((u) => u.alive);
    this.terrain = this.terrain.filter((t) => t.alive);

    this.updateParticlesAndText(dt);

    // Check Team Battle victory condition
    if (this.teamMode && this.phase === 'fighting') {
      let red = 0;
      let blue = 0;
      for (const u of this.units) {
        if (u.team === 'red') red++;
        else if (u.team === 'blue') blue++;
      }
      if (red === 0 || blue === 0) {
        this.phase = 'finished';
        this.winner = red > 0 ? 'red' : blue > 0 ? 'blue' : 'draw';
        sound.victory();
        this.emitSnapshot();
      }
    }
  }

  private updateUnit(u: Unit, dt: number): void {
    if (u.hitFlash > 0) u.hitFlash -= dt;
    if (u.lungeTimer > 0) u.lungeTimer -= dt;
    if (u.attackTimer > 0) u.attackTimer -= dt;
    if (u.specialTimer > 0) u.specialTimer -= dt;
    if (u.chargeCooldown > 0) u.chargeCooldown -= dt;
    if (u.slipCooldown > 0) u.slipCooldown -= dt;
    if (u.dashTimer > 0) u.dashTimer -= dt;
    if (u.hasBlockedRecently > 0) u.hasBlockedRecently -= dt;
    if (u.polyPop > 0) u.polyPop = Math.max(0, u.polyPop - dt * 4);
    if (u.freezeTimer > 0) u.freezeTimer -= dt;
    if (u.fearTimer > 0) u.fearTimer -= dt;
    if (u.gadgetTimer && u.gadgetTimer > 0) u.gadgetTimer = Math.max(0, u.gadgetTimer - dt);
    if (u.shrinkTimer && u.shrinkTimer > 0) {
      u.shrinkTimer = Math.max(0, u.shrinkTimer - dt);
      if (u.shrinkTimer <= 0 && !u.isMiniSlime && u.originalKind === undefined) {
        u.scale = 1;
      }
    }

    if (u.kind !== 'saitama' && u.seriousWindup > 0) {
      u.seriousWindup = Math.max(0, u.seriousWindup - dt);
    }

    // Saitama Serious Punch windup execution!
    if (u.kind === 'saitama' && u.seriousWindup > 0) {
      u.seriousWindup -= dt;
      u.vx *= 0.78;
      u.vy *= 0.78;
      if (u.seriousWindup <= 0) {
        this.unleashSeriousPunch(u);
      }
      return;
    }

    const unitIsBoss = this.isBoss(u.kind);
    // Status DoT: poison (all Bosses & Tank immune)
    if (u.poisonTimer > 0 && !unitIsBoss && u.kind !== 'tank') {
      u.poisonTimer -= dt;
      u.poisonTick -= dt;
      if (u.poisonTick <= 0) {
        u.poisonTick = 0.55;
        this.applyDamage(u, 6, null, 'poison');
        if (!u.alive) return;
      }
    }

    // Check terrain under feet (water, ice, mine, banana)
    const isFlying =
      u.kind === 'dragon' ||
      u.kind === 'ufo' ||
      u.kind === 'drone' ||
      u.kind === 'ghost' ||
      u.kind === 'reaper' ||
      u.kind === 'dorami';
    const heavyImmune = unitIsBoss || u.kind === 'tank' || u.kind === 'mech';
    let inWater = false;
    let onIce = false;
    if (!isFlying) {
      const nearTerrain = this.queryNearbyTerrain(u.x, u.y, 44);
      for (const t of nearTerrain) {
        if (!t.alive) continue;
        const dx = u.x - t.x;
        const dy = u.y - t.y;
        const dist = Math.hypot(dx, dy);
        if (t.kind === 'water' && dist < t.radius + u.radius * 0.4) {
          inWater = true;
        } else if (t.kind === 'ice' && dist < t.radius + u.radius * 0.4) {
          onIce = true;
        } else if (t.kind === 'mine' && !t.armed && dist < t.radius + u.radius + 4) {
          t.armed = true;
          t.armTimer = 0.22;
          this.spawnText(t.x, t.y - 16, 'BÍP!', '#EF4444', 0.9);
        } else if (
          t.kind === 'banana' &&
          !heavyImmune &&
          u.slipCooldown <= 0 &&
          u.slipTimer <= 0 &&
          dist < t.radius + u.radius * 0.65
        ) {
          u.slipTimer = 0.85;
          u.slipCooldown = 2.6;
          // Cartoon spin & launch backwards!
          const ang = Math.atan2(u.vy, u.vx);
          u.vx = -Math.cos(ang) * 210 + (Math.random() - 0.5) * 90;
          u.vy = -Math.sin(ang) * 210 + (Math.random() - 0.5) * 90;
          t.alive = false;
          sound.slip();
          this.spawnText(u.x, u.y - u.radius - 10, 'ÚI!', '#CA8A04', 1.05);
        }
      }
    }

    // Water, rain, or storm puts out fire!
    const curWeather = this.weatherSystem.getWeather();
    if ((inWater || curWeather === 'rain' || curWeather === 'storm') && u.burnTimer > 0) {
      u.burnTimer -= dt * 3.5;
    }

    // Piranha requires water to breathe and survive!
    if (u.kind === 'piranha') {
      if (inWater) {
        u.dryTimer = 0;
        u.dryTick = 0;
        if (u.hp < u.maxHp) {
          u.hp = Math.min(u.maxHp, u.hp + 3.2 * dt);
        }
      } else {
        u.dryTimer = (u.dryTimer ?? 0) + dt;
        u.dryTick = (u.dryTick ?? 0) + dt;
        if (u.dryTimer > 0.75 && u.dryTick >= 0.55) {
          u.dryTick = 0;
          this.spawnDust(u.x, u.y - 4, '#BAE6FD', 2);
          if (Math.random() < 0.42) {
            this.spawnText(u.x, u.y - u.radius - 8, 'NGẠT!', '#0284C7', 0.78);
          }
          // Gentle flopping motion while gasping on dry land
          u.vy -= 28;
          this.applyDamage(u, 6, null, 'dry');
          if (!u.alive) return;
        }
      }
    }

    // Status DoT: burn (Bosses resist half burn damage)
    if (u.burnTimer > 0) {
      u.burnTimer -= dt;
      u.burnTick -= dt;
      if (u.burnTick <= 0) {
        u.burnTick = 0.4;
        this.applyDamage(u, unitIsBoss ? 3.5 : 7, null, 'fire');
        if (!u.alive) return;
      }
    }

    // Banana slip stun overrides movement
    if (u.slipTimer > 0) {
      u.slipTimer -= dt;
      u.vx *= onIce ? 0.985 : 0.92;
      u.vy *= onIce ? 0.985 : 0.92;
      u.x += u.vx * dt;
      u.y += u.vy * dt;
      this.clampUnit(u);
      return;
    }

    // Effective speed based on terrain & unit traits
    let speedMult = 1;
    if (u.kind === 'piranha') {
      speedMult = inWater ? 3.1 : 0.85;
    } else if (inWater) {
      speedMult = 0.52;
    } else if (onIce) {
      speedMult = 1.25;
    }
    if (u.freezeTimer > 0 && !heavyImmune) {
      speedMult *= 0.42;
    }
    if (this.weatherSystem.getWeather() === 'snow' && !isFlying && !heavyImmune) {
      speedMult *= 0.84;
    }
    if (u.kind === 'werewolf' && u.hp < u.maxHp * 0.5) {
      speedMult *= 1.32;
    }
    if (u.shrinkTimer && u.shrinkTimer > 0) {
      speedMult *= 0.65;
    }

    const target = this.findTarget(u);
    let desiredVx = 0;
    let desiredVy = 0;

    // Piranha out of water urgently seeks nearest water pool to stay alive!
    let seekingWater = false;
    if (u.kind === 'piranha' && !inWater) {
      const targetDist = target ? Math.hypot(target.x - u.x, target.y - u.y) : Infinity;
      if (!target || targetDist > 42 || u.hp < u.maxHp * 0.75) {
        let bestWater: TerrainItem | null = null;
        let bestWSq = 340 * 340;
        for (const t of this.terrain) {
          if (!t.alive || t.kind !== 'water') continue;
          const dx = t.x - u.x;
          const dy = t.y - u.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestWSq) {
            bestWSq = dSq;
            bestWater = t;
          }
        }
        if (bestWater) {
          const dx = bestWater.x - u.x;
          const dy = bestWater.y - u.y;
          const d = Math.hypot(dx, dy) || 1;
          desiredVx = (dx / d) * u.speed * 1.35 * speedMult;
          desiredVy = (dy / d) * u.speed * 1.35 * speedMult;
          u.facing = desiredVx >= 0 ? 1 : -1;
          seekingWater = true;
        }
      }
    }

    // Civilian behavior: NEVER attacks, flees in panic from any nearby threat!
    if (seekingWater) {
      // Already steering eagerly toward nearest water
    } else if (u.kind === 'civilian') {
      if (target) {
        const dx = u.x - target.x;
        const dy = u.y - target.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 220) {
          u.fearTimer = 0.5;
          desiredVx = (dx / dist) * u.speed * 1.15 * speedMult;
          desiredVy = (dy / dist) * u.speed * 1.15 * speedMult;
          u.facing = desiredVx >= 0 ? 1 : -1;
          if (u.specialTimer <= 0 && dist < 130) {
            u.specialTimer = 2.6 + Math.random() * 2;
            const cries = ['ÁÁ!', 'CỨU!', 'CHẠY!'];
            this.spawnText(u.x, u.y - 16, cries[Math.floor(Math.random() * cries.length)], '#DC2626', 0.85);
          }
        }
      }
    } else if (u.fearTimer > 0 && target && !unitIsBoss && u.kind !== 'tank') {
      // Feared by Ghost: run away briefly!
      const dx = u.x - target.x;
      const dy = u.y - target.y;
      const dist = Math.hypot(dx, dy) || 1;
      desiredVx = (dx / dist) * u.speed * speedMult;
      desiredVy = (dy / dist) * u.speed * speedMult;
      u.facing = desiredVx >= 0 ? 1 : -1;
    } else if (target) {
      const dx = target.x - u.x;
      const dy = target.y - u.y;
      const dist = Math.hypot(dx, dy) || 1;
      u.facing = dx >= 0 ? 1 : -1;

      const isRanged =
        u.kind === 'soldier' ||
        u.kind === 'sniper' ||
        u.kind === 'grenadier' ||
        u.kind === 'archer' ||
        u.kind === 'mage' ||
        u.kind === 'necromancer' ||
        u.kind === 'dragon' ||
        u.kind === 'frog' ||
        u.kind === 'tank' ||
        u.kind === 'godzilla' ||
        u.kind === 'overlord' ||
        u.kind === 'laserbot' ||
        u.kind === 'plasma' ||
        u.kind === 'mech' ||
        u.kind === 'ufo' ||
        u.kind === 'alien' ||
        u.kind === 'clown' ||
        u.kind === 'doraemon' ||
        u.kind === 'nobita' ||
        u.kind === 'shizuka' ||
        u.kind === 'suneo' ||
        u.kind === 'dorami';

      const engageDist = u.range + target.radius;

      // Special: Saitama triggers SERIOUS PUNCH when cooldown ready & enemies nearby!
      if (u.kind === 'saitama' && u.specialTimer <= 0 && dist < 380) {
        u.specialTimer = 4.6;
        u.seriousWindup = 0.36;
        u.seriousTargetX = target.x;
        u.seriousTargetY = target.y;
        u.facing = target.x >= u.x ? 1 : -1;
        sound.horn();
        this.spawnText(u.x, u.y - 26, 'ĐẤM NGHIÊM TÚC!', '#DC2626', 1.18);
        return;
      }

      // Special: Kong throws giant boulder at distant enemies
      if (u.kind === 'kong' && u.specialTimer <= 0 && dist > 95 && dist < 340) {
        u.specialTimer = 3.5;
        this.fireProjectile(u, target, 'boulder', 120, 255, '#57534E', 58, 88);
        sound.boom();
      }

      // Special: Overlord calls down colossal meteor strike!
      if (u.kind === 'overlord' && u.specialTimer <= 0 && dist < 340) {
        u.specialTimer = 3.6;
        this.projectiles.push({
          id: this.nextId++,
          kind: 'meteor',
          team: u.team,
          ownerKind: u.kind,
          ownerId: u.id,
          x: target.x + 80,
          y: target.y - 220,
          startX: target.x + 80,
          startY: target.y - 220,
          targetX: target.x,
          targetY: target.y,
          vx: 0,
          vy: 0,
          speed: 0,
          damage: 165,
          radius: 19,
          life: 0.6,
          maxLife: 0.6,
          arcHeight: 0,
          color: '#F97316',
          rotation: 0,
          aoeRadius: 108,
        });
        this.spawnText(u.x, u.y - 24, 'THIÊN THẠCH!', '#F97316', 1.0);
        sound.magic();
      }

      // Special: Reaper & Creepy Doll teleport behind target!
      if ((u.kind === 'reaper' || u.kind === 'doll') && u.specialTimer <= 0 && dist > 75 && dist < 320) {
        u.specialTimer = u.kind === 'reaper' ? 3.8 : 3.2;
        this.spawnBurst(u.x, u.y, u.kind === 'reaper' ? '#A855F7' : '#FB7185', 8);
        u.x = Math.max(24, Math.min(this.width - 24, target.x - target.facing * (target.radius + 20)));
        u.y = Math.max(24, Math.min(this.height - 24, target.y));
        u.facing = target.x >= u.x ? 1 : -1;
        this.spawnBurst(u.x, u.y, u.kind === 'reaper' ? '#A855F7' : '#FB7185', 8);
        if (u.kind === 'doll') {
          this.spawnText(u.x, u.y - 16, 'HIHI!', '#BE123C', 0.85);
        }
      }

      // Special: Mech fires shoulder missile salvo!
      if (u.kind === 'mech' && u.specialTimer <= 0 && dist < 310) {
        u.specialTimer = 3.4;
        this.fireProjectile(u, target, 'missile', 46, 260, '#F97316', 32, 54);
        sound.shoot();
      }

      // Special: Necromancer summons skeletons from nearby corpses or ambient magic
      if (u.kind === 'necromancer' && u.specialTimer <= 0 && this.units.length < MAX_UNITS - 2) {
        u.specialTimer = 4.2;
        const corpse = this.corpses.find(
          (c) => !c.raised && Math.hypot(c.x - u.x, c.y - u.y) < 170
        );
        const sx = corpse ? corpse.x : u.x + (Math.random() - 0.5) * 44;
        const sy = corpse ? corpse.y : u.y + (Math.random() - 0.5) * 44;
        if (corpse) corpse.raised = true;
        this.spawnUnit('skeleton', u.team, sx, sy, 0);
        this.spawnBurst(sx, sy, '#34D399', 8);
        sound.summon();
        this.spawnText(sx, sy - 16, 'HỒI SINH', '#059669', 0.8);
      }

      // Special: Ninja throws shuriken while closing in
      if (u.kind === 'ninja' && u.specialTimer <= 0 && dist > 60 && dist < 210) {
        u.specialTimer = 2.0;
        this.fireProjectile(u, target, 'shuriken', 14, 340, '#1E293B', 0);
      }

      // Special: UFO beams down 1-2 Alien allies with green tractor beam!
      if (u.kind === 'ufo' && u.specialTimer <= 0 && dist < 440 && this.units.length < MAX_UNITS - 1) {
        u.specialTimer = 6.5 + Math.random() * 1.6;
        const dropCount = this.units.length < MAX_UNITS - 8 && Math.random() < 0.45 ? 2 : 1;
        const dropY = Math.max(42, Math.min(this.height - 28, u.y + 18));
        this.worldFx.push({
          kind: 'tractor_beam',
          x: u.x,
          y: u.y,
          angle: 0,
          radius: 44,
          life: 0.85,
          maxLife: 0.85,
          color: '#34D399',
        });
        for (let k = 0; k < dropCount; k++) {
          const offset = dropCount === 1 ? 0 : k === 0 ? -16 : 16;
          const ax = Math.max(24, Math.min(this.width - 24, u.x + offset));
          const alien = this.spawnUnit('alien', u.team, ax, dropY, 0);
          if (alien) {
            alien.polyPop = 0.9;
            alien.vy = 60;
          }
        }
        this.spawnRing(u.x, dropY, '#34D399', 42);
        this.spawnBurst(u.x, dropY, '#6EE7B7', 10);
        sound.summon();
        this.spawnText(u.x, u.y - 28, 'THẢ ALIEN!', '#059669', 0.92);
      }

      // Special: Doraemon — Anywhere Door emergency escape + Dorayaki heal throw!
      if (u.kind === 'doraemon' && (u.gadgetTimer ?? 0) <= 0 && (dist < 62 || u.hp < u.maxHp * 0.55)) {
        u.gadgetTimer = 6.2;
        const oldX = u.x;
        const oldY = u.y;
        this.worldFx.push({
          kind: 'door',
          x: oldX,
          y: oldY,
          angle: 0,
          radius: 26,
          life: 0.95,
          maxLife: 0.95,
          color: '#F472B6',
        });
        const awayAng = Math.atan2(u.y - target.y, u.x - target.x);
        u.x = Math.max(36, Math.min(this.width - 36, u.x + Math.cos(awayAng) * 125));
        u.y = Math.max(46, Math.min(this.height - 46, u.y + Math.sin(awayAng) * 105));
        this.worldFx.push({
          kind: 'door',
          x: u.x,
          y: u.y,
          angle: 0,
          radius: 26,
          life: 0.95,
          maxLife: 0.95,
          color: '#F472B6',
        });
        u.hp = Math.min(u.maxHp, u.hp + 45);
        this.spawnBurst(u.x, u.y, '#F9A8D4', 12);
        this.spawnText(u.x, u.y - 26, 'CỬA THẦN KỲ!', '#DB2777', 0.95);
        sound.magic();
        // Toss a healing Dorayaki to the most injured nearby ally
        const allies = this.queryNearbyUnits(u.x, u.y, 260);
        let hurtAlly: Unit | null = null;
        for (const a of allies) {
          if (!a.alive || a.id === u.id || a.hp >= a.maxHp) continue;
          const isAlly = this.teamMode ? a.team === u.team : this.sameFaction(u.kind, a.kind);
          if (isAlly && (!hurtAlly || a.hp / a.maxHp < hurtAlly.hp / hurtAlly.maxHp)) {
            hurtAlly = a;
          }
        }
        if (hurtAlly) {
          this.fireProjectile(u, hurtAlly, 'dorayaki', 0, 270, '#D97706', 44);
        }
      }

      // Special: Nobita — Tosses a hilarious Banana Peel trap under approaching enemies!
      if (u.kind === 'nobita' && (u.gadgetTimer ?? 0) <= 0 && dist < 240 && this.terrain.length < MAX_TERRAIN - 2) {
        u.gadgetTimer = 5.4;
        const bx = Math.max(28, Math.min(this.width - 28, target.x - target.facing * 12));
        const by = Math.max(28, Math.min(this.height - 28, target.y + (Math.random() - 0.5) * 16));
        this.spawnTerrain('banana', bx, by, 0);
        this.spawnBurst(bx, by, '#FACC15', 6);
        this.spawnText(u.x, u.y - 22, 'BẪY CHUỐI!', '#CA8A04', 0.85);
        sound.pop();
      }

      // Special: Jaian — Dash-charge & Earthquake Stomp!
      if (u.kind === 'jaian' && (u.gadgetTimer ?? 0) <= 0 && dist > 55 && dist < 230) {
        u.gadgetTimer = 4.6;
        const ang = Math.atan2(target.y - u.y, target.x - u.x);
        u.vx += Math.cos(ang) * 340;
        u.vy += Math.sin(ang) * 340;
        this.screenShake = Math.max(this.screenShake, 7);
        this.worldFx.push({
          kind: 'quake',
          x: u.x,
          y: u.y + 8,
          angle: 0,
          radius: 78,
          life: 0.72,
          maxLife: 0.72,
          color: '#EA580C',
        });
        this.spawnRing(u.x, u.y, '#FB923C', 76);
        this.spawnText(u.x, u.y - 26, 'XUNG KÍCH!', '#EA580C', 0.96);
        sound.boom();
      }

      // Special: Suneo — Mini RC bomb lob!
      if (u.kind === 'suneo' && (u.gadgetTimer ?? 0) <= 0 && dist < 280) {
        u.gadgetTimer = 4.2;
        this.fireProjectile(u, target, 'mini_bomb', 42, 230, '#0D9488', 56, 62);
        this.spawnText(u.x, u.y - 22, 'BOM RC!', '#0F766E', 0.85);
        sound.shoot();
      }

      // Movement logic
      if (
        isRanged &&
        dist < engageDist * 0.45 &&
        u.kind !== 'dragon' &&
        u.kind !== 'frog' &&
        u.kind !== 'tank' &&
        u.kind !== 'godzilla' &&
        u.kind !== 'mech' &&
        u.kind !== 'ufo'
      ) {
        // Light kiting backward
        desiredVx = -(dx / dist) * u.speed * 0.55 * speedMult;
        desiredVy = -(dy / dist) * u.speed * 0.55 * speedMult;
      } else if (dist > engageDist * (isRanged ? 0.92 : 0.82)) {
        desiredVx = (dx / dist) * u.speed * speedMult;
        desiredVy = (dy / dist) * u.speed * speedMult;
        // Cavalry, Boar, Cheetah, Saber charge burst
        if (
          (u.kind === 'cavalry' || u.kind === 'boar' || u.kind === 'cheetah' || u.kind === 'saber') &&
          u.chargeCooldown <= 0 &&
          dist < 165
        ) {
          desiredVx *= 1.48;
          desiredVy *= 1.48;
        }
      } else if (u.kind === 'dragon' || u.kind === 'ufo') {
        // Orbit majestically while attacking
        const perpX = -dy / dist;
        const perpY = dx / dist;
        desiredVx = perpX * u.speed * 0.72;
        desiredVy = perpY * u.speed * 0.72;
      }

      // Sniper laser sightline lock-on
      if (u.kind === 'sniper' && dist <= engageDist && u.attackTimer <= 0.65 && u.attackTimer > 0) {
        u.aimingTargetId = target.id;
        u.aimTimer = u.attackTimer;
      } else if (u.kind === 'sniper') {
        u.aimingTargetId = null;
        u.aimTimer = 0;
      }

      // Attack execution
      if (dist <= engageDist && u.attackTimer <= 0) {
        this.performAttack(u, target, dist);
      }
    } else {
      u.aimingTargetId = null;
      u.aimTimer = 0;
    }

    // Soft separation from nearby units so armies fan out organically
    let sepX = 0;
    let sepY = 0;
    const neighbors = this.queryNearbyUnits(u.x, u.y, u.radius * 3.2);
    for (const other of neighbors) {
      if (other.id === u.id || !other.alive) continue;
      if ((u.kind === 'dragon') !== (other.kind === 'dragon')) continue;
      const dx = u.x - other.x;
      const dy = u.y - other.y;
      const minD = u.radius + other.radius + 1;
      const dSq = dx * dx + dy * dy;
      if (dSq > 0.01 && dSq < minD * minD) {
        const d = Math.sqrt(dSq);
        const push = ((minD - d) / minD) * 140;
        sepX += (dx / d) * push;
        sepY += (dy / d) * push;
      }
    }

    desiredVx += sepX;
    desiredVy += sepY;

    // Apply acceleration (icy surfaces have very low friction!)
    const accel = onIce ? 1.8 : 9.5;
    u.vx += (desiredVx - u.vx) * Math.min(1, accel * dt);
    u.vy += (desiredVy - u.vy) * Math.min(1, accel * dt);

    u.x += u.vx * dt;
    u.y += u.vy * dt;

    // Solid terrain collision (walls, trees, barrels) for ground units
    if (!isFlying) {
      const solidTerrain = this.queryNearbyTerrain(u.x, u.y, u.radius + 32);
      for (const t of solidTerrain) {
        if (!t.alive) continue;
        if (t.kind !== 'wall' && t.kind !== 'tree' && t.kind !== 'barrel') continue;
        const dx = u.x - t.x;
        const dy = u.y - t.y;
        const minD = u.radius + t.radius * 0.85;
        const dSq = dx * dx + dy * dy;
        if (dSq > 0.001 && dSq < minD * minD) {
          const d = Math.sqrt(dSq);
          const nx = dx / d;
          const ny = dy / d;
          u.x += nx * (minD - d);
          u.y += ny * (minD - d);
          // Heavy units, tanks & ALL Bosses smash walls easily!
          if (
            t.kind === 'wall' &&
            (unitIsBoss ||
              u.kind === 'giant' ||
              u.kind === 'gorilla' ||
              u.kind === 'boar' ||
              u.kind === 'tank') &&
            u.attackTimer <= 0.15
          ) {
            this.damageTerrain(t, u.kind === 'saitama' ? 260 : unitIsBoss ? Math.max(55, u.damage * 0.85) : Math.max(25, u.damage * 0.6));
          }
          if (t.kind === 'barrel' && u.kind === 'gorilla' && u.specialTimer <= 0) {
            u.specialTimer = 2.5;
            this.damageTerrain(t, 40);
          }
        }
      }
    }

    // Walk animation phase
    const spd = Math.hypot(u.vx, u.vy);
    u.walkPhase += dt * Math.min(18, spd * 0.14);

    this.clampUnit(u);
  }

  private clampUnit(u: Unit): void {
    const pad = u.radius + 8;
    if (u.x < pad) {
      u.x = pad;
      u.vx = Math.abs(u.vx) * 0.4;
    } else if (u.x > this.width - pad) {
      u.x = this.width - pad;
      u.vx = -Math.abs(u.vx) * 0.4;
    }
    if (u.y < pad) {
      u.y = pad;
      u.vy = Math.abs(u.vy) * 0.4;
    } else if (u.y > this.height - pad) {
      u.y = this.height - pad;
      u.vy = -Math.abs(u.vy) * 0.4;
    }
  }

  private performAttack(u: Unit, target: Unit, dist: number): void {
    u.attackTimer = u.cooldown * (0.9 + Math.random() * 0.2);
    u.lungeTimer = 0.16;

    switch (u.kind) {
      case 'soldier':
        this.fireProjectile(u, target, 'bullet', u.damage, 440, '#F59E0B', 0);
        sound.shoot();
        break;

      case 'sniper':
        this.fireProjectile(u, target, 'sniper', u.damage, 780, '#EF4444', 0);
        this.spawnBurst(u.x + u.facing * 16, u.y - 2, '#FEF08A', 5);
        u.aimingTargetId = null;
        u.aimTimer = 0;
        sound.sniper();
        break;

      case 'grenadier':
        this.fireProjectile(u, target, 'grenade', u.damage, 210, '#1E293B', 42, 62);
        sound.shoot();
        break;

      case 'archer':
        this.fireProjectile(u, target, 'arrow', u.damage, 330, '#8B5CF6', 26);
        sound.arrow();
        break;

      case 'mage': {
        // 30% chance to POLYMORPH target into a hilarious Frog!
        const shouldFrog =
          u.specialTimer <= 0 && target.kind !== 'frog';
        if (shouldFrog) {
          u.specialTimer = 4.6;
        }
        this.fireProjectile(
          u,
          target,
          'magic',
          u.damage,
          290,
          shouldFrog ? '#4ADE80' : '#A855F7',
          10,
          0,
          shouldFrog
        );
        sound.magic();
        break;
      }

      case 'necromancer':
        this.fireProjectile(u, target, 'magic', u.damage, 265, '#34D399', 6);
        sound.magic();
        break;

      case 'dragon': {
        const spread = (Math.random() - 0.5) * 0.28;
        const baseAng = Math.atan2(target.y - u.y, target.x - u.x) + spread;
        const tx = u.x + Math.cos(baseAng) * (dist + 35);
        const ty = u.y + Math.sin(baseAng) * (dist + 35);
        this.projectiles.push({
          id: this.nextId++,
          kind: 'fire',
          team: u.team,
          ownerKind: u.kind,
          ownerId: u.id,
          x: u.x + u.facing * 18,
          y: u.y - 16,
          startX: u.x,
          startY: u.y - 16,
          targetX: tx,
          targetY: ty,
          vx: Math.cos(baseAng) * 235,
          vy: Math.sin(baseAng) * 235,
          speed: 235,
          damage: u.damage * 0.45,
          radius: 10,
          life: 0.72,
          maxLife: 0.72,
          arcHeight: 0,
          color: '#F97316',
          rotation: baseAng,
        });
        sound.fire();
        break;
      }

      case 'frog': {
        // Tongue snap pulls target slightly toward frog!
        this.projectiles.push({
          id: this.nextId++,
          kind: 'tongue',
          team: u.team,
          ownerKind: u.kind,
          ownerId: u.id,
          x: u.x,
          y: u.y,
          startX: u.x,
          startY: u.y,
          targetX: target.x,
          targetY: target.y,
          vx: 0,
          vy: 0,
          speed: 0,
          damage: u.damage,
          radius: 6,
          life: 0.16,
          maxLife: 0.16,
          arcHeight: 0,
          color: '#F472B6',
          rotation: 0,
        });
        this.applyDamage(target, u.damage, u, 'melee');
        if (target.alive && target.kind !== 'giant' && target.kind !== 'dragon') {
          const dx = u.x - target.x;
          const dy = u.y - target.y;
          const d = Math.hypot(dx, dy) || 1;
          target.vx += (dx / d) * 140;
          target.vy += (dy / d) * 140;
        }
        sound.ribbit();
        break;
      }

      case 'giant': {
        // Big shockwave club slam
        this.screenShake = Math.max(this.screenShake, 6);
        this.spawnRing(target.x, target.y, '#A16207', 62);
        sound.boom();
        const hits = this.queryNearbyUnits(target.x, target.y, 68);
        for (const h of hits) {
          if (!this.isEnemy(u, h)) continue;
          if (Math.hypot(h.x - target.x, h.y - target.y) <= 68) {
            this.applyDamage(h, u.damage, u, 'melee');
            const ang = Math.atan2(h.y - u.y, h.x - u.x);
            h.vx += Math.cos(ang) * 240;
            h.vy += Math.sin(ang) * 240;
          }
        }
        break;
      }

      case 'gorilla': {
        this.screenShake = Math.max(this.screenShake, 3);
        this.spawnRing(target.x, target.y, '#52525B', 42);
        sound.melee();
        const hits = this.queryNearbyUnits(target.x, target.y, 46);
        for (const h of hits) {
          if (!this.isEnemy(u, h)) continue;
          if (Math.hypot(h.x - target.x, h.y - target.y) <= 46) {
            this.applyDamage(h, u.damage, u, 'melee');
            const ang = Math.atan2(h.y - u.y, h.x - u.x);
            h.vx += Math.cos(ang) * 190;
            h.vy += Math.sin(ang) * 190;
          }
        }
        break;
      }

      case 'civilian':
        break;

      case 'tank':
        this.fireProjectile(u, target, 'shell', u.damage, 370, '#F97316', 14, 72);
        this.spawnBurst(u.x + u.facing * 24, u.y - 12, '#CBD5E1', 6);
        this.screenShake = Math.max(this.screenShake, 4);
        sound.boom();
        break;

      case 'saitama': {
        // Đấm thường (Normal Punch) — instant KO punch + massive knockback!
        this.screenShake = Math.max(this.screenShake, 6);
        this.spawnRing(target.x, target.y, '#FACC15', 56);
        this.spawnBurst(target.x, target.y, '#FDE047', 10);
        this.spawnText(target.x, target.y - 16, 'ĐẤM THƯỜNG!', '#CA8A04', 0.9);
        sound.boom();
        const hits = this.queryNearbyUnits(target.x, target.y, 52);
        for (const h of hits) {
          if (!this.isEnemy(u, h)) continue;
          if (Math.hypot(h.x - target.x, h.y - target.y) <= 52) {
            this.applyDamage(h, u.damage, u, 'punch');
            const ang = Math.atan2(h.y - u.y, h.x - u.x);
            h.vx += Math.cos(ang) * 420;
            h.vy += Math.sin(ang) * 420;
          }
        }
        break;
      }

      case 'kong': {
        this.screenShake = Math.max(this.screenShake, 8);
        this.spawnRing(target.x, target.y, '#52525B', 76);
        sound.boom();
        const hits = this.queryNearbyUnits(target.x, target.y, 78);
        for (const h of hits) {
          if (!this.isEnemy(u, h)) continue;
          if (Math.hypot(h.x - target.x, h.y - target.y) <= 78) {
            this.applyDamage(h, u.damage, u, 'melee');
            const ang = Math.atan2(h.y - u.y, h.x - u.x);
            h.vx += Math.cos(ang) * 290;
            h.vy += Math.sin(ang) * 290;
          }
        }
        break;
      }

      case 'godzilla': {
        const ang = Math.atan2(target.y - u.y, target.x - u.x);
        this.projectiles.push({
          id: this.nextId++,
          kind: 'atomic',
          team: u.team,
          ownerKind: u.kind,
          ownerId: u.id,
          x: u.x + u.facing * 22,
          y: u.y - 20,
          startX: u.x,
          startY: u.y - 20,
          targetX: target.x,
          targetY: target.y,
          vx: Math.cos(ang) * 520,
          vy: Math.sin(ang) * 520,
          speed: 520,
          damage: u.damage * 0.75,
          radius: 17,
          life: 0.78,
          maxLife: 0.78,
          arcHeight: 0,
          color: '#38BDF8',
          rotation: ang,
          piercing: true,
          hitIds: new Set<number>(),
        });
        sound.fire();
        break;
      }

      case 'reaper': {
        // Wide soul-siphoning scythe sweep hitting all nearby enemies
        this.spawnRing(u.x, u.y, '#A855F7', 74);
        sound.melee();
        const hits = this.queryNearbyUnits(u.x, u.y, 76);
        let hitCount = 0;
        for (const h of hits) {
          if (!this.isEnemy(u, h)) continue;
          if (Math.hypot(h.x - u.x, h.y - u.y) <= 76) {
            this.applyDamage(h, u.damage, u, 'melee');
            hitCount++;
          }
        }
        if (hitCount > 0 && u.alive) {
          u.hp = Math.min(u.maxHp, u.hp + Math.min(55, hitCount * 16));
        }
        break;
      }

      case 'overlord': {
        const isFrogWave = Math.random() < 0.45 && target.kind !== 'frog' && !this.isBoss(target.kind);
        this.fireProjectile(u, target, 'magic', u.damage, 325, isFrogWave ? '#4ADE80' : '#F59E0B', 14, 0, isFrogWave);
        sound.magic();
        break;
      }

      case 'golem': {
        this.screenShake = Math.max(this.screenShake, 7);
        this.spawnRing(target.x, target.y, '#78716C', 66);
        sound.boom();
        const hits = this.queryNearbyUnits(target.x, target.y, 66);
        for (const h of hits) {
          if (!this.isEnemy(u, h)) continue;
          if (Math.hypot(h.x - target.x, h.y - target.y) <= 66) {
            this.applyDamage(h, u.damage, u, 'melee');
            const ang = Math.atan2(h.y - u.y, h.x - u.x);
            h.vx += Math.cos(ang) * 260;
            h.vy += Math.sin(ang) * 260;
          }
        }
        break;
      }

      case 'laserbot':
        this.fireProjectile(u, target, 'laser', u.damage, 620, '#EF4444', 0);
        sound.shoot();
        break;

      case 'plasma':
        this.fireProjectile(u, target, 'plasma', u.damage, 340, '#38BDF8', 0, 40);
        sound.magic();
        break;

      case 'mech':
        this.fireProjectile(u, target, 'bullet', u.damage, 510, '#F97316', 0);
        sound.shoot();
        break;

      case 'ufo':
        this.fireProjectile(u, target, 'beam', u.damage, 420, '#34D399', 0);
        sound.magic();
        break;

      case 'drone':
        this.explode(u.x, u.y, 76, u.damage, u.team);
        u.alive = false;
        break;

      case 'alien':
        this.fireProjectile(u, target, 'freeze', u.damage, 350, '#38BDF8', 0);
        sound.magic();
        break;

      case 'clown': {
        const colors = ['#EF4444', '#FACC15', '#EC4899', '#38BDF8'];
        this.fireProjectile(
          u,
          target,
          'balloon',
          u.damage,
          225,
          colors[Math.floor(Math.random() * colors.length)],
          44,
          56
        );
        sound.pop();
        break;
      }

      case 'doraemon': {
        // Hilarious mouse phobia!
        if (target.kind === 'rat' && u.specialTimer <= 0) {
          u.specialTimer = 2.4;
          u.seriousWindup = 0.65;
          this.spawnText(u.x, u.y - 28, 'CHUỘT!!', '#EF4444', 1.08);
        }
        const ang = Math.atan2(target.y - u.y, target.x - u.x);
        // Skill 2: Small Light (Đèn pin thu nhỏ) beam every few seconds!
        if (u.specialTimer <= 0 && dist < 210 && !this.isBoss(target.kind)) {
          u.specialTimer = 3.8;
          this.worldFx.push({
            kind: 'small_light',
            x: u.x + Math.cos(ang) * 14,
            y: u.y + Math.sin(ang) * 14,
            angle: ang,
            radius: 155,
            life: 0.42,
            maxLife: 0.42,
            color: '#C084FC',
          });
          this.spawnText(u.x, u.y - 26, 'ĐÈN THU NHỎ!', '#9333EA', 0.92);
          sound.magic();
          const candidates = this.queryNearbyUnits(target.x, target.y, 92);
          for (const v of candidates) {
            if (!v.alive || !this.isEnemy(u, v) || this.isBoss(v.kind)) continue;
            v.shrinkTimer = 4.6;
            v.scale = 0.6;
            this.spawnBurst(v.x, v.y, '#E879F9', 6);
          }
          break;
        }
        // Skill 1: Piercing cyan Air Cannon (Đại bác khí nén)!
        this.projectiles.push({
          id: this.nextId++,
          kind: 'air_cannon',
          team: u.team,
          ownerKind: u.kind,
          ownerId: u.id,
          x: u.x + Math.cos(ang) * 18,
          y: u.y + Math.sin(ang) * 18,
          startX: u.x,
          startY: u.y,
          targetX: u.x + Math.cos(ang) * 280,
          targetY: u.y + Math.sin(ang) * 280,
          vx: Math.cos(ang) * 415,
          vy: Math.sin(ang) * 415,
          speed: 415,
          damage: u.damage,
          radius: target.kind === 'rat' ? 24 : 19,
          life: 0.72,
          maxLife: 0.72,
          arcHeight: 0,
          color: '#38BDF8',
          rotation: ang,
          piercing: true,
          hitIds: new Set<number>(),
        });
        this.spawnRing(u.x + Math.cos(ang) * 18, u.y + Math.sin(ang) * 18, '#7DD3FC', 42);
        sound.boom();
        break;
      }

      case 'nobita': {
        // Skill 2: Rapid 3-shot sharpshooter fan volley!
        if (u.specialTimer <= 0) {
          u.specialTimer = 3.2;
          u.seriousWindup = 0.35;
          const baseAng = Math.atan2(target.y - u.y, target.x - u.x);
          for (const offset of [-0.14, 0, 0.14]) {
            const a = baseAng + offset;
            this.projectiles.push({
              id: this.nextId++,
              kind: 'sniper',
              team: u.team,
              ownerKind: u.kind,
              ownerId: u.id,
              x: u.x + u.facing * 12,
              y: u.y - 3,
              startX: u.x,
              startY: u.y - 3,
              targetX: u.x + Math.cos(a) * 330,
              targetY: u.y + Math.sin(a) * 330,
              vx: Math.cos(a) * 690,
              vy: Math.sin(a) * 690,
              speed: 690,
              damage: u.damage * 0.78,
              radius: 4.5,
              life: 0.52,
              maxLife: 0.52,
              arcHeight: 0,
              color: '#FACC15',
              rotation: a,
            });
          }
          this.spawnText(u.x, u.y - 24, 'LIÊN THANH!', '#CA8A04', 0.9);
          sound.sniper();
        } else {
          this.fireProjectile(u, target, 'sniper', u.damage, 710, '#FACC15', 0);
          sound.shoot();
        }
        this.spawnBurst(u.x + u.facing * 18, u.y - 4, '#FEF08A', 5);
        break;
      }

      case 'shizuka': {
        // Skill 2: Violin healing & cleanse melody wave!
        if (u.specialTimer <= 0) {
          u.specialTimer = 3.5;
          u.seriousWindup = 0.45;
          this.worldFx.push({
            kind: 'violin_wave',
            x: u.x,
            y: u.y,
            angle: 0,
            radius: 155,
            life: 0.65,
            maxLife: 0.65,
            color: '#F472B6',
          });
          this.spawnText(u.x, u.y - 24, 'VIOLIN!', '#DB2777', 0.92);
          const allies = this.queryNearbyUnits(u.x, u.y, 165);
          for (const a of allies) {
            if (!a.alive) continue;
            const isAlly = this.teamMode ? a.team === u.team : this.sameFaction(u.kind, a.kind);
            if (isAlly) {
              a.hp = Math.min(a.maxHp, a.hp + 38);
              a.poisonTimer = 0;
              a.burnTimer = 0;
              a.freezeTimer = 0;
              this.spawnDust(a.x, a.y - 12, '#FBCFE8', 4);
            }
          }
          sound.magic();
          break;
        }
        // Skill 3: Slowing pink soap bubbles burst!
        if ((u.gadgetTimer ?? 0) <= 0) {
          u.gadgetTimer = 2.8;
          const baseAng = Math.atan2(target.y - u.y, target.x - u.x);
          for (const offset of [-0.22, 0, 0.22]) {
            const a = baseAng + offset;
            this.projectiles.push({
              id: this.nextId++,
              kind: 'bubble',
              team: u.team,
              ownerKind: u.kind,
              ownerId: u.id,
              x: u.x + Math.cos(a) * 14,
              y: u.y + Math.sin(a) * 14,
              startX: u.x,
              startY: u.y,
              targetX: u.x + Math.cos(a) * 240,
              targetY: u.y + Math.sin(a) * 240,
              vx: Math.cos(a) * 225,
              vy: Math.sin(a) * 225,
              speed: 225,
              damage: u.damage * 0.85,
              radius: 9,
              life: 1.15,
              maxLife: 1.15,
              arcHeight: 10,
              color: '#F472B6',
              rotation: 0,
            });
          }
          sound.pop();
          break;
        }
        // Skill 1: Sparkling healing music note
        this.fireProjectile(u, target, 'note', u.damage, 320, '#F472B6', 8);
        const allies = this.queryNearbyUnits(u.x, u.y, 130);
        for (const a of allies) {
          if (!a.alive || a.hp >= a.maxHp) continue;
          const isAlly = this.teamMode ? a.team === u.team : this.sameFaction(u.kind, a.kind);
          if (isAlly) {
            a.hp = Math.min(a.maxHp, a.hp + 12);
            this.spawnDust(a.x, a.y - 10, '#F9A8D4', 2);
          }
        }
        sound.magic();
        break;
      }

      case 'jaian': {
        sound.melee();
        this.applyDamage(target, u.damage, u, 'melee');
        this.spawnBurst(target.x, target.y, '#FB923C', 5);
        if (u.specialTimer <= 0) {
          u.specialTimer = 3.0;
          u.seriousWindup = 0.42;
          this.screenShake = Math.max(this.screenShake, 8);
          this.spawnRing(u.x, u.y, '#EF4444', 112);
          this.spawnRing(u.x, u.y, '#FDE047', 86);
          this.spawnText(u.x, u.y - 28, 'BÔÔÔÔÔ!!', '#DC2626', 1.12);
          sound.boom();
          const victims = this.queryNearbyUnits(u.x, u.y, 112);
          for (const v of victims) {
            if (!v.alive || !this.isEnemy(u, v)) continue;
            this.applyDamage(v, 32, u, 'magic');
            if (!this.isBoss(v.kind)) {
              v.fearTimer = 1.25;
              const ang = Math.atan2(v.y - u.y, v.x - u.x);
              v.vx += Math.cos(ang) * 255;
              v.vy += Math.sin(ang) * 255;
            }
          }
        }
        break;
      }

      case 'suneo': {
        // Skill 2: 3-plane crimson RC air-raid squadron!
        if (u.specialTimer <= 0) {
          u.specialTimer = 3.3;
          const baseAng = Math.atan2(target.y - u.y, target.x - u.x);
          for (const offset of [-0.24, 0, 0.24]) {
            const a = baseAng + offset;
            this.projectiles.push({
              id: this.nextId++,
              kind: 'rc_plane',
              team: u.team,
              ownerKind: u.kind,
              ownerId: u.id,
              x: u.x + Math.cos(a) * 14,
              y: u.y + Math.sin(a) * 14,
              startX: u.x,
              startY: u.y,
              targetX: u.x + Math.cos(a) * 290,
              targetY: u.y + Math.sin(a) * 290,
              vx: Math.cos(a) * 430,
              vy: Math.sin(a) * 430,
              speed: 430,
              damage: u.damage * 0.9,
              radius: 7,
              life: 0.72,
              maxLife: 0.72,
              arcHeight: 16,
              color: '#EF4444',
              rotation: a,
              aoeRadius: 34,
            });
          }
          this.spawnText(u.x, u.y - 24, 'PHI ĐỘI RC!', '#DC2626', 0.92);
          sound.shoot();
        } else {
          this.fireProjectile(u, target, 'rc_plane', u.damage, 425, '#EF4444', 14);
          sound.shoot();
        }
        break;
      }

      case 'dorami': {
        // Skill 3: Rainbow 5-star meteor barrage!
        if ((u.gadgetTimer ?? 0) <= 0) {
          u.gadgetTimer = 3.8;
          u.seriousWindup = 0.4;
          const starColors = ['#FDE047', '#F472B6', '#38BDF8', '#4ADE80', '#FB923C'];
          for (let k = 0; k < 5; k++) {
            const sx = target.x + (k - 2) * 26;
            const sy = target.y + (Math.random() - 0.5) * 28;
            this.projectiles.push({
              id: this.nextId++,
              kind: 'star_burst',
              team: u.team,
              ownerKind: u.kind,
              ownerId: u.id,
              x: sx + 35,
              y: sy - 165,
              startX: sx + 35,
              startY: sy - 165,
              targetX: sx,
              targetY: sy,
              vx: 0,
              vy: 0,
              speed: 0,
              damage: 32,
              radius: 9,
              life: 0.34 + k * 0.06,
              maxLife: 0.34 + k * 0.06,
              arcHeight: 0,
              color: starColors[k],
              rotation: 0,
              aoeRadius: 44,
            });
          }
          this.spawnText(u.x, u.y - 28, 'MƯA SAO!', '#CA8A04', 0.96);
          sound.magic();
        } else {
          this.fireProjectile(u, target, 'star_burst', u.damage, 360, '#FACC15', 10);
          sound.magic();
        }
        // Skill 2: Golden Melonpan area heal pulse!
        if (u.specialTimer <= 0) {
          u.specialTimer = 2.4;
          this.spawnRing(u.x, u.y, '#FDE047', 128);
          this.spawnText(u.x, u.y - 16, '+HỒI MÁU', '#EAB308', 0.8);
          const allies = this.queryNearbyUnits(u.x, u.y, 165);
          for (const a of allies) {
            if (!a.alive || a.hp >= a.maxHp) continue;
            const isAlly = this.teamMode ? a.team === u.team : this.sameFaction(u.kind, a.kind);
            if (isAlly) {
              a.hp = Math.min(a.maxHp, a.hp + 28);
              this.spawnDust(a.x, a.y - 12, '#FEF08A', 4);
            }
          }
        }
        break;
      }

      default: {
        // Standard & special melee strikes
        sound.melee();
        if (u.kind === 'werewolf' && u.hp < u.maxHp * 0.5) {
          u.attackTimer *= 0.55;
        }
        this.applyDamage(target, u.damage, u, 'melee');
        if ((u.kind === 'snake' || u.kind === 'mummy') && target.alive) {
          target.poisonTimer = 3.2;
          target.poisonTick = 0.5;
        }
        if (u.kind === 'vampire' && u.alive) {
          u.hp = Math.min(u.maxHp, u.hp + Math.round(u.damage * 0.55));
          this.spawnDust(u.x, u.y - 6, '#EF4444', 2);
        }
        if (u.kind === 'ghost' && target.alive && !this.isBoss(target.kind) && target.kind !== 'tank') {
          target.fearTimer = 1.1;
          this.spawnText(target.x, target.y - 14, 'SỢ!', '#64748B', 0.8);
        }
        if ((u.kind === 'cavalry' || u.kind === 'boar') && target.alive && u.chargeCooldown <= 0) {
          u.chargeCooldown = 2.6;
          const ang = Math.atan2(target.y - u.y, target.x - u.x);
          target.vx += Math.cos(ang) * 260;
          target.vy += Math.sin(ang) * 260;
          this.spawnBurst(target.x, target.y, '#FDE68A', 6);
        }
        break;
      }
    }
  }

  private unleashSeriousPunch(u: Unit): void {
    const ang = Math.atan2(u.seriousTargetY - u.y, u.seriousTargetX - u.x);
    u.facing = Math.cos(ang) >= 0 ? 1 : -1;
    u.lungeTimer = 0.25;
    this.screenShake = Math.max(this.screenShake, 18);
    sound.boom();
    this.spawnRing(u.x + Math.cos(ang) * 24, u.y + Math.sin(ang) * 24, '#FACC15', 110);
    this.spawnBurst(u.x + Math.cos(ang) * 24, u.y + Math.sin(ang) * 24, '#FFFFFF', 18);
    this.projectiles.push({
      id: this.nextId++,
      kind: 'serious_wave',
      team: u.team,
      ownerKind: u.kind,
      ownerId: u.id,
      x: u.x + Math.cos(ang) * 22,
      y: u.y + Math.sin(ang) * 22,
      startX: u.x,
      startY: u.y,
      targetX: u.x + Math.cos(ang) * 700,
      targetY: u.y + Math.sin(ang) * 700,
      vx: Math.cos(ang) * 760,
      vy: Math.sin(ang) * 760,
      speed: 760,
      damage: 420,
      radius: 44,
      life: 1.05,
      maxLife: 1.05,
      arcHeight: 0,
      color: '#FDE047',
      rotation: ang,
      piercing: true,
      hitIds: new Set<number>(),
    });
  }

  private fireProjectile(
    owner: Unit,
    target: Unit,
    kind: Projectile['kind'],
    damage: number,
    speed: number,
    color: string,
    arcHeight: number,
    aoeRadius = 0,
    polymorph = false
  ): void {
    const dx = target.x - owner.x;
    const dy = target.y - owner.y;
    const dist = Math.hypot(dx, dy) || 1;
    const maxLife = Math.max(0.18, dist / speed);
    this.projectiles.push({
      id: this.nextId++,
      kind,
      team: owner.team,
      ownerKind: owner.kind,
      ownerId: owner.id,
      x: owner.x + owner.facing * 8,
      y: owner.y - 3,
      startX: owner.x + owner.facing * 8,
      startY: owner.y - 3,
      targetX: target.x,
      targetY: target.y,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      speed,
      damage,
      radius: kind === 'grenade' ? 5.5 : kind === 'magic' ? 6 : 4,
      life: maxLife,
      maxLife,
      arcHeight,
      color,
      rotation: Math.atan2(dy, dx),
      aoeRadius,
      polymorph,
    });
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;

      if (p.kind === 'tongue') {
        if (p.life <= 0) this.projectiles.splice(i, 1);
        continue;
      }

      if (
        p.kind === 'grenade' ||
        p.kind === 'arrow' ||
        p.kind === 'boulder' ||
        p.kind === 'missile' ||
        p.kind === 'balloon' ||
        p.kind === 'meteor' ||
        p.kind === 'mini_bomb' ||
        p.kind === 'dorayaki' ||
        (p.kind === 'star_burst' && p.speed === 0)
      ) {
        const progress = 1 - Math.max(0, p.life / p.maxLife);
        p.x = p.startX + (p.targetX - p.startX) * progress;
        p.y = p.startY + (p.targetY - p.startY) * progress;
        p.rotation += dt * (p.kind === 'grenade' || p.kind === 'boulder' || p.kind === 'star_burst' || p.kind === 'dorayaki' ? 9 : 0);
        if (p.kind === 'meteor' && Math.random() < 0.7 && this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 40,
            vy: -30 - Math.random() * 40,
            size: 6 + Math.random() * 5,
            color: Math.random() > 0.4 ? '#F97316' : '#FDE047',
            alpha: 0.9,
            life: 0.25,
            maxLife: 0.25,
            gravity: 0,
          });
        }
        if (p.life <= 0) {
          if (p.kind === 'arrow') {
            this.checkPointImpact(p, 18);
          } else if (p.kind === 'dorayaki') {
            const allies = this.queryNearbyUnits(p.x, p.y, 48);
            for (const a of allies) {
              if (!a.alive) continue;
              const isAlly = this.teamMode ? a.team === p.team : this.sameFaction(a.kind, p.ownerKind);
              if (isAlly) {
                a.hp = Math.min(a.maxHp, a.hp + 72);
                this.spawnBurst(a.x, a.y - 8, '#FDE047', 6);
                this.spawnText(a.x, a.y - 18, '+BÁNH RÁN!', '#D97706', 0.85);
              }
            }
          } else if (p.kind === 'star_burst') {
            this.spawnBurst(p.x, p.y, p.color, 9);
            this.spawnRing(p.x, p.y, p.color, p.aoeRadius || 42);
            const hits = this.queryNearbyUnits(p.x, p.y, p.aoeRadius || 42);
            for (const u of hits) {
              if (!u.alive) continue;
              if (this.teamMode && u.team === p.team) continue;
              if (!this.teamMode && this.sameFaction(u.kind, p.ownerKind)) continue;
              if (Math.hypot(u.x - p.x, u.y - p.y) <= (p.aoeRadius || 42)) {
                this.applyDamage(u, p.damage, null, 'magic');
              }
            }
          } else {
            this.explode(p.x, p.y, p.aoeRadius || 60, p.damage, p.team);
          }
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'shuriken') p.rotation += dt * 22;

      if (p.kind === 'serious_wave' || p.kind === 'atomic' || p.kind === 'air_cannon') {
        if (Math.random() < 0.8 && this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: p.x + (Math.random() - 0.5) * 28,
            y: p.y + (Math.random() - 0.5) * 28,
            vx: -p.vx * 0.12,
            vy: -p.vy * 0.12,
            size: p.kind === 'serious_wave' ? 9 : 6,
            color: p.kind === 'serious_wave' ? '#FFFFFF' : p.kind === 'air_cannon' ? '#BAE6FD' : '#38BDF8',
            alpha: 0.7,
            life: 0.22,
            maxLife: 0.22,
            gravity: 0,
          });
        }
        const nearby = this.queryNearbyUnits(p.x, p.y, p.radius + 26);
        for (const u of nearby) {
          if (!u.alive || u.id === p.ownerId) continue;
          if (this.teamMode && u.team === p.team) continue;
          if (!this.teamMode && this.sameFaction(u.kind, p.ownerKind)) continue;
          if (p.hitIds && p.hitIds.has(u.id)) continue;
          if (Math.hypot(u.x - p.x, u.y - p.y) <= u.radius + p.radius) {
            p.hitIds?.add(u.id);
            this.applyDamage(u, p.damage, null, p.kind);
            if (p.kind === 'serious_wave') {
              const ang = p.rotation;
              u.vx += Math.cos(ang) * 580;
              u.vy += Math.sin(ang) * 580;
            } else if (p.kind === 'air_cannon' && !this.isBoss(u.kind)) {
              const ang = p.rotation;
              u.vx += Math.cos(ang) * 320;
              u.vy += Math.sin(ang) * 320;
            }
          }
        }
        // Serious Punch shatters walls & detonates barrels on contact!
        const nearT = this.queryNearbyTerrain(p.x, p.y, p.radius + 10);
        for (const t of nearT) {
          if (!t.alive) continue;
          if (t.kind === 'wall' || t.kind === 'barrel' || t.kind === 'tree') {
            if (Math.hypot(t.x - p.x, t.y - p.y) < t.radius + p.radius) {
              this.damageTerrain(t, p.kind === 'serious_wave' ? 300 : p.kind === 'air_cannon' ? 28 : 18);
            }
          }
        }
        if (p.life <= 0) this.projectiles.splice(i, 1);
        continue;
      }

      if (p.kind === 'fire') {
        if (Math.random() < 0.5 && this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 30,
            vy: -20 - Math.random() * 25,
            size: 5 + Math.random() * 4,
            color: Math.random() > 0.4 ? '#F97316' : '#FDE047',
            alpha: 0.85,
            life: 0.25,
            maxLife: 0.25,
            gravity: 0,
          });
        }
        this.checkFireImpact(p);
        if (p.life <= 0) this.projectiles.splice(i, 1);
        continue;
      }

      // Check solid wall & barrel collision
      const hitTerrain = this.queryNearbyTerrain(p.x, p.y, 24);
      let blocked = false;
      for (const t of hitTerrain) {
        if (!t.alive) continue;
        if (t.kind === 'wall' || t.kind === 'barrel') {
          if (Math.hypot(p.x - t.x, p.y - t.y) < t.radius + p.radius) {
            if (p.kind === 'shell' || p.kind === 'plasma') {
              this.explode(p.x, p.y, p.aoeRadius || 48, p.damage, p.team);
            } else {
              this.damageTerrain(t, p.damage);
              this.spawnBurst(p.x, p.y, t.kind === 'wall' ? '#CBD5E1' : '#F97316', 4);
            }
            blocked = true;
            break;
          }
        }
      }
      if (blocked) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check unit hit
      if (this.checkPointImpact(p, 14) || p.life <= -0.18 || p.x < -30 || p.x > this.width + 30 || p.y < -30 || p.y > this.height + 30) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  private checkFireImpact(p: Projectile): void {
    const nearby = this.queryNearbyUnits(p.x, p.y, 26);
    for (const u of nearby) {
      if (!u.alive || u.id === p.ownerId) continue;
      if (this.teamMode && u.team === p.team) continue;
      if (!this.teamMode && this.sameFaction(u.kind, p.ownerKind)) continue;
      if (Math.hypot(u.x - p.x, u.y - p.y) <= u.radius + p.radius + 4) {
        this.applyDamage(u, p.damage, null, 'fire');
        u.burnTimer = 2.4;
        u.burnTick = 0.4;
      }
    }
    const nearT = this.queryNearbyTerrain(p.x, p.y, 24);
    for (const t of nearT) {
      if (t.alive && t.kind === 'barrel' && Math.hypot(t.x - p.x, t.y - p.y) < t.radius + 10) {
        this.damageTerrain(t, 12);
      }
    }
  }

  private checkPointImpact(p: Projectile, pad: number): boolean {
    const nearby = this.queryNearbyUnits(p.x, p.y, 28 + pad);
    for (const u of nearby) {
      if (!u.alive || u.id === p.ownerId) continue;
      if (this.teamMode && u.team === p.team) continue;
      if (!this.teamMode && this.sameFaction(u.kind, p.ownerKind)) continue;
      if (Math.hypot(u.x - p.x, u.y - p.y) <= u.radius + p.radius + 3) {
        // Mage / Overlord polymorph turns target into a Frog (ALL Bosses immune!)
        if (p.polymorph && u.kind !== 'frog' && !this.isBoss(u.kind)) {
          this.polymorphToFrog(u);
          return true;
        }
        if (p.kind === 'shell' || p.kind === 'plasma') {
          this.explode(p.x, p.y, p.aoeRadius || 48, p.damage, p.team);
          return true;
        }
        // Saber deflects enemy lasers & bullets!
        if (
          u.kind === 'saber' &&
          (p.kind === 'bullet' || p.kind === 'laser' || p.kind === 'arrow') &&
          Math.random() < 0.65
        ) {
          this.spawnBurst(p.x, p.y, '#22D3EE', 5);
          this.spawnText(u.x, u.y - 16, 'CHẶN!', '#06B6D4', 0.78);
          return true;
        }
        // Alien freeze ray & Shizuka bubble slow non-boss targets!
        if ((p.kind === 'freeze' || p.kind === 'bubble') && !this.isBoss(u.kind)) {
          u.freezeTimer = p.kind === 'bubble' ? 1.5 : 2.6;
          if (p.kind === 'bubble') {
            const ang = Math.atan2(u.y - p.startY, u.x - p.startX);
            u.vx += Math.cos(ang) * 165;
            u.vy += Math.sin(ang) * 165;
            this.spawnBurst(p.x, p.y, '#F9A8D4', 6);
          }
        }
        // Suneo RC planes pop with small spark AoE!
        if (p.kind === 'rc_plane' && p.aoeRadius) {
          this.spawnRing(p.x, p.y, '#FB923C', p.aoeRadius);
          this.spawnBurst(p.x, p.y, '#FDE047', 6);
        }
        // Roman shield halves frontal projectile damage!
        let dmg = p.damage;
        if (u.kind === 'roman' && (p.kind === 'bullet' || p.kind === 'arrow' || p.kind === 'shuriken')) {
          const hitFromFront = (u.facing > 0 && p.vx < 0) || (u.facing < 0 && p.vx > 0);
          if (hitFromFront) {
            dmg *= 0.42;
            u.hasBlockedRecently = 0.25;
            this.spawnBurst(p.x, p.y, '#FDE047', 4);
          }
        }
        this.applyDamage(u, dmg, null, p.kind);
        return true;
      }
    }
    return false;
  }

  private polymorphToFrog(u: Unit): void {
    const origScale = u.kind === 'giant' || u.kind === 'dragon' ? 1.65 : u.kind === 'rat' ? 0.8 : 1.05;
    u.originalKind = u.kind;
    u.kind = 'frog';
    u.radius = CATALOG_MAP.frog.radius * origScale;
    u.scale = origScale;
    u.maxHp = Math.round(CATALOG_MAP.frog.hp! * origScale);
    u.hp = Math.min(u.hp, u.maxHp);
    u.speed = CATALOG_MAP.frog.speed!;
    u.damage = CATALOG_MAP.frog.damage!;
    u.range = CATALOG_MAP.frog.range!;
    u.cooldown = CATALOG_MAP.frog.cooldown!;
    u.polyPop = 1.25;
    sound.ribbit();
    this.spawnBurst(u.x, u.y, '#4ADE80', 12);
    this.spawnBurst(u.x, u.y, '#A855F7', 8);
    this.spawnText(u.x, u.y - u.radius - 10, 'ỘP!', '#16A34A', 1.1);
  }

  private damageTerrain(t: TerrainItem, amount: number): void {
    if (!t.alive || t.kind === 'water' || t.kind === 'ice' || t.kind === 'banana') return;
    const prevHpRatio = t.hp / t.maxHp;
    t.hp -= amount;
    if (t.kind === 'wall') {
      const nextRatio = t.hp / t.maxHp;
      if ((prevHpRatio >= 0.7 && nextRatio < 0.7) || (prevHpRatio >= 0.5 && nextRatio < 0.5)) {
        this.wallsVersion++;
      }
    }
    if (t.hp <= 0) {
      t.alive = false;
      if (t.kind === 'barrel') {
        this.explode(t.x, t.y, 92, 95, 'free');
      } else if (t.kind === 'mine') {
        this.explode(t.x, t.y, 82, 85, 'free');
      } else if (t.kind === 'wall') {
        this.wallsDirty = true;
        this.wallsVersion++;
        this.spawnBurst(t.x, t.y, '#94A3B8', 10);
      } else if (t.kind === 'tree') {
        this.spawnBurst(t.x, t.y, '#22C55E', 10);
      }
    }
  }

  private explode(x: number, y: number, radius: number, damage: number, sourceTeam: TeamId): void {
    sound.boom();
    this.screenShake = Math.max(this.screenShake, 9);
    this.spawnRing(x, y, '#F97316', radius);
    this.spawnBurst(x, y, '#F97316', 16);
    this.spawnBurst(x, y, '#FDE047', 10);
    this.spawnBurst(x, y, '#334155', 8);

    this.decals.push({
      x,
      y,
      radius: radius * 0.45,
      kind: 'scorch',
      color: '#1E293B',
      alpha: 0.22,
    });
    if (this.decals.length > 70) this.decals.shift();

    // Damage units in radius
    const hits = this.queryNearbyUnits(x, y, radius + 16);
    for (const u of hits) {
      if (!u.alive) continue;
      // Grenades don't obliterate own team as hard
      const d = Math.hypot(u.x - x, u.y - y);
      if (d <= radius) {
        const falloff = 1 - (d / radius) * 0.55;
        const friendlyFactor = this.teamMode && sourceTeam !== 'free' && u.team === sourceTeam ? 0.15 : 1;
        this.applyDamage(u, damage * falloff * friendlyFactor, null, 'explosion');
        const ang = Math.atan2(u.y - y, u.x - x);
        const knockResist = this.isBoss(u.kind) ? 0.18 : 1;
        const knock = 290 * falloff * knockResist;
        u.vx += Math.cos(ang) * knock;
        u.vy += Math.sin(ang) * knock;
      }
    }

    // Chain-detonate barrels, mines, and damage walls!
    const nearT = this.queryNearbyTerrain(x, y, radius + 10);
    for (const t of nearT) {
      if (!t.alive) continue;
      const d = Math.hypot(t.x - x, t.y - y);
      if (d <= radius) {
        if (t.kind === 'barrel' || t.kind === 'mine') {
          t.hp = 0;
          t.alive = false;
          this.pendingExplosions.push({
            x: t.x,
            y: t.y,
            radius: t.kind === 'barrel' ? 88 : 78,
            damage: 85,
            team: 'free',
            delay: 0.095,
          });
        } else if (t.kind === 'wall' || t.kind === 'tree') {
          this.damageTerrain(t, damage * 0.85);
        }
      }
    }
  }

  private applyDamage(
    target: Unit,
    amount: number,
    attacker: Unit | null,
    _type: string
  ): void {
    if (!target.alive) return;
    let finalDmg = amount;
    // All Bosses have innate raid-boss resilience against non-bosses (Saitama ignores armor!)
    if (this.isBoss(target.kind) && (!attacker || attacker.kind !== 'saitama')) {
      finalDmg *= target.kind === 'saitama' ? 0.45 : target.kind === 'golem' ? 0.65 : 0.78;
    }
    if (attacker?.shrinkTimer && attacker.shrinkTimer > 0) {
      finalDmg *= 0.6;
    }
    target.hp -= finalDmg;
    target.hitFlash = 0.09;

    if (target.hp <= 0) {
      target.alive = false;
      this.handleDeath(target, attacker);
    }
  }

  private handleDeath(victim: Unit, attacker: Unit | null): void {
    const baseColor =
      victim.kind === 'slime'
        ? '#22D3EE'
        : victim.kind === 'skeleton'
        ? '#E7E5E4'
        : victim.kind === 'zombie'
        ? '#84CC16'
        : victim.team === 'red'
        ? '#EF4444'
        : victim.team === 'blue'
        ? '#3B82F6'
        : CATALOG_MAP[victim.kind].color;

    this.spawnBurst(victim.x, victim.y, baseColor, 9);

    this.decals.push({
      x: victim.x,
      y: victim.y,
      radius: victim.radius * 0.72,
      kind: victim.kind === 'slime' ? 'slime' : 'splat',
      color: baseColor,
      alpha: victim.kind === 'slime' ? 0.34 : 0.14,
    });
    if (this.decals.length > 70) this.decals.shift();

    // Save corpse for Necromancer
    this.corpses.push({
      x: victim.x,
      y: victim.y,
      kind: victim.kind,
      team: victim.team,
      timer: 10,
      raised: false,
    });
    if (this.corpses.length > 40) this.corpses.shift();

    // Slime splits into 2 mini slimes!
    if (victim.kind === 'slime' && !victim.isMiniSlime && this.units.length < MAX_UNITS - 2) {
      this.spawnUnit('slime', victim.team, victim.x - 10, victim.y, 0, { isMiniSlime: true });
      this.spawnUnit('slime', victim.team, victim.x + 10, victim.y, 0, { isMiniSlime: true });
      this.spawnText(victim.x, victim.y - 12, 'TÁCH!', '#0891B2', 0.85);
    }

    // Zombie infects slain enemy (Bosses are immune!)
    if (
      attacker &&
      attacker.kind === 'zombie' &&
      !this.isBoss(victim.kind) &&
      victim.kind !== 'zombie' &&
      victim.kind !== 'skeleton' &&
      victim.kind !== 'dragon' &&
      victim.kind !== 'slime' &&
      this.units.length < MAX_UNITS
    ) {
      this.spawnUnit('zombie', attacker.team, victim.x, victim.y, 0);
      this.spawnText(victim.x, victim.y - 14, 'NHIỄM!', '#65A30D', 0.9);
    }
  }

  private pushParticle(p: Particle): void {
    if (this.particles.length >= MAX_PARTICLES) {
      this.particles.shift();
    }
    this.particles.push(p);
  }

  private spawnDust(x: number, y: number, color: string, count: number): void {
    const room = MAX_PARTICLES - this.particles.length;
    const n = room > 0 ? Math.min(count, room) : 0;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 24 + Math.random() * 48;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 3,
        color,
        alpha: 0.75,
        life: 0.28 + Math.random() * 0.14,
        maxLife: 0.42,
        gravity: 40,
      });
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      this.pushParticle({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        size: 3 + Math.random() * 4.5,
        color,
        alpha: 0.95,
        life: 0.3 + Math.random() * 0.25,
        maxLife: 0.55,
        gravity: 280,
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, endRadius: number): void {
    this.pushParticle({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 6,
      color,
      alpha: 0.85,
      life: 0.28,
      maxLife: 0.28,
      gravity: 0,
      ring: true,
      ringEndRadius: endRadius,
    });
  }

  private spawnText(x: number, y: number, text: string, color: string, scale = 1): void {
    if (this.floatingTexts.length >= MAX_FLOATING_TEXTS) {
      this.floatingTexts.shift();
    }
    this.floatingTexts.push({
      x,
      y,
      vy: -42,
      text,
      color,
      life: 0.75,
      maxLife: 0.75,
      scale,
    });
  }

  private updateParticlesAndText(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (!pt.ring) {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
      ft.vy *= 0.92;
    }

    for (let i = this.worldFx.length - 1; i >= 0; i--) {
      this.worldFx[i].life -= dt;
      if (this.worldFx[i].life <= 0) {
        this.worldFx.splice(i, 1);
      }
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();

    // Micro screen shake on big explosions/slams
    if (this.screenShake > 0.2) {
      const sx = (Math.random() - 0.5) * this.screenShake;
      const sy = (Math.random() - 0.5) * this.screenShake;
      ctx.translate(sx, sy);
    }

    this.mapRenderer.drawMap(ctx, this.width, this.height, this.mapId, this.teamMode, this.time);
    const isDarkMap = MAP_MAP[this.mapId].dark;

    // 1. Water & ice surface decals
    for (const t of this.terrain) {
      if (t.alive && (t.kind === 'water' || t.kind === 'ice')) {
        drawTerrainSurface(ctx, t, this.time);
      }
    }

    // 2. Scorch marks / ink splats
    for (const d of this.decals) {
      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.radius, d.radius * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Sniper laser sightlines underneath characters (Map lookup avoids O(N^2) find)
    let hasAimingSniper = false;
    for (const u of this.units) {
      if (u.kind === 'sniper' && u.aimingTargetId !== null && u.aimTimer > 0) {
        hasAimingSniper = true;
        break;
      }
    }
    if (hasAimingSniper) {
      this.unitById.clear();
      for (const u of this.units) {
        if (u.alive) this.unitById.set(u.id, u);
      }
      ctx.save();
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      for (const u of this.units) {
        if (u.kind === 'sniper' && u.aimingTargetId !== null && u.aimTimer > 0) {
          const tgt = this.unitById.get(u.aimingTargetId);
          if (tgt) {
            ctx.strokeStyle = `rgba(239, 68, 68, ${Math.min(0.85, 0.25 + (1 - u.aimTimer) * 0.6)})`;
            ctx.beginPath();
            ctx.moveTo(u.x + u.facing * 12, u.y - 2);
            ctx.lineTo(tgt.x, tgt.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    // 3b. Seamless connected stone fortress walls (cached offscreen)
    if (this.wallsDirty) {
      this.aliveWalls.length = 0;
      for (const t of this.terrain) {
        if (t.alive && t.kind === 'wall') this.aliveWalls.push(t);
      }
      this.wallsDirty = false;
    }
    if (this.aliveWalls.length > 0) {
      drawConnectedWalls(ctx, this.aliveWalls, this.width, this.height, this.wallsVersion);
    }

    // 4. Depth-sorted terrain props + grounded units (closure-free reused buffers)
    this.groundQueue.length = 0;
    this.airUnits.length = 0;

    for (const t of this.terrain) {
      if (!t.alive || t.kind === 'water' || t.kind === 'ice' || t.kind === 'wall') continue;
      this.groundQueue.push({ y: t.y, unit: null, prop: t });
    }
    for (const u of this.units) {
      if (!u.alive) continue;
      if (
        u.kind === 'dragon' ||
        u.kind === 'ufo' ||
        u.kind === 'drone' ||
        u.kind === 'ghost' ||
        u.kind === 'reaper' ||
        u.kind === 'dorami'
      ) {
        this.airUnits.push(u);
      } else {
        this.groundQueue.push({ y: u.y, unit: u, prop: null });
      }
    }
    this.groundQueue.sort((a, b) => a.y - b.y);
    for (const entry of this.groundQueue) {
      if (entry.unit) {
        drawUnit(ctx, entry.unit, this.time, this.teamMode, isDarkMap);
      } else {
        drawTerrainProp(ctx, entry.prop, this.time);
      }
    }

    // 5. Flying units soar above
    this.airUnits.sort((a, b) => a.y - b.y);
    for (const d of this.airUnits) {
      drawUnit(ctx, d, this.time, this.teamMode, isDarkMap);
    }

    // 6. Projectiles
    for (const p of this.projectiles) {
      this.drawProjectile(ctx, p);
    }

    // 6b. Special anime gadget world FX (Anywhere Door, Small Light beam, Violin wave, Quake cracks)
    for (const fx of this.worldFx) {
      const r = Math.max(0, fx.life / fx.maxLife);
      ctx.save();
      ctx.translate(fx.x, fx.y);
      if (fx.kind === 'door') {
        const sc = Math.min(1, r * 3) * (r > 0.2 ? 1 : r * 5);
        ctx.scale(sc, sc);
        // Pink Anywhere Door glowing frame!
        ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 6, 26, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F472B6';
        ctx.strokeStyle = '#831843';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-16, -34, 32, 42, 4);
        ctx.fill();
        ctx.stroke();
        // Glowing portal inside
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.roundRect(-11, -29, 22, 34, 2);
        ctx.fill();
        ctx.fillStyle = '#EC4899';
        ctx.beginPath();
        ctx.roundRect(-12, -29, 9, 34, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(-5.5, -12, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.kind === 'small_light') {
        ctx.rotate(fx.angle);
        ctx.globalAlpha = r * 0.72;
        const g = ctx.createLinearGradient(0, 0, fx.radius, 0);
        g.addColorStop(0, 'rgba(250, 204, 21, 0.95)');
        g.addColorStop(0.4, 'rgba(192, 132, 252, 0.65)');
        g.addColorStop(1, 'rgba(192, 132, 252, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(fx.radius, -52);
        ctx.lineTo(fx.radius, 52);
        ctx.lineTo(0, 6);
        ctx.closePath();
        ctx.fill();
      } else if (fx.kind === 'violin_wave') {
        const curR = 16 + (1 - r) * fx.radius;
        ctx.globalAlpha = r;
        ctx.strokeStyle = '#F472B6';
        ctx.lineWidth = 5 * r;
        ctx.beginPath();
        ctx.arc(0, 0, curR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2.5 * r;
        ctx.beginPath();
        ctx.arc(0, 0, curR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.kind === 'quake') {
        ctx.globalAlpha = r;
        ctx.strokeStyle = '#7C2D12';
        ctx.lineWidth = 3 * r;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 6);
          ctx.lineTo(Math.cos(a + 0.14) * 40, Math.sin(a + 0.14) * 24);
          ctx.lineTo(Math.cos(a) * fx.radius, Math.sin(a) * fx.radius * 0.52);
          ctx.stroke();
        }
      } else if (fx.kind === 'tractor_beam') {
        const beamH = 44;
        const spread = 12 + (1 - r * 0.4) * 26;
        ctx.globalAlpha = Math.min(1, r * 1.45) * 0.52;
        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.moveTo(-10, -14);
        ctx.lineTo(10, -14);
        ctx.lineTo(spread, beamH - 14);
        ctx.lineTo(-spread, beamH - 14);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = Math.min(1, r * 1.5) * 0.85;
        ctx.strokeStyle = '#A7F3D0';
        ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          const t = ((1 - r) * 2.5 + k * 0.33) % 1;
          const ry = -12 + t * beamH;
          const rw = 10 + t * (spread - 10);
          ctx.beginPath();
          ctx.ellipse(0, ry, rw, rw * 0.25, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 7. Particles & shockwave rings (no per-particle save/restore)
    for (const pt of this.particles) {
      const ratio = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = pt.alpha * ratio;
      if (pt.ring) {
        const r = pt.size + (pt.ringEndRadius! - pt.size) * (1 - ratio);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = Math.max(1, 5 * ratio);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(1, pt.size * ratio), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 8. Comic floating callouts (ÚI!, ỘP!, TÁCH!)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of this.floatingTexts) {
      const ratio = Math.max(0, ft.life / ft.maxLife);
      ctx.globalAlpha = Math.min(1, ratio * 1.6);
      ctx.font = `700 ${Math.round(13 * ft.scale)}px "Bricolage Grotesque", sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();

    // 9. Animated weather overlay (rain, snow, storm lightning, sandstorm)
    this.weatherSystem.render(ctx, this.mapId);

    // 10. Soft brush reticle on hover
    if (this.hoverPos) {
      const r = this.isEraser
        ? this.brushSize === 'lg'
          ? 52
          : this.brushSize === 'sm'
          ? 24
          : 36
        : Math.max(16, this.getBrushRadius() + 8);
      ctx.save();
      ctx.strokeStyle = this.isEraser
        ? 'rgba(220, 38, 38, 0.55)'
        : this.teamMode
        ? this.lockedTeam === 'red' || (this.lockedTeam === 'auto' && this.hoverPos.x < this.width / 2)
          ? 'rgba(239, 68, 68, 0.5)'
          : 'rgba(59, 130, 246, 0.5)'
        : isDarkMap
        ? 'rgba(255, 255, 255, 0.55)'
        : 'rgba(30, 41, 59, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(this.hoverPos.x, this.hoverPos.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private handleLightningStrike(x: number, y: number): void {
    this.screenShake = Math.max(this.screenShake, 11);
    sound.boom();
    this.spawnRing(x, y, '#7DD3FC', 84);
    this.spawnBurst(x, y, '#E0F2FE', 14);
    this.spawnBurst(x, y, '#FDE047', 8);
    this.decals.push({
      x,
      y,
      radius: 26,
      kind: 'scorch',
      color: '#0F172A',
      alpha: 0.25,
    });
    if (this.decals.length > 70) this.decals.shift();

    const hits = this.queryNearbyUnits(x, y, 76);
    for (const u of hits) {
      if (!u.alive || u.kind === 'saitama') continue;
      const d = Math.hypot(u.x - x, u.y - y);
      if (d <= 72) {
        this.applyDamage(u, 65 * (1 - d / 110), null, 'lightning');
        const ang = Math.atan2(u.y - y, u.x - x);
        u.vx += Math.cos(ang) * 240;
        u.vy += Math.sin(ang) * 240;
      }
    }
    this.spawnText(x, y - 18, 'SÉT!', '#38BDF8', 0.95);
  }

  private drawProjectile(ctx: CanvasRenderingContext2D, p: Projectile): void {
    ctx.save();
    if (p.kind === 'tongue') {
      const progress = Math.sin((p.life / p.maxLife) * Math.PI);
      const tx = p.startX + (p.targetX - p.startX) * progress;
      const ty = p.startY + (p.targetY - p.startY) * progress;
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.startX, p.startY);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.fillStyle = '#EC4899';
      ctx.beginPath();
      ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const progress = 1 - Math.max(0, p.life / p.maxLife);
    const arcY = p.arcHeight > 0 ? Math.sin(progress * Math.PI) * p.arcHeight : 0;

    ctx.translate(p.x, p.y - arcY);
    ctx.rotate(p.rotation);

    if (p.kind === 'bullet') {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-5, -1.6, 10, 3.2);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(-8, -1.2, 4, 2.4);
    } else if (p.kind === 'sniper') {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(5, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'arrow') {
      ctx.strokeStyle = '#7C3AED';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(5, -3);
      ctx.lineTo(5, 3);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'grenade') {
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.arc(0, -5, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'shuriken') {
      ctx.fillStyle = '#1E293B';
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(6, -1.8);
        ctx.lineTo(2, 1.8);
        ctx.closePath();
        ctx.fill();
      }
    } else if (p.kind === 'magic') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-1.5, -1.5, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'fire') {
      ctx.fillStyle = '#F97316';
      ctx.globalAlpha = Math.max(0.25, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(0, 0, 8 + (1 - p.life / p.maxLife) * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'shell') {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.roundRect(-8, -3.8, 16, 7.6, 3);
      ctx.fill();
      ctx.fillStyle = '#F97316';
      ctx.fillRect(-12, -2.5, 5, 5);
    } else if (p.kind === 'laser') {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (p.kind === 'plasma') {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'missile') {
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(-7, -2.8, 14, 5.6, 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(7, -3);
      ctx.lineTo(12, 0);
      ctx.lineTo(7, 3);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'freeze') {
      ctx.fillStyle = '#7DD3FC';
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-5, -4);
      ctx.lineTo(-5, 4);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'beam') {
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
    } else if (p.kind === 'atomic') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'boulder') {
      ctx.fillStyle = '#57534E';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'balloon') {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'meteor') {
      ctx.fillStyle = '#7C2D12';
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'serious_wave') {
      // Dramatic Saitama Serious Punch shockwave crescent!
      ctx.globalAlpha = Math.max(0.25, p.life / p.maxLife);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-18, 0, 38, 54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(-26, 0, 48, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 4;
      ctx.stroke();
    } else if (p.kind === 'air_cannon') {
      // Upgraded Doraemon cyan-white Air Cannon double ring shockwave!
      ctx.globalAlpha = Math.max(0.35, p.life / p.maxLife);
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.45)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 9, p.radius, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    } else if (p.kind === 'note') {
      // Shizuka glowing pink musical note orb
      ctx.fillStyle = '#F472B6';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-1.5, 1.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(0.2, -3.8, 1.5, 5.5);
      ctx.fillRect(0.2, -3.8, 4.0, 1.6);
    } else if (p.kind === 'rc_plane') {
      // Suneo zooming crimson-gold RC fighter jet!
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#162033';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7.5, -7);
      ctx.lineTo(-4.5, 0);
      ctx.lineTo(-7.5, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.ellipse(2, 0, 2.4, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'bubble') {
      // Shizuka iridescent soap bubble
      ctx.fillStyle = 'rgba(249, 168, 212, 0.42)';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(-p.radius * 0.32, -p.radius * 0.32, p.radius * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'dorayaki') {
      // Golden fluffy Dorayaki pancake bun!
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8.5, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.ellipse(0, -1.6, 7.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'star_burst') {
      // Dorami glowing rainbow 4-point star
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rr = i % 2 === 0 ? 10 : 4;
        const aa = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
        else ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'mini_bomb') {
      // Suneo RC mini bomb with blinking LED
      ctx.fillStyle = '#0F766E';
      ctx.strokeStyle = '#162033';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = Math.sin(this.time * 28) > 0 ? '#EF4444' : '#FDE047';
      ctx.beginPath();
      ctx.arc(0, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private emitSnapshot(): void {
    const counts: BattleSnapshot['counts'] = {};
    let redAlive = 0;
    let blueAlive = 0;

    for (const u of this.units) {
      if (!u.alive) continue;
      if (u.team === 'red') redAlive++;
      if (u.team === 'blue') blueAlive++;
      let entry = counts[u.kind];
      if (!entry) {
        entry = { total: 0, red: 0, blue: 0 };
        counts[u.kind] = entry;
      }
      entry.total++;
      if (u.team === 'red') entry.red++;
      if (u.team === 'blue') entry.blue++;
    }

    let redTotal = redAlive;
    let blueTotal = blueAlive;
    if (this.savedSetup) {
      redTotal = this.savedSetup.filter((s) => !isTerrainKind(s.kind) && s.team === 'red').length;
      blueTotal = this.savedSetup.filter((s) => !isTerrainKind(s.kind) && s.team === 'blue').length;
    }

    this.onSnapshot({
      teamMode: this.teamMode,
      phase: this.phase,
      winner: this.winner,
      paused: this.paused,
      speed: this.speed,
      totalUnits: this.units.length,
      totalTerrain: this.terrain.length,
      redAlive,
      blueAlive,
      redTotal,
      blueTotal,
      counts,
      canUndo: this.strokeHistory.length > 0,
      hasSavedSetup: Boolean(this.savedSetup && this.savedSetup.length > 0),
    });
  }
}

export { isUnitKind };
