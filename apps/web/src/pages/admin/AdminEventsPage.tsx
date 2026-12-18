import { useEffect, useState } from 'react';
import { CalendarDays, Plus, Save, Trash2 } from 'lucide-react';
import type { SeasonEvent } from '@cmul/shared';
import { api, errorMessage } from '../../lib/api';
import { Button } from '../../components/Button';
import { EmptyState, Field, LoadingBlock, Modal, SectionHead } from '../../components/ui';
import { toast } from '../../store/toast';

const empty = (): SeasonEvent => ({
  id: '',
  title: '',
  description: '',
  startsAt: new Date().toISOString(),
  endsAt: new Date(Date.now() + 30 * 86_400_000).toISOString(),
  accent: '#D7FF3F',
  active: true,
  sampleData: true,
});

export default function AdminEventsPage() {
  const [events, setEvents] = useState<SeasonEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SeasonEvent | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get<SeasonEvent[]>('/admin/events').then(setEvents).catch((err) => toast('Events unavailable', 'error', errorMessage(err))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await api.post('/admin/events', editing);
      toast('Event saved', 'success');
      setEditing(null);
      load();
    } catch (error) {
      toast('Not saved', 'error', errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (event: SeasonEvent) => {
    if (!window.confirm(`Delete ${event.title}?`)) return;
    try {
      await api.delete(`/admin/events/${event.id}`);
      toast('Deleted', 'success');
      load();
    } catch (error) {
      toast('Delete failed', 'error', errorMessage(error));
    }
  };

  if (loading) return <LoadingBlock label="Loading seasonal events…" />;
  return (
    <div>
      <SectionHead eyebrow="Content · seasonal events" title="Change the season, not the safety." body="Events power seasonal banners and cosmetic moments. Keep the educational disclaimer visible everywhere." action={<Button size="sm" variant="dark" onClick={() => setEditing(empty())} iconLeft={<Plus className="h-3.5 w-3.5" />}>New event</Button>} />
      <div className="mt-4 grid gap-2 md:grid-cols-2">
        {events.map((event) => (
          <div key={event.id} className="border-2 border-ink p-3" style={{ background: event.accent }}>
            <div className="flex items-center justify-between">
              <span className="chip bg-paper text-ink">{event.active ? 'active' : 'inactive'}</span>
              <div className="flex gap-1"><Button size="sm" variant="ghost" className="border border-ink" onClick={() => setEditing({ ...event })}>Edit</Button><Button size="sm" variant="ghost" className="border border-ink text-danger" onClick={() => void remove(event)}><Trash2 className="h-3.5 w-3.5" /></Button></div>
            </div>
            <h3 className="mt-2 font-display text-base uppercase">{event.title}</h3>
            <p className="mt-1 text-[10px] leading-relaxed opacity-70">{event.description}</p>
            <p className="mt-2 font-mono text-[8px] uppercase tracking-wider opacity-50">{new Date(event.startsAt).toLocaleDateString()} → {new Date(event.endsAt).toLocaleDateString()}</p>
          </div>
        ))}
        {events.length === 0 && <EmptyState icon={<CalendarDays className="h-5 w-5" />} title="No events" body="Create a seasonal event." />}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit event' : 'New seasonal event'} width="max-w-xl">
        {editing && (
          <div className="space-y-3">
            <Field label="Title"><input className="input" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} /></Field>
            <Field label="Description"><textarea className="input min-h-[80px] text-xs" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></Field>
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Starts"><input className="input" type="datetime-local" value={toLocal(editing.startsAt)} onChange={(event) => setEditing({ ...editing, startsAt: new Date(event.target.value).toISOString() })} /></Field>
              <Field label="Ends"><input className="input" type="datetime-local" value={toLocal(editing.endsAt)} onChange={(event) => setEditing({ ...editing, endsAt: new Date(event.target.value).toISOString() })} /></Field>
              <Field label="Accent"><input className="input h-10" type="color" value={editing.accent} onChange={(event) => setEditing({ ...editing, accent: event.target.value })} /></Field>
              <label className="flex items-end gap-2 pb-2 text-xs"><input type="checkbox" checked={editing.active} onChange={(event) => setEditing({ ...editing, active: event.target.checked })} className="h-4 w-4 accent-forest" /> Active</label>
            </div>
            <div className="flex gap-2"><Button loading={saving} onClick={() => void save()} iconLeft={<Save className="h-4 w-4" />}>Save event</Button><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function toLocal(iso: string): string {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}
