import { useMemo } from 'react';
import { getEntityIconUrl } from '../game/renderer';
import { EntityKind } from '../game/types';

interface UnitIconProps {
  kind: EntityKind;
  size?: number;
  className?: string;
  alt?: string;
}

export function UnitIcon({ kind, size = 40, className = '', alt }: UnitIconProps) {
  const src = useMemo(() => getEntityIconUrl(kind, size), [kind, size]);
  if (!src) return null;
  return (
    <img
      src={src}
      alt={alt ?? kind}
      width={size}
      height={size}
      draggable={false}
      className={`pointer-events-none select-none object-contain ${className}`}
    />
  );
}
