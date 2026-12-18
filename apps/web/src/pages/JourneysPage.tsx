import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Footprints, MapPin, Route, ShieldCheck, Timer, Wifi } from 'lucide-react';
import type { JourneyRun, ScenarioPublic } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useGameStore } from '../store/game';
import { Button } from '../components/Button';
import { EmptyState, LoadingBlock, SectionHead, Tabs } from '../components/ui';
import { cn } from '../lib/cn';
import { DIFFICULTY_LABEL, MODE_LABEL } from '../lib/labels';
import { toast } from '../store/toast';

export default function JourneysPage() {
  const { profile, setTargetZone } = useGameStore();
  const [scenarios, setScenarios] = useState<ScenarioPublic[]>([]);
  const [active, setActive] = useState<JourneyRun | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('recommended');
  const [starting, setStarting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get<ScenarioPublic[]>('/content/scenarios', { auth: false }),
      api.get<{ active: boolean; run?: JourneyRun }>('/journeys/active').catch(() => ({ active: false })),
    ])
      .then(([scenarioData, activeData]) => {
        setScenarios(scenarioData);
        if (activeData.active && 'run' in activeData && activeData.run) setActive(activeData.run);
      })
      .catch((err) => toast('Journeys unavailable', 'error', errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const recommended = useMemo(() => {
    if (!profile) return scenarios;
    if (profile.mode === 'student') return [...scenarios.filter((scenario) => scenario.mode === 'patient'), ...scenarios.filter((scenario) => scenario.mode === 'visitor')];
    if (profile.mode === 'practitioner') return [...scenarios].sort((a, b) => Number(b.mode === 'practitioner') - Number(a.mode === 'practitioner'));
    return [...scenarios].sort((a, b) => Number(b.mode === profile.mode) - Number(a.mode === profile.mode));
  }, [scenarios, profile]);

  const filtered = tab === 'recommended' ? recommended : tab === 'all' ? scenarios : scenarios.filter((scenario) => scenario.mode === tab);
  const activeScenario = scenarios.find((scenario) => scenario.id === active?.scenarioId);

  const start = async (scenario: ScenarioPublic) => {
    if (scenario.mode === 'practitioner') {
      navigate(`/shifts/${scenario.id}`);
      return;
    }
    if (active) {
      if (active.scenarioId === scenario.id) {
        navigate('/play');
        return;
      }
      toast('Finish your active journey', 'warning', 'Complete or abandon your current journey before starting another.');
      return;
    }
    setStarting(true);
    try {
      const data = await api.post<{ run: JourneyRun; scenario: ScenarioPublic; currentStep: ScenarioPublic['steps'][number] }>(`/journeys/${scenario.id}/start`);
      setActive(data.run);
      const target = data.currentStep?.targetZoneIds?.[0];
      if (target) setTargetZone(target);
      toast('Journey started', 'success', 'Open the map and follow the lime route. Confirm each stop on arrival.');
      navigate('/play');
    } catch (error) {
      toast('Could not start journey', 'error', errorMessage(error));
    } finally {
      setStarting(false);
    }
  };

  if (loading) return <LoadingBlock label="Loading sample routes…" />;

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Wayfinding · patient · visitor · practitioner"
        title="Find your way. Learn why it works."
        body="Branching journeys score time taken, Game Naira spent, wrong turns and correct steps. Every route is editable sample data with a verification flag."
        action={<Link to="/guide"><Button variant="sun" iconLeft={<Compass className="h-4 w-4" />}>Public guide</Button></Link>}
      />

      {active && (
        <div className="mt-4 flex flex-col gap-2 border-2 border-ink bg-lime p-3 shadow-brut sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em]">Active journey · {activeScenario?.title ?? active.scenarioTitle}</p>
            <p className="text-xs">Stop {active.stepIndex + 1}{activeScenario ? ` of ${activeScenario.steps.length}` : ''} · {active.wrongTurns} wrong turn{active.wrongTurns === 1 ? '' : 's'} · ₲{active.spent.toLocaleString()} spent</p>
          </div>
          <div className="flex gap-2">
            <Button variant="dark" onClick={() => navigate('/play')}>Resume on map</Button>
            {activeScenario && <Link to={`/journeys/${activeScenario.id}/guide`}><Button variant="ghost">Guide</Button></Link>}
          </div>
        </div>
      )}

      <div className="mt-4">
        <Tabs
          tabs={[
            { id: 'recommended', label: 'For you' },
            { id: 'patient', label: 'Patient', count: scenarios.filter((scenario) => scenario.mode === 'patient').length },
            { id: 'visitor', label: 'Visitor', count: scenarios.filter((scenario) => scenario.mode === 'visitor').length },
            { id: 'practitioner', label: 'Practitioner', count: scenarios.filter((scenario) => scenario.mode === 'practitioner').length },
            { id: 'all', label: 'All', count: scenarios.length },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((scenario) => (
          <article key={scenario.id} className="flex h-full flex-col border-2 border-ink bg-paper shadow-brut-sm">
            <div className={cn('flex items-center justify-between border-b-2 border-ink px-3 py-1.5', scenario.mode === 'patient' ? 'bg-orange' : scenario.mode === 'visitor' ? 'bg-sun' : 'bg-plum text-white')}>
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em]">{MODE_LABEL[scenario.mode]}</span>
              <span className="chip bg-paper text-ink">{DIFFICULTY_LABEL[scenario.difficulty]}</span>
            </div>
            <div className="flex flex-1 flex-col p-3">
              <h2 className="font-display text-lg uppercase leading-tight">{scenario.title}</h2>
              <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-ink/55">{scenario.summary}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {scenario.tags.slice(0, 4).map((tag) => <span key={tag} className="chip text-[8px]">{tag}</span>)}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-1.5 border-y border-ink/15 py-2 font-mono text-[8px] uppercase tracking-wider text-ink/45">
                <span className="flex items-center gap-1"><Timer className="h-3 w-3" /> {scenario.estimatedMinutes} min</span>
                <span className="flex items-center gap-1"><Route className="h-3 w-3" /> {scenario.steps.length} stops</span>
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {scenario.startZoneId}</span>
                <span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> pass {scenario.passScore}</span>
              </div>
              <div className="mt-3 flex gap-1.5">
                <Button size="sm" className="flex-1" onClick={() => void start(scenario)} loading={starting && scenario.mode !== 'practitioner'} iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                  {scenario.mode === 'practitioner' ? 'Open shift' : active?.scenarioId === scenario.id ? 'Resume' : 'Start journey'}
                </Button>
                <Link to={`/journeys/${scenario.id}/guide`}><Button size="sm" variant="ghost" className="border-2 border-ink">Guide</Button></Link>
              </div>
              <p className="mt-2 flex items-start gap-1 text-[8px] leading-snug text-ink/35"><Wifi className="mt-0.5 h-2.5 w-2.5 shrink-0" /> {scenario.verifyFlag}</p>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && <EmptyState icon={<Footprints className="h-5 w-5" />} title="No journeys in this filter" body="Try another mode or seed more scenarios in the CMS." />}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { title: 'Wayfinding score', body: 'Start at 1000. Wrong turns cost 60, slow routes and overspending cost extra. Pass to bank XP.' },
          { title: 'Ask, don’t guess', body: 'Information desk, records, nurses’ station and official signs are first-class game moves.' },
          { title: 'Verify the real world', body: 'All routes are sample content. In a real hospital, use official signage and ask staff.' },
        ].map((item) => (
          <div key={item.title} className="border-2 border-ink bg-cream p-3">
            <p className="font-display text-xs uppercase">{item.title}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/50">{item.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
