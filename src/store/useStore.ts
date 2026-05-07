import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { livekitManager, generateToken, type User, type Group, type ActiveCall } from '../lib/livekit';

interface AppState {
  username: string;
  setUsername: (name: string) => void;

  isConnected: boolean;
  setIsConnected: (connected: boolean) => void;

  onlineUsers: User[];
  setOnlineUsers: (users: User[]) => void;

  groups: Group[];
  setGroups: (groups: Group[]) => void;
  addGroup: (group: Group) => void;
  removeGroup: (groupId: string) => void;

  activeCall: ActiveCall | null;
  setActiveCall: (call: ActiveCall | null) => void;

  isTransmitting: boolean;
  setIsTransmitting: (transmitting: boolean) => void;

  isConnecting: boolean;
  setIsConnecting: (connecting: boolean) => void;

  error: string | null;
  setError: (error: string | null) => void;

  connect: (roomName: string) => Promise<void>;
  disconnect: () => Promise<void>;
  startTransmitting: () => Promise<void>;
  stopTransmitting: () => Promise<void>;
}

const LIVEKIT_API_KEY = import.meta.env.VITE_LIVEKIT_API_KEY || 'devkey';
const LIVEKIT_API_SECRET = import.meta.env.VITE_LIVEKIT_API_SECRET || 'devsecret';
const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL || 'wss://localhost:7880';

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      username: '',
      setUsername: (name) => set({ username: name }),

      isConnected: false,
      setIsConnected: (connected) => set({ isConnected: connected }),

      onlineUsers: [],
      setOnlineUsers: (users) => set({ onlineUsers: users }),

      groups: [],
      setGroups: (groups) => set({ groups }),
      addGroup: (group) => set((state) => ({ groups: [...state.groups, group] })),
      removeGroup: (groupId) => set((state) => ({
        groups: state.groups.filter((g) => g.id !== groupId)
      })),

      activeCall: null,
      setActiveCall: (call) => set({ activeCall: call }),

      isTransmitting: false,
      setIsTransmitting: (transmitting) => set({ isTransmitting: transmitting }),

      isConnecting: false,
      setIsConnecting: (connecting) => set({ isConnecting: connecting }),

      error: null,
      setError: (error) => set({ error }),

      connect: async (roomName: string) => {
        const { username, setIsConnecting, setIsConnected, setError } = get();
        if (!username) {
          setError('Username is required');
          return;
        }

        setIsConnecting(true);
        setError(null);

        try {
          const token = generateToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, username, username, roomName);
          await livekitManager.connect(LIVEKIT_URL, token, username);
          setIsConnected(true);
        } catch (error) {
          setError(error instanceof Error ? error.message : 'Failed to connect');
          setIsConnected(false);
        } finally {
          setIsConnecting(false);
        }
      },

      disconnect: async () => {
        await livekitManager.disconnect();
        set({ isConnected: false, activeCall: null, isTransmitting: false });
      },

      startTransmitting: async () => {
        await livekitManager.startTransmitting();
        set({ isTransmitting: true });
      },

      stopTransmitting: async () => {
        await livekitManager.stopTransmitting();
        set({ isTransmitting: false });
      },
    }),
    {
      name: 'walkie-talkie-storage',
      partialize: (state) => ({
        username: state.username,
        groups: state.groups,
      }),
    }
  )
);

livekitManager.isConnected$.subscribe((connected) => {
  useStore.getState().setIsConnected(connected);
});

livekitManager.isTransmitting$.subscribe((transmitting) => {
  useStore.getState().setIsTransmitting(transmitting);
});

livekitManager.users$.subscribe((users) => {
  useStore.getState().setOnlineUsers(Array.from(users.values()));
});

export function createGroupRoomName(groupId: string): string {
  return `group-${groupId}`;
}

export function createPrivateRoomName(identity1: string, identity2: string): string {
  const sorted = [identity1, identity2].sort();
  return `private-${sorted[0]}-${sorted[1]}`;
}
