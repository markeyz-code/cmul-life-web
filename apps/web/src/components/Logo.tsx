import { cn } from '../lib/cn';

export function LogoMark({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="CMUL Life route mark"
      className={cn('shrink-0', className)}
    >
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#0B3D2E" stroke="#10130F" strokeWidth="2" />
      <path
        d="M14 46 L24 37 L24 25 L36 25 L36 16 L50 16"
        fill="none"
        stroke="#F7F1E3"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="25" r="7.5" fill="#D7FF3F" stroke="#10130F" strokeWidth="2" />
      <circle cx="36" cy="25" r="2.5" fill="#0B3D2E" />
      <circle cx="50" cy="16" r="5" fill="#FF5A36" stroke="#10130F" strokeWidth="2" />
      <rect x="10" y="43" width="8" height="8" rx="1.5" fill="#FFC53D" stroke="#10130F" strokeWidth="2" />
    </svg>
  );
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark size={compact ? 34 : 42} />
      <div className="leading-none">
        <div className="font-brand text-lg uppercase tracking-[-0.04em] text-ink sm:text-xl">
          CMUL<span className="text-orange"> Life</span>
        </div>
        {!compact && (
          <div className="mt-1 font-mono text-[8px] font-semibold uppercase tracking-[0.2em] text-ink/55">
            Campus · Hospital · Hustle
          </div>
        )}
      </div>
    </div>
  );
}
