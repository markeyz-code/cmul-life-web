import { cn } from '../../lib/cn';

export function LandingBrand({ className, markSize = 30 }: { className?: string; markSize?: number }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg width={markSize} height={markSize} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
        <path
          d="M20 1.5 23.8 12.5 35 9.5 28.4 18.6 39 23 27.8 24 29.8 35 20.3 27.7 10.2 35 12.2 24 1 23 11.6 18.6 5 9.5 16.2 12.5Z"
          fill="#D7FF3F"
          stroke="#071711"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="4.4" fill="#071711" />
        <circle cx="18.4" cy="18.6" r="1" fill="#D7FF3F" />
        <circle cx="21.6" cy="18.6" r="1" fill="#D7FF3F" />
      </svg>
      <span className="font-brand text-[19px] leading-none tracking-[-0.055em] sm:text-[22px]">
        <span className="text-[#F7F1DF]">CMUL</span> <span className="text-[#D7FF3F]">LIFE</span>
      </span>
    </div>
  );
}
