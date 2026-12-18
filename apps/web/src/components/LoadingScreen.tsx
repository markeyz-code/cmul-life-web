import { LogoMark } from './Logo';

export function LoadingScreen({ label = 'Loading campus…' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-cream p-6">
      <div className="relative">
        <LogoMark size={74} />
        <span className="absolute -inset-3 animate-ping border-2 border-forest/20" />
      </div>
      <div className="text-center">
        <p className="font-display text-lg uppercase">CMUL Life</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.24em] text-ink/50">{label}</p>
      </div>
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-2 w-2 animate-bounce bg-forest" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </div>
    </div>
  );
}
