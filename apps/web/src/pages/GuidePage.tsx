import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, Printer, Search, ShieldAlert, Siren, Stethoscope, Wallet, X } from 'lucide-react';
import type { MapData, MapLocation, ScenarioPublic } from '@cmul/shared';
import { api } from '../lib/api';
import { Logo } from '../components/Logo';
import { Button } from '../components/Button';
import { DisclaimerCard, LoadingBlock, SafetyBar } from '../components/ui';
import { CATEGORY_TONE, MODE_LABEL } from '../lib/labels';
import { useAuthStore } from '../store/auth';
import { cn } from '../lib/cn';

interface SearchResponse {
  locations: { id: string; name: string; category: string; description: string; verifyFlag: string }[];
  scenarios: { id: string; title: string; mode: string; summary: string; guide: { order: number; action: string; note: string; zoneName?: string }[]; verifyFlag: string }[];
}

const quickAsks = [
  { label: 'New patient registration', zone: 'records-registration', icon: MapPin },
  { label: 'Pay a bill', zone: 'cashier', icon: Wallet },
  { label: 'Lab test', zone: 'main-lab', icon: Stethoscope },
  { label: 'Collect medicine', zone: 'pharmacy', icon: Stethoscope },
  { label: 'Emergency', zone: 'luth-ae', icon: Siren },
  { label: 'Visit a ward', zone: 'wards', icon: MapPin },
  { label: 'Food / cafeteria', zone: 'cafeteria', icon: MapPin },
  { label: 'Toilets', zone: 'restrooms', icon: MapPin },
];

