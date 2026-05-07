import {
  Room,
  RoomEvent,
  LocalParticipant,
  RemoteParticipant,
  TrackPublication,
  ConnectionState,
} from 'livekit-client';
import { BehaviorSubject } from 'rxjs';

export type User = {
  identity: string;
  name: string;
};

export type Group = {
  id: string;
  name: string;
  members: string[];
};

export type ActiveCall = {
  type: 'group' | 'private';
  roomName: string;
  peerIdentity?: string;
};

export class LiveKitManager {
  private room: Room | null = null;
  private localParticipant: LocalParticipant | null = null;
  private _isConnected = new BehaviorSubject<boolean>(false);
  private _isTransmitting = new BehaviorSubject<boolean>(false);
  private _remoteParticipants = new BehaviorSubject<RemoteParticipant[]>([]);
  private _users = new BehaviorSubject<Map<string, User>>(new Map());

  readonly isConnected$ = this._isConnected.asObservable();
  readonly isTransmitting$ = this._isTransmitting.asObservable();
  readonly remoteParticipants$ = this._remoteParticipants.asObservable();
  readonly users$ = this._users.asObservable();

  get isConnected(): boolean {
    return this._isConnected.value;
  }

  get isTransmitting(): boolean {
    return this._isTransmitting.value;
  }

  async connect(url: string, token: string, _userName: string): Promise<void> {
    if (this.room) {
      await this.disconnect();
    }

    this.room = new Room({
      adaptiveStream: true,
      dynacast: true,
    });

    this.room.on(RoomEvent.TrackSubscribed, this.handleTrackSubscribed.bind(this));
    this.room.on(RoomEvent.TrackUnsubscribed, this.handleTrackUnsubscribed.bind(this));
    this.room.on(RoomEvent.ParticipantConnected, this.handleParticipantConnected.bind(this));
    this.room.on(RoomEvent.ParticipantDisconnected, this.handleParticipantDisconnected.bind(this));
    this.room.on(RoomEvent.ConnectionStateChanged, this.handleConnectionStateChanged.bind(this));

    try {
      await this.room.connect(url, token);
      this.localParticipant = this.room.localParticipant;

      const tracks = await this.room.localParticipant.createTracks({
        audio: true,
      });

      for (const track of tracks) {
        await this.room.localParticipant.publishTrack(track);
      }

      this.updateUsers();
    } catch (error) {
      console.error('Failed to connect:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.room) {
      this.room.disconnect();
      this.room = null;
      this.localParticipant = null;
      this._isConnected.next(false);
      this._remoteParticipants.next([]);
      this._users.next(new Map());
    }
  }

  async startTransmitting(): Promise<void> {
    this._isTransmitting.next(true);
  }

  async stopTransmitting(): Promise<void> {
    this._isTransmitting.next(false);
  }

  private handleTrackSubscribed(
    _track: any,
    _publication: TrackPublication,
    _participant: RemoteParticipant
  ): void {
  }

  private handleTrackUnsubscribed(
    _track: any,
    _publication: TrackPublication,
    _participant: RemoteParticipant
  ): void {
  }

  private handleParticipantConnected(_participant: RemoteParticipant): void {
    this.updateUsers();
    this._remoteParticipants.next([...this.room!.remoteParticipants.values()]);
  }

  private handleParticipantDisconnected(_participant: RemoteParticipant): void {
    this.updateUsers();
    this._remoteParticipants.next([...this.room!.remoteParticipants.values()]);
  }

  private handleConnectionStateChanged(state: ConnectionState): void {
    this._isConnected.next(state === 'connected');
  }

  private updateUsers(): void {
    if (!this.room) return;

    const users = new Map<string, User>();

    if (this.localParticipant) {
      users.set(this.localParticipant.identity, {
        identity: this.localParticipant.identity,
        name: this.localParticipant.name || this.localParticipant.identity,
      });
    }

    for (const participant of this.room.remoteParticipants.values()) {
      users.set(participant.identity, {
        identity: participant.identity,
        name: participant.name || participant.identity,
      });
    }

    this._users.next(users);
  }
}

export const livekitManager = new LiveKitManager();

export function generateToken(
  apiKey: string,
  apiSecret: string,
  identity: string,
  name: string,
  _roomName: string
): string {
  const now = Math.floor(Date.now() / 1000);
  const expires = now + 60 * 60;

  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    iss: apiKey,
    sub: identity,
    exp: expires,
    nbf: now,
    metadata: JSON.stringify({ name }),
  }));

  const signingInput = `${header}.${payload}`;
  const signature = btoa(
    Array.from(new Uint8Array(
      new TextEncoder().encode(signingInput + apiSecret)
    )).map(b => String.fromCharCode(b)).join('')
  );

  return `${signingInput}.${signature}`;
}
