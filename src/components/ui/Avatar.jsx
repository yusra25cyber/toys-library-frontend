import { useMemo } from 'react';
import { createAvatar } from '@dicebear/core';
import {
  adventurerNeutral,
  avataaarsNeutral,
  bigEarsNeutral,
  loreleiNeutral,
  micah,
  openPeeps,
  personas,
  pixelArtNeutral,
} from '@dicebear/collection';
import { cn } from '../../lib/utils';

export const avatarStyles = {
  adventurerNeutral,
  avataaarsNeutral,
  bigEarsNeutral,
  loreleiNeutral,
  micah,
  openPeeps,
  personas,
  pixelArtNeutral,
};

export const avatarStyleNames = Object.keys(avatarStyles);

const sizes = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
  '2xl': 'w-20 h-20',
  '3xl': 'w-24 h-24',
};

const shapes = {
  default: 'rounded-lg',
  circle: 'rounded-full',
};

function pickStyle(seed) {
  let hash = 0;
  const str = seed || 'default';
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  const names = avatarStyleNames;
  return avatarStyles[names[Math.abs(hash) % names.length]];
}

export function Avatar({ src, name, seed, style: styleName, size = 'md', shape = 'default', className }) {
  const dicebearSvg = useMemo(() => {
    const style = styleName ? avatarStyles[styleName] : pickStyle(seed || name);
    if (!style) return '';
    const avatar = createAvatar(style, {
      seed: seed || name || 'default',
    });
    return avatar.toString();
  }, [seed, name, styleName]);

  const dataUri = useMemo(() => {
    if (!dicebearSvg) return '';
    return `data:image/svg+xml;utf8,${encodeURIComponent(dicebearSvg)}`;
  }, [dicebearSvg]);

  const imgSrc = src || dataUri;

  return (
    <img
      src={imgSrc}
      alt={name ? `${name}'s avatar` : 'Avatar'}
      role="img"
      aria-label={name ? `${name}'s avatar` : 'Avatar'}
      className={cn(
        'shrink-0 object-cover bg-surface-alt border border-border',
        sizes[size],
        shapes[shape],
        className
      )}
      onError={(e) => {
        if (e.target.src !== dataUri) {
          e.target.src = dataUri;
        }
      }}
    />
  );
}
