export type CategoryId =
  | 'army'
  | 'animals'
  | 'mythical'
  | 'boss'
  | 'scifi'
  | 'horror'
  | 'doraemon'
  | 'terrain';

export type TeamId = 'free' | 'red' | 'blue';

export type BrushSize = 'sm' | 'md' | 'lg';

export type UnitKind =
  // Army
  | 'civilian'
  | 'soldier'
  | 'sniper'
  | 'grenadier'
  | 'archer'
  | 'roman'
  | 'cavalry'
  | 'ninja'
  | 'tank'
  // Animals
  | 'rat'
  | 'boar'
  | 'cheetah'
  | 'snake'
  | 'gorilla'
  | 'piranha'
  | 'frog'
  // Mythical
  | 'zombie'
  | 'slime'
  | 'mage'
  | 'giant'
  | 'dragon'
  | 'necromancer'
  | 'skeleton'
  // Boss
  | 'saitama'
  | 'kong'
  | 'godzilla'
  | 'reaper'
  | 'overlord'
  | 'golem'
  // Sci-Fi
  | 'laserbot'
  | 'plasma'
  | 'mech'
  | 'saber'
  | 'ufo'
  | 'drone'
  | 'alien'
  // Horror
  | 'ghost'
  | 'vampire'
  | 'werewolf'
  | 'clown'
  | 'mummy'
  | 'chainsaw'
  | 'doll'
  // Doraemon
  | 'doraemon'
  | 'nobita'
  | 'shizuka'
  | 'jaian'
  | 'suneo'
  | 'dorami';

export type TerrainKind =
  | 'wall'
  | 'water'
  | 'ice'
  | 'mine'
  | 'banana'
  | 'barrel'
  | 'tree';

export type EntityKind = UnitKind | TerrainKind;

export interface CatalogItem {
  id: EntityKind;
  name: string;
  shortDesc: string;
  category: CategoryId;
  isTerrain: boolean;
  color: string;
  accent: string;
  spacing: number;
  radius: number;
  // Unit stats (ignored for terrain patches)
  hp?: number;
  damage?: number;
  range?: number;
  speed?: number;
  cooldown?: number;
  flying?: boolean;
}

export interface Unit {
  id: number;
  kind: UnitKind;
  team: TeamId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number; // 1 right, -1 left
  hp: number;
  maxHp: number;
  radius: number;
  scale: number; // e.g., mini slime or giant frog
  speed: number;
  damage: number;
  range: number;
  cooldown: number;
  attackTimer: number;
  specialTimer: number;
  // Animations & statuses
  walkPhase: number;
  hitFlash: number;
  lungeTimer: number;
  slipTimer: number; // banana peel spin
  slipCooldown: number;
  poisonTimer: number;
  poisonTick: number;
  burnTimer: number;
  burnTick: number;
  freezeTimer: number;
  fearTimer: number;
  chargeCooldown: number;
  aimingTargetId: number | null;
  aimTimer: number;
  dashTimer: number;
  seriousWindup: number; // Saitama serious punch windup / Doraemon cast pose
  seriousTargetX: number;
  seriousTargetY: number;
  turretAngle: number; // Tank turret rotation
  hasBlockedRecently: number;
  polyPop: number; // scale pop when polymorphed or spawned
  shrinkTimer?: number; // Doraemon Small Light shrink debuff
  gadgetTimer?: number; // Secondary gadget/skill cooldown
  dryTimer?: number; // Piranha time spent outside water
  dryTick?: number; // Piranha suffocation damage tick
  isMiniSlime?: boolean;
  originalKind?: UnitKind; // if turned into a frog
  spawnStrokeId: number;
  alive: boolean;
}

export interface TerrainItem {
  id: number;
  kind: TerrainKind;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  armed: boolean;
  armTimer: number;
  triggerFlash: number;
  rotation: number;
  variant: number;
  spawnStrokeId: number;
  alive: boolean;
}

export interface Corpse {
  x: number;
  y: number;
  kind: UnitKind;
  team: TeamId;
  timer: number;
  raised: boolean;
}

export interface Projectile {
  id: number;
  kind:
    | 'bullet'
    | 'sniper'
    | 'arrow'
    | 'grenade'
    | 'shuriken'
    | 'magic'
    | 'fire'
    | 'tongue'
    | 'shell'
    | 'laser'
    | 'plasma'
    | 'missile'
    | 'freeze'
    | 'beam'
    | 'atomic'
    | 'boulder'
    | 'balloon'
    | 'meteor'
    | 'serious_wave'
    | 'air_cannon'
    | 'note'
    | 'rc_plane'
    | 'bubble'
    | 'dorayaki'
    | 'star_burst'
    | 'mini_bomb';
  team: TeamId;
  ownerKind: UnitKind;
  ownerId: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  speed: number;
  damage: number;
  radius: number;
  life: number;
  maxLife: number;
  arcHeight: number;
  color: string;
  rotation: number;
  polymorph?: boolean;
  aoeRadius?: number;
  piercing?: boolean;
  hitIds?: Set<number>;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  ring?: boolean;
  ringEndRadius?: number;
}

export interface Decal {
  x: number;
  y: number;
  radius: number;
  kind: 'scorch' | 'splat' | 'slime';
  color: string;
  alpha: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface BattleSnapshot {
  teamMode: boolean;
  phase: 'sandbox' | 'setup' | 'fighting' | 'finished';
  winner: 'red' | 'blue' | 'draw' | null;
  paused: boolean;
  speed: 1 | 2;
  totalUnits: number;
  totalTerrain: number;
  redAlive: number;
  blueAlive: number;
  redTotal: number;
  blueTotal: number;
  counts: Partial<Record<UnitKind, { total: number; red: number; blue: number }>>;
  canUndo: boolean;
  hasSavedSetup: boolean;
}

export interface PresetEntity {
  kind: EntityKind;
  team?: 'red' | 'blue' | 'free';
  nx: number; // 0..1 normalized
  ny: number; // 0..1 normalized
}

export interface BattlePreset {
  id: string;
  name: string;
  description: string;
  teamMode: boolean;
  build: () => PresetEntity[];
}
