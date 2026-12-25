import { Eraser, Swords } from 'lucide-react';
import { CATEGORIES, getItemsByCategory } from '../game/catalog';
import { BrushSize, CategoryId, EntityKind } from '../game/types';
import { UnitIcon } from './UnitIcon';

interface PaletteDockProps {
  activeCategory: CategoryId;
  selectedKind: EntityKind;
  isEraser: boolean;
  brushSize: BrushSize;
  teamMode: boolean;
  lockedTeam: 'auto' | 'red' | 'blue';
  onSelectCategory: (cat: CategoryId) => void;
  onSelectKind: (kind: EntityKind) => void;
  onToggleEraser: () => void;
  onChangeBrushSize: (size: BrushSize) => void;
  onToggleTeamMode: () => void;
  onChangeLockedTeam: (team: 'auto' | 'red' | 'blue') => void;
}

const BRUSH_OPTIONS: { id: BrushSize; label: string }[] = [
  { id: 'sm', label: 'S' },
  { id: 'md', label: 'M' },
  { id: 'lg', label: 'L' },
];

export function PaletteDock({
  activeCategory,
  selectedKind,
  isEraser,
  brushSize,
  teamMode,
  lockedTeam,
  onSelectCategory,
  onSelectKind,
  onToggleEraser,
  onChangeBrushSize,
  onToggleTeamMode,
  onChangeLockedTeam,
}: PaletteDockProps) {
  const items = getItemsByCategory(activeCategory);
  const selectedItem = items.find((i) => i.id === selectedKind);

  return (
    <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 flex flex-col items-center gap-2 px-2 pb-2.5 sm:px-4 sm:pb-3.5">
      {/* Main tactile dock card */}
      <div className="pointer-events-auto flex w-full max-w-[1060px] flex-col rounded-2xl border border-[#1E293B]/15 bg-white/95 shadow-lg backdrop-blur-md">
        {/* Top row: Category tabs + brush size + team switch */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B]/10 px-2.5 py-1.5 sm:flex-nowrap sm:px-3">
          {/* Category tabs */}
          <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = cat.id === activeCategory && !isEraser;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:px-3 sm:text-[13px] ${
                    active
                      ? 'bg-[#1E293B] text-white'
                      : 'text-[#475569] hover:bg-[#FAF8F4] hover:text-[#1E293B]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Right tools inside dock header */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Team lock selector (only in team mode) */}
            {teamMode && (
              <div className="flex items-center gap-0.5 rounded-lg bg-[#FAF8F4] p-0.5 border border-[#1E293B]/10">
                <button
                  type="button"
                  onClick={() => onChangeLockedTeam('auto')}
                  title="Tự chọn phe theo bên trái/phải"
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    lockedTeam === 'auto'
                      ? 'bg-white text-[#1E293B] shadow-xs'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  Tự chia
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLockedTeam('red')}
                  title="Chỉ vẽ Đội Đỏ"
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    lockedTeam === 'red'
                      ? 'bg-[#EF4444] text-white'
                      : 'text-[#DC2626] hover:bg-[#FEE2E2]'
                  }`}
                >
                  Đỏ
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLockedTeam('blue')}
                  title="Chỉ vẽ Đội Xanh"
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    lockedTeam === 'blue'
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-[#2563EB] hover:bg-[#DBEAFE]'
                  }`}
                >
                  Xanh
                </button>
              </div>
            )}

            {/* Brush size selector */}
            <div className="hidden items-center gap-0.5 rounded-lg bg-[#FAF8F4] p-0.5 border border-[#1E293B]/10 sm:flex">
              {BRUSH_OPTIONS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onChangeBrushSize(b.id)}
                  title={`Cỡ cọ ${b.label}`}
                  className={`h-6 w-6 rounded-md text-[11px] font-semibold transition-colors ${
                    brushSize === b.id
                      ? 'bg-white text-[#1E293B] shadow-xs'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Eraser button */}
            <button
              type="button"
              onClick={onToggleEraser}
              title="Tẩy xóa quân / địa hình (E hoặc chuột phải)"
              className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isEraser
                  ? 'border-[#DC2626] bg-[#FEE2E2] text-[#B91C1C]'
                  : 'border-[#1E293B]/12 bg-[#FAF8F4] text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tẩy</span>
            </button>

            {/* Team Battle Switch */}
            <button
              type="button"
              onClick={onToggleTeamMode}
              role="switch"
              aria-checked={teamMode}
              className={`flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                teamMode
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-[#1E293B]/12 bg-[#FAF8F4] text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              <span>Đấu đội</span>
              <span
                className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                  teamMode ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    teamMode ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Bottom row: Unit icon strip */}
        <div className="flex items-center justify-between gap-2 px-2 py-1.5 sm:px-3">
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {items.map((item) => {
              const selected = !isEraser && item.id === selectedKind;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectKind(item.id)}
                  title={`${item.name} — ${item.shortDesc}`}
                  className={`group flex min-w-[66px] shrink-0 flex-col items-center justify-center rounded-xl border px-2 py-1 transition-all duration-150 ${
                    selected
                      ? 'border-[#1E293B] bg-[#FAF8F4] shadow-xs -translate-y-0.5'
                      : 'border-transparent bg-transparent hover:bg-[#FAF8F4]/70'
                  }`}
                >
                  <UnitIcon kind={item.id} size={34} alt={item.name} />
                  <span
                    className={`mt-0.5 text-[11px] leading-tight whitespace-nowrap ${
                      selected ? 'font-bold text-[#1E293B]' : 'font-medium text-[#475569]'
                    }`}
                  >
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quiet 1-line description of selected unit on wide screens */}
          {!isEraser && selectedItem && (
            <div className="hidden w-40 shrink-0 flex-col border-l border-[#1E293B]/10 pl-3 text-left md:flex">
              <span className="text-xs font-bold text-[#1E293B] truncate">
                {selectedItem.name}
              </span>
              <span className="text-[11px] leading-tight text-[#64748B]">
                {selectedItem.shortDesc}
              </span>
            </div>
          )}
          {isEraser && (
            <div className="hidden w-40 shrink-0 flex-col border-l border-[#1E293B]/10 pl-3 text-left md:flex">
              <span className="text-xs font-bold text-[#B91C1C]">Tẩy xóa</span>
              <span className="text-[11px] leading-tight text-[#64748B]">
                Kéo chuột để xóa quân & địa hình
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
