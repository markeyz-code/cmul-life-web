import { useState } from 'react';
import { CheckCircle2, Compass, MapPin, Printer, Route, XCircle, ArrowRight, Flag } from 'lucide-react';
import type { ScenarioPublic, ScenarioPublicStep, JourneyRun } from '@cmul/shared';
import { formatGameNaira } from '@cmul/shared';
import { Button } from '../Button';
import { cn } from '../../lib/cn';

export interface ActiveJourney {
  run: JourneyRun;
  scenario: ScenarioPublic;
  currentStep?: ScenarioPublicStep;
  progress: { current: number; total: number };
}

export function JourneyPanel({
  journey,
  currentZoneId,
  currentZoneName,
  busy,
  feedback,
  onSubmit,
  onAbandon,
  onSetWaypoint,
  onOpenGuide,
}: {
  journey: ActiveJourney;
  currentZoneId: string | null;
  currentZoneName: string;
  busy: boolean;
  feedback: { wrong: boolean; text: string } | null;
  onSubmit: (payload: { stepId: string; zoneId?: string; choiceId?: string; note?: string }) => void;
  onAbandon: () => void;
  onSetWaypoint: (zoneId: string) => void;
  onOpenGuide: () => void;
}) {
  const step = journey.currentStep;
  const [choice, setChoice] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const targetId = step?.targetZoneIds?.[0];
  const target = journey.scenario.guide.find((guide) => guide.zoneId === targetId);
  if (!step) return null;

  return (
    <div className="border-b-2 border-ink bg-cream">
      <div className="flex items-center justify-between gap-2 border-b border-ink/10 bg-white px-3 py-2 text-ink">
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-forest" />
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-forest">Active journey</p>
            <p className="text-[11px] font-bold leading-tight">{journey.scenario.title}</p>
          </div>
        </div>
        <span className="border border-ink/10 px-1.5 py-0.5 font-mono text-[9px]">
          {journey.progress.current}/{journey.progress.total}
        </span>
      </div>
      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-orange">Stop {journey.progress.current}</p>
          <button onClick={onAbandon} className="text-[8px] font-bold uppercase tracking-wider text-ink/35 hover:text-danger">
            Abandon
          </button>
        </div>
        <h3 className="mt-1 font-display text-sm uppercase leading-tight">{step.title}</h3>
        <p className="mt-1 text-[11px] leading-relaxed text-ink/65">{step.instruction}</p>
        {step.guide && (
          <div className="mt-2 border-l-4 border-lime bg-paper px-2 py-1.5 text-[10px] leading-relaxed text-ink/55">
            <strong className="text-ink/75">Game tip:</strong> {step.guide}
          </div>
        )}

        {step.type === 'navigate' && (
          <div className="mt-3 border-2 border-ink bg-paper p-2.5">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-ink/55">
              <MapPin className="h-3.5 w-3.5" /> Destination
            </p>
            <p className="mt-1 text-xs font-bold">{target?.zoneName ?? targetId ?? 'Follow the instructions'}</p>
            <p className="mt-0.5 text-[9px] text-ink/40">Follow the lime route on the map. Confirm when you reach the destination.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant="sun"
                onClick={() => onSetWaypoint(targetId!)}
                iconLeft={<Compass className="h-3.5 w-3.5" />}
              >
                Set waypoint
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => onSubmit({ stepId: step.id, zoneId: currentZoneId ?? undefined })}
                disabled={busy || !currentZoneId}
                iconLeft={<CheckCircle2 className="h-3.5 w-3.5" />}
              >
                I&apos;m at {currentZoneName || '…'}
              </Button>
            </div>
          </div>
        )}

        {(step.type === 'choose' || step.type === 'queue') && (
          <div className="mt-3 space-y-1.5">
            {step.choices?.map((option) => (
              <button
                key={option.id}
                onClick={() => setChoice(option.id)}
                className={cn(
                  'w-full border-2 border-ink p-2 text-left text-[11px] leading-snug transition-colors',
                  choice === option.id ? 'bg-lime' : 'bg-paper hover:bg-cream',
                )}
              >
                <span className="mr-1 font-mono text-[9px] font-bold text-ink/40">{option.id.split('-').pop()?.toUpperCase()}</span>
                {option.label}
                {(option.cost || option.minutes) && (
                  <span className="mt-1 block font-mono text-[8px] uppercase text-ink/40">
                    {option.cost ? `${formatGameNaira(option.cost)} · ` : ''}
                    {option.minutes ? `${option.minutes} game min` : ''}
                  </span>
                )}
              </button>
            ))}
            <Button
              size="sm"
              variant="dark"
              full
              loading={busy}
              disabled={!choice}
              onClick={() => onSubmit({ stepId: step.id, choiceId: choice ?? undefined })}
              iconRight={<ArrowRight className="h-3.5 w-3.5" />}
            >
              Confirm decision
            </Button>
          </div>
        )}

        {step.type === 'write' && (
          <div className="mt-3">
            <textarea
              className="input min-h-[100px] resize-y text-xs"
              placeholder="Write your handover note here. Never include real patient identifiers."
              value={note}
              maxLength={2000}
              onChange={(event) => setNote(event.target.value)}
            />
            <div className="mt-1 flex items-center justify-between">
              <span className="text-[8px] text-ink/35">{note.length}/2000 · fictional documentation only</span>
              <Button
                size="sm"
                onClick={() => onSubmit({ stepId: step.id, note })}
                loading={busy}
                disabled={note.trim().length < 20}
                iconRight={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Submit note
              </Button>
            </div>
          </div>
        )}

        {feedback && (
          <div className={cn('mt-2 flex gap-2 border-2 p-2 text-[10px] leading-relaxed', feedback.wrong ? 'border-danger bg-danger/10 text-danger' : 'border-forest bg-mint text-forest')}>
            {feedback.wrong ? <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
            <p>{feedback.text}</p>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between">
          <p className="font-mono text-[8px] uppercase tracking-wider text-ink/35">
            Wrong turns {journey.run.wrongTurns} · spent {formatGameNaira(journey.run.spent)}
          </p>
          <button onClick={onOpenGuide} className="flex items-center gap-1 text-[8px] font-bold uppercase text-ink/40 hover:text-ink">
            <Flag className="h-3 w-3" /> Verify route
          </button>
        </div>
      </div>
    </div>
  );
}

export function JourneySummaryModal({
  open,
  title,
  score,
  wrongTurns,
  spent,
  xp,
  badges,
  onClose,
  guideHref,
}: {
  open: boolean;
  title: string;
  score: number;
  wrongTurns: number;
  spent: number;
  xp: number;
  badges: string[];
  onClose: () => void;
  guideHref: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-night/70 p-4">
      <div className="panel w-full max-w-md overflow-hidden bg-paper shadow-brut-lg" role="dialog" aria-modal="true" aria-label="Journey complete">
        <div className="bg-lime px-4 py-3">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em]">Journey complete</p>
          <h2 className="mt-1 font-display text-2xl uppercase leading-none">{title}</h2>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-center border border-ink/10 bg-[#F4F9F0] py-5 text-ink">
            <div className="text-center">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-forest">Wayfinding score</p>
              <p className="font-display text-6xl leading-none">{score}</p>
              <p className="font-mono text-[9px] uppercase text-ink/45">out of 1000</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="border border-ink/20 bg-cream p-2">
              <p className="font-display text-lg">{wrongTurns}</p>
              <p className="font-mono text-[8px] uppercase text-ink/40">wrong turns</p>
            </div>
            <div className="border border-ink/20 bg-cream p-2">
              <p className="font-display text-lg">{formatGameNaira(spent)}</p>
              <p className="font-mono text-[8px] uppercase text-ink/40">spent</p>
            </div>
            <div className="border border-ink/20 bg-cream p-2">
              <p className="font-display text-lg">+{xp}</p>
              <p className="font-mono text-[8px] uppercase text-ink/40">XP</p>
            </div>
          </div>
          {badges.length > 0 && (
            <p className="mt-2 border-2 border-ink bg-sun px-2 py-1 text-[10px] font-bold uppercase">New badge: {badges.join(', ')}</p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a href={guideHref} target="_blank" rel="noreferrer" className="btn btn-sun btn-sm">
              <Printer className="h-3.5 w-3.5" /> Printable route
            </a>
            <Button size="sm" variant="dark" onClick={onClose}>Back to campus</Button>
          </div>
          <p className="mt-3 text-[9px] leading-relaxed text-ink/40">
            Verify this route with official LUTH/CMUL signage and staff. This game is not medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}
