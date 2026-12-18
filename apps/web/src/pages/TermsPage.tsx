import { Link } from 'react-router-dom';
import { Logo, LogoMark } from '../components/Logo';
import { DisclaimerCard, SafetyBar } from '../components/ui';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-cream">
      <SafetyBar />
      <header className="px-3 pt-3">
        <div className="mx-auto flex max-w-4xl items-center justify-between rounded-[28px] border border-ink/10 bg-white/95 px-4 py-2.5 shadow-[0_20px_60px_rgba(11,61,46,.10)] backdrop-blur-xl">
          <Link to="/"><Logo /></Link>
          <Link to="/" className="text-xs font-bold uppercase tracking-wide underline">Back to game</Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <p className="eyebrow">Terms of use · version 1.0 · 27 October 2026</p>
        <h1 className="h1 mt-2 text-4xl sm:text-5xl">House rules for the hustle.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/60">
          By using CMUL Life you agree to these terms. If you do not agree, do not create an account or use the service.
        </p>
        <div className="mt-6"><DisclaimerCard /></div>

        <div className="prose-game mt-8 max-w-none">
          <h2>1. Educational game, not a medical service</h2>
          <p>
            CMUL Life is a fictional educational game about campus life and hospital wayfinding. It does not provide
            medical advice, diagnosis, treatment, triage, emergency response, official fees, official opening hours,
            official routes or academic credit. Always verify with official CMUL or LUTH sources. In an emergency, go to
            the nearest emergency unit. Never delay seeking care because of anything in this game.
          </p>

          <h2>2. Unofficial status</h2>
          <p>
            The game is independent and is not endorsed by, affiliated with, or operated by the College of Medicine,
            University of Lagos, the Lagos University Teaching Hospital, or any government body. Names of institutions
            are used to describe the educational setting. Do not present the game as an official source.
          </p>

          <h2>3. Sample and fictional content</h2>
          <p>
            Map zones, fees, timetables, rotations, wards, visiting rules, cases, patients and practitioner notes are
            editable sample data. They may be inaccurate, incomplete or out of date. Every navigation guide displays a
            verification flag. No real patient data is permitted. Cases are fictional and created for teaching, not for
            real clinical management.
          </p>

          <h2>4. Game Naira</h2>
          <p>
            Game Naira (₲) is fictional in-game currency with no monetary value. It cannot be purchased with real money,
            sold, transferred for value, withdrawn, redeemed or exchanged. It is not legal tender, a security, a deposit or
            e-money. Any resemblance to real currency is thematic only.
          </p>

          <h2>5. Accounts and age</h2>
          <p>
            You must be at least 13. Provide accurate account information and keep your password secure. You are
            responsible for activity under your account. Do not share accounts. We may suspend accounts for abuse,
            cheating, harassment or attempts to compromise the service.
          </p>

          <h2>6. Acceptable use</h2>
          <ul>
            <li>No real patient data, medical records, or identifying health information anywhere in the game.</li>
            <li>No harassment, hate speech, threats, sexual content, spam, scams, doxxing or impersonation.</li>
            <li>No attempts to hack, scrape, overload, exploit or reverse-engineer the service or its anti-cheat controls.</li>
            <li>No use of the game to give real medical advice, sell real products or mislead patients.</li>
            <li>No automated bots or multi-account manipulation of leaderboards.</li>
          </ul>

          <h2>7. Chat and moderation</h2>
          <p>
            Chat is filtered and rate-limited. Moderators may review reports and remove or restrict access. Blocking is
            available. Report harmful content through the in-game report control. Do not include personal health
            information in chat. We may preserve moderation records where necessary for safety and legal compliance.
          </p>

          <h2>8. Intellectual property</h2>
          <p>
            Original game code, interface, illustration and copy are provided for this project. Open-source dependencies
            and fonts retain their own licences; see the README and licence notices. You may not copy third-party assets
            into this project. CMUL, LUTH and other names remain the property of their respective owners.
          </p>

          <h2>9. Availability and changes</h2>
          <p>
            The service is provided on an “as is” and “as available” basis. We may change, suspend or discontinue content
            or features. Offline play is limited to cached app content; multiplayer, auth and saved progress require the
            API. We do not guarantee uninterrupted availability or accuracy of sample content.
          </p>

          <h2>10. Limitation of liability</h2>
          <p>
            To the maximum extent permitted by law, the operator is not liable for indirect or consequential loss arising
            from use of the game, reliance on sample navigation content, loss of game progress, or service interruption.
            Nothing in these terms excludes liability that cannot lawfully be excluded, including for death or personal
            injury caused by negligence where such exclusion is prohibited.
          </p>

          <h2>11. Privacy</h2>
          <p>
            Account and game data are handled as described in the <Link to="/privacy">privacy policy</Link>. You can export
            and delete your account in settings.
          </p>

          <h2>12. Governing law</h2>
          <p>
            These terms are intended to be governed by the laws of the Federal Republic of Nigeria. If any provision is
            unenforceable, the rest remains in effect. Operators should obtain local legal review before public launch.
          </p>

          <h2>13. Contact</h2>
          <p>
            Use the operator contact shown in the deployment README. For privacy requests, see the{' '}
            <Link to="/privacy">privacy policy</Link>.
          </p>
        </div>
        <div className="mt-10 flex items-center gap-3 border-t-2 border-ink pt-4">
          <LogoMark size={30} />
          <p className="text-[10px] text-ink/45">This is an educational game. It is not medical advice. In an emergency go to the nearest emergency unit.</p>
        </div>
      </main>
    </div>
  );
}
