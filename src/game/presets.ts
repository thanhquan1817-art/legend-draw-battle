import { BattlePreset, PresetEntity } from './types';

function line(
  out: PresetEntity[],
  kind: PresetEntity['kind'],
  team: PresetEntity['team'],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    out.push({
      kind,
      team,
      nx: x1 + (x2 - x1) * t,
      ny: y1 + (y2 - y1) * t,
    });
  }
}

export const BATTLE_PRESETS: BattlePreset[] = [
  {
    id: 'roman-vs-dragon',
    name: 'La Mã đấu Rồng lửa',
    description: 'Đội hình khiên La Mã & cung thủ chống lại rồng và người khổng lồ.',
    teamMode: true,
    build: () => {
      const e: PresetEntity[] = [];
      // Red: Roman wall + Archers + Snipers + Trees
      line(e, 'roman', 'red', 0.34, 0.25, 0.34, 0.72, 10);
      line(e, 'archer', 'red', 0.24, 0.26, 0.24, 0.7, 9);
      line(e, 'sniper', 'red', 0.14, 0.34, 0.14, 0.62, 4);
      line(e, 'barrel', 'free', 0.44, 0.32, 0.44, 0.64, 4);
      // Blue: Dragons + Giants + Goblins/Skeletons
      line(e, 'dragon', 'blue', 0.74, 0.32, 0.74, 0.62, 2);
      line(e, 'giant', 'blue', 0.66, 0.35, 0.66, 0.6, 2);
      line(e, 'skeleton', 'blue', 0.59, 0.25, 0.59, 0.72, 12);
      line(e, 'mage', 'blue', 0.84, 0.34, 0.84, 0.62, 3);
      return e;
    },
  },
  {
    id: 'zombie-siege',
    name: 'Đại chiến Zombie',
    description: 'Quân đội cố thủ sau tường đá và bãi mìn trước đàn zombie khổng lồ.',
    teamMode: true,
    build: () => {
      const e: PresetEntity[] = [];
      // Defense wall + mines + barrels
      line(e, 'wall', 'free', 0.38, 0.24, 0.38, 0.43, 6);
      line(e, 'wall', 'free', 0.38, 0.54, 0.38, 0.73, 6);
      line(e, 'mine', 'free', 0.46, 0.28, 0.46, 0.68, 7);
      line(e, 'barrel', 'free', 0.42, 0.44, 0.42, 0.54, 3);
      // Red army
      line(e, 'soldier', 'red', 0.3, 0.26, 0.3, 0.72, 11);
      line(e, 'grenadier', 'red', 0.21, 0.3, 0.21, 0.66, 6);
      line(e, 'sniper', 'red', 0.13, 0.32, 0.13, 0.64, 4);
      // Blue undead horde
      line(e, 'zombie', 'blue', 0.58, 0.22, 0.58, 0.75, 16);
      line(e, 'zombie', 'blue', 0.65, 0.24, 0.65, 0.73, 15);
      line(e, 'zombie', 'blue', 0.72, 0.26, 0.72, 0.7, 13);
      line(e, 'necromancer', 'blue', 0.82, 0.34, 0.82, 0.62, 3);
      return e;
    },
  },
  {
    id: 'banana-ice',
    name: 'Đấu trường Vỏ chuối',
    description: 'Kỵ binh, báo gêpa và lợn rừng lao vào mặt băng đầy vỏ chuối!',
    teamMode: true,
    build: () => {
      const e: PresetEntity[] = [];
      // Slippery ice lake & banana chaos in the center
      for (let i = 0; i < 6; i++) {
        line(e, 'ice', 'free', 0.41 + i * 0.035, 0.28, 0.41 + i * 0.035, 0.7, 7);
      }
      line(e, 'banana', 'free', 0.44, 0.26, 0.44, 0.7, 6);
      line(e, 'banana', 'free', 0.5, 0.3, 0.5, 0.66, 6);
      line(e, 'banana', 'free', 0.56, 0.26, 0.56, 0.7, 6);
      // Fast chargers on both sides
      line(e, 'cavalry', 'red', 0.22, 0.28, 0.22, 0.68, 6);
      line(e, 'ninja', 'red', 0.3, 0.3, 0.3, 0.66, 7);
      line(e, 'boar', 'blue', 0.72, 0.26, 0.72, 0.7, 8);
      line(e, 'cheetah', 'blue', 0.8, 0.28, 0.8, 0.68, 7);
      return e;
    },
  },
  {
    id: 'mage-chaos',
    name: 'Pháp sư biến ếch',
    description: 'Đại chiến pháp sư, slime tách đôi và bầy khỉ đột hỗn loạn.',
    teamMode: false,
    build: () => {
      const e: PresetEntity[] = [];
      line(e, 'mage', 'free', 0.2, 0.3, 0.2, 0.68, 6);
      line(e, 'slime', 'free', 0.42, 0.28, 0.42, 0.7, 8);
      line(e, 'gorilla', 'free', 0.62, 0.3, 0.62, 0.66, 5);
      line(e, 'dragon', 'free', 0.8, 0.36, 0.8, 0.6, 2);
      line(e, 'banana', 'free', 0.5, 0.32, 0.5, 0.66, 5);
      line(e, 'tree', 'free', 0.32, 0.25, 0.32, 0.7, 3);
      line(e, 'tree', 'free', 0.7, 0.25, 0.7, 0.7, 3);
      return e;
    },
  },
  {
    id: 'piranha-pond',
    name: 'Hồ tử thần Piranha',
    description: 'Đàn cá Piranha bơi vèo vèo dưới hồ đấu lại lính và chuột.',
    teamMode: true,
    build: () => {
      const e: PresetEntity[] = [];
      // Wide central lake
      for (let i = 0; i < 6; i++) {
        line(e, 'water', 'free', 0.4 + i * 0.04, 0.26, 0.4 + i * 0.04, 0.72, 8);
      }
      line(e, 'piranha', 'blue', 0.52, 0.28, 0.52, 0.68, 12);
      line(e, 'piranha', 'blue', 0.58, 0.3, 0.58, 0.66, 10);
      line(e, 'frog', 'blue', 0.7, 0.32, 0.7, 0.64, 5);
      line(e, 'rat', 'red', 0.3, 0.26, 0.3, 0.72, 16);
      line(e, 'soldier', 'red', 0.2, 0.28, 0.2, 0.7, 9);
      line(e, 'archer', 'red', 0.13, 0.32, 0.13, 0.64, 5);
      return e;
    },
  },
  {
    id: 'saitama-vs-bosses',
    name: 'Saitama vs Siêu Boss',
    description: 'Một mình Saitama đấm thường & đấm nghiêm túc cân Godzilla, Vua Khỉ, Golem!',
    teamMode: true,
    build: () => {
      const e: PresetEntity[] = [];
      e.push({ kind: 'saitama', team: 'red', nx: 0.25, ny: 0.5 });
      line(e, 'civilian', 'red', 0.12, 0.34, 0.12, 0.66, 6);
      e.push({ kind: 'godzilla', team: 'blue', nx: 0.72, ny: 0.42 });
      e.push({ kind: 'kong', team: 'blue', nx: 0.66, ny: 0.64 });
      e.push({ kind: 'golem', team: 'blue', nx: 0.6, ny: 0.32 });
      e.push({ kind: 'reaper', team: 'blue', nx: 0.8, ny: 0.55 });
      line(e, 'skeleton', 'blue', 0.52, 0.26, 0.52, 0.72, 10);
      return e;
    },
  },
  {
    id: 'scifi-vs-horror',
    name: 'Sci-Fi đấu Kinh dị',
    description: 'Mech giáp, UFO & Kiếm Laser đụng độ Ma cà rồng, Người sói và Chú hề ma.',
    teamMode: true,
    build: () => {
      const e: PresetEntity[] = [];
      line(e, 'mech', 'red', 0.2, 0.34, 0.2, 0.64, 2);
      line(e, 'ufo', 'red', 0.3, 0.28, 0.3, 0.68, 2);
      line(e, 'saber', 'red', 0.36, 0.3, 0.36, 0.68, 6);
      line(e, 'plasma', 'red', 0.26, 0.26, 0.26, 0.72, 7);
      line(e, 'alien', 'red', 0.14, 0.32, 0.14, 0.66, 5);
      line(e, 'vampire', 'blue', 0.62, 0.28, 0.62, 0.68, 6);
      line(e, 'werewolf', 'blue', 0.68, 0.3, 0.68, 0.66, 5);
      line(e, 'ghost', 'blue', 0.58, 0.32, 0.58, 0.66, 5);
      line(e, 'clown', 'blue', 0.78, 0.3, 0.78, 0.66, 5);
      line(e, 'chainsaw', 'blue', 0.72, 0.26, 0.72, 0.72, 4);
      line(e, 'doll', 'blue', 0.84, 0.34, 0.84, 0.62, 4);
      return e;
    },
  },
  {
    id: 'tank-save-civilians',
    name: 'Xe tăng bảo vệ Dân',
    description: 'Đội xe tăng và lính chặn đàn quái vật kinh dị cứu dân thường bỏ chạy.',
    teamMode: true,
    build: () => {
      const e: PresetEntity[] = [];
      line(e, 'civilian', 'red', 0.12, 0.26, 0.12, 0.72, 10);
      line(e, 'tank', 'red', 0.28, 0.32, 0.28, 0.66, 3);
      line(e, 'soldier', 'red', 0.37, 0.24, 0.37, 0.74, 10);
      line(e, 'barrel', 'free', 0.45, 0.32, 0.45, 0.66, 4);
      line(e, 'mummy', 'blue', 0.62, 0.24, 0.62, 0.74, 12);
      line(e, 'zombie', 'blue', 0.7, 0.24, 0.7, 0.74, 14);
      line(e, 'werewolf', 'blue', 0.78, 0.32, 0.78, 0.66, 4);
      return e;
    },
  },
  {
    id: 'doraemon-vs-monsters',
    name: 'Nhóm Doraemon đại chiến',
    description: 'Doraemon, Nobita, Xuka, Chaien, Xêkô & Dorami hợp sức đấu Vua Khỉ và binh đoàn chuột!',
    teamMode: true,
    build: () => {
      const e: PresetEntity[] = [];
      e.push({ kind: 'doraemon', team: 'red', nx: 0.28, ny: 0.42 });
      e.push({ kind: 'dorami', team: 'red', nx: 0.22, ny: 0.3 });
      e.push({ kind: 'nobita', team: 'red', nx: 0.16, ny: 0.48 });
      e.push({ kind: 'shizuka', team: 'red', nx: 0.2, ny: 0.62 });
      e.push({ kind: 'jaian', team: 'red', nx: 0.34, ny: 0.56 });
      e.push({ kind: 'suneo', team: 'red', nx: 0.24, ny: 0.72 });
      line(e, 'wall', 'free', 0.45, 0.36, 0.45, 0.64, 6);
      e.push({ kind: 'kong', team: 'blue', nx: 0.72, ny: 0.48 });
      line(e, 'rat', 'blue', 0.58, 0.26, 0.58, 0.72, 12);
      line(e, 'skeleton', 'blue', 0.66, 0.28, 0.66, 0.7, 8);
      return e;
    },
  },
];
