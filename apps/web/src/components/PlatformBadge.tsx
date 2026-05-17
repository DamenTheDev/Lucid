import React from 'react';
import type { PlatformDTO } from '@lucid/core';

interface Props {
  platform?: PlatformDTO;
}

const PLATFORM_COLORS: Record<string, string> = {
  discord: '#5865F2',
  instagram: '#E1306C',
};

const PLATFORM_LABELS: Record<string, string> = {
  discord: 'D',
  instagram: 'I',
};

export function PlatformBadge({ platform }: Props): JSX.Element {
  if (!platform) {
    return <span className="platform-badge platform-badge--unknown">?</span>;
  }

  const color = PLATFORM_COLORS[platform.type] ?? '#888';
  const label = PLATFORM_LABELS[platform.type] ?? platform.type[0].toUpperCase();

  return (
    <span
      className={`platform-badge platform-badge--${platform.type}`}
      style={{ backgroundColor: color }}
      title={platform.name}
      aria-label={platform.name}
    >
      {label}
    </span>
  );
}