export default function GuidePage() {
  const [map, setMap] = useState<MapData | null>(null);
  const [scenarios, setScenarios] = useState<ScenarioPublic[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'places' | 'routes' | 'checklists'>('places');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get<MapData>('/content/map', { auth: false }),
      api.get<ScenarioPublic[]>('/content/scenarios', { auth: false }),
    ])
      .then(([mapData, scenarioData]) => {
        setMap(mapData);
        setScenarios(scenarioData);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults(null);
      return;
    }
    const timer = window.setTimeout(() => {
      api.get<SearchResponse>(`/content/search?q=${encodeURIComponent(q)}`, { auth: false }).then(setResults).catch(() => undefined);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [query]);

  const localLocations = useMemo(() => {
    if (!map) return [];
    const q = query.trim().toLowerCase();
    if (!q) return map.locations;
    return map.locations.filter(
      (location) =>
        location.name.toLowerCase().includes(q) ||
        location.shortName.toLowerCase().includes(q) ||
        location.category.toLowerCase().includes(q) ||
        location.description.toLowerCase().includes(q) ||
        (location.actions ?? []).some((action) => action.includes(q)),
    );
  }, [map, query]);

  const filteredScenarios = useMemo(() => {
    if (!results) return scenarios;
    return results.scenarios.map((match) => scenarios.find((scenario) => scenario.id === match.id)).filter(Boolean) as ScenarioPublic[];
  }, [results, scenarios]);

  const goToZone = (zoneId: string) => {
    if (!user) {
      navigate('/login', { state: { from: `/guide` } });
      return;
    }
    navigate(`/play?zone=${zoneId}`);
  };

  const toggle = (key: string) => setChecked((current) => ({ ...current, [key]: !current[key] }));

  if (loading || !map) return <div className="min-h-screen bg-cream"><SafetyBar /><LoadingBlock label="Opening public directory…" /></div>;

  return (
    <div className="min-h-screen bg-cream">
      <SafetyBar />
      <header className="sticky top-[33px] z-40 px-3 pt-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-[28px] border border-ink/10 bg-white/95 px-4 py-2.5 shadow-[0_20px_60px_rgba(11,61,46,.10)] backdrop-blur-xl">
          <Link to="/"><Logo /></Link>
          <div className="flex items-center gap-2">
            <Link to="/medilag" className="hidden rounded-full px-2 py-1 text-[10px] font-semibold text-ink/65 hover:bg-[#F2F7EE] hover:text-ink sm:block">Medilag story</Link>
            <Link to="/privacy" className="hidden rounded-full px-2 py-1 text-[10px] font-semibold text-ink/65 hover:bg-[#F2F7EE] hover:text-ink sm:block">Privacy</Link>
            <Link to={user ? '/play' : '/login'}><Button size="sm" variant="dark">{user ? 'Back to map' : 'Sign in'}</Button></Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="sticker">Public wayfinding guide</span>
              <span className="chip">Sample data · verify signs</span>
            </div>
            <h1 className="h1 mt-4 text-4xl sm:text-5xl">Where do I go for…?</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/60">
              Search the sample CMUL/LUTH world for registration, cashier, clinics, labs, radiology, pharmacy, wards,
              emergency and everyday facilities. Every result carries a verification flag. This is orientation education,
              not official hospital navigation.
            </p>
            <div className="relative mt-5 max-w-2xl">
              <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-ink/35" />
              <input
                className="input min-h-12 pl-10 pr-10 text-base"
                placeholder="Try “records”, “pharmacy”, “visiting a ward”, “fever”…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search destinations and routes"
              />
              {query && <button onClick={() => setQuery('')} className="absolute right-3 top-3 text-ink/40" aria-label="Clear search"><X className="h-5 w-5" /></button>}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {quickAsks.map((ask) => (
                <button key={ask.label} onClick={() => goToZone(ask.zone)} className="chip hover:bg-lime">{ask.label}</button>
              ))}
            </div>
          </div>
          <div className="border-2 border-danger bg-danger/10 p-3">
            <div className="flex gap-2">
              <Siren className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
              <div>
                <p className="font-display text-sm uppercase text-danger">Real emergency?</p>
                <p className="mt-1 text-[10px] leading-relaxed text-ink/60">
                  Do not use this game. Go to the nearest emergency unit or alert staff immediately. The sample A&amp;E
                  marker below is not a real route.
                </p>
                <Button size="sm" variant="danger" className="mt-2" onClick={() => setEmergencyOpen(true)}>Emergency guidance</Button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-1 border-b-2 border-ink pb-2">
          {[
            ['places', `Places (${localLocations.length})`],
            ['routes', 'Guided routes'],
            ['checklists', 'Step-by-step checklists'],
          ].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id as typeof tab)} className={cn('border-2 border-ink px-3 py-1.5 text-xs font-bold uppercase', tab === id ? 'bg-forest text-cream' : 'bg-paper')}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'places' && (
          <section className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="h2">Destination directory</h2>
              <p className="font-mono text-[9px] uppercase text-ink/35">{localLocations.length} sample zones</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {localLocations.map((location) => (
                <div key={location.id} className="border-2 border-ink bg-paper p-3 shadow-brut-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn('chip', CATEGORY_TONE[location.category] ?? 'bg-paper')}>{location.category}</span>
                    <span className="font-mono text-[8px] text-ink/30">#{location.id}</span>
                  </div>
                  <h3 className="mt-2 font-display text-sm uppercase leading-tight">{location.name}</h3>
                  <p className="mt-1 text-[10px] leading-relaxed text-ink/55">{location.description}</p>
                  <p className="mt-2 border-l-2 border-sun pl-2 text-[8px] leading-relaxed text-ink/40">{location.verifyFlag}</p>
                  <Button size="sm" variant="sun" className="mt-2" onClick={() => goToZone(location.id)} iconLeft={<Compass className="h-3 w-3" />}>{user ? 'Route on map' : 'Sign in to route'}</Button>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'routes' && (
          <section className="mt-5">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="h2">Guided routes</h2>
                <p className="text-xs text-ink/50">Fictional patient, visitor and practitioner journeys. Open a printable summary with the full sequence.</p>
              </div>
              <span className="chip bg-sun">All routes are sample data</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {filteredScenarios.map((scenario) => (
                <div key={scenario.id} className="border-2 border-ink bg-paper p-3">
                  <div className="flex items-center justify-between">
                    <span className="chip bg-forest text-cream">{MODE_LABEL[scenario.mode]}</span>
                    <span className="font-mono text-[8px] uppercase text-ink/35">{scenario.estimatedMinutes} min</span>
                  </div>
                  <h3 className="mt-2 font-display text-base uppercase leading-tight">{scenario.title}</h3>
                  <p className="mt-1 text-[10px] leading-relaxed text-ink/55">{scenario.summary}</p>
                  <ol className="mt-2 space-y-1">
                    {scenario.guide.slice(0, 4).map((step) => (
                      <li key={step.order} className="flex gap-1.5 text-[10px]">
                        <span className="font-mono font-bold text-orange">{step.order}.</span>
                        <span>{step.action}{step.zoneName ? <span className="text-ink/35"> · {step.zoneName}</span> : null}</span>
                      </li>
                    ))}
                    {scenario.guide.length > 4 && <li className="pl-4 text-[9px] text-ink/35">+ {scenario.guide.length - 4} more stops</li>}
                  </ol>
                  <div className="mt-3 flex gap-1.5">
                    <Link to={`/journeys/${scenario.id}/guide`}><Button size="sm" variant="dark" iconLeft={<Printer className="h-3 w-3" />}>Print route</Button></Link>
                    <Button size="sm" variant="ghost" className="border-2 border-ink" onClick={() => { setChecked({}); setTab('checklists'); setQuery(scenario.title.split(' ')[0]); }}>Checklist</Button>
                  </div>
                </div>
              ))}
            </div>
            {filteredScenarios.length === 0 && <p className="border-2 border-dashed border-ink/20 p-6 text-center text-xs text-ink/45">No routes match that search. Try “records”, “ward” or “emergency”.</p>}
          </section>
        )}

        {tab === 'checklists' && (
          <section className="mt-5">
            <h2 className="h2">Step-by-step checklists</h2>
            <p className="text-xs text-ink/50">Tick items as you learn the sample route. These are educational checklists, not official instructions.</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {filteredScenarios.map((scenario) => (
                <div key={scenario.id} className="border-2 border-ink bg-paper p-3">
                  <div className="flex items-center justify-between">
                    <span className="chip bg-lime">{MODE_LABEL[scenario.mode]}</span>
                    <Link to={`/journeys/${scenario.id}/guide`} className="text-[8px] font-bold uppercase underline">Printable</Link>
                  </div>
                  <h3 className="mt-1.5 font-display text-sm uppercase">{scenario.title}</h3>
                  <div className="mt-2 space-y-1">
                    {scenario.guide.map((step) => {
                      const key = `${scenario.id}-${step.order}`;
                      return (
                        <label key={key} className="flex cursor-pointer items-start gap-2 border-b border-ink/10 py-1 text-[10px]">
                          <input type="checkbox" checked={Boolean(checked[key])} onChange={() => toggle(key)} className="mt-0.5 h-3.5 w-3.5 accent-forest" />
                          <span className={checked[key] ? 'text-ink/35 line-through' : ''}><strong>{step.order}.</strong> {step.action}{step.zoneName ? ` — ${step.zoneName}` : ''}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 border border-sun bg-sun/30 p-1.5 text-[8px] leading-relaxed text-ink/45">{scenario.verifyFlag}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8"><DisclaimerCard /></div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="border-2 border-ink bg-forest p-4 text-cream">
            <p className="eyebrow text-lime">Who to ask</p>
            <h2 className="mt-1 font-display text-lg uppercase">Ask, don’t wander.</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-cream/65">
              Information desk for directions, records for registration, cashier for official payments, nurses’ station
              before entering a ward, security for urgent help. This is general game guidance; real LUTH processes may differ.
            </p>
          </div>
          <div className="border-2 border-ink bg-sun p-4">
            <p className="eyebrow">Sample account</p>
            <h2 className="mt-1 font-display text-lg uppercase">Practise the route.</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-ink/60">Sign in with the demo student account to walk the map and play scored journeys. All money is fictional Game Naira.</p>
            <Link to="/login"><Button size="sm" variant="dark" className="mt-2">Open demo login</Button></Link>
          </div>
        </div>
      </main>

      {emergencyOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-night/70 p-4">
          <div className="panel max-w-md bg-paper p-4">
            <div className="flex items-center gap-2 text-danger"><ShieldAlert className="h-5 w-5" /><h2 className="h3 text-danger">This is not an emergency service</h2></div>
            <p className="mt-2 text-sm leading-relaxed">In a real emergency, go to the nearest emergency unit or alert staff immediately. Do not rely on this game for directions, triage or treatment.</p>
            <p className="mt-2 text-xs text-ink/55">The sample A&amp;E marker in CMUL Life exists only to teach the concept of emergency wayfinding. It is not a real route or clinical guide.</p>
            <Button variant="danger" className="mt-3" onClick={() => setEmergencyOpen(false)}>I understand</Button>
          </div>
        </div>
      )}
    </div>
  );
}
