import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from './Button';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(localStorage.getItem('cmul.install.dismissed') === '1');
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  if (!event || dismissed) return null;
  return (
    <div className="fixed bottom-20 left-3 z-50 max-w-[300px] border-2 border-ink bg-paper p-3 shadow-brut lg:bottom-6">
      <button
        onClick={() => {
          setDismissed(true);
          localStorage.setItem('cmul.install.dismissed', '1');
        }}
        className="absolute right-1.5 top-1.5 text-ink/40 hover:text-ink"
        aria-label="Dismiss install prompt"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <p className="font-display text-sm uppercase">Install CMUL Life</p>
      <p className="mt-1 text-[11px] text-ink/60">Keep the map and guides close, even on a slow connection.</p>
      <Button
        size="sm"
        className="mt-2"
        iconLeft={<Download className="h-3.5 w-3.5" />}
        onClick={async () => {
          await event.prompt();
          const choice = await event.userChoice;
          if (choice.outcome === 'accepted') setDismissed(true);
        }}
      >
        Install app
      </Button>
    </div>
  );
}
