import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  CloudLightning,
  CloudRain,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  Sun,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { MAP_MAP, MAPS, MapId, WEATHERS, WeatherId } from '../game/environment';
import { BATTLE_PRESETS } from '../game/presets';
import { BattlePreset, BattleSnapshot } from '../game/types';

function WeatherIcon({ id, className }: { id: WeatherId; className?: string }) {
  switch (id) {
    case 'rain':
      return <CloudRain className={className} />;
    case 'snow':
      return <Snowflake className={className} />;
    case 'storm':
      return <CloudLightning className={className} />;
    case 'sandstorm':
      return <Wind className={className} />;
    case 'clear':
    default:
      return <Sun className={className} />;
  }
}

interface TopBarProps {
  snapshot: BattleSnapshot;
  mapId: MapId;
  weatherId: WeatherId;
  darkMap: boolean;
  soundEnabled: boolean;
  onSelectMap: (id: MapId) => void;
  onSelectWeather: (id: WeatherId) => void;
  onToggleSound: () => void;
  onTogglePause: () => void;
  onToggleSpeed: () => void;
  onUndo: () => void;
  onClear: () => void;
  onReplay: () => void;
  onSelectPreset: (preset: BattlePreset) => void;
}

export function TopBar({
  snapshot,
  mapId,
  weatherId,
  darkMap,
  soundEnabled,
  onSelectMap,
  onSelectWeather,
  onToggleSound,
  onTogglePause,
  onToggleSpeed,
  onUndo,
  onClear,
  onReplay,
  onSelectPreset,
}: TopBarProps) {
  const [openMenu, setOpenMenu] = useState<'map' | 'weather' | 'preset' | null>(null);
  const menusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onDocClick = (e: MouseEvent) => {
      if (menusRef.current && !menusRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', onDocClick);
    return () => window.removeEventListener('mousedown', onDocClick);
  }, [openMenu]);

  const currentMap = MAP_MAP[mapId];
  const currentWeather = WEATHERS.find((w) => w.id === weatherId) ?? WEATHERS[0];

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between gap-2 px-3 pt-3 sm:gap-4 sm:px-6 sm:pt-4">
      {/* Brand mark */}
      <h1
        className={`pointer-events-auto text-lg font-bold tracking-tight whitespace-nowrap shrink-0 transition-colors sm:text-2xl ${
          darkMap ? 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]' : 'text-[#1E293B]'
        }`}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Vẽ Đại Chiến
      </h1>

      {/* Compact control cluster */}
      <div className="pointer-events-auto flex items-center gap-1 sm:gap-2">
        <div ref={menusRef} className="flex items-center gap-1 sm:gap-1.5">
          {/* Map selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((v) => (v === 'map' ? null : 'map'))}
              title={`Bản đồ: ${currentMap.name}`}
              aria-label={`Bản đồ: ${currentMap.name}`}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-[#1E293B]/15 bg-white/90 px-2.5 text-xs font-semibold text-[#1E293B] shadow-sm backdrop-blur-sm transition-colors hover:bg-white whitespace-nowrap shrink-0 sm:px-3 sm:text-[13px]"
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                style={{
                  background: `linear-gradient(135deg, ${currentMap.swatch} 55%, ${currentMap.accent} 55%)`,
                }}
              />
              <span className="hidden md:inline">{currentMap.name}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>

            {openMenu === 'map' && (
              <div className="absolute right-0 top-11 z-30 w-48 rounded-2xl border border-[#1E293B]/15 bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
                {MAPS.map((m) => {
                  const active = m.id === mapId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onSelectMap(m.id);
                        setOpenMenu(null);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#1E293B] text-white'
                          : 'text-[#1E293B] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border ${
                          active ? 'border-white/50' : 'border-black/15'
                        }`}
                        style={{
                          background: `linear-gradient(135deg, ${m.swatch} 55%, ${m.accent} 55%)`,
                        }}
                      />
                      <span>{m.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Weather selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((v) => (v === 'weather' ? null : 'weather'))}
              title={`Thời tiết: ${currentWeather.name}`}
              aria-label={`Thời tiết: ${currentWeather.name}`}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-[#1E293B]/15 bg-white/90 px-2.5 text-xs font-semibold text-[#1E293B] shadow-sm backdrop-blur-sm transition-colors hover:bg-white whitespace-nowrap shrink-0 sm:px-3 sm:text-[13px]"
            >
              <WeatherIcon id={weatherId} className="h-3.5 w-3.5 shrink-0 text-[#334155]" />
              <span className="hidden md:inline">{currentWeather.name}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>

            {openMenu === 'weather' && (
              <div className="absolute right-0 top-11 z-30 w-56 rounded-2xl border border-[#1E293B]/15 bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
                {WEATHERS.map((w) => {
                  const active = w.id === weatherId;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        onSelectWeather(w.id);
                        setOpenMenu(null);
                      }}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'bg-[#1E293B] text-white'
                          : 'text-[#1E293B] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <WeatherIcon
                        id={w.id}
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          active ? 'text-white' : 'text-[#475569]'
                        }`}
                      />
                      <span className="flex flex-col">
                        <span className="text-[13px] font-semibold leading-tight">{w.name}</span>
                        <span
                          className={`text-[11px] leading-snug ${
                            active ? 'text-white/75' : 'text-[#64748B]'
                          }`}
                        >
                          {w.effectHint}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Preset selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((v) => (v === 'preset' ? null : 'preset'))}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-[#1E293B]/15 bg-white/90 px-2.5 text-xs font-semibold text-[#1E293B] shadow-sm backdrop-blur-sm transition-colors hover:bg-white whitespace-nowrap shrink-0 sm:px-3 sm:text-[13px]"
            >
              <span>Cảnh mẫu</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>

            {openMenu === 'preset' && (
              <div className="absolute right-0 top-11 z-30 w-64 rounded-2xl border border-[#1E293B]/15 bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
                {BATTLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset);
                      setOpenMenu(null);
                    }}
                    className="flex w-full flex-col items-start rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#FAF8F4]"
                  >
                    <span className="text-[13px] font-semibold text-[#1E293B]">
                      {preset.name}
                    </span>
                    <span className="text-[11px] leading-snug text-[#64748B]">
                      {preset.description}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Undo */}
        <button
          type="button"
          onClick={onUndo}
          disabled={!snapshot.canUndo}
          title="Hoàn tác nét vẽ (Ctrl+Z)"
          aria-label="Hoàn tác"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1E293B]/15 bg-white/90 text-[#1E293B] shadow-sm backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-40 disabled:pointer-events-none"
        >
          <Undo2 className="h-4 w-4" />
        </button>

        {/* Replay saved team setup */}
        {snapshot.teamMode && snapshot.hasSavedSetup && snapshot.phase !== 'setup' && (
          <button
            type="button"
            onClick={onReplay}
            title="Xếp lại đội hình ban đầu"
            aria-label="Xếp lại đội hình"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1E293B]/15 bg-white/90 text-[#1E293B] shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}

        {/* Speed toggle */}
        <button
          type="button"
          onClick={onToggleSpeed}
          title="Đổi tốc độ mô phỏng"
          aria-label="Đổi tốc độ"
          className={`flex h-9 min-w-9 items-center justify-center rounded-xl border px-2 text-xs font-semibold tabular-nums shadow-sm backdrop-blur-sm transition-colors ${
            snapshot.speed === 2
              ? 'border-[#1E293B] bg-[#1E293B] text-white'
              : 'border-[#1E293B]/15 bg-white/90 text-[#1E293B] hover:bg-white'
          }`}
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {snapshot.speed}x
        </button>

        {/* Pause / Play */}
        <button
          type="button"
          onClick={onTogglePause}
          title={snapshot.paused ? 'Tiếp tục (Space)' : 'Tạm dừng (Space)'}
          aria-label={snapshot.paused ? 'Tiếp tục' : 'Tạm dừng'}
          className={`flex h-9 w-9 items-center justify-center rounded-xl border shadow-sm backdrop-blur-sm transition-colors ${
            snapshot.paused
              ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
              : 'border-[#1E293B]/15 bg-white/90 text-[#1E293B] hover:bg-white'
          }`}
        >
          {snapshot.paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
        </button>

        {/* Sound toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1E293B]/15 bg-white/90 text-[#1E293B] shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-50" />}
        </button>

        {/* Clear field */}
        <button
          type="button"
          onClick={onClear}
          disabled={snapshot.totalUnits === 0 && snapshot.totalTerrain === 0}
          title="Xóa toàn bộ chiến trường (C)"
          aria-label="Xóa toàn bộ"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1E293B]/15 bg-white/90 text-[#DC2626] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#FEF2F2] disabled:opacity-40 disabled:pointer-events-none"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
