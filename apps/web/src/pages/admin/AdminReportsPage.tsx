import { useEffect, useState } from 'react';
import { Check, Flag, ShieldAlert, X } from 'lucide-react';
import type { ReportRecord } from '@cmul/shared';
import { api, errorMessage } from '../../lib/api';
import { Button } from '../../components/Button';
import { EmptyState, LoadingBlock, SectionHead, Tabs } from '../../components/ui';
import { relativeTime } from '../../lib/labels';
import { toast } from '../../store/toast';

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [status, setStatus] = useState('open');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.get<ReportRecord[]>(`/admin/reports?status=${status}`).then(setReports).catch((err) => toast('Reports unavailable', 'error', errorMessage(err))).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [status]);

  const moderate = async (report: ReportRecord, action: 'dismiss' | 'actioned', ban = false) => {
    if (ban && !window.confirm(`Action this report and ban ${report.reportedName}?`)) return;
    setBusy(report.id);
    try {
      await api.post(`/admin/reports/${report.id}/moderate`, { action, ban });
      toast(ban ? 'Report actioned and user banned' : action === 'dismiss' ? 'Report dismissed' : 'Report marked actioned', 'success');
      load();
    } catch (error) {
      toast('Moderation failed', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <SectionHead eyebrow="Moderation · reports" title="Keep campus usable." body="Review reported chat messages. You can dismiss, mark actioned or action and ban. Reports are sample-flagged when seeded." />
      <div className="mt-4 max-w-sm"><Tabs tabs={[{ id: 'open', label: 'Open' }, { id: 'actioned', label: 'Actioned' }, { id: 'dismissed', label: 'Dismissed' }, { id: '', label: 'All' }]} active={status} onChange={setStatus} /></div>
      {loading ? <LoadingBlock label="Loading moderation queue…" /> : (
        <div className="mt-3 space-y-2">
          {reports.map((report) => (
            <div key={report.id} className="border-2 border-ink bg-paper p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  <span className={`chip ${report.status === 'open' ? 'bg-orange' : report.status === 'actioned' ? 'bg-mint' : 'bg-cream'}`}>{report.status}</span>
                  <span className="chip">reported: {report.reportedName}</span>
                  <span className="chip">by: {report.reporterName}</span>
                  <span className="font-mono text-[8px] text-ink/35">{relativeTime(report.createdAt)}</span>
                </div>
                {report.status === 'open' && (
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" className="border border-ink" loading={busy === report.id} onClick={() => void moderate(report, 'dismiss')}><X className="h-3.5 w-3.5" /> Dismiss</Button>
                    <Button size="sm" variant="sun" loading={busy === report.id} onClick={() => void moderate(report, 'actioned')}><Check className="h-3.5 w-3.5" /> Actioned</Button>
                    <Button size="sm" variant="danger" loading={busy === report.id} onClick={() => void moderate(report, 'actioned', true)}><ShieldAlert className="h-3.5 w-3.5" /> + Ban</Button>
                  </div>
                )}
              </div>
              <div className="mt-2 border-l-4 border-orange bg-cream p-2 text-xs">“{report.messageText}”</div>
              <p className="mt-1 text-[10px] text-ink/50"><strong>Reason:</strong> {report.reason}</p>
              {report.reviewedBy && <p className="mt-0.5 font-mono text-[8px] uppercase text-ink/30">reviewed by {report.reviewedBy}</p>}
            </div>
          ))}
          {reports.length === 0 && <EmptyState icon={<Flag className="h-5 w-5" />} title="Nothing in this queue" body="No reports match this status." />}
        </div>
      )}
    </div>
  );
}
