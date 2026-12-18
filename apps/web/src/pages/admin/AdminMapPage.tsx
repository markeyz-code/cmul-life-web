import { useEffect, useMemo, useState } from 'react';
import { Braces, Download, Edit3, MapPin, Plus, Save, Search, Trash2 } from 'lucide-react';
import type { MapData, MapLocation } from '@cmul/shared';
import { api, errorMessage } from '../../lib/api';
import { Button } from '../../components/Button';
import { EmptyState, Field, LoadingBlock, Modal, SectionHead } from '../../components/ui';
import { cn } from '../../lib/cn';
import { toast } from '../../store/toast';

const CATEGORIES = ['Gate & transport', 'Lecture', 'Laboratory', 'Learning', 'Residence', 'Food', 'Emergency', 'Outpatient', 'Records', 'Payments', 'Diagnostics', 'Pharmacy', 'Wards', 'Theatre', 'Quarters', 'Worship', 'Security', 'Amenity', 'Support', 'Social'];
const KINDS: MapLocation['kind'][] = ['academic', 'clinical', 'support', 'social', 'spiritual', 'residential', 'transport', 'outdoor'];

const emptyLocation = (): MapLocation => ({
  id: '',
  name: '',
  shortName: '',
  category: 'Support',
  kind: 'support',
  x: 300,
  y: 300,
  w: 180,
  h: 140,
  color: '#FFC53D',
  icon: 'info',
  description: 'Editable sample zone. Verify with official LUTH or CMUL sources.',
  entrance: { x: 390, y: 460 },
  unlockLevel: 1,
  sampleData: true,
  verifyFlag: 'Sample layout only. Verify with official LUTH or CMUL signage and staff before relying on this route.',
  actions: [],
});

