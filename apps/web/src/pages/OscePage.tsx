import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, CheckCircle2, Clock, RotateCcw, Stethoscope, XCircle } from 'lucide-react';
import type { OsceStation } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { EmptyState, LoadingBlock, SectionHead } from '../components/ui';
import { cn } from '../lib/cn';
import { toast } from '../store/toast';

type StationPublic = Omit<OsceStation, 'correctOrder'>;

export default function OscePage() {
  const [stations, setStations] = useState<StationPublic[]>([]);
  const [active, setActive] = useState<StationPublic | null>(null);
  const [order, setOrder] = useState<{ text: string; original: number }[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const setProfile = useGameStore((state) => state.setProfile);
  const profile = useGameStore((state) => state.profile);

  useEffect(() => {
    api.get<StationPublic[]>('/content/osce-stations')
      .then(setStations)
      .catch((err) => toast('OSCE stations unavailable', 'error', errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!active || result) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          void submitOrder(true);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, result]);

  const start = (station: StationPublic) => {
    const shuffled = shuffle(station.steps.map((text, original) => ({ text, original })));
    // Avoid accidentally starting in the correct order.
    if (shuffled.every((item, index) => item.original === index) && shuffled.length > 1) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    setActive(station);
    setOrder(shuffled);
    setSeconds(station.timeLimitSeconds);
    setResult(null);
  };

  const move = (index: number, direction: -1 | 1) => {
    const next = index + direction;
    if (next < 0 || next >= order.length) return;
    setOrder((items) => {
      const copy = [...items];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
  };

  const submitOrder = async (auto = false) => {
    if (!active || busy || result) return;
    setBusy(true);
    try {
      const response = await api.post<any>(`/student/osce/${active.id}/submit`, { order: order.map((item) => item.original) });
      setResult(response);
      if (response.profile) setProfile(response.profile);
      if (auto) toast('Time up', 'warning', 'Your current order was submitted automatically.');
    } catch (error) {
      toast('Could not submit station', 'error', errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (profile?.mode !== 'student') {
    return <div className="px-4 py-10"><EmptyState icon={<Stethoscope className="h-5 w-5" />} title="Student mode required" body="OSCE ordering stations are part of the student pathway." /></div>;
  }
  if (loading) return <LoadingBlock label="Setting up OSCE stations…" />;

  return (
    <div className="mx-auto max-w-5xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Student desk · OSCE"
        title="Order the steps before the bell."
        body="Five original sample stations for practical sequencing: hand hygiene, BP, history, SBAR and sterile gloves. Each is a game — real skills require supervised practice and local protocols."
        action={<Link to="/student"><Button variant="ghost">Student desk</Button></Link>}
      />

      {!active && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {stations.map((station) => (
            <div key={station.id} className="border-2 border-ink bg-paper p-4 shadow-brut-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center border-2 border-ink bg-sun"><Stethoscope className="h-5 w-5" /></div>
                <span className="chip">{station.timeLimitSeconds}s</span>
              </div>
              <p className="mt-3 font-mono text-[9px] font-bold uppercase tracking-wider text-orange">{station.courseCode}</p>
              <h3 className="mt-1 font-display text-base uppercase">{station.title}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-ink/55">{station.scenario}</p>
              <Button size="sm" variant="dark" className="mt-3" onClick={() => start(station)}>Start station</Button>
            </div>
          ))}
        </div>
      )}

      {active && !result && (
        <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_260px]">
          <div className="panel p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="eyebrow">{active.courseCode} · {active.title}</p>
                <h2 className="h3 mt-1">Put the steps in order</h2>
              </div>
              <div className={cn('flex items-center gap-1.5 border-2 border-ink px-2 py-1 font-mono text-sm font-bold', seconds <= 15 ? 'bg-danger text-white' : 'bg-sun')}>
                <Clock className="h-4 w-4" /> {seconds}s
              </div>
            </div>
            <div className="mt-2 border-2 border-ink bg-cream p-2 text-[10px] leading-relaxed text-ink/55">{active.scenario}</div>
            <div className="mt-3 space-y-1.5">
              {order.map((item, index) => (
                <div key={item.original} className="flex items-center gap-2 border-2 border-ink bg-paper p-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-lime font-mono text-xs font-bold">{index + 1}</span>
                  <p className="min-w-0 flex-1 text-xs">{item.text}</p>
                  <div className="flex shrink-0 flex-col gap-0.5">
                    <button onClick={() => move(index, -1)} disabled={index === 0} className="border border-ink p-0.5 disabled:opacity-20" aria-label="Move step up"><ArrowUp className="h-3 w-3" /></button>
                    <button onClick={() => move(index, 1)} disabled={index === order.length - 1} className="border border-ink p-0.5 disabled:opacity-20" aria-label="Move step down"><ArrowDown className="h-3 w-3" /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap justify-between gap-2">
              <Button variant="ghost" onClick={() => setActive(null)} iconLeft={<ArrowLeft className="h-4 w-4" />}>Choose another station</Button>
              <Button loading={busy} onClick={() => void submitOrder(false)}>Submit order</Button>
            </div>
          </div>
          <aside className="space-y-2">
            <div className="border-2 border-ink bg-sun/60 p-3 text-[10px] leading-relaxed text-ink/55">
              <p className="font-bold uppercase text-ink">Timer discipline</p>
              <p className="mt-1">When the timer reaches zero, the current order is submitted automatically. You can submit early.</p>
            </div>
            <div className="border-2 border-ink bg-forest p-3 text-cream">
              <p className="eyebrow text-lime">Safety note</p>
              <p className="mt-1 text-[10px] leading-relaxed text-cream/65">This ordering exercise is not a clinical protocol. Technique and sequence must be learned through supervised practice with local policy.</p>
            </div>
          </aside>
        </div>
      )}

      {active && result && (
        <div className="mt-5">
          <div className={cn('border-2 border-ink p-4 shadow-brut', result.passed ? 'bg-lime' : 'bg-orange')}>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em]">{active.title}</p>
            <h2 className="h2 mt-1">{result.correctCount}/{result.total} positions correct · {result.percent}%</h2>
            <p className="mt-1 text-sm font-semibold">{result.passed ? 'Passed the station threshold.' : 'Below the in-game threshold. Review the model order.'} · +{result.xp} XP</p>
            <div className="mt-3 flex gap-2">
              <Button variant="dark" onClick={() => start(active)} iconLeft={<RotateCcw className="h-4 w-4" />}>Retry station</Button>
              <Button variant="ghost" onClick={() => setActive(null)}>All stations</Button>
            </div>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="panel p-3">
              <p className="eyebrow">Model sequence</p>
              <ol className="mt-2 space-y-1">
                {result.correctOrder.map((original: number, index: number) => (
                  <li key={index} className="flex gap-2 border-b border-ink/10 pb-1 text-[11px]">
                    <span className="font-mono font-bold text-orange">{index + 1}.</span>
                    {result.steps[original]}
                  </li>
                ))}
              </ol>
            </div>
            <div className="panel p-3">
              <p className="eyebrow">Your order</p>
              <ol className="mt-2 space-y-1">
                {order.map((item, index) => (
                  <li key={item.original} className="flex gap-2 border-b border-ink/10 pb-1 text-[11px]">
                    <span className="font-mono font-bold">{index + 1}.</span>
                    {item.text}
                    {result.correctOrder[index] === item.original ? <CheckCircle2 className="h-3.5 w-3.5 text-forest" /> : <XCircle className="h-3.5 w-3.5 text-danger" />}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <p className="mt-3 border-2 border-ink bg-sun/60 p-3 text-[10px] leading-relaxed text-ink/55">{result.teachingPoint}</p>
        </div>
      )}
    </div>
  );
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}
