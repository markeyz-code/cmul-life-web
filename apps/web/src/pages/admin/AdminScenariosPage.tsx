import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import type { Scenario } from '@cmul/shared';
import { api, errorMessage } from '../../lib/api';
import { Button } from '../../components/Button';
import { EmptyState, LoadingBlock, Modal, SectionHead } from '../../components/ui';
import { toast } from '../../store/toast';

const freshScenario = (): Scenario => ({
  id: '',
  title: 'New sample journey',
  summary: 'A fictional educational journey. Replace this summary and steps before publishing.',
  mode: 'patient',
  difficulty: 'starter',
  estimatedMinutes: 20,
  xpReward: 60,
  tags: ['sample'],
  fictionalCase: true,
  disclaimer: 'Fictional educational scenario for orientation only — not medical advice. No real patient data. In an emergency go to the nearest emergency unit.',
  verifyFlag: 'Sample route. Verify with official LUTH or CMUL signage and staff.',
  startZoneId: 'main-gate',
  steps: [
    { id: 'step-1', title: 'Go to the first destination', instruction: 'Walk to the sample information desk and confirm the route.', type: 'navigate', targetZoneIds: ['info-desk'], minutes: 4, guide: 'Ask staff for directions.', why: 'Asking is safer than guessing.' },
    { id: 'step-2', title: 'Choose the correct action', instruction: 'Pick the best option for this fictional scenario.', type: 'choose', choices: [{ id: 'a', label: 'Correct option', correct: true, feedback: 'Correct.' }, { id: 'b', label: 'Incorrect option', correct: false, feedback: 'Try again.' }], minutes: 2, guide: 'Read carefully.', why: 'This teaches a core safety step.' },
  ],
  guide: [{ order: 1, action: 'Ask at information desk', note: 'Sample route.', zoneId: 'info-desk', zoneName: 'Information Desk' }, { order: 2, action: 'Choose the safe option', note: 'Fictional decision.' }],
  passScore: 650,
  sampleData: true,
  updatedAt: new Date().toISOString(),
});