export default function AdminMapPage() {
  const [map, setMap] = useState<MapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<{ mode: 'new' | 'edit'; zone: MapLocation } | null>(null);
  const [saving, setSaving] = useState(false);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [json, setJson] = useState('');
  const [jsonSaving, setJsonSaving] = useState(false);

  const load = () => {
    api.get<MapData>('/admin/map').then((data) => { setMap(data); setJson(JSON.stringify(data, null, 2)); }).catch((err) => toast('Map unavailable', 'error', errorMessage(err))).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => (map?.locations ?? []).filter((zone) => !search || zone.name.toLowerCase().includes(search.toLowerCase()) || zone.id.includes(search.toLowerCase()) || zone.category.toLowerCase().includes(search.toLowerCase())), [map, search]);

  const saveZone = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const response = editing.mode === 'new'
        ? await api.post<MapData>('/admin/map/zones', editing.zone)
        : await api.patch<MapData>(`/admin/map/zones/${editing.zone.id}`, editing.zone);
      setMap(response);
      setJson(JSON.stringify(response, null, 2));
      setEditing(null);
      toast('Zone saved', 'success', 'The map JSON now includes this editable zone.');
    } catch (error) {
      toast('Zone not saved', 'error', errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (zone: MapLocation) => {
    if (!window.confirm(`Delete "${zone.name}" from the map?`)) return;
    try {
      const response = await api.delete<MapData>(`/admin/map/zones/${zone.id}`);
      setMap(response);
      setJson(JSON.stringify(response, null, 2));
      toast('Zone deleted', 'success');
    } catch (error) {
      toast('Zone not deleted', 'error', errorMessage(error));
    }
  };

  const saveJson = async () => {
    setJsonSaving(true);
    try {
      const parsed = JSON.parse(json) as MapData;
      const response = await api.put<MapData>('/admin/map', parsed);
      setMap(response);
      setJson(JSON.stringify(response, null, 2));
      setJsonOpen(false);
      toast('Full map saved', 'success');
    } catch (error) {
      toast('Map JSON rejected', 'error', errorMessage(error));
    } finally {
      setJsonSaving(false);
    }
  };

  const download = () => {
    if (!map) return;
    const blob = new Blob([JSON.stringify(map, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'cmul-life-map.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !map) return <LoadingBlock label="Loading editable map…" />;

  return (
    <div>
      <SectionHead
        eyebrow="Content · map"
        title="Map & zones"
        body="The map is stored as JSON and seeded from content/map.json. Any navigation claim must keep a verification flag. Changes affect the live game immediately."
        action={
          <div className="flex gap-1.5">
            <Button size="sm" variant="sun" onClick={download} iconLeft={<Download className="h-3.5 w-3.5" />}>Export</Button>
            <Button size="sm" variant="ghost" className="border-2 border-ink" onClick={() => { setJson(JSON.stringify(map, null, 2)); setJsonOpen(true); }} iconLeft={<Braces className="h-3.5 w-3.5" />}>JSON</Button>
            <Button size="sm" variant="dark" onClick={() => setEditing({ mode: 'new', zone: emptyLocation() })} iconLeft={<Plus className="h-3.5 w-3.5" />}>Add zone</Button>
          </div>
        }
      />

      <div className="mt-4 grid gap-2 sm:grid-cols-4">
        <div className="border-2 border-ink bg-lime p-2"><p className="font-display text-2xl">{map.locations.length}</p><p className="font-mono text-[8px] uppercase">zones</p></div>
        <div className="border-2 border-ink bg-paper p-2"><p className="font-display text-2xl">{map.locations.filter((zone) => zone.sampleData).length}</p><p className="font-mono text-[8px] uppercase">flagged sample</p></div>
        <div className="border-2 border-ink bg-paper p-2"><p className="font-display text-2xl">{map.locations.filter((zone) => (zone.actions ?? []).length > 0).length}</p><p className="font-mono text-[8px] uppercase">interactive zones</p></div>
        <div className="border-2 border-ink bg-paper p-2"><p className="font-display text-2xl">{map.width}×{map.height}</p><p className="font-mono text-[8px] uppercase">world size</p></div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-ink/35" />
          <input className="input pl-8" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search zone name, id or category…" />
        </div>
        <p className="text-[10px] text-ink/40">Updated {new Date(map.updatedAt).toLocaleString()}</p>
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((zone) => (
          <div key={zone.id} className="border-2 border-ink bg-paper p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center border-2 border-ink" style={{ background: zone.color }}><MapPin className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs font-bold leading-tight">{zone.name}</p>
                  <p className="font-mono text-[8px] text-ink/35">{zone.id} · {zone.category}</p>
                </div>
              </div>
              <div className="flex gap-0.5">
                <button onClick={() => setEditing({ mode: 'edit', zone: { ...zone } })} className="border border-ink p-1 hover:bg-lime" aria-label="Edit zone"><Edit3 className="h-3.5 w-3.5" /></button>
                <button onClick={() => void remove(zone)} className="border border-ink p-1 hover:bg-danger hover:text-white" aria-label="Delete zone"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <p className="mt-2 line-clamp-2 text-[10px] text-ink/50">{zone.description}</p>
            <div className="mt-2 grid grid-cols-2 gap-1 font-mono text-[8px] uppercase text-ink/35">
              <span>x{zone.x} y{zone.y}</span><span>{zone.w}×{zone.h}</span>
              <span className="col-span-2 truncate">actions: {(zone.actions ?? []).join(', ') || 'none'}</span>
            </div>
            {!zone.verifyFlag && <p className="mt-1 border border-danger bg-danger/10 p-1 text-[8px] font-bold uppercase text-danger">Missing verify flag</p>}
          </div>
        ))}
      </div>
      {filtered.length === 0 && <EmptyState icon={<MapPin className="h-5 w-5" />} title="No zones match" body="Try another search or add a new zone." />}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.mode === 'new' ? 'Add map zone' : 'Edit map zone'} width="max-w-2xl">
        {editing && (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Zone id (slug)"><input className="input" value={editing.zone.id} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, id: event.target.value.replace(/[^a-z0-9-]/g, '-') } })} disabled={editing.mode === 'edit'} /></Field>
              <Field label="Short label"><input className="input" value={editing.zone.shortName} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, shortName: event.target.value } })} /></Field>
            </div>
            <Field label="Full name"><input className="input" value={editing.zone.name} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, name: event.target.value } })} /></Field>
            <div className="grid gap-2 sm:grid-cols-3">
              <Field label="Category"><select className="input" value={editing.zone.category} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, category: event.target.value } })}>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></Field>
              <Field label="Kind"><select className="input" value={editing.zone.kind} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, kind: event.target.value as MapLocation['kind'] } })}>{KINDS.map((item) => <option key={item}>{item}</option>)}</select></Field>
              <Field label="Icon slot"><input className="input" value={editing.zone.icon} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, icon: event.target.value } })} /></Field>
            </div>
            <Field label="Description"><textarea className="input min-h-[70px] text-xs" value={editing.zone.description} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, description: event.target.value } })} /></Field>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['x', 'y', 'w', 'h'] as const).map((key) => (
                <Field key={key} label={key.toUpperCase()}><input className="input" type="number" value={editing.zone[key]} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, [key]: Number(event.target.value) } })} /></Field>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Field label="Entrance X"><input className="input" type="number" value={editing.zone.entrance.x} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, entrance: { ...editing.zone.entrance, x: Number(event.target.value) } } })} /></Field>
              <Field label="Entrance Y"><input className="input" type="number" value={editing.zone.entrance.y} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, entrance: { ...editing.zone.entrance, y: Number(event.target.value) } } })} /></Field>
              <Field label="Colour"><input className="input h-10" type="color" value={editing.zone.color} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, color: event.target.value } })} /></Field>
            </div>
            <div>
              <p className="label">Available actions</p>
              <div className="flex flex-wrap gap-1">
                {['eat', 'rest', 'shower', 'toilet', 'fun', 'study', 'work', 'transport'].map((action) => {
                  const checked = (editing.zone.actions ?? []).includes(action);
                  return (
                    <button key={action} onClick={() => setEditing({ ...editing, zone: { ...editing.zone, actions: checked ? (editing.zone.actions ?? []).filter((item) => item !== action) : [...(editing.zone.actions ?? []), action] } })} className={cn('border-2 border-ink px-2 py-1 text-[9px] font-bold uppercase', checked ? 'bg-lime' : 'bg-cream')}>
                      {action}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="flex items-start gap-2 border-2 border-ink bg-cream p-2 text-[10px] leading-relaxed">
              <input type="checkbox" checked={Boolean(editing.zone.interior)} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, interior: event.target.checked } })} className="mt-0.5 h-4 w-4 accent-forest" />
              <span><strong>Walk-in cutaway room</strong> — players can enter this hospital room and see the interior cast. Use only for hospital/clinical rooms.</span>
            </label>
            <Field label="Verification flag (required)"><textarea className="input min-h-[60px] text-xs" value={editing.zone.verifyFlag} onChange={(event) => setEditing({ ...editing, zone: { ...editing.zone, verifyFlag: event.target.value } })} /></Field>
            <div className="flex gap-2">
              <Button loading={saving} onClick={() => void saveZone()} iconLeft={<Save className="h-4 w-4" />}>Save zone</Button>
              <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={jsonOpen} onClose={() => setJsonOpen(false)} title="Advanced map JSON" width="max-w-3xl">
        <p className="mb-2 text-xs text-ink/55">Edit the full map as JSON. The API validates unique zone IDs, coordinates and verify flags. Keep a backup export.</p>
        <textarea className="input min-h-[420px] font-mono text-[11px]" value={json} onChange={(event) => setJson(event.target.value)} spellCheck={false} />
        <div className="mt-2 flex gap-2">
          <Button loading={jsonSaving} onClick={() => void saveJson()} iconLeft={<Save className="h-4 w-4" />}>Save map JSON</Button>
          <Button variant="ghost" onClick={() => setJsonOpen(false)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
