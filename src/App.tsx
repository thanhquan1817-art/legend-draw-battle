import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import { PaletteDock } from './components/PaletteDock';
import { TallyPanel } from './components/TallyPanel';
import { TopBar } from './components/TopBar';
import { CATALOG_MAP, CATEGORIES, getItemsByCategory } from './game/catalog';
import { BattleEngine } from './game/engine';
import { MAP_MAP, MapId, WeatherId } from './game/environment';
import { BATTLE_PRESETS } from './game/presets';
import { sound } from './game/sound';
import {
  BattlePreset,
  BattleSnapshot,
  BrushSize,
  CategoryId,
  EntityKind,
} from './game/types';

const INITIAL_SNAPSHOT: BattleSnapshot = {
  teamMode: false,
  phase: 'sandbox',
  winner: null,
  paused: false,
  speed: 1,
  totalUnits: 0,
  totalTerrain: 0,
  redAlive: 0,
  blueAlive: 0,
  redTotal: 0,
  blueTotal: 0,
  counts: {},
  canUndo: false,
  hasSavedSetup: false,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BattleEngine | null>(null);
  const drawingRef = useRef<{ active: boolean; pointerId: number | null; erase: boolean }>({
    active: false,
    pointerId: null,
    erase: false,
  });

  const [snapshot, setSnapshot] = useState<BattleSnapshot>(INITIAL_SNAPSHOT);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('army');
  const [selectedKind, setSelectedKind] = useState<EntityKind>('soldier');
  const [isEraser, setIsEraser] = useState(false);
  const [brushSize, setBrushSize] = useState<BrushSize>('md');
  const [lockedTeam, setLockedTeam] = useState<'auto' | 'red' | 'blue'>('auto');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [mapId, setMapId] = useState<MapId>('paper');
  const [weatherId, setWeatherId] = useState<WeatherId>('clear');

  // Initialize simulation engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new BattleEngine(canvas, (next) => {
      setSnapshot(next);
    });
    engineRef.current = engine;
    engine.startLoop();

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      engine.stopLoop();
      engineRef.current = null;
    };
  }, []);

  // Sync tool parameters to engine
  useEffect(() => {
    engineRef.current?.setTool(selectedKind, isEraser);
  }, [selectedKind, isEraser]);

  useEffect(() => {
    engineRef.current?.setBrushSize(brushSize);
  }, [brushSize]);

  useEffect(() => {
    engineRef.current?.setLockedTeam(lockedTeam);
  }, [lockedTeam]);

  useEffect(() => {
    engineRef.current?.setMap(mapId);
  }, [mapId]);

  useEffect(() => {
    engineRef.current?.setWeather(weatherId);
  }, [weatherId]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        engineRef.current?.togglePause();
      } else if (e.key === 'e' || e.key === 'E') {
        setIsEraser((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        engineRef.current?.undoLastStroke();
      } else if (e.key === 'c' || e.key === 'C') {
        engineRef.current?.clearField();
      } else if (/^[1-7]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const cat = CATEGORIES[idx];
        if (cat) {
          setActiveCategory(cat.id);
          setIsEraser(false);
          const first = getItemsByCategory(cat.id)[0];
          if (first) setSelectedKind(first.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const getCanvasPoint = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const engine = engineRef.current;
      if (!engine) return;
      // Right-click erases smoothly
      const forceErase = e.button === 2;
      drawingRef.current = { active: true, pointerId: e.pointerId, erase: forceErase };
      e.currentTarget.setPointerCapture(e.pointerId);
      const pt = getCanvasPoint(e);
      engine.setHoverPos(pt);
      engine.beginStroke(pt.x, pt.y, forceErase);
    },
    [getCanvasPoint]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const engine = engineRef.current;
      if (!engine) return;
      const pt = getCanvasPoint(e);
      engine.setHoverPos(pt);
      if (drawingRef.current.active && drawingRef.current.pointerId === e.pointerId) {
        engine.continueStroke(pt.x, pt.y, drawingRef.current.erase);
      }
    },
    [getCanvasPoint]
  );

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawingRef.current.pointerId === e.pointerId) {
      drawingRef.current = { active: false, pointerId: null, erase: false };
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      engineRef.current?.endStroke();
    }
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (!drawingRef.current.active) {
      engineRef.current?.setHoverPos(null);
    }
  }, []);

  const handleSelectCategory = useCallback((cat: CategoryId) => {
    setActiveCategory(cat);
    setIsEraser(false);
    // Keep current selection if already in this category
    if (CATALOG_MAP[selectedKind].category !== cat) {
      const first = getItemsByCategory(cat)[0];
      if (first) setSelectedKind(first.id);
    }
  }, [selectedKind]);

  const handleSelectKind = useCallback((kind: EntityKind) => {
    setSelectedKind(kind);
    setIsEraser(false);
  }, []);

  const handleToggleSound = useCallback(() => {
    sound.unlock();
    setSoundEnabled((prev) => {
      const next = !prev;
      sound.setEnabled(next);
      return next;
    });
  }, []);

  const handleSelectPreset = useCallback((preset: BattlePreset) => {
    engineRef.current?.loadPreset(preset);
  }, []);

  const currentMap = MAP_MAP[mapId];
  const darkMap = currentMap.dark;
  const isEmpty = snapshot.totalUnits === 0 && snapshot.totalTerrain === 0;
  const redPct =
    snapshot.redAlive + snapshot.blueAlive > 0
      ? (snapshot.redAlive / (snapshot.redAlive + snapshot.blueAlive)) * 100
      : 50;

  return (
    <main
      className="relative h-screen w-screen overflow-hidden"
      style={{ backgroundColor: currentMap.swatch }}
    >
      {/* Full-viewport interactive sketchbook canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onContextMenu={(e) => e.preventDefault()}
        className={`block h-full w-full ${isEraser ? 'cursor-cell' : 'cursor-crosshair'}`}
      />

      {/* Minimal top header */}
      <TopBar
        snapshot={snapshot}
        mapId={mapId}
        weatherId={weatherId}
        darkMap={darkMap}
        soundEnabled={soundEnabled}
        onSelectMap={setMapId}
        onSelectWeather={setWeatherId}
        onToggleSound={handleToggleSound}
        onTogglePause={() => engineRef.current?.togglePause()}
        onToggleSpeed={() => engineRef.current?.toggleSpeed()}
        onUndo={() => engineRef.current?.undoLastStroke()}
        onClear={() => engineRef.current?.clearField()}
        onReplay={() => engineRef.current?.replaySavedSetup()}
        onSelectPreset={handleSelectPreset}
      />

      {/* Team Battle Top Balance Bar & Team Labels */}
      {snapshot.teamMode && (
        <div className="pointer-events-none fixed left-1/2 top-14 z-10 flex w-[min(340px,86vw)] -translate-x-1/2 flex-col items-center gap-1.5 lg:top-4">
          <div className="flex w-full items-center justify-between text-xs font-bold">
            <span
              className={`tabular-nums ${darkMap ? 'text-[#FCA5A5]' : 'text-[#DC2626]'}`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              ĐỎ · {snapshot.redAlive}
            </span>
            <span
              className={`tabular-nums ${darkMap ? 'text-[#93C5FD]' : 'text-[#2563EB]'}`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {snapshot.blueAlive} · XANH
            </span>
          </div>
          <div
            className={`flex h-2 w-full overflow-hidden rounded-full ${
              darkMap ? 'bg-white/20' : 'bg-[#1E293B]/10'
            }`}
          >
            <div
              className="h-full bg-[#EF4444] transition-all duration-200"
              style={{ width: `${redPct}%` }}
            />
            <div
              className="h-full bg-[#3B82F6] transition-all duration-200"
              style={{ width: `${100 - redPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Team Battle Setup START Button */}
      {snapshot.teamMode && snapshot.phase === 'setup' && (
        <div className="pointer-events-none fixed left-1/2 bottom-[148px] z-20 flex -translate-x-1/2 flex-col items-center gap-2 sm:bottom-[124px]">
          <button
            type="button"
            disabled={snapshot.redAlive === 0 && snapshot.blueAlive === 0}
            onClick={() => engineRef.current?.startTeamBattle()}
            className={`pointer-events-auto flex items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-bold shadow-lg transition-all hover:scale-[1.03] active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none ${
              darkMap
                ? 'bg-white text-[#0F172A] hover:bg-slate-100'
                : 'bg-[#1E293B] text-white hover:bg-[#0F172A]'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>BẮT ĐẦU</span>
          </button>
        </div>
      )}

      {/* Subtle empty-canvas guidance (disappears the instant you draw) */}
      {isEmpty && (
        <div className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center px-6 pb-20 text-center">
          <p
            className={`max-w-md text-2xl font-bold tracking-tight sm:text-3xl ${
              darkMap ? 'text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : 'text-[#1E293B]/80'
            }`}
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            {snapshot.teamMode
              ? 'Vẽ Đội Đỏ bên trái và Đội Xanh bên phải'
              : 'Kéo chuột để vẽ quân lên giấy'}
          </p>
          <p className={`mt-2 max-w-sm text-sm ${darkMap ? 'text-slate-300' : 'text-[#64748B]'}`}>
            Chọn lính, quái thú, pháp sư hoặc địa hình bên dưới để xem chúng tự động đại chiến.
          </p>
          <button
            type="button"
            onClick={() => engineRef.current?.loadPreset(BATTLE_PRESETS[0])}
            className="pointer-events-auto mt-5 flex items-center gap-2 rounded-xl border border-[#1E293B]/15 bg-white/90 px-4 py-2 text-xs font-semibold text-[#1E293B] shadow-sm transition-all hover:bg-white hover:shadow-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
            <span>Thử ngay: {BATTLE_PRESETS[0].name}</span>
          </button>
        </div>
      )}

      {/* Team Battle Victory Banner */}
      {snapshot.teamMode && snapshot.phase === 'finished' && snapshot.winner && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 rounded-3xl border border-[#1E293B]/15 bg-white/95 px-8 py-6 text-center shadow-xl backdrop-blur-md">
          <span
            className={`text-2xl font-bold sm:text-3xl ${
              snapshot.winner === 'red'
                ? 'text-[#DC2626]'
                : snapshot.winner === 'blue'
                ? 'text-[#2563EB]'
                : 'text-[#1E293B]'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {snapshot.winner === 'red'
              ? 'Đội Đỏ chiến thắng!'
              : snapshot.winner === 'blue'
              ? 'Đội Xanh chiến thắng!'
              : 'Hòa rồi!'}
          </span>
          <div className="pointer-events-auto flex items-center gap-2.5">
            {snapshot.hasSavedSetup && (
              <button
                type="button"
                onClick={() => engineRef.current?.replaySavedSetup()}
                className="flex items-center gap-1.5 rounded-xl bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F172A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Chơi lại</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => engineRef.current?.clearField()}
              className="rounded-xl border border-[#1E293B]/15 bg-[#FAF8F4] px-4 py-2 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-white"
            >
              Vẽ trận mới
            </button>
          </div>
        </div>
      )}

      {/* Live unit count tally on bottom-left */}
      <TallyPanel snapshot={snapshot} darkMap={darkMap} />

      {/* Tactile bottom drawing palette */}
      <PaletteDock
        activeCategory={activeCategory}
        selectedKind={selectedKind}
        isEraser={isEraser}
        brushSize={brushSize}
        teamMode={snapshot.teamMode}
        lockedTeam={lockedTeam}
        onSelectCategory={handleSelectCategory}
        onSelectKind={handleSelectKind}
        onToggleEraser={() => setIsEraser((v) => !v)}
        onChangeBrushSize={setBrushSize}
        onToggleTeamMode={() => engineRef.current?.setTeamMode(!snapshot.teamMode)}
        onChangeLockedTeam={setLockedTeam}
      />
    </main>
  );
}