export default function AdminScenariosPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Scenario | null>(null);
  const [json, setJson] = useState('');
  const [saving, setSaving] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importFormat, setImportFormat] = useState<'json' | 'csv'>('json');
  const [importData, setImportData] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number; errors: string[] } | null>(null);

  const load = () => {
    api.get<Scenario[]>('/admin/scenarios').then(setScenarios).catch((err) => toast('Scenarios unavailable', 'error', errorMessage(err))).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const open = (scenario: Scenario) => {
    setEditing(scenario);
    setJson(JSON.stringify(scenario, null, 2));
  };

  const save = async () => {
    setSaving(true);
    try {
      const parsed = JSON.parse(json) as Scenario;
      if (parsed.id) await api.patch(`/admin/scenarios/${parsed.id}`, parsed);
      else await api.post('/admin/scenarios', parsed);
      toast('Scenario saved', 'success');
      setEditing(null);
      load();
    } catch (error) {
      toast('Scenario not saved', 'error', errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (scenario: Scenario) => {
    if (!window.confirm(`Delete "${scenario.title}"? Existing playthroughs may no longer resolve.`)) return;
    try {
      await api.delete(`/admin/scenarios/${scenario.id}`);
      toast('Scenario deleted', 'success');
      load();
    } catch (error) {
      toast('Delete failed', 'error', errorMessage(error));
    }
  };

  const runImport = async () => {
    setImporting(true);
    setImportResult(null);
    try {
      const result = await api.post<{ imported: number; skipped: number; errors: string[] }>('/admin/import/scenarios', { format: importFormat, data: importData });
      setImportResult(result);
      toast(`${result.imported} imported`, result.skipped ? 'warning' : 'success');
      load();
    } catch (error) {
      toast('Import failed', 'error', errorMessage(error));
    } finally {
      setImporting(false);
    }
  };

  if (loading) return <LoadingBlock label="Loading scenario editor…" />;

  return (
    <div>
      <SectionHead
        eyebrow="Content · scenarios"
        title="Branching journeys & shifts."
        body="Scenarios are JSON documents with scored steps, a guided route and verification flags. Patient/visitor navigation steps point at editable map zones. Practitioner scenarios use decision and write steps."
        action={<div className="flex gap-1.5"><Button size="sm" variant="sun" onClick={() => { setImportResult(null); setImportOpen(true); }} iconLeft={<Upload className="h-3.5 w-3.5" />}>Import</Button><Button size="sm" variant="dark" onClick={() => open(freshScenario())} iconLeft={<Plus className="h-3.5 w-3.5" />}>New scenario</Button></div>}
      />

      <div className="mt-4 grid gap-2 md:grid-cols-2">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="border-2 border-ink bg-paper p-3">
            <div className="flex items-center justify-between gap-1">
              <div className="flex flex-wrap gap-1">
                <span className="chip bg-forest text-cream">{scenario.mode}</span>
                <span className="chip">{scenario.difficulty}</span>
                <span className="chip bg-lime">{scenario.steps.length} steps</span>
              </div>
              <div className="flex gap-0.5">
                <button onClick={() => open({ ...scenario })} className="border border-ink p-1 hover:bg-lime" aria-label="Edit scenario"><Save className="h-3.5 w-3.5" /></button>
                <button onClick={() => void remove(scenario)} className="border border-ink p-1 hover:bg-danger hover:text-white" aria-label="Delete scenario"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <h3 className="mt-2 font-display text-base uppercase leading-tight">{scenario.title}</h3>
            <p className="mt-1 line-clamp-2 text-[10px] text-ink/50">{scenario.summary}</p>
            <div className="mt-2 flex items-center justify-between font-mono text-[8px] uppercase text-ink/35">
              <span>{scenario.id}</span>
              <span>{scenario.estimatedMinutes}m · pass {scenario.passScore}</span>
            </div>
            {!scenario.verifyFlag && <p className="mt-1 border border-danger bg-danger/10 p-1 text-[8px] font-bold text-danger">Missing verify flag</p>}
          </div>
        ))}
        {scenarios.length === 0 && <EmptyState icon={<Plus className="h-5 w-5" />} title="No scenarios" body="Create one or import a JSON batch." />}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit scenario JSON' : 'Create scenario JSON'} width="max-w-4xl">
        <div className="space-y-2">
          <p className="text-[10px] leading-relaxed text-ink/50">
            Required: title, summary, mode, steps, guide, verifyFlag, disclaimer. Navigation steps need targetZoneIds.
            Choice steps need one correct choice. Write steps need expectedTerms. The API validates these rules.
          </p>
          <textarea className="input min-h-[520px] font-mono text-[10px]" value={json} onChange={(event) => setJson(event.target.value)} spellCheck={false} />
          <div className="flex gap-2">
            <Button loading={saving} onClick={() => void save()} iconLeft={<Save className="h-4 w-4" />}>Save scenario</Button>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <Modal open={importOpen} onClose={() => { setImportOpen(false); setImportResult(null); }} title="Import scenarios" width="max-w-3xl">
        <div className="space-y-3">
          <div className="flex gap-1.5">
            <button onClick={() => setImportFormat('json')} className={`border-2 border-ink px-3 py-1 text-xs font-bold uppercase ${importFormat === 'json' ? 'bg-lime' : 'bg-paper'}`}>JSON</button>
            <button onClick={() => setImportFormat('csv')} className={`border-2 border-ink px-3 py-1 text-xs font-bold uppercase ${importFormat === 'csv' ? 'bg-lime' : 'bg-paper'}`}>CSV</button>
          </div>
          <div className="border border-ink/20 bg-cream p-2 text-[9px] leading-relaxed text-ink/50">
            JSON: paste an array of full scenario objects. CSV headers: id,title,summary,mode,difficulty,estimatedMinutes,xpReward,tags,startZoneId,steps,guide,passScore,disclaimer,verifyFlag where steps and guide are JSON strings in quotes.
          </div>
          <textarea className="input min-h-[300px] font-mono text-[10px]" value={importData} onChange={(event) => setImportData(event.target.value)} spellCheck={false} />
          {importResult && (
            <div className={`border-2 p-2 text-xs ${importResult.skipped ? 'border-orange bg-sun/40' : 'border-forest bg-mint'}`}>
              <p className="font-bold">{importResult.imported} imported · {importResult.skipped} skipped</p>
              {importResult.errors.length > 0 && <ul className="mt-1 max-h-32 list-disc overflow-y-auto pl-4 text-[9px] text-danger">{importResult.errors.map((error) => <li key={error}>{error}</li>)}</ul>}
            </div>
          )}
          <div className="flex gap-2">
            <Button loading={importing} onClick={() => void runImport()} disabled={!importData.trim()} iconLeft={<Upload className="h-4 w-4" />}>Run import</Button>
            <Button variant="ghost" onClick={() => { setImportOpen(false); setImportResult(null); }}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
