import { useEffect, useMemo, useState } from 'react';
import { FileUp, Plus, Save, Search, Trash2, Upload } from 'lucide-react';
import type { QuizQuestion } from '@cmul/shared';
import { api, errorMessage } from '../../lib/api';
import { Button } from '../../components/Button';
import { EmptyState, Field, LoadingBlock, Modal, SectionHead } from '../../components/ui';
import { cn } from '../../lib/cn';
import { toast } from '../../store/toast';

const freshQuestion = (): QuizQuestion => ({
  id: '',
  courseCode: 'PHS101',
  courseTitle: 'Medical Physiology',
  phase: 'preclinical',
  type: 'sba',
  difficulty: 'medium',
  stem: '',
  options: [
    { id: 'A', text: '' },
    { id: 'B', text: '' },
    { id: 'C', text: '' },
    { id: 'D', text: '' },
  ],
  correctOptionId: 'A',
  explanation: '',
  tags: ['sample'],
  sampleData: true,
  sourceNote: 'Sample content. Verify against official course material.',
  verifyFlag: 'Sample content. Verify with official CMUL sources.',
  updatedAt: new Date().toISOString(),
});

export default function AdminQuizPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [course, setCourse] = useState('all');
  const [editing, setEditing] = useState<QuizQuestion | null>(null);
  const [saving, setSaving] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importFormat, setImportFormat] = useState<'json' | 'csv'>('json');
  const [importData, setImportData] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number; errors: string[] } | null>(null);

  const load = () => {
    api.get<QuizQuestion[]>('/admin/quiz').then(setQuestions).catch((err) => toast('Quiz bank unavailable', 'error', errorMessage(err))).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const courses = useMemo(() => [...new Set(questions.map((question) => question.courseCode))].sort(), [questions]);
  const filtered = questions.filter((question) =>
    (course === 'all' || question.courseCode === course) &&
    (!search || question.stem.toLowerCase().includes(search.toLowerCase()) || question.id.includes(search)),
  );

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.id) await api.patch(`/admin/quiz/${editing.id}`, editing);
      else await api.post('/admin/quiz', editing);
      toast('Question saved', 'success');
      setEditing(null);
      load();
    } catch (error) {
      toast('Question not saved', 'error', errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (question: QuizQuestion) => {
    if (!window.confirm(`Delete question "${question.stem.slice(0, 60)}…"?`)) return;
    try {
      await api.delete(`/admin/quiz/${question.id}`);
      toast('Question deleted', 'success');
      load();
    } catch (error) {
      toast('Delete failed', 'error', errorMessage(error));
    }
  };

  const runImport = async () => {
    setImporting(true);
    setImportResult(null);
    try {
      const result = await api.post<{ imported: number; skipped: number; errors: string[] }>('/admin/import/quiz', { format: importFormat, data: importData });
      setImportResult(result);
      toast(`${result.imported} imported`, result.skipped ? 'warning' : 'success', result.skipped ? `${result.skipped} skipped — see errors.` : undefined);
      load();
    } catch (error) {
      toast('Import failed', 'error', errorMessage(error));
    } finally {
      setImporting(false);
    }
  };

  if (loading) return <LoadingBlock label="Loading quiz bank…" />;

  return (
    <div>
      <SectionHead
        eyebrow="Content · quiz bank"
        title="Questions with receipts."
        body="100 sample questions ship in the bank. Every item needs an explanation and verification note. Import CSV or JSON, then validate a sample on the student side."
        action={<div className="flex gap-1.5"><Button size="sm" variant="sun" onClick={() => { setImportResult(null); setImportOpen(true); }} iconLeft={<Upload className="h-3.5 w-3.5" />}>Import</Button><Button size="sm" variant="dark" onClick={() => setEditing(freshQuestion())} iconLeft={<Plus className="h-3.5 w-3.5" />}>New question</Button></div>}
      />

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-ink/35" />
          <input className="input pl-8" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search stem or question id…" />
        </div>
        <select className="input max-w-[200px]" value={course} onChange={(event) => setCourse(event.target.value)}>
          <option value="all">All courses</option>
          {courses.map((code) => <option key={code}>{code}</option>)}
        </select>
        <span className="self-center font-mono text-[10px] uppercase text-ink/40">{filtered.length} shown</span>
      </div>

      <div className="mt-3 space-y-1.5">
        {filtered.map((question) => (
          <div key={question.id} className="flex flex-col gap-2 border-2 border-ink bg-paper p-2.5 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1">
                <span className="chip bg-forest text-cream">{question.courseCode}</span>
                <span className="chip">{question.type}</span>
                <span className="chip">{question.difficulty}</span>
                <span className="font-mono text-[8px] text-ink/30">{question.id}</span>
              </div>
              <p className="mt-1 text-xs font-semibold">{question.stem}</p>
              <p className="mt-0.5 text-[9px] text-ink/40">Correct: {question.correctOptionId} · {question.options.length} options · {question.tags.join(', ')}</p>
            </div>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" className="border border-ink" onClick={() => setEditing({ ...question })}>Edit</Button>
              <Button size="sm" variant="ghost" className="border border-ink text-danger" onClick={() => void remove(question)}><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <EmptyState icon={<FileUp className="h-5 w-5" />} title="No questions match" body="Adjust the filter, create a new question, or import a batch." />}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit question' : 'New question'} width="max-w-3xl">
        {editing && (
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-3">
              <Field label="Course code"><input className="input" value={editing.courseCode} onChange={(event) => setEditing({ ...editing, courseCode: event.target.value.toUpperCase() })} /></Field>
              <Field label="Course title"><input className="input" value={editing.courseTitle} onChange={(event) => setEditing({ ...editing, courseTitle: event.target.value })} /></Field>
              <Field label="Phase"><select className="input" value={editing.phase} onChange={(event) => setEditing({ ...editing, phase: event.target.value as QuizQuestion['phase'] })}><option value="preclinical">Preclinical</option><option value="paraclinical">Paraclinical</option><option value="clinical">Clinical</option></select></Field>
              <Field label="Type"><select className="input" value={editing.type} onChange={(event) => setEditing({ ...editing, type: event.target.value as QuizQuestion['type'] })}><option value="mcq">MCQ</option><option value="sba">SBA</option><option value="osce">OSCE</option></select></Field>
              <Field label="Difficulty"><select className="input" value={editing.difficulty} onChange={(event) => setEditing({ ...editing, difficulty: event.target.value as QuizQuestion['difficulty'] })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></Field>
              <Field label="Tags (comma separated)"><input className="input" value={editing.tags.join(', ')} onChange={(event) => setEditing({ ...editing, tags: event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) })} /></Field>
            </div>
            <Field label="Stem"><textarea className="input min-h-[80px] text-xs" value={editing.stem} onChange={(event) => setEditing({ ...editing, stem: event.target.value })} /></Field>
            <div>
              <div className="flex items-center justify-between"><p className="label">Options</p><Button size="sm" variant="ghost" className="border border-ink" onClick={() => setEditing({ ...editing, options: [...editing.options, { id: String.fromCharCode(65 + editing.options.length), text: '' }] })}>Add option</Button></div>
              <div className="space-y-1.5">
                {editing.options.map((option, index) => (
                  <div key={option.id} className="flex items-center gap-1.5">
                    <button onClick={() => setEditing({ ...editing, correctOptionId: option.id })} className={cn('flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink font-mono text-xs font-bold', editing.correctOptionId === option.id ? 'bg-lime' : 'bg-cream')} title="Mark as correct">{option.id}</button>
                    <input className="input py-1.5 text-xs" value={option.text} onChange={(event) => setEditing({ ...editing, options: editing.options.map((item, optionIndex) => optionIndex === index ? { ...item, text: event.target.value } : item) })} />
                    {editing.options.length > 2 && <button onClick={() => setEditing({ ...editing, options: editing.options.filter((_, optionIndex) => optionIndex !== index), correctOptionId: editing.correctOptionId === option.id ? 'A' : editing.correctOptionId })} className="border border-ink p-1.5 text-danger"><Trash2 className="h-3 w-3" /></button>}
                  </div>
                ))}
              </div>
              <p className="mt-1 text-[9px] text-ink/35">Click the letter button to mark the correct option. Correct: {editing.correctOptionId}.</p>
            </div>
            <Field label="Explanation"><textarea className="input min-h-[70px] text-xs" value={editing.explanation} onChange={(event) => setEditing({ ...editing, explanation: event.target.value })} /></Field>
            <Field label="Source note"><input className="input" value={editing.sourceNote} onChange={(event) => setEditing({ ...editing, sourceNote: event.target.value })} /></Field>
            <Field label="Verification flag"><input className="input" value={editing.verifyFlag} onChange={(event) => setEditing({ ...editing, verifyFlag: event.target.value })} /></Field>
            <div className="flex gap-2">
              <Button loading={saving} onClick={() => void save()} iconLeft={<Save className="h-4 w-4" />}>Save question</Button>
              <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={importOpen} onClose={() => { setImportOpen(false); setImportResult(null); }} title="Import quiz content" width="max-w-2xl">
        <div className="space-y-3">
          <div className="flex gap-1.5">
            <button onClick={() => setImportFormat('json')} className={cn('border-2 border-ink px-3 py-1 text-xs font-bold uppercase', importFormat === 'json' ? 'bg-lime' : 'bg-paper')}>JSON</button>
            <button onClick={() => setImportFormat('csv')} className={cn('border-2 border-ink px-3 py-1 text-xs font-bold uppercase', importFormat === 'csv' ? 'bg-lime' : 'bg-paper')}>CSV</button>
          </div>
          <div className="border border-ink/20 bg-cream p-2 text-[9px] leading-relaxed text-ink/50">
            {importFormat === 'json'
              ? 'Paste an array of question objects. Each needs courseCode, courseTitle, phase, type, stem, options, correctOptionId, explanation, tags, sourceNote and verifyFlag.'
              : 'CSV headers: courseCode,courseTitle,phase,type,difficulty,stem,option1,option2,option3,option4,correctOptionId,explanation,tags,sourceNote. Use | for multiple tags.'}
          </div>
          <textarea className="input min-h-[300px] font-mono text-[10px]" value={importData} onChange={(event) => setImportData(event.target.value)} spellCheck={false} placeholder={importFormat === 'json' ? '[\n  {\n    "courseCode": "PHS101",\n    ...\n  }\n]' : 'courseCode,courseTitle,phase,type,difficulty,stem,option1,...'} />
          {importResult && (
            <div className={cn('border-2 p-2 text-xs', importResult.skipped ? 'border-orange bg-sun/40' : 'border-forest bg-mint')}>
              <p className="font-bold">{importResult.imported} imported · {importResult.skipped} skipped</p>
              {importResult.errors.length > 0 && <ul className="mt-1 max-h-32 list-disc overflow-y-auto pl-4 text-[9px] text-danger">{importResult.errors.map((error) => <li key={error}>{error}</li>)}</ul>}
            </div>
          )}
          <div className="flex gap-2">
            <Button loading={importing} onClick={() => void runImport()} disabled={!importData.trim()} iconLeft={<FileUp className="h-4 w-4" />}>Run import</Button>
            <Button variant="ghost" onClick={() => { setImportOpen(false); setImportResult(null); }}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
