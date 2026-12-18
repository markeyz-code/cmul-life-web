import { io, type Socket } from 'socket.io-client';
import { create } from 'zustand';
import type { ChatMessage, PresencePlayer } from '@cmul/shared';
import { SOCKET_URL } from '../lib/api';
import { toast } from './toast';

interface RealtimeState {
  connected: boolean;
  players: Record<string, PresencePlayer>;
  messages: ChatMessage[];
  online: number;
  typing: { userId: string; displayName: string; at: number } | null;
  lastError: string | null;
  connect: (token: string) => void;
  disconnect: () => void;
  sendPosition: (x: number, y: number) => void;
  sendChat: (text: string) => boolean;
  sendEmote: (emote: string) => void;
  sendTyping: () => void;
}

let socket: Socket | null = null;
let lastPosition: { x: number; y: number } | null = null;
let lastPositionAt = 0;
let lastChatAt = 0;

function socketFor(): Socket | null {
  return socket;
}

export const useRealtimeStore = create<RealtimeState>((set, get) => ({
  connected: false,
  players: {},
  messages: [],
  online: 0,
  typing: null,
  lastError: null,
  connect: (token) => {
    if (socket?.connected) {
      socket.auth = { token };
      return;
    }
    if (socket) {
      socket.disconnect();
      socket = null;
    }
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 8,
      reconnectionDelayMax: 4000,
      timeout: 12_000,
    });
    socket.on('connect', () => set({ connected: true, lastError: null }));
    socket.on('disconnect', (reason) => {
      set({ connected: false });
      if (reason === 'io server disconnect') set({ lastError: 'Multiplayer session ended. Refresh to rejoin.' });
    });
    socket.on('connect_error', (error) => {
      set({ connected: false, lastError: error.message || 'Could not join multiplayer.' });
    });
    socket.on('presence:init', (players: PresencePlayer[]) => {
      const map: Record<string, PresencePlayer> = {};
      for (const player of players) map[player.socketId] = player;
      set({ players: map, online: players.length + 1 });
    });
    socket.on('session:ready', (data: { online: number }) => set({ online: data.online }));
    socket.on('presence:join', (player: PresencePlayer) => {
      set((state) => ({ players: { ...state.players, [player.socketId]: player }, online: state.online + 1 }));
    });
    socket.on('presence:update', (player: PresencePlayer) => {
      set((state) => ({ players: { ...state.players, [player.socketId]: player } }));
    });
    socket.on('presence:leave', ({ socketId }: { socketId: string }) => {
      set((state) => {
        const players = { ...state.players };
        delete players[socketId];
        return { players, online: Math.max(0, state.online - 1) };
      });
    });
    socket.on('presence:emote', ({ socketId, emote }: { socketId: string; emote: string }) => {
      set((state) => {
        const player = state.players[socketId];
        if (!player) return state;
        return {
          players: {
            ...state.players,
            [socketId]: { ...player, emote, updatedAt: Date.now() },
          },
        };
      });
      window.setTimeout(() => {
        set((state) => {
          const player = state.players[socketId];
          if (!player) return state;
          return { players: { ...state.players, [socketId]: { ...player, emote: undefined } } };
        });
      }, 2200);
    });
    socket.on('chat:history', (messages: ChatMessage[]) => set({ messages: messages.slice(-60) }));
    socket.on('chat:message', (message: ChatMessage) => {
      set((state) => ({ messages: [...state.messages.slice(-79), message] }));
    });
    socket.on('chat:typing', (data: { userId: string; displayName: string }) => {
      set({ typing: { ...data, at: Date.now() } });
      window.setTimeout(() => {
        const typing = get().typing;
        if (typing && Date.now() - typing.at >= 1800) set({ typing: null });
      }, 1900);
    });
  },
  disconnect: () => {
    socket?.disconnect();
    socket = null;
    set({ connected: false, players: {}, messages: [], online: 0, typing: null });
  },
  sendPosition: (x, y) => {
    lastPosition = { x, y };
    const now = Date.now();
    if (now - lastPositionAt < 90) return;
    lastPositionAt = now;
    socketFor()?.emit('position', { x, y });
  },
  sendChat: (text) => {
    if (!text.trim()) return false;
    const now = Date.now();
    if (now - lastChatAt < 2100) {
      toast('Easy there', 'warning', 'One chat message every 2 seconds.');
      return false;
    }
    if (!socketFor()?.connected) {
      toast('Chat offline', 'error', 'Reconnect to campus multiplayer to send a message.');
      return false;
    }
    lastChatAt = now;
    socketFor()?.emit('chat:send', { text });
    return true;
  },
  sendEmote: (emote) => {
    socketFor()?.emit('emote', { emote });
  },
  sendTyping: () => {
    socketFor()?.emit('chat:typing');
  },
}));

export function getSocket(): Socket | null {
  return socket;
}
