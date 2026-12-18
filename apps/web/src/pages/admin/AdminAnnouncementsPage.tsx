import { useEffect, useState } from 'react';
import { Megaphone, Pin, Plus, Save, Trash2 } from 'lucide-react';
import type { Announcement } from '@cmul/shared';
import { api, errorMessage } from '../../lib/api';
import { Button } from '../../components/Button';
import { EmptyState, Field, LoadingBlock, Modal, SectionHead } from '../../components/ui';
import { cn } from '../../lib/cn';
import { toast } from '../../store/toast';

const empty = (): Announcement => ({ id: '', title: '', body: '', level: 'info', publishedAt: new Date().toISOString(), active: true, pinned: false });

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get<Announcement[]>('/admin/announcements').then(setItems).catch((err) => toast('Announcements unavailable', 'error', errorMessage(err))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await api.post('/admin/announcements', editing);
      toast('Announcement saved', 'success');
      setEditing(null);
      load();
    } catch (error) {
      toast('Not saved', 'error', errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: Announcement) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/admin/announcements/${item.id}`);
      toast('Deleted', 'success');
      load();
    } catch (error) {
      toast('Delete failed', 'error', errorMessage(error));
    }
  };

  if (loading) return <LoadingBlock label="Loading announcements…" />;
  return (
    <div>
      <SectionHead eyebrow="Content · announcements" title="What campus needs to see." body="Pinned notices appear on the map. Keep safety and sample-data messaging visible." action={<Button size="sm" variant="dark" onClick={() => setEditing(empty())} iconLeft={<Plus className="h-3.5 w-3.5" />}>New announcement</Button>} />
      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <div key={item.id} className={cn('border-2 border-ink p-3', item.active ? (item.level === 'warning' ? 'bg-sun/60' : item.level === 'success' ? 'bg-mint' : 'bg-paper') : 'bg-cream opacity-60')}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <span className="chip bg-forest text-cream">{item.level}</span>
                {item.pinned && <span className="chip bg-lime"><Pin className="h-3 w-3" /> pinned</span>}
                <span className="chip">{item.active ? 'active' : 'inactive'}</span>
                <span className="font-mono text-[8px] text-ink/35">{new Date(item.publishedAt).toLocaleString()}</span>
              </div>
              <div className="flex gap-1"><Button size="sm" variant="ghost" className="border border-ink" onClick={() => setEditing({ ...item })}>Edit</Button><Button size="sm" variant="ghost" className="border border-ink text-danger" onClick={() => void remove(item)}><Trash2 className="h-3.5 w-3.5" /></Button></div>
            </div>
            <p className="mt-2 text-sm font-bold">{item.title}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink/60">{item.body}</p>
          </div>
        ))}
        {items.length === 0 && <EmptyState icon={<Megaphone className="h-5 w-5" />} title="No announcements" body="Create a safety or orientation notice." />}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit announcement' : 'New announcement'} width="max-w-xl">
        {editing && (
          <div className="space-y-3">
            <Field label="Title"><input className="input" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} /></Field>
            <Field label="Body"><textarea className="input min-h-[100px] text-xs" value={editing.body} onChange={(event) => setEditing({ ...editing, body: event.target.value })} /></Field>
            <div className="grid gap-2 sm:grid-cols-3">
              <Field label="Tone"><select className="input" value={editing.level} onChange={(event) => setEditing({ ...editing, level: event.target.value as Announcement['level'] })}><option value="info">Info</option><option value="warning">Warning</option><option value="success">Success</option></select></Field>
              <label className="flex items-end gap-2 pb-2 text-xs"><input type="checkbox" checked={editing.active} onChange={(event) => setEditing({ ...editing, active: event.target.checked })} className="h-4 w-4 accent-forest" /> Active</label>
              <label className="flex items-end gap-2 pb-2 text-xs"><input type="checkbox" checked={editing.pinned} onChange={(event) => setEditing({ ...editing, pinned: event.target.checked })} className="h-4 w-4 accent-forest" /> Pinned</label>
            </div>
            <div className="flex gap-2"><Button loading={saving} onClick={() => void save()} iconLeft={<Save className="h-4 w-4" />}>Save</Button><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
