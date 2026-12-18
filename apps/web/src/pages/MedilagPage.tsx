import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Info,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Logo, LogoMark } from '../components/Logo';
import { Button } from '../components/Button';
import { DisclaimerCard, SafetyBar } from '../components/ui';
import { useAuthStore } from '../store/auth';

const facts = [
  { value: '1962', label: 'College established', detail: 'Public histories record 13 April 1962; the official CMUL history describes a college founded to train medical manpower, provide specialist services and conduct health research.' },
  { value: '28', label: 'First medical students', detail: 'The first cohort was admitted in October 1962 and received its first lectures on 3 October 1962.' },
  { value: '3', label: 'Faculties', detail: 'Basic Medical Sciences, Clinical Sciences and Dental Sciences.' },
  { value: '32', label: 'Departments', detail: 'The official CMUL history page describes 32 departments, about 2,000 students and 1,850 staff.' },
];

const timeline = [
  { year: '13 April 1962', title: 'A college is created', body: 'Public histories record the establishment of the College of Medicine within the University of Lagos by an act of the Federal Parliament. Its purpose: train medical and allied health professionals, provide specialist services and research health problems.' },
  { year: '3 October 1962', title: 'First lectures', body: 'The first batch of 28 medical students was admitted in October 1962. The official CMUL history says their first lectures took place on 3 October 1962.' },
  { year: '1962–1969', title: 'First Provost', body: 'Prof. Horatio Oritsejolomi Thomas is listed by CMUL as the first Provost, serving from 1962 to 1969.' },
  { year: 'Today', title: 'Idi-Araba ecosystem', body: 'CMUL sits in Idi-Araba beside its sister institution, Lagos University Teaching Hospital (LUTH). The college describes three faculties, 32 departments and more than 6,000 graduates across medicine, dentistry and allied health.' },
];

const degrees = [
  'MB;BS — Bachelor of Medicine, Bachelor of Surgery',
  'BDS — Bachelor of Dental Surgery',
  'BPharm — Bachelor of Pharmacy',
  'B.Physio — Bachelor of Physiotherapy',
  'BN.Sc — Bachelor of Nursing Science',
  'BSc Physiology / Pharmacology / Medical Radiography',
  'BMLS — Bachelor of Medical Laboratory Science',
];

