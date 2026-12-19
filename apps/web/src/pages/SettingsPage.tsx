import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, Download, Eye, MailCheck, Save, ShieldCheck, Trash2, Unlock, Volume2, WifiOff } from 'lucide-react';
import { AVATAR_PALETTE, COSMETICS, MONEY_NOTICE, UNOFFICIAL_NOTICE, type AvatarConfig, type PlayerProfile, type PublicUser } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useAuthStore } from '../store/auth';
import { useGameStore } from '../store/game';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Field, LoadingBlock, Modal, ProgressBar, SectionHead } from '../components/ui';
import { ROLE_LABEL, MODE_LABEL } from '../lib/labels';
import { cn } from '../lib/cn';
import { toast } from '../store/toast';
import { useLocalPortrait } from '../hooks/useLocalPortrait';
import { PortraitChooser } from '../components/profile/PortraitChooser';
import { removePortrait } from '../lib/portrait';

export default function SettingsPage() {
  const { user, setUser, logout } = useAuthStore();
  const { profile, setProfile } = useGameStore();
  const navigate = useNavigate();
  const localPortrait = useLocalPortrait(user?.id);
  const [avatar, setAvatar] = useState<AvatarConfig | null>(profile?.avatar ?? null);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [devCode, setDevCode] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (profile) setAvatar(profile.avatar);
  }, [profile?.userId]);

  if (!user || !profile || !avatar) return <LoadingBlock label="Opening your profile…" />;

  const saveAvatar = async () => {
    setSavingAvatar(true);
    try {
      const updated = await api.patch<PlayerProfile>('/game/avatar', avatar);
      setProfile(updated);
      toast('Avatar updated', 'success');
    } catch (error) {
      toast('Could not save avatar', 'error', errorMessage(error));
    } finally {
      setSavingAvatar(false);
    }
  };

  const updateSetting = async (key: keyof PlayerProfile['settings'], value: boolean) => {
    if (!profile) return;
    setSavingSettings(true);
    try {
      const updated = await api.patch<PlayerProfile>('/game/settings', { [key]: value });
      setProfile(updated);
      toast(`${key === 'lowBandwidth' ? 'Low-bandwidth' : key === 'reduceMotion' ? 'Reduced motion' : 'Sound'} setting saved`, 'success');
    } catch (error) {
      toast('Setting not saved', 'error', errorMessage(error));
    } finally {
      setSavingSettings(false);
    }
  };

  const requestVerification = async () => {
    setVerifyBusy(true);
    try {
      const result = await api.post<{ sent: boolean; devCode?: string; email?: string }>('/auth/school-email/request');
      setDevCode(result.devCode ?? null);
      toast(result.sent ? 'Verification email sent' : 'Development code generated', 'success', result.devCode ? `Dev code: ${result.devCode}` : undefined);
    } catch (error) {
      toast('Verification unavailable', 'error', errorMessage(error));
    } finally {
      setVerifyBusy(false);
    }
  };

  const confirmVerification = async () => {
    setVerifyBusy(true);
    try {
      await api.post('/auth/school-email/confirm', { code: verifyCode });
      const me = await api.get<{ user: PublicUser }>('/auth/me');
      setUser(me.user);
      toast('School email verified', 'success');
      setVerifyCode('');
      setDevCode(null);
    } catch (error) {
      toast('Verification failed', 'error', errorMessage(error));
    } finally {
      setVerifyBusy(false);
    }
  };

  const exportData = async () => {
    setExporting(true);
    try {
      const data = await api.get<Record<string, unknown>>('/auth/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `cmul-life-export-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast('Export downloaded', 'success');
    } catch (error) {
      toast('Export failed', 'error', errorMessage(error));
    } finally {
      setExporting(false);
    }
  };

  const unblock = async (targetUserId: string) => {
    try {
      const result = await api.post<{ blockedUserIds: string[] }>('/social/block', { targetUserId, block: false });
      setProfile({ ...profile, blockedUserIds: result.blockedUserIds });
      toast('Player unblocked', 'success');
    } catch (error) {
      toast('Could not unblock', 'error', errorMessage(error));
    }
  };

  const deleteAccount = async () => {
    setDeleteBusy(true);
    try {
      await api.delete('/auth/account', { body: { password: deletePassword, confirmation: deleteConfirm } });
      removePortrait(user.id);
      logout();
      navigate('/', { replace: true });
    } catch (error) {
      toast('Account not deleted', 'error', errorMessage(error));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Profile · accessibility · privacy"
        title={`Hi, ${profile.displayName}.`}
        body="Customise your look, manage verification and low-data mode, export or delete your data. Your account is separate from any real hospital record."
        action={<span className="chip bg-lime">{ROLE_LABEL[user.role]}</span>}
      />

      <div className="mt-4 grid gap-4 lg:grid-cols-[.7fr_1.3fr]">
        <aside className="space-y-3">
          <div className="panel overflow-hidden">
            <div className="border-b border-ink/10 bg-[#F4F9F0] px-3 py-2 text-ink"><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-forest">Character card</p></div>
            <div className="flex flex-col items-center p-4">
              <Avatar avatar={avatar} portrait={localPortrait} size={104} online frame />
              <p className="mt-4 font-display text-lg uppercase">{profile.displayName}</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45">{MODE_LABEL[profile.mode]} · Lv {profile.level}</p>
              <div className="mt-3 w-full space-y-1.5 border-t-2 border-ink pt-2 text-[10px]">
                <div className="flex justify-between"><span className="text-ink/45">XP</span><span className="font-bold">{profile.xp}</span></div>
                <div className="flex justify-between"><span className="text-ink/45">Game Naira</span><span className="font-bold">₲{profile.money.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-ink/45">Streak</span><span className="font-bold">🔥 {profile.streakCount} days</span></div>
                <div className="flex justify-between"><span className="text-ink/45">Badges</span><span className="font-bold">{profile.badges.length}</span></div>
              </div>
              <div className="mt-2 w-full"><ProgressBar value={profile.xp % 100} className="h-1.5" tone="lime" /></div>
              {user && <div className="mt-3 w-full"><PortraitChooser compact userId={user.id} avatar={avatar} portrait={localPortrait} onChange={() => undefined} /></div>}
            </div>
          </div>
          <div className="border-2 border-ink bg-sun/60 p-3 text-[9px] leading-relaxed text-ink/55">{UNOFFICIAL_NOTICE}</div>
          <div className="border-2 border-ink bg-paper p-3">
            <p className="eyebrow">Legal</p>
            <div className="mt-1 flex flex-wrap gap-2 text-[10px] font-bold underline"><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms</Link><Link to="/guide">Wayfinding guide</Link></div>
          </div>
        </aside>

        <main className="space-y-3">
          <section className="panel p-4">
            <h2 className="h3">Avatar & cosmetics</h2>
            <p className="mt-0.5 text-[10px] text-ink/45">Free colour choices. Cosmetic unlocks from levels are tracked on your profile.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="label">Skin</p>
                <div className="flex flex-wrap gap-1.5">{AVATAR_PALETTE.skin.map((color) => <button key={color} onClick={() => setAvatar({ ...avatar, skin: color })} className={cn('h-8 w-8 rounded-full border-2 border-ink', avatar.skin === color && 'ring-4 ring-lime')} style={{ background: color }} aria-label={`Skin ${color}`} />)}</div>
                <p className="label mt-3">Outfit</p>
                <div className="flex flex-wrap gap-1.5">{AVATAR_PALETTE.outfit.map((color) => <button key={color} onClick={() => setAvatar({ ...avatar, outfit: color })} className={cn('h-8 w-8 border-2 border-ink', avatar.outfit === color && 'ring-4 ring-lime')} style={{ background: color }} aria-label={`Outfit ${color}`} />)}</div>
              </div>
              <div>
                <p className="label">Hair</p>
                <div className="flex flex-wrap gap-1">{AVATAR_PALETTE.hair.map((hair) => <button key={hair} onClick={() => setAvatar({ ...avatar, hair })} className={cn('border border-ink px-2 py-1 text-[9px] font-bold uppercase', avatar.hair === hair ? 'bg-lime' : 'bg-cream')}>{hair}</button>)}</div>
                <p className="label mt-3">Accessory</p>
                <div className="flex flex-wrap gap-1">{AVATAR_PALETTE.accessory.map((accessory) => <button key={accessory} onClick={() => setAvatar({ ...avatar, accessory })} className={cn('border border-ink px-2 py-1 text-[9px] font-bold uppercase', avatar.accessory === accessory ? 'bg-lime' : 'bg-cream')}>{accessory}</button>)}</div>
                <p className="label mt-3">Hair colour</p>
                <div className="flex flex-wrap gap-1">{AVATAR_PALETTE.hairColor.map((hairColor) => <button key={hairColor} onClick={() => setAvatar({ ...avatar, hairColor })} className={cn('h-6 w-6 rounded-full border-2 border-ink', avatar.hairColor === hairColor && 'ring-2 ring-lime')} style={{ background: hairColor }} aria-label={`Hair colour ${hairColor}`} />)}</div>
                <p className="label mt-3">Facial hair</p>
                <div className="flex flex-wrap gap-1">{AVATAR_PALETTE.facialHair.map((facialHair) => <button key={facialHair} onClick={() => setAvatar({ ...avatar, facialHair: facialHair as AvatarConfig['facialHair'] })} className={cn('border border-ink px-2 py-1 text-[9px] font-bold uppercase', avatar.facialHair === facialHair ? 'bg-lime' : 'bg-cream')}>{facialHair}</button>)}</div>
                <p className="label mt-3">Pattern</p>
                <div className="flex flex-wrap gap-1">{AVATAR_PALETTE.pattern.map((pattern) => <button key={pattern} onClick={() => setAvatar({ ...avatar, pattern: pattern as AvatarConfig['pattern'] })} className={cn('border border-ink px-2 py-1 text-[9px] font-bold uppercase', avatar.pattern === pattern ? 'bg-lime' : 'bg-cream')}>{pattern}</button>)}</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex flex-wrap gap-1">{COSMETICS.slice(0, 7).map((cosmetic) => (
                <span key={cosmetic.id} title={`Unlocks at level ${cosmetic.unlockLevel}`} className={cn('border border-ink px-1.5 py-0.5 text-[8px] font-bold uppercase', profile.level >= cosmetic.unlockLevel ? 'bg-paper' : 'bg-cream opacity-40')}>{cosmetic.name}</span>
              ))}</div>
              <Button size="sm" loading={savingAvatar} onClick={() => void saveAvatar()} iconLeft={<Save className="h-3.5 w-3.5" />}>Save look</Button>
            </div>
          </section>

          <section className="panel p-4">
            <h2 className="h3">Accessibility & data</h2>
            <div className="mt-3 divide-y divide-ink/10">
              <ToggleRow icon={<WifiOff className="h-4 w-4" />} title="Low-bandwidth mode" body="Disables animated patterns, lowers canvas resolution and reduces optional effects. Content remains playable." checked={profile.settings.lowBandwidth} disabled={savingSettings} onChange={(value) => void updateSetting('lowBandwidth', value)} />
              <ToggleRow icon={<Eye className="h-4 w-4" />} title="Reduce motion" body="Stops most transitions and float animations across the interface." checked={profile.settings.reduceMotion} disabled={savingSettings} onChange={(value) => void updateSetting('reduceMotion', value)} />
              <ToggleRow icon={<Volume2 className="h-4 w-4" />} title="Sound effects" body="Reserved for future audio cues. The current build does not autoplay audio." checked={profile.settings.sound} disabled={savingSettings} onChange={(value) => void updateSetting('sound', value)} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="sun" loading={exporting} onClick={() => void exportData()} iconLeft={<Download className="h-3.5 w-3.5" />}>Export my data</Button>
              <Link to="/privacy"><Button size="sm" variant="ghost">Privacy policy</Button></Link>
            </div>
          </section>

          <section className="panel p-4">
            <h2 className="h3">School email verification</h2>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/50">
              Optional badge only. The sample domain is configurable (<code>SCHOOL_EMAIL_DOMAIN</code>). Verifying does not grant official CMUL status or academic access.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={cn('chip', user.schoolEmailVerified ? 'bg-mint' : 'bg-cream')}>{user.schoolEmailVerified ? <><Check className="h-3 w-3" /> verified</> : 'not verified'}</span>
              <span className="font-mono text-[10px] text-ink/45">{user.email}</span>
              {!user.schoolEmailVerified && <Button size="sm" variant="dark" loading={verifyBusy} onClick={() => void requestVerification()} iconLeft={<MailCheck className="h-3.5 w-3.5" />}>Send code</Button>}
            </div>
            {devCode && (
              <div className="mt-2 border-2 border-dashed border-orange bg-orange/10 p-2">
                <p className="text-[10px] font-bold text-orange">Development code: <span className="font-mono">{devCode}</span></p>
                <p className="text-[9px] text-ink/45">Shown only in local development. Production uses Resend.</p>
                <div className="mt-1.5 flex gap-1.5">
                  <input className="input h-8 w-28 text-xs" value={verifyCode} maxLength={6} onChange={(event) => setVerifyCode(event.target.value.replace(/\D/g, ''))} placeholder="6-digit" />
                  <Button size="sm" onClick={() => void confirmVerification()} disabled={verifyCode.length !== 6}>Confirm</Button>
                </div>
              </div>
            )}
          </section>

          <section className="panel p-4">
            <h2 className="h3">Blocked players</h2>
            {profile.blockedUserIds.length === 0 ? (
              <p className="mt-1 text-[10px] text-ink/40">No blocked players.</p>
            ) : (
              <div className="mt-2 space-y-1">
                {profile.blockedUserIds.map((id) => (
                  <div key={id} className="flex items-center justify-between border border-ink/15 bg-cream p-1.5">
                    <span className="truncate font-mono text-[9px]">{id}</span>
                    <Button size="sm" variant="ghost" onClick={() => void unblock(id)} iconLeft={<Unlock className="h-3 w-3" />}>Unblock</Button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="border-2 border-danger bg-danger/5 p-4">
            <h2 className="flex items-center gap-2 font-display text-sm uppercase text-danger"><AlertTriangle className="h-4 w-4" /> Danger zone</h2>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/55">Delete your account and associated profile, quiz attempts, journeys and social connections. Aggregated analytics may remain without your identifier. This cannot be undone.</p>
            <Button size="sm" variant="danger" className="mt-2" onClick={() => setDeleteOpen(true)} iconLeft={<Trash2 className="h-3.5 w-3.5" />}>Delete my account</Button>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[9px] leading-relaxed text-ink/35">{MONEY_NOTICE}</p>
            <Button variant="ghost" onClick={() => { logout(); navigate('/login'); }}>Sign out</Button>
          </div>
        </main>
      </div>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your account">
        <div className="space-y-3">
          <div className="border-2 border-danger bg-danger/10 p-2 text-xs text-danger">This permanently removes your game account and progress. It does not affect any real hospital or school record.</div>
          <Field label="Password"><input className="input" type="password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} autoComplete="current-password" /></Field>
          <Field label="Type DELETE to confirm"><input className="input" value={deleteConfirm} onChange={(event) => setDeleteConfirm(event.target.value)} /></Field>
          <div className="flex gap-2">
            <Button variant="danger" loading={deleteBusy} disabled={deleteConfirm !== 'DELETE' || !deletePassword} onClick={() => void deleteAccount()}>Permanently delete</Button>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <div className="mt-4 flex items-center gap-2 border-t-2 border-ink pt-3 text-[9px] text-ink/35">
        <ShieldCheck className="h-3.5 w-3.5" />
        Account ID {user.id.slice(0, 8)} · data handled under the privacy policy. No real patient data is permitted.
      </div>
    </div>
  );
}

function ToggleRow({ icon, title, body, checked, disabled, onChange }: { icon: React.ReactNode; title: string; body: string; checked: boolean; disabled?: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="flex items-start gap-2 py-2.5">
      <span className="mt-0.5 text-ink/50">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold">{title}</p>
        <p className="text-[9px] leading-relaxed text-ink/45">{body}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn('relative h-6 w-11 shrink-0 border-2 border-ink transition-colors disabled:opacity-40', checked ? 'bg-lime' : 'bg-cream')}
      >
        <span className={cn('absolute top-0.5 h-4 w-4 border border-ink bg-paper transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </div>
  );
}
