import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useToastStore } from '../store/toast';
import { cn } from '../lib/cn';

const toneMap = {
  success: { icon: CheckCircle2, class: 'bg-lime' },
  error: { icon: XCircle, class: 'bg-danger text-white' },
  warning: { icon: AlertTriangle, class: 'bg-sun' },
  info: { icon: Info, class: 'bg-paper' },
};

export function ToastViewport() {
  const { toasts, remove } = useToastStore();
  return (
    <div className="pointer-events-none fixed bottom-20 right-3 z-[100] flex w-[min(360px,calc(100vw-1.5rem))] flex-col gap-2 sm:bottom-5">
      {toasts.map((toast) => {
        const tone = toneMap[toast.tone];
        const Icon = tone.icon;
        return (
          <div key={toast.id} className={cn('pointer-events-auto flex items-start gap-2 border-2 border-ink p-3 shadow-brut animate-slide-up', tone.class)} role="status">
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{toast.title}</p>
              {toast.body && <p className="mt-0.5 text-xs opacity-75">{toast.body}</p>}
            </div>
            <button onClick={() => remove(toast.id)} className="opacity-60 hover:opacity-100" aria-label="Dismiss notification">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
