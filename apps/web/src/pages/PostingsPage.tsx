import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, BriefcaseBusiness, ClipboardList, Stethoscope } from 'lucide-react';
import type { ClerkingCase } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { Button } from '../components/Button';
import { EmptyState, LoadingBlock, SectionHead } from '../components/ui';
import { useGameStore } from '../store/game';
import { cn } from '../lib/cn';

interface PostingsResponse {
  phase: string;
  level: number;
  activePostings: string[];
  availablePostings: { id: string; name: string; focus: string; sampleData: boolean }[];
  clinicalReady: boolean;
  note: string;
  verifyFlag: string;
}
type CaseSummary = Omit<ClerkingCase, 'stages'> & { stages: { id: string; title: string; prompt: string; options: { id: string; label: string }[] }[] };

export default function PostingsPage() {
  const profile = useGameStore((state) => state.profile);
  const [postings, setPostings] = useState<PostingsResponse | null>(null);
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get<PostingsResponse>('/student/postings'), api.get<CaseSummary[]>('/student/clerking')])
      .then(([postingData, caseData]) => {
        setPostings(postingData);
        setCases(caseData);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  if (profile?.mode !== 'student') {
    return (
      <div className="px-4 py-10">
        <EmptyState icon={<Stethoscope className="h-5 w-5" />} title="Student mode required" body="Clinical postings and clerking practice are part of the student pathway." />
      </div>
    );
  }
  if (loading) return <LoadingBlock label="Opening clinical postings…" />;

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Clinical phase · postings"
        title="Rotations, clerking and the art of the follow-up question."
        body={postings?.note ?? 'Sample rotation and clerking content.'}
        action={<Link to="/student"><Button variant="ghost">Student desk</Button></Link>}
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(postings?.availablePostings ?? []).map((posting) => {
          const active = postings?.activePostings.includes(posting.name);
          return (
            <div key={posting.id} className={cn('border-2 border-ink p-4 shadow-brut-sm', active ? 'bg-lime' : 'bg-paper')}>
              <div className="flex items-start justify-between">
                <BriefcaseBusiness className="h-5 w-5" />
                {active && <span className="chip bg-forest text-cream">current rotation</span>}
              </div>
              <h3 className="mt-3 font-display text-base uppercase">{posting.name}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-ink/60">{posting.focus}</p>
              <p className="mt-2 font-mono text-[8px] uppercase tracking-wider text-ink/35">Sample posting · verify official rota</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_.65fr]">
        <div>
          <h2 className="h2">Clerking practice</h2>
          <p className="mt-1 text-sm text-ink/50">Each case walks through history → examination → investigation → differential → supervised management. Fictional patients only.</p>
          <div className="mt-3 space-y-2">
            {cases.map((item) => (
              <Link key={item.id} to={`/student/clerking/${item.id}`} className="group flex items-start gap-3 border-2 border-ink bg-paper p-3 shadow-brut-sm transition-transform hover:-translate-y-0.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-sun">
                  <ClipboardList className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="chip bg-forest text-cream">{item.posting}</span>
                    <span className="chip">fictional</span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold">{item.title}</h3>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-ink/50">{item.presentation}</p>
                </div>
                <ArrowRight className="mt-2 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
            {cases.length === 0 && <EmptyState icon={<BookOpen className="h-5 w-5" />} title="No cases seeded" body="Add clerking cases through the CMS or content seed files." />}
          </div>
        </div>
        <aside className="space-y-3">
          <div className="border-2 border-ink bg-sun p-3">
            <p className="eyebrow">Clinical safety</p>
            <p className="mt-1 text-xs leading-relaxed text-ink/70">These mini-games reward consent, privacy, escalation and supervision. They are not a clinical protocol and must never be used for real patient decisions.</p>
          </div>
          <div className="panel p-3">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5" />
              <div>
                <p className="text-xs font-bold uppercase">OSCE station practice</p>
                <p className="text-[10px] text-ink/45">Order steps against the clock.</p>
              </div>
            </div>
            <Link to="/student/osce"><Button size="sm" variant="dark" className="mt-2 w-full">Open OSCE stations</Button></Link>
          </div>
          <p className="text-[9px] leading-relaxed text-ink/35">{postings?.verifyFlag}</p>
        </aside>
      </div>
    </div>
  );
}
