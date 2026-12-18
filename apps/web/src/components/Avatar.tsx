import { useId } from 'react';
import type { AvatarConfig } from '@cmul/shared';
import { cn } from '../lib/cn';

const HAIR_COLORS = ['#0B0B0B', '#1A120C', '#2B1B12', '#4A2C1A', '#6B4A2F', '#8A6A4A', '#C9C3B8'];

export function Avatar({
  avatar,
  size = 40,
  className,
  label,
  online,
  frame,
  portrait,
}: {
  avatar: AvatarConfig;
  size?: number;
  className?: string;
  label?: string;
  online?: boolean;
  frame?: boolean;
  /** Optional, device-local portrait data URL. Never sent to the API. */
  portrait?: string | null;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hairColor = avatar.hairColor || HAIR_COLORS[Math.abs(hash(avatar.hair)) % HAIR_COLORS.length];
  const skinLight = shade(avatar.skin, 0.16);
  const skinDeep = shade(avatar.skin, -0.22);
  const outfitLight = shade(avatar.outfit, 0.18);
  const outfitDeep = shade(avatar.outfit, -0.25);
  const wrapColor = avatar.hairColor && avatar.hairColor !== '#0B0B0B' ? avatar.hairColor : '#C24B2A';

  return (
    <div
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      title={label}
    >
      {portrait ? (
        <img
          src={portrait}
          alt={label ? `${label}'s portrait` : 'Player portrait'}
          width={size}
          height={size}
          draggable={false}
          className={cn(
            'overflow-hidden rounded-full border-2 border-ink bg-cream object-cover',
            frame && 'shadow-brut-sm ring-2 ring-lime',
          )}
          style={{ width: size, height: size }}
        />
      ) : (
        <svg
          viewBox="0 0 80 80"
          width={size}
          height={size}
          role="img"
          aria-label={label ? `${label}'s avatar` : 'Player avatar'}
          className={cn('overflow-hidden rounded-full border-2 border-ink bg-cream', frame && 'shadow-brut-sm ring-2 ring-lime')}
        >
          <defs>
            <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={outfitLight} />
              <stop offset="100%" stopColor={outfitDeep} />
            </linearGradient>
            <pattern id={`ankara-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill={avatar.outfit} />
              <circle cx="3" cy="3" r="1.6" fill="rgba(247,241,227,0.55)" />
              <path d="M7 1 L9 5 L7 9 L5 5Z" fill="rgba(255,197,61,0.55)" />
            </pattern>
            <pattern id={`stripes-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill={avatar.outfit} />
              <path d="M0 2 H8 M0 6 H8" stroke="rgba(247,241,227,0.3)" strokeWidth="1" />
            </pattern>
          </defs>

          <rect width="80" height="80" fill={`url(#bg-${uid})`} />
          <circle cx="65" cy="15" r="24" fill="rgba(247,241,227,0.12)" />
          <circle cx="12" cy="68" r="18" fill="rgba(247,241,227,0.08)" />

          {/* shoulders / neck */}
          <path d="M7 80 Q10 59 31 54 L40 65 L49 54 Q70 59 73 80Z" fill={avatar.pattern && avatar.pattern !== 'solid' ? `url(#${avatar.pattern}-${uid})` : avatar.outfit} />
          <path d="M7 80 Q10 59 31 54 L34 61 Q22 65 18 80Z" fill="rgba(16,19,15,0.18)" />
          <path d="M40 65 L47 56 Q53 62 53 70 L40 80Z" fill="rgba(247,241,227,0.18)" />
          <rect x="35" y="47" width="10" height="12" rx="4" fill={skinDeep} />
          <path d="M31 54 Q40 63 49 54" fill="none" stroke={skinDeep} strokeWidth="2" />

          {/* ears */}
          <ellipse cx="23" cy="36" rx="4" ry="6" fill={skinDeep} />
          <ellipse cx="57" cy="36" rx="4" ry="6" fill={skinDeep} />
          {avatar.accessory === 'earrings' && (
            <g fill="#FFC53D" stroke="#10130F" strokeWidth="0.8">
              <circle cx="22" cy="42" r="2.2" />
              <circle cx="58" cy="42" r="2.2" />
            </g>
          )}

          {/* face and jaw */}
          <path d="M24 32 C24 17 31 11 40 11 C49 11 56 17 56 32 C56 45 49 55 40 55 C31 55 24 45 24 32Z" fill={avatar.skin} />
          <path d="M24 34 C28 40 31 46 40 55 C31 55 24 45 24 32Z" fill={shade(avatar.skin, -0.08)} />
          <path d="M40 17 C49 20 55 26 56 33 C52 28 47 24 40 22Z" fill={skinLight} opacity="0.45" />

          {/* hair */}
          <Hair avatar={avatar} hairColor={hairColor} wrapColor={wrapColor} />

          {/* brows, eyes, nose, lips */}
          <path d="M29 29 Q33 27 36 29" fill="none" stroke={shade(hairColor, -0.08)} strokeWidth="2" strokeLinecap="round" />
          <path d="M44 29 Q48 27 52 30" fill="none" stroke={shade(hairColor, -0.08)} strokeWidth="2" strokeLinecap="round" />
          <g>
            <ellipse cx="33" cy="34" rx="4.5" ry="2.8" fill="#EDE3D4" />
            <ellipse cx="47" cy="34" rx="4.5" ry="2.8" fill="#EDE3D4" />
            <circle cx="33.5" cy="34" r="1.9" fill="#3B2416" />
            <circle cx="46.5" cy="34" r="1.9" fill="#3B2416" />
            <circle cx="33.5" cy="34" r="0.95" fill="#10130F" />
            <circle cx="46.5" cy="34" r="0.95" fill="#10130F" />
            <circle cx="34.1" cy="33.4" r="0.45" fill="#FFFFFF" />
            <circle cx="47.1" cy="33.4" r="0.45" fill="#FFFFFF" />
          </g>
          <path d="M40 35 Q42.5 38 40 39.5 Q38.6 39 38 38.2" fill="none" stroke={skinDeep} strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
          <path d="M35 44 Q40 42.2 45 44" fill="none" stroke={shade(avatar.skin, -0.36)} strokeWidth="2" strokeLinecap="round" />
          <path d="M35 44 Q40 47.5 45 44" fill={shade(avatar.skin, -0.22)} stroke={shade(avatar.skin, -0.32)} strokeWidth="1" />
          <path d="M35.4 44 Q40 45.1 44.6 44" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="0.7" />
          <ellipse cx="31" cy="41" rx="3" ry="2" fill={skinLight} opacity="0.22" />
          <ellipse cx="49" cy="41" rx="3" ry="2" fill={skinLight} opacity="0.18" />

          {avatar.facialHair === 'beard' && (
            <path d="M25 39 C27 50 32 55 40 55 C48 55 53 50 55 39 C52 51 47 53 40 53 C33 53 28 51 25 39Z" fill={hairColor} opacity="0.9" />
          )}
          {avatar.facialHair === 'moustache' && (
            <path d="M34 43 Q37 41.5 40 43 Q43 41.5 46 43 Q43 45.2 40 44 Q37 45.2 34 43Z" fill={hairColor} />
          )}
          {avatar.facialHair === 'goatee' && (
            <path d="M36.5 47 Q40 45.5 43.5 47 Q43 52 40 53 Q37 52 36.5 47Z" fill={hairColor} opacity="0.92" />
          )}

          {/* stethoscope or lanyard */}
          {avatar.accessory === 'stethoscope' && (
            <g fill="none" stroke="#F7F1E3" strokeWidth="2" strokeLinecap="round">
              <path d="M26 54 Q26 67 35 67 L36 62" />
              <path d="M54 54 Q54 67 45 67 L44 62" />
              <circle cx="40" cy="64" r="3.4" fill="#F7F1E3" stroke="#10130F" strokeWidth="1" />
            </g>
          )}
          {avatar.accessory === 'lanyard' && (
            <g>
              <path d="M30 55 L35 72 L45 72 L50 55" fill="none" stroke="#D7FF3F" strokeWidth="2.2" />
              <rect x="36" y="69" width="8" height="9" rx="1" fill="#F7F1E3" stroke="#10130F" strokeWidth="1" />
            </g>
          )}

          {avatar.accessory === 'glasses' && (
            <g fill="none" stroke="#10130F" strokeWidth="1.7">
              <rect x="26" y="29" width="13" height="10" rx="3" fill="rgba(255,255,255,0.12)" />
              <rect x="41" y="29" width="13" height="10" rx="3" fill="rgba(255,255,255,0.12)" />
              <path d="M39 34 H41 M26 32 L22 31 M54 32 L58 31" strokeLinecap="round" />
            </g>
          )}

          {avatar.accessory === 'headwrap' && (
            <path d="M18 31 Q15 10 34 6 Q53 4 62 21 Q58 18 55 17 Q45 9 28 16 Q21 21 20 31Z" fill={wrapColor} />
          )}
          {avatar.accessory === 'cap' && (
            <g fill="#1D4ED8" stroke="#10130F" strokeWidth="1">
              <path d="M22 27 Q23 11 40 10 Q57 11 58 27 Q48 21 38 21 Q29 21 22 27Z" />
              <path d="M47 25 Q63 23 66 31 Q55 29 46 31Z" />
            </g>
          )}
        </svg>
      )}
      {online !== undefined && (
        <span
          className={cn(
            'absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-paper',
            online ? 'bg-emerald-500' : 'bg-night/25',
          )}
          aria-label={online ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
}

function Hair({ avatar, hairColor, wrapColor }: { avatar: AvatarConfig; hairColor: string; wrapColor: string }) {
  const hair = avatar.hair;
  if (avatar.accessory === 'headwrap' || hair === 'covered') {
    return (
      <g fill={avatar.accessory === 'headwrap' ? wrapColor : hairColor}>
        <path d="M19 31 Q16 10 36 6 Q55 4 62 22 Q55 16 44 14 Q29 12 22 22Z" />
        <path d="M19 31 Q24 20 38 17 Q54 17 61 29 Q52 23 40 24 Q28 25 19 31Z" opacity="0.82" />
        <path d="M22 29 Q27 30 32 29 M45 23 Q52 22 58 26" fill="none" stroke="rgba(16,19,15,0.22)" strokeWidth="1.3" />
      </g>
    );
  }
  if (hair === 'afro') {
    return (
      <g fill={hairColor}>
        <circle cx="40" cy="19" r="18" />
        <circle cx="25" cy="25" r="10" />
        <circle cx="55" cy="25" r="10" />
        <circle cx="31" cy="12" r="8" />
        <circle cx="49" cy="12" r="8" />
        <path d="M20 31 Q20 15 40 14 Q60 15 60 31 Q52 23 40 22 Q28 23 20 31Z" fill={shade(hairColor, 0.12)} />
      </g>
    );
  }
  if (hair === 'braids') {
    return (
      <g fill={hairColor}>
        <path d="M20 31 Q21 13 40 11 Q59 13 60 31 Q52 21 40 20 Q28 21 20 31Z" />
        <rect x="18" y="25" width="4" height="28" rx="2" />
        <rect x="24" y="23" width="3.5" height="32" rx="1.8" />
        <rect x="52" y="23" width="3.5" height="32" rx="1.8" />
        <rect x="58" y="25" width="4" height="28" rx="2" />
        <circle cx="40" cy="9" r="5" />
      </g>
    );
  }
  if (hair === 'locs') {
    return (
      <g fill={hairColor}>
        <path d="M20 31 Q21 13 40 11 Q59 13 60 31 Q52 21 40 20 Q28 21 20 31Z" />
        {[20, 25, 30, 50, 55, 60].map((x, index) => (
          <rect key={x} x={x} y={22 + (index % 2) * 3} width="2.8" height={24 + (index % 3) * 5} rx="1.4" />
        ))}
      </g>
    );
  }
  if (hair === 'bun') {
    return (
      <g fill={hairColor}>
        <path d="M20 31 Q21 13 40 11 Q59 13 60 31 Q52 21 40 20 Q28 21 20 31Z" />
        <circle cx="40" cy="9" r="7" />
      </g>
    );
  }
  if (hair === 'short' || hair === 'fade') {
    return (
      <g fill={hairColor}>
        <path d="M20 31 Q21 13 40 11 Q59 13 60 31 Q51 21 40 21 Q28 21 20 31Z" />
        {hair === 'fade' && <path d="M22 25 Q29 16 40 16 Q51 16 58 25 Q49 20 40 20 Q31 20 22 25Z" fill={shade(hairColor, 0.2)} />}
      </g>
    );
  }
  return <path d="M20 31 Q21 13 40 11 Q59 13 60 31 Q52 21 40 20 Q28 21 20 31Z" fill={hairColor} />;
}

function shade(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
  const number = parseInt(clean, 16);
  const r = (number >> 16) & 255;
  const g = (number >> 8) & 255;
  const b = number & 255;
  const mix = (channel: number) => Math.max(0, Math.min(255, Math.round(amount >= 0 ? channel + (255 - channel) * amount : channel * (1 + amount))));
  return `#${[mix(r), mix(g), mix(b)].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function hash(value: string): number {
  let out = 0;
  for (let i = 0; i < value.length; i++) out = (out << 5) - out + value.charCodeAt(i);
  return out;
}