export default function MedilagPage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream">
      <SafetyBar />
      <header className="sticky top-[33px] z-40 px-3 pt-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-[28px] border border-ink/10 bg-white/95 px-4 py-2.5 shadow-[0_20px_60px_rgba(11,61,46,.10)] backdrop-blur-xl">
          <Link to="/" aria-label="CMUL Life home"><Logo /></Link>
          <nav className="hidden items-center gap-4 text-[11px] font-bold uppercase tracking-wider sm:flex">
            <Link to="/guide" className="rounded-full px-2.5 py-1 text-ink/60 hover:bg-[#F2F7EE] hover:text-ink">Wayfinding guide</Link>
            <Link to="/privacy" className="rounded-full px-2.5 py-1 text-ink/60 hover:bg-[#F2F7EE] hover:text-ink">Privacy</Link>
            <Link to="/medilag" className="rounded-full bg-[#B8F26B] px-2.5 py-1 text-[#07151D]">Medilag story</Link>
          </nav>
          <Button size="sm" variant="dark" onClick={() => navigate(user ? '/play' : '/login?mode=signup')} iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
            {user ? 'Back to campus' : 'Enter the game'}
          </Button>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-ink/10 bg-white text-ink">
          <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(11,61,46,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(11,61,46,.06)_1px,transparent_1px)] [background-size:38px_38px]" aria-hidden />
          <div className="absolute -right-20 top-10 h-72 w-72 rounded-full border-[30px] border-[#D9FBE7]" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:px-8">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="border border-forest/20 bg-[#F4F9F0] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-forest">Real history · sourced</span>
                <span className="border border-ink/10 bg-white px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-ink/50">Idi-Araba · Lagos</span>
              </div>
              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.28em] text-forest">The story behind the game</p>
              <h1 className="mt-2 max-w-2xl font-display text-5xl leading-[0.9] tracking-[-0.05em] sm:text-6xl">
                Medilag.<br /><span className="text-[#0B5D43]">A real college.</span><br />A fictional world.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink/60">
                The College of Medicine, University of Lagos — “Medilag” — has trained doctors, dentists and allied
                health professionals in Idi-Araba since the early 1960s. This page separates the sourced institutional
                story from the fictional campus, characters and cases inside CMUL Life.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="sun" onClick={() => navigate(user ? '/play' : '/login?mode=signup')} iconRight={<ArrowRight className="h-4 w-4" />}>Play the sample world</Button>
                <Link to="/guide"><Button variant="ghost" className="border-ink/15 text-ink hover:bg-[#F2F7EE]" iconRight={<ChevronRight className="h-4 w-4" />}>Open the public guide</Button></Link>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-sm">
              <div className="border border-lime bg-white p-4 text-ink shadow-[0_18px_50px_rgba(11,61,46,.10)]">
                <div className="flex items-center justify-between border-b border-ink/10 pb-2">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider">CMUL · 1962</span>
                  <LogoMark size={24} />
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-7xl leading-none">28</p>
                    <p className="font-mono text-[9px] uppercase tracking-wider text-ink/50">first medical students</p>
                  </div>
                  <GraduationCap className="h-14 w-14 text-forest" strokeWidth={1.4} />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-1 border-t-2 border-ink pt-3 text-center">
                  <div><p className="font-display text-2xl">3</p><p className="font-mono text-[7px] uppercase">faculties</p></div>
                  <div><p className="font-display text-2xl">32</p><p className="font-mono text-[7px] uppercase">departments</p></div>
                  <div><p className="font-display text-2xl">6k+</p><p className="font-mono text-[7px] uppercase">graduates</p></div>
                </div>
                <p className="mt-3 border border-ink/20 bg-sun/50 p-2 text-[9px] leading-relaxed text-ink/55">Official CMUL history describes the college’s current shape. Figures are as published on that page and may change.</p>
              </div>
              <div className="absolute -bottom-4 -right-3 rotate-2 border-2 border-ink bg-orange px-2 py-1 font-mono text-[9px] font-bold uppercase text-ink shadow-brut-sm">Not a map</div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="border-2 border-ink bg-paper p-4 shadow-brut-sm">
                <p className="font-display text-4xl leading-none text-forest">{fact.value}</p>
                <p className="mt-2 font-mono text-[9px] font-bold uppercase tracking-[0.15em] text-ink/45">{fact.label}</p>
                <p className="mt-2 text-[10px] leading-relaxed text-ink/60">{fact.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y-2 border-ink bg-paper">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[.85fr_1.15fr] lg:px-8">
            <div>
              <p className="eyebrow">The sourced story</p>
              <h2 className="h2 mt-1">From 1962 to Idi-Araba.</h2>
              <p className="mt-4 text-sm leading-relaxed text-ink/65">
                The official CMUL history frames the college as an autonomous medical school within the University
                of Lagos: a place to produce medical manpower, offer specialised services and research health
                problems. The first cohort arrived in October 1962, the same year the college was established.
              </p>
              <div className="mt-4 border-2 border-ink bg-cream p-3 text-[10px] leading-relaxed text-ink/55">
                <strong className="text-ink">Read this carefully:</strong> the timeline below is a summary of public
                sources. It is not an official CMUL publication, and it can lag behind the college’s current figures.
                Always confirm current dates, faculties, programmes and policies with CMUL directly.
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href="https://cmul.unilag.edu.ng/?p=4392" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 border-2 border-ink bg-lime px-2 py-1 text-[10px] font-bold uppercase">Official CMUL history <ExternalLink className="h-3 w-3" /></a>
                <a href="https://cmul.unilag.edu.ng/?p=1547" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 border-2 border-ink bg-paper px-2 py-1 text-[10px] font-bold uppercase">Past provosts <ExternalLink className="h-3 w-3" /></a>
              </div>
            </div>
            <div className="space-y-2">
              {timeline.map((item, index) => (
                <div key={item.year} className="grid grid-cols-[92px_1fr] gap-3 border-2 border-ink bg-cream p-3 sm:grid-cols-[120px_1fr]">
                  <div className="border-r-2 border-ink pr-3">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-orange">0{index + 1}</span>
                    <p className="mt-1 font-display text-sm uppercase leading-tight">{item.year}</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink/60">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="grid gap-5 lg:grid-cols-2">
            <article className="border-2 border-ink bg-paper p-5 shadow-brut">
              <div className="flex items-center gap-2"><Building2 className="h-5 w-5 text-forest" /><h2 className="h3">A college beside its teaching hospital</h2></div>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">
                CMUL is located in Idi-Araba, beside LUTH, its sister institution. For learners, that geography
                matters: lectures, libraries, laboratories, clinical rotations and hospital wayfinding sit in the same
                wider ecosystem. This game turns that idea into a walkable sample campus — not a survey of the real site.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip bg-[#F4F9F0] text-ink"><MapPin className="h-3 w-3" /> Idi-Araba</span>
                <span className="chip bg-lime"><HeartPulse className="h-3 w-3" /> LUTH beside campus</span>
                <span className="chip bg-sun"><BookOpen className="h-3 w-3" /> 3 faculties</span>
              </div>
              <ul className="mt-3 space-y-1 text-[10px] leading-relaxed text-ink/60">
                <li className="border-l-2 border-forest pl-2"><strong>Train</strong> medical and allied health professionals.</li>
                <li className="border-l-2 border-forest pl-2"><strong>Serve</strong> through specialist clinical services.</li>
                <li className="border-l-2 border-forest pl-2"><strong>Research</strong> health-related problems.</li>
              </ul>
              <p className="mt-3 text-[9px] leading-relaxed text-ink/40">Founding aims paraphrased from the official CMUL history. The real campus layout, access rules and building names must be verified on site.</p>
            </article>
            <article className="border border-ink/10 bg-white p-5 text-ink shadow-brut">
              <div className="flex items-center gap-2"><GraduationCap className="h-5 w-5 text-forest" /><h2 className="h3 text-ink">More than one kind of doctor</h2></div>
              <p className="mt-3 text-sm leading-relaxed text-ink/60">
                The college’s public description covers medicine, dentistry and allied health, with faculties of
                Basic Medical Sciences, Clinical Sciences and Dental Sciences. Its listed degree portfolio includes
                MB;BS, BDS, pharmacy, physiotherapy, nursing, physiology, pharmacology, radiography and medical
                laboratory science.
              </p>
              <ul className="mt-3 grid gap-1 text-[10px] leading-relaxed text-ink/60 sm:grid-cols-2">
                {degrees.map((degree) => <li key={degree} className="border border-ink/10 bg-[#F4F9F0] px-2 py-1">{degree}</li>)}
              </ul>
              <p className="mt-3 text-[9px] leading-relaxed text-ink/40">Degree list from the public Wikipedia overview of CMUL and the college’s history page. Confirm current accreditation and programmes with CMUL.</p>
            </article>
          </div>
        </section>

        <section className="border-y border-ink/10 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><p className="eyebrow">Not oral history · clearly fiction</p><h2 className="h2 mt-1">Three campus stories from the game.</h2></div>
              <span className="sticker bg-orange">Fictional vignettes</span>
            </div>
            <p className="mt-3 max-w-2xl text-sm text-ink/60">These are original fictional composites, not testimony from real students or staff. They are here to show how the game turns navigation and study pressure into playable moments.</p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {[
                { title: 'First week, first walk', body: 'A new student stands at the main gate with a timetable screenshot, a water bottle and no idea which walkway leads to the lecture theatre. The lesson is not the shortcut; it is asking, reading the sign and leaving ten minutes earlier.', icon: MapPin },
                { title: 'The folder run', body: 'At records, the queue bends around plastic chairs. A relative holds a folder, a receipt and a phone number. The game turns that ordinary hospital chore into a sequence of choices: right line, right document, right question.', icon: BookOpen },
                { title: 'Call night', body: 'A house officer gets a handover that is missing one important detail. The game rewards structured communication, escalation and checking — not pretending to know everything.', icon: HeartPulse },
              ].map((story) => (
                <article key={story.title} className="border-2 border-ink bg-paper p-4 shadow-brut-sm">
                  <story.icon className="h-6 w-6 text-forest" />
                  <h3 className="mt-4 font-display text-lg uppercase leading-tight">{story.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink/60">{story.body}</p>
                  <span className="mt-3 inline-block border border-ink/25 bg-cream px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-ink/45">Fiction · not a real account</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="grid gap-5 lg:grid-cols-[1fr_.9fr]">
            <div className="border-2 border-ink bg-paper p-5 shadow-brut">
              <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-forest" /><h2 className="h3">What is real here, and what is ours</h2></div>
              <div className="mt-4 grid gap-2 text-[11px] leading-relaxed">
                <div className="border border-forest bg-mint/50 p-2"><strong>Real, sourced:</strong> the college’s name, Idi-Araba setting, founding in 1962, first cohort, first Provost, faculty structure and published history/degrees.</div>
                <div className="border border-orange bg-sun/40 p-2"><strong>Sample content:</strong> the game map, rooms, routes, characters, timetables, fees, scenarios, queues and conversations. They are illustrative and verify-flagged.</div>
                <div className="border border-ink/25 bg-cream p-2"><strong>Fiction:</strong> every named player-facing character and every student/hospital vignette. No real patient data, staff testimony or official policy is included.</div>
              </div>
              <p className="mt-3 text-[10px] leading-relaxed text-ink/45">CMUL Life is independent and not endorsed by CMUL or LUTH. If you are a student, use official CMUL/UNILAG channels for academic decisions. If you need care, use real clinical services.</p>
            </div>
            <div className="border-2 border-ink bg-paper p-5 shadow-brut">
              <div className="flex items-center gap-2"><Info className="h-5 w-5 text-orange" /><h2 className="h3">Why this page exists</h2></div>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">A fictional game set in a real place should say which parts are real. This page is a source trail for players, educators and reviewers.</p>
              <div className="mt-3 space-y-2">
                {[
                  ['Official CMUL history', 'https://cmul.unilag.edu.ng/?p=4392', 'Founding purpose, first cohort, faculties, departments, staff/student figures, graduates.'],
                  ['Official CMUL past provosts', 'https://cmul.unilag.edu.ng/?p=1547', 'First Provost and succession list.'],
                  ['CMUL overview (secondary)', 'https://en.wikipedia.org/wiki/College_of_Medicine,_University_of_Lagos', 'Exact 13 April 1962 date, degree list and location; use official sources for current facts.'],
                  ['LUTH history', 'https://luth.gov.ng/about-us/history/', 'The teaching hospital’s own history page.'],
                  ['BusinessDay · LUTH at 57', 'https://businessday.ng/exclusives/article/luth-and-the-story-of-yesteryear/', 'Journalistic context on LUTH’s wider history; opinionated, not a neutral source.'],
                ].map(([label, href, note]) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" className="block border border-ink/20 bg-cream p-2 hover:border-ink hover:bg-lime/30">
                    <span className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase">{label}<ExternalLink className="h-3 w-3 shrink-0" /></span>
                    <span className="mt-0.5 block text-[9px] leading-relaxed text-ink/45">{note}</span>
                  </a>
                ))}
              </div>
              <p className="mt-2 font-mono text-[8px] uppercase tracking-wider text-ink/30">Sources accessed 27 October 2026. Re-check before using these facts in a live orientation product.</p>
            </div>
          </div>
          <div className="mt-6"><DisclaimerCard /></div>
        </section>

        <section className="border-t border-ink/10 bg-white text-ink">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <LogoMark size={38} />
              <div>
                <p className="font-display text-lg uppercase">Now walk the sample world.</p>
                <p className="text-[10px] text-ink/50">50 fictional characters · 9 walk-in hospital rooms · one route at a time.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="sun" onClick={() => navigate(user ? '/play' : '/login?mode=signup')} iconRight={<ArrowRight className="h-4 w-4" />}>Enter CMUL Life</Button>
              <Link to="/guide"><Button variant="ghost" className="border-ink/15 text-ink hover:bg-[#F2F7EE]">Public guide</Button></Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-ink bg-paper px-4 py-5">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-[10px] text-ink/45 sm:flex-row sm:items-center sm:justify-between">
          <p>Independent educational project. Not endorsed by CMUL or LUTH. All game characters and clinical cases are fictional.</p>
          <div className="flex flex-wrap gap-3 font-bold uppercase tracking-wider"><Link to="/">Home</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/guide">Guide</Link></div>
        </div>
      </footer>
    </div>
  );
}
