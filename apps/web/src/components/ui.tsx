import { X, AlertTriangle, ShieldCheck, Info } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Button } from './Button';

export function Card({ children, className, flat = false }: { children: ReactNode; className?: string; flat?: boolean }) {
  return <div className={cn(flat ? 'panel-flat' : 'panel', className)}>{children}</div>;
}

export function ProgressBar({
  value,
  max = 100,
  className,
  tone = 'forest',
  label,
}: {
  value: number;
  max?: number;
  className?: string;
  tone?: 'forest' | 'lime' | 'orange' | 'sky' | 'danger' | 'plum' | 'sun';
  label?: string;
}) {
  const percent = Math.min(100, Math.max(0, (value / Math.max(1, max)) * 100));
  const tones = {
    forest: 'bg-forest',
    lime: 'bg-lime',
    orange: 'bg-orange',
    sky: 'bg-sky',
    danger: 'bg-danger',
    plum: 'bg-plum',
    sun: 'bg-sun',
  };
  return (
    <div className={cn('h-2.5 w-full border border-ink bg-cream', className)} aria-label={label} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className={cn('h-full transition-[width] duration-500', tones[tone])} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('block', className)}>
      <span className="label">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink/55">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-semibold text-danger">{error}</span>}
    </label>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  width = 'max-w-lg',
  dismissible = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: string;
  dismissible?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, dismissible, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-night/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 cursor-default" aria-label="Close dialog" onClick={dismissible ? onClose : undefined} tabIndex={-1} />
      <div className={cn('panel relative z-10 max-h-[92vh] w-full overflow-y-auto bg-paper', width, 'animate-slide-up sm:shadow-brut-lg')}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-ink/10 bg-white px-4 py-3 text-ink">
          <h2 className="h3 text-ink">{title}</h2>
          {dismissible && (
            <button onClick={onClose} className="border border-ink/10 p-1 text-ink hover:bg-[#F2F7EE]" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('no-scrollbar flex gap-1 overflow-x-auto border-2 border-ink bg-paper p-1', className)} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'whitespace-nowrap px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors',
            active === tab.id ? 'bg-[#B8F26B] text-[#07151D]' : 'text-ink/65 hover:bg-lime/40 hover:text-ink',
          )}
        >
          {tab.label}
          {tab.count !== undefined && <span className="ml-1.5 font-mono text-[10px] opacity-70">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SafetyBar({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        'border-y border-ink/10 bg-white text-ink/65',
        compact ? 'px-3 py-1' : 'px-4 py-2',
      )}
      role="note"
      aria-label="Safety disclaimer"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 text-center sm:justify-center">
        <AlertTriangle className="h-4 w-4 shrink-0 text-[#A56A00]" aria-hidden />
        <p className={cn('font-semibold', compact ? 'text-[10px] leading-tight' : 'text-xs')}>
          <strong className="uppercase tracking-wide text-[#0B5D43]">Educational only.</strong> Not medical advice. In an emergency,
          go to the nearest emergency unit.{' '}
          <span className="hidden sm:inline">Game Naira is fictional and cannot be withdrawn.</span>
        </p>
      </div>
    </div>
  );
}

export function DisclaimerCard({ className, dense = false }: { className?: string; dense?: boolean }) {
  return (
    <div className={cn('border-2 border-ink bg-sun/60 p-3', className)}>
      <div className="flex gap-2">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div className={cn('text-ink/80', dense ? 'text-[11px]' : 'text-xs')}>
          <p className="font-bold uppercase tracking-wide text-ink">Unofficial educational project</p>
          <p className="mt-1 leading-relaxed">
            CMUL Life is not endorsed by CMUL or LUTH. Map routes, fees, timetables, cases and procedures are editable
            sample data. Verify everything with official sources. No real patient data. In an emergency, go to the
            nearest emergency unit.
          </p>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border-2 border-dashed border-ink/30 bg-cream/50 px-4 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center border-2 border-ink bg-sun/60">{icon ?? <Info className="h-5 w-5" />}</div>
      <h3 className="font-display text-base uppercase">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink/60">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingBlock({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex min-h-[30vh] flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 animate-spin border-4 border-ink border-t-lime" />
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/55">{label}</p>
    </div>
  );
}

export function ErrorBlock({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="panel border-danger bg-danger/10 p-5">
      <h3 className="font-display uppercase text-danger">Something blocked the route</h3>
      <p className="mt-1 text-sm text-ink/70">{message}</p>
      {retry && (
        <Button variant="dark" size="sm" className="mt-3" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  body,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div>
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="h2">{title}</h1>
        {body && <p className="mt-2 max-w-2xl text-sm text-ink/60">{body}</p>}
      </div>
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = 'cream',
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: 'cream' | 'lime' | 'orange' | 'forest' | 'sun';
  icon?: ReactNode;
}) {
  const tones = {
    cream: 'bg-paper',
    lime: 'bg-lime',
    orange: 'bg-orange',
    forest: 'bg-forest text-cream',
    sun: 'bg-sun',
  };
  return (
    <div className={cn('border-2 border-ink p-3 shadow-brut-sm', tones[tone])}>
      <div className="flex items-center justify-between">
        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] opacity-65">{label}</p>
        {icon}
      </div>
      <p className="stat-num mt-1.5">{value}</p>
      {hint && <p className="mt-1 text-[10px] opacity-60">{hint}</p>}
    </div>
  );
}
