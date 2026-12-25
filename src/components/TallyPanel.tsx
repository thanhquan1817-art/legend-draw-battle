import { CATALOG_MAP } from '../game/catalog';
import { BattleSnapshot, UnitKind } from '../game/types';
import { UnitIcon } from './UnitIcon';

interface TallyPanelProps {
  snapshot: BattleSnapshot;
  darkMap?: boolean;
}

export function TallyPanel({ snapshot, darkMap = false }: TallyPanelProps) {
  const entries = (Object.entries(snapshot.counts) as [
    UnitKind,
    { total: number; red: number; blue: number },
  ][])
    .filter(([, data]) => data && data.total > 0)
    .sort((a, b) => b[1].total - a[1].total);

  if (entries.length === 0) return null;

  return (
    <aside className="pointer-events-none fixed bottom-28 left-4 z-10 hidden max-h-[42vh] w-44 flex-col gap-1 overflow-hidden sm:flex sm:bottom-32 lg:bottom-28">
      <div
        className={`mb-0.5 flex items-center gap-1.5 text-[11px] font-semibold ${
          darkMap ? 'text-slate-300' : 'text-[#64748B]'
        }`}
      >
        <span>Còn sống</span>
        <span aria-hidden="true">·</span>
        <span
          className={`tabular-nums ${darkMap ? 'text-white' : 'text-[#1E293B]'}`}
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {snapshot.totalUnits}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        {entries.slice(0, 8).map(([kind, data]) => {
          const item = CATALOG_MAP[kind];
          return (
            <div
              key={kind}
              className={`flex items-center justify-between gap-2 rounded-lg px-1.5 py-0.5 text-xs backdrop-blur-[2px] ${
                darkMap ? 'bg-[#0F172A]/65 text-slate-100' : 'bg-[#FAF8F4]/80 text-[#334155]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <UnitIcon kind={kind} size={22} alt={item.name} />
                <span className={`truncate font-medium ${darkMap ? 'text-slate-100' : 'text-[#334155]'}`}>
                  {item.name}
                </span>
              </div>
              {snapshot.teamMode ? (
                <div
                  className="flex shrink-0 items-center gap-1 text-[11px] font-semibold tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {data.red > 0 && (
                    <span className={darkMap ? 'text-[#FCA5A5]' : 'text-[#DC2626]'}>{data.red}</span>
                  )}
                  {data.red > 0 && data.blue > 0 && (
                    <span className={darkMap ? 'text-slate-400' : 'text-[#94A3B8]'}>/</span>
                  )}
                  {data.blue > 0 && (
                    <span className={darkMap ? 'text-[#93C5FD]' : 'text-[#2563EB]'}>{data.blue}</span>
                  )}
                </div>
              ) : (
                <span
                  className={`shrink-0 text-[11px] font-semibold tabular-nums ${
                    darkMap ? 'text-white' : 'text-[#1E293B]'
                  }`}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {data.total}
                </span>
              )}
            </div>
          );
        })}
        {entries.length > 8 && (
          <div className={`px-1.5 text-[11px] ${darkMap ? 'text-slate-300' : 'text-[#64748B]'}`}>
            +{entries.length - 8} loại khác
          </div>
        )}
      </div>
    </aside>
  );
}
