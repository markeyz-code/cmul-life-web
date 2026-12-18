import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Logo, LogoMark } from '../components/Logo';
import { DisclaimerCard, SafetyBar } from '../components/ui';

const runtimeContact = (typeof window !== 'undefined' ? window.__CMUL_CONFIG__?.contactEmail : '') || '';
const contact = runtimeContact.trim() || import.meta.env.VITE_CONTACT_EMAIL || 'privacy@cmul-life.example';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-cream">
      <SafetyBar />
      <header className="px-3 pt-3">
        <div className="mx-auto flex max-w-4xl items-center justify-between rounded-[28px] border border-ink/10 bg-white/95 px-4 py-2.5 shadow-[0_20px_60px_rgba(11,61,46,.10)] backdrop-blur-xl">
          <Link to="/"><Logo /></Link>
          <Link to="/settings" className="text-xs font-bold uppercase tracking-wide underline">Privacy controls</Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <p className="eyebrow">Data protection · version 1.1 · 27 October 2026</p>
        <h1 className="h1 mt-2 text-4xl sm:text-5xl">Privacy, without the haze.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/60">
          CMUL Life handles accounts, game progress and chat. It never asks for and must never receive real patient
          data. This policy is written around the principles of Nigeria&apos;s Data Protection Act 2023 (NDPA). It is a
          template for the operator of this deployment and should be reviewed by a qualified adviser before public use.
        </p>
        <div className="mt-6"><DisclaimerCard /></div>

        <div className="prose-game mt-8 max-w-none">
          <h2>1. Who is responsible</h2>
          <p>
            CMUL Life is an independent educational project, not an official service of the College of Medicine,
            University of Lagos (CMUL) or the Lagos University Teaching Hospital (LUTH). The person or organisation
            operating this deployment is the data controller for the account data described below. Privacy contact for
            this deployment: <a href={`mailto:${contact}`}>{contact}</a>. Operators should replace this address with a
            monitored inbox.
          </p>

          <h2>2. What we collect</h2>
          <ul>
            <li><strong>Account data:</strong> display name, email address and/or phone number, password hash, role, school-email verification status, consent timestamp, last-seen timestamp.</li>
            <li><strong>Game data:</strong> character mode, avatar choices, level/XP, needs, Game Naira balance, quests, streaks, badges, timetable attendance, quiz answers, mastery, journey scores, shift notes and settings.</li>
            <li><strong>Social data:</strong> chat messages, emotes, friend and mentorship connections, study-group membership, blocks and moderation reports.</li>
            <li><strong>Technical data:</strong> tokens/session identifiers, coarse operational analytics (e.g. active counts, completion rates, failed navigation steps) and basic request rate-limit keys. We do not use advertising trackers.</li>
            <li><strong>Optional local portrait:</strong> if you choose a photo in onboarding or settings, it is cropped in your browser and stored in this device’s local storage. It is never sent to the API, shown to other players, included in multiplayer presence or added to account exports. Do not upload a patient, staff member or another person’s face.</li>
          </ul>

          <h2>3. What we deliberately do not collect</h2>
          <p>
            No real patient data, medical records, hospital numbers, diagnoses of real people, payment-card details or
            real-money wallets. All patients, cases and scenario notes are fictional. Do not type real patient
            identifiers into chats, shift notes, support requests or any other field. If you do, delete the content and
            contact the operator.
          </p>

          <h2>4. Why we process it (lawful bases)</h2>
          <ul>
            <li><strong>Contract / service delivery:</strong> to create your account, run the game, save progress and provide multiplayer.</li>
            <li><strong>Consent:</strong> to create an account after you accept these terms and this policy, and for optional school-email verification.</li>
            <li><strong>Legitimate interests:</strong> to keep the service secure, moderate abuse, prevent cheating, understand aggregate learning outcomes and improve content.</li>
            <li><strong>Legal obligations:</strong> to respond to valid legal requests and maintain appropriate security records.</li>
          </ul>

          <h2>5. Data minimisation, retention and deletion</h2>
          <p>
            We ask only for what the game needs. Free-text chat is capped and filtered. Journey notes are not linked to
            real patients. You can export your data and permanently delete your account in <Link to="/settings">Profile &amp; settings</Link>.
            Deletion removes your account, profile, quiz attempts, journey runs, sessions and social connections. Limited
            aggregated analytics may remain without your account identifier. Server logs and moderation records may be
            retained only as long as needed for security or legal obligations. The operator should configure a retention
            period appropriate to the deployment.
          </p>

          <h2>6. Who can see what</h2>
          <ul>
            <li>Your display name, avatar, mode, level and position while online are visible to other players on the shared map.</li>
            <li>Your chat messages are visible to other players in the campus channel. Moderation reports may be reviewed by authorised moderators.</li>
            <li>Administrators can see account and content-management data needed to operate the service. Role-based controls restrict moderation and content editing.</li>
            <li>We do not sell personal data or use it for targeted advertising.</li>
          </ul>

          <h2>7. Storage, security and international transfers</h2>
          <p>
            Development builds can store data in a local JSON file. Production deployments use MongoDB and optionally
            Redis. Passwords are bcrypt-hashed; access tokens are short-lived; refresh sessions can be revoked. Use TLS
            in production. If your hosting or database is outside Nigeria, the operator must put appropriate transfer
            safeguards in place consistent with the NDPA. No system is perfectly secure; report suspected issues to the
            contact above.
          </p>

          <h2>8. Cookies and local storage</h2>
          <p>
            We use browser local storage for your session tokens, a few UI preferences (such as low-bandwidth mode) and an optional portrait you choose to crop. The portrait is intentionally local-only: it is never uploaded to the API or included in multiplayer data. A service worker caches the app shell and public content for offline use. We do not use advertising cookies. You can clear site data from your browser, which will sign you out and remove the local portrait.
          </p>

          <h2>9. Children and age</h2>
          <p>
            The game is designed for users aged 13 and over. It contains medical-school educational content and
            hospital wayfinding scenarios but no graphic imagery. Younger users should use it with a parent or guardian.
            If you believe a child under 13 created an account, contact the operator so it can be removed.
          </p>

          <h2>10. Your rights</h2>
          <p>
            Subject to applicable law, you may request access, correction, export, deletion, restriction or objection to
            processing, and may withdraw consent. Use the in-app export and deletion controls or contact the operator. You
            may also complain to the Nigeria Data Protection Commission (NDPC). We will not discriminate against you for
            exercising your rights.
          </p>

          <h2>11. Automated features and research</h2>
          <p>
            Quiz scoring, wayfinding scores, leaderboards and daily quests are automated game mechanics. They have no
            real academic or clinical effect. Aggregate analytics help editors see which navigation steps fail most often.
            No real patient profiling or clinical decision-making occurs.
          </p>

          <h2>12. Changes</h2>
          <p>
            We may update this policy as features change. Material changes will be announced in-app. Continued use after
            an update means you accept the revised policy. The version and date are shown at the top.
          </p>

          <h2>13. Contact</h2>
          <p>
            Privacy questions: <a href={`mailto:${contact}`}>{contact}</a>. For an emergency, do not contact this game —
            go to the nearest emergency unit. For real medical concerns, speak to a qualified healthcare professional.
          </p>
        </div>
        <div className="mt-10 flex items-center gap-3 border-t-2 border-ink pt-4">
          <LogoMark size={30} />
          <p className="text-[10px] text-ink/45">CMUL Life is unofficial and not endorsed by CMUL or LUTH. Review this policy with a qualified adviser before operating a public instance.</p>
        </div>
      </main>
    </div>
  );
}
