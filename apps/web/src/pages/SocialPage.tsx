import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Ban, Check, GraduationCap, MessageSquare, Plus, Search, UserPlus, Users, X } from 'lucide-react';
import type { FriendRecord, MapData, PlayerMode, PublicProfileSummary, StudyGroup } from '@cmul/shared';
import { api, errorMessage } from '../lib/api';
import { useAuthStore } from '../store/auth';
import { useGameStore } from '../store/game';
import { useRealtimeStore } from '../store/realtime';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { EmptyState, Field, LoadingBlock, Modal, SectionHead, Tabs } from '../components/ui';
import { MODE_LABEL, relativeTime } from '../lib/labels';
import { cn } from '../lib/cn';
import { toast } from '../store/toast';

interface PlayerRow { userId: string; displayName: string; mode: PlayerMode; level: number; avatar: any; online: boolean; isSeed?: boolean }
interface FriendRow extends FriendRecord { otherId: string; otherName: string; online: boolean }
interface MentorRow { userId: string; displayName: string; level: number; avatar: any; online: boolean; studentLevel: number }

export default function SocialPage() {
  const user = useAuthStore((state) => state.user);
  const { map, profile, setProfile } = useGameStore();
  const realtimePlayers = useRealtimeStore((state) => state.players);
  const realtimeOnline = useRealtimeStore((state) => state.online);
  const [tab, setTab] = useState('players');
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [friends, setFriends] = useState<FriendRow[]>([]);
  const [mentors, setMentors] = useState<MentorRow[]>([]);
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [groupOpen, setGroupOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [groupForm, setGroupForm] = useState({ name: '', description: '', courseCode: 'ANA101', meetingZoneId: 'cmul-library' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [playerData, friendData, mentorData, groupData] = await Promise.all([
        api.get<PlayerRow[]>('/social/players'),
        api.get<FriendRow[]>('/social/friends'),
        api.get<MentorRow[]>('/social/mentors'),
        api.get<StudyGroup[]>('/social/groups'),
      ]);
      setPlayers(playerData);
      setFriends(friendData);
      setMentors(mentorData);
      setGroups(groupData);
    } catch (error) {
      toast('Social hub unavailable', 'error', errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const liveIds = useMemo(() => new Set(Object.values(realtimePlayers).map((player) => player.userId)), [realtimePlayers]);
  const filteredPlayers = useMemo(
    () =>
      players
        .filter(
          (player) =>
            !query ||
            player.displayName.toLowerCase().includes(query.toLowerCase()) ||
            player.mode.includes(query.toLowerCase()),
        )
        .map((player) => ({ ...player, online: player.online || liveIds.has(player.userId) })),
    [players, query, liveIds],
  );
  const accepted = friends.filter((friend) => friend.status === 'accepted' || friend.status === 'mentor');
  const incoming = friends.filter((friend) => (friend.status === 'pending' || friend.status === 'mentor-pending') && friend.addresseeId === user?.id);
  const outgoing = friends.filter((friend) => (friend.status === 'pending' || friend.status === 'mentor-pending') && friend.requesterId === user?.id);

  const request = async (targetUserId: string, kind: 'friend' | 'mentor' = 'friend') => {
    setBusy(targetUserId);
    try {
      await api.post('/social/friends/request', { targetUserId, kind });
      toast(kind === 'mentor' ? 'Mentor request sent' : 'Friend request sent', 'success');
      await load();
    } catch (error) {
      toast('Request failed', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const respond = async (id: string, accept: boolean) => {
    setBusy(id);
    try {
      await api.post(`/social/friends/${id}/respond`, { accept });
      toast(accept ? 'Connection accepted' : 'Request dismissed', 'success');
      await load();
    } catch (error) {
      toast('Could not respond', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Remove this connection?')) return;
    setBusy(id);
    try {
      await api.delete(`/social/friends/${id}`);
      await load();
    } catch (error) {
      toast('Could not remove connection', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const block = async (targetUserId: string) => {
    if (!window.confirm('Block this player? Existing connections will be removed.')) return;
    setBusy(targetUserId);
    try {
      await api.post('/social/block', { targetUserId, block: true });
      toast('Player blocked', 'success', 'You can unblock from settings later.');
      await load();
    } catch (error) {
      toast('Block failed', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const createGroup = async () => {
    setBusy('create-group');
    try {
      await api.post('/social/groups', groupForm);
      toast('Study group created', 'success');
      setGroupOpen(false);
      setGroupForm({ name: '', description: '', courseCode: 'ANA101', meetingZoneId: 'cmul-library' });
      await load();
    } catch (error) {
      toast('Could not create group', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const joinGroup = async (id: string) => {
    setBusy(id);
    try {
      await api.post(`/social/groups/${id}/join`);
      toast('Joined study group', 'success');
      await load();
    } catch (error) {
      toast('Could not join', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const leaveGroup = async (id: string) => {
    setBusy(id);
    try {
      await api.post(`/social/groups/${id}/leave`);
      toast('Left study group', 'info');
      await load();
    } catch (error) {
      toast('Could not leave', 'error', errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <LoadingBlock label="Finding your people…" />;

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <SectionHead
        eyebrow="Social · multiplayer"
        title="Campus is better with a study partner."
        body="Presence, friend requests, mentors, study groups, blocks and reports. Chat with the filter on; never share real patient data."
        action={<Link to="/play"><Button variant="dark" iconLeft={<MessageSquare className="h-4 w-4" />}>Open campus chat</Button></Link>}
      />

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.3fr_.7fr]">
        <div>
          <Tabs
            tabs={[
              { id: 'players', label: 'Players', count: players.length },
              { id: 'friends', label: 'Friends', count: accepted.length },
              { id: 'mentors', label: 'Mentors', count: mentors.length },
              { id: 'groups', label: 'Study groups', count: groups.length },
            ]}
            active={tab}
            onChange={setTab}
          />
          {tab === 'players' && (
            <div className="mt-3">
              <div className="relative mb-2">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-ink/35" />
                <input className="input pl-8" placeholder="Search players by name or mode…" value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {filteredPlayers.map((player) => (
                  <PlayerCard key={player.userId} player={player} onFriend={() => void request(player.userId)} onBlock={() => void block(player.userId)} busy={busy === player.userId} />
                ))}
              </div>
              {filteredPlayers.length === 0 && <EmptyState icon={<Users className="h-5 w-5" />} title="No players found" body="Try another search. Seed demo players appear here too." />}
            </div>
          )}

          {tab === 'friends' && (
            <div className="mt-3 space-y-3">
              {incoming.length > 0 && (
                <div>
                  <p className="eyebrow mb-1.5">Incoming requests</p>
                  {incoming.map((friend) => (
                    <div key={friend.id} className="mb-1.5 flex items-center gap-2 border-2 border-ink bg-sun p-2">
                      <div className="flex-1">
                        <p className="text-xs font-bold">{friend.requesterName}</p>
                        <p className="font-mono text-[8px] uppercase text-ink/45">{friend.status === 'mentor-pending' ? 'mentor request' : 'friend request'} · {relativeTime(friend.createdAt)}</p>
                      </div>
                      <Button size="sm" loading={busy === friend.id} onClick={() => void respond(friend.id, true)}><Check className="h-3.5 w-3.5" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => void respond(friend.id, false)}><X className="h-3.5 w-3.5" /></Button>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <p className="eyebrow mb-1.5">Your connections · {accepted.length}</p>
                <div className="space-y-1.5">
                  {accepted.map((friend) => (
                    <div key={friend.id} className="flex items-center gap-2 border-2 border-ink bg-paper p-2">
                      <span className={cn('h-2 w-2 rounded-full', friend.online ? 'bg-forest' : 'bg-night/20')} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold">{friend.otherName}</p>
                        <p className="font-mono text-[8px] uppercase text-ink/40">{friend.status === 'mentor' ? 'mentorship' : 'friend'}</p>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => void remove(friend.id)}>Remove</Button>
                    </div>
                  ))}
                  {accepted.length === 0 && <EmptyState icon={<UserPlus className="h-5 w-5" />} title="No connections yet" body="Find a classmate in Players, or request a senior as a mentor." />}
                </div>
              </div>
              {outgoing.length > 0 && (
                <div>
                  <p className="eyebrow mb-1.5">Awaiting reply</p>
                  {outgoing.map((friend) => (
                    <p key={friend.id} className="border border-ink/15 bg-cream p-1.5 text-[10px]">{friend.otherName} · {friend.status === 'mentor-pending' ? 'mentor request' : 'friend request'} sent {relativeTime(friend.createdAt)}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'mentors' && (
            <div className="mt-3">
              <p className="mb-2 border-2 border-ink bg-sun/60 p-2 text-[10px] text-ink/55">Mentors are players with more XP. A mentor connection is still a player-to-player chat; it is not clinical supervision.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {mentors.map((mentor) => (
                  <div key={mentor.userId} className="flex items-center gap-2 border-2 border-ink bg-paper p-2">
                    <Avatar avatar={mentor.avatar} size={38} online={mentor.online} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold">{mentor.displayName}</p>
                      <p className="font-mono text-[8px] uppercase text-ink/40">Lv {mentor.level} · MBBS {mentor.studentLevel}</p>
                    </div>
                    <Button size="sm" onClick={() => void request(mentor.userId, 'mentor')} loading={busy === mentor.userId} iconLeft={<GraduationCap className="h-3.5 w-3.5" />}>Request</Button>
                  </div>
                ))}
                {mentors.length === 0 && <EmptyState icon={<GraduationCap className="h-5 w-5" />} title="No mentors listed" body="Senior demo players and higher-level students will appear here." />}
              </div>
            </div>
          )}

          {tab === 'groups' && (
            <div className="mt-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="eyebrow">Study groups</p>
                <Button size="sm" onClick={() => setGroupOpen(true)} iconLeft={<Plus className="h-3.5 w-3.5" />}>New group</Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {groups.map((group) => {
                  const member = group.memberIds.includes(user?.id ?? '');
                  return (
                    <div key={group.id} className="border-2 border-ink bg-paper p-3">
                      <div className="flex items-center justify-between">
                        <span className="chip bg-lime">{group.courseCode}</span>
                        <span className="font-mono text-[8px] uppercase text-ink/40">{group.memberIds.length} members</span>
                      </div>
                      <h3 className="mt-2 font-display text-sm uppercase">{group.name}</h3>
                      <p className="mt-1 text-[10px] leading-relaxed text-ink/55">{group.description}</p>
                      <p className="mt-1 font-mono text-[8px] uppercase text-ink/35">Meets at {map?.locations.find((location) => location.id === group.meetingZoneId)?.name ?? group.meetingZoneId}</p>
                      <div className="mt-2 flex gap-1.5">
                        {member ? <Button size="sm" variant="ghost" loading={busy === group.id} onClick={() => void leaveGroup(group.id)}>Leave group</Button> : <Button size="sm" loading={busy === group.id} onClick={() => void joinGroup(group.id)}>Join group</Button>}
                      </div>
                    </div>
                  );
                })}
                {groups.length === 0 && <EmptyState icon={<Users className="h-5 w-5" />} title="No study groups" body="Create one and meet at a map zone." />}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-3">
          <div className="panel p-3">
            <p className="eyebrow">Online now</p>
            <p className="mt-1 font-display text-3xl">{Math.max(realtimeOnline, players.filter((player) => player.online).length)}</p>
            <p className="text-[10px] text-ink/45">Sample presence count from live socket connections.</p>
          </div>
          <div className="border-2 border-ink bg-cream p-3">
            <p className="font-display text-xs uppercase">Chat safety</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/55">Profanity filtering, rate limiting and reports are server-side. Blocks are stored on your profile. Report harmful content from the campus chat.</p>
          </div>
          <div className="border-2 border-ink bg-sun/60 p-3">
            <p className="font-display text-xs uppercase">Privacy reminder</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/55">No real patient data in profiles, study groups, chat or notes. Keep clinical details fictional.</p>
          </div>
          <div className="panel p-3">
            <p className="eyebrow">Blocked list</p>
            {profile?.blockedUserIds.length ? (
              <div className="mt-1 space-y-1">
                {profile.blockedUserIds.map((id) => <p key={id} className="border border-ink/15 bg-cream p-1 text-[9px]">{id}</p>)}
                <p className="text-[8px] text-ink/35">Manage via the API/settings as IDs. Other players cannot message you through the UI.</p>
              </div>
            ) : (
              <p className="mt-1 text-[10px] text-ink/40">No blocked players.</p>
            )}
          </div>
        </aside>
      </div>

      <Modal open={groupOpen} onClose={() => setGroupOpen(false)} title="Create a study group">
        <div className="space-y-3">
          <Field label="Group name"><input className="input" value={groupForm.name} onChange={(event) => setGroupForm({ ...groupForm, name: event.target.value })} maxLength={60} placeholder="e.g. Pharmacology Pressure Club" /></Field>
          <Field label="Description"><textarea className="input min-h-[80px]" value={groupForm.description} onChange={(event) => setGroupForm({ ...groupForm, description: event.target.value })} maxLength={300} /></Field>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Course code"><input className="input" value={groupForm.courseCode} onChange={(event) => setGroupForm({ ...groupForm, courseCode: event.target.value.toUpperCase() })} maxLength={12} /></Field>
            <Field label="Meeting zone">
              <select className="input" value={groupForm.meetingZoneId} onChange={(event) => setGroupForm({ ...groupForm, meetingZoneId: event.target.value })}>
                {(map as MapData | null)?.locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
              </select>
            </Field>
          </div>
          <div className="flex gap-2">
            <Button loading={busy === 'create-group'} onClick={() => void createGroup()} disabled={!groupForm.name.trim() || !groupForm.description.trim()}>Create group</Button>
            <Button variant="ghost" onClick={() => setGroupOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function PlayerCard({ player, onFriend, onBlock, busy }: { player: PlayerRow; onFriend: () => void; onBlock: () => void; busy: boolean }) {
  return (
    <div className="flex items-center gap-2 border-2 border-ink bg-paper p-2">
      <Avatar avatar={player.avatar} size={42} online={player.online} frame />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold">{player.displayName}</p>
        <p className="font-mono text-[8px] uppercase text-ink/40">{MODE_LABEL[player.mode]} · Lv {player.level}{player.isSeed ? ' · sample' : ''}</p>
      </div>
      <button onClick={onFriend} disabled={busy} className="border border-ink bg-lime p-1.5 hover:bg-sun disabled:opacity-40" aria-label={`Add ${player.displayName}`} title="Add friend"><UserPlus className="h-3.5 w-3.5" /></button>
      <button onClick={onBlock} disabled={busy} className="border border-ink bg-paper p-1.5 hover:bg-danger hover:text-white disabled:opacity-40" aria-label={`Block ${player.displayName}`} title="Block"><Ban className="h-3.5 w-3.5" /></button>
    </div>
  );
}
