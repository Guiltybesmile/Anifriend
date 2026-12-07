import { Injectable, signal, computed, inject, effect, untracked } from '@angular/core';
import { doc, getDoc, setDoc, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { db } from './firebase.config';
import { AuthService } from './auth.service';

export type WatchStatus = 'watching' | 'completed' | 'plan_to_watch';

export interface WatchlistItem {
  mal_id: number;
  title: string;
  title_english: string | null;
  image_url: string;
  type: string | null;
  episodes: number | null;
  duration: string | null;
  score: number | null;         // MAL score
  status: WatchStatus;
  episodesWatched: number;
  personalScore: number | null; // 1-10
  notes: string;
  addedAt: number;              // timestamp
  updatedAt: number;            // timestamp
}

interface WatchlistData {
  version: number;
  items: WatchlistItem[];
}

const STORAGE_KEY = 'anifriend:watchlist';
const CURRENT_VERSION = 1;

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly auth = inject(AuthService);
  private readonly _items = signal<WatchlistItem[]>(this.loadLocal());
  private snapshotUnsub: Unsubscribe | null = null;

  /** Flag to prevent auto-save during initial load / auth switching */
  private isInitialized = false;
  /** Track last saved/synced data hash to prevent echo loops */
  private lastSavedHash = '';

  readonly isSyncing = signal<boolean>(false);
  readonly lastSyncedAt = signal<number | null>(null);

  // Public computed signals
  readonly items = this._items.asReadonly();

  readonly watching = computed(() =>
    this._items().filter(i => i.status === 'watching')
  );

  readonly completed = computed(() =>
    this._items().filter(i => i.status === 'completed')
  );

  readonly planToWatch = computed(() =>
    this._items().filter(i => i.status === 'plan_to_watch')
  );

  readonly count = computed(() => this._items().length);

  constructor() {
    // 1. Listen ONLY to Auth state changes to setup/teardown cloud session
    effect(() => {
      const user = this.auth.user();
      if (user) {
        this.handleUserLogin(user.uid);
      } else {
        this.handleUserLogout();
      }
    });

    // 2. Auto-save ONLY when items change (and NOT when auth.user changes)
    effect(() => {
      const items = this._items();
      // Guard: never auto-save while auth session is initializing
      if (!this.isInitialized) {
        return;
      }

      // untracked: prevent this effect from reacting to auth.user changes
      const user = untracked(() => this.auth.user());
      const uid = user?.uid;

      this.saveLocal(items, uid);
      if (items.length > 0) {
        this.saveBackup(items, uid);
      }

      if (user && uid) {
        this.saveToCloud(items, uid);
      }
    });
  }

  // ─── Login handler: safely load user's data with zero wipe risk ───
  private async handleUserLogin(uid: string) {
    this.isInitialized = false;
    this.isSyncing.set(true);

    try {
      // Step A: Immediately load from local cache if available (instant UI display, no blank flash)
      const cached = this.loadLocal(uid);
      const backup = this.loadBackup(uid);
      const userLocal = cached.length > 0 ? cached : backup;

      if (userLocal.length > 0) {
        this._items.set(userLocal);
        this.lastSavedHash = JSON.stringify(userLocal);
      }

      // Step B: Query Firestore
      const userDocRef = doc(db, 'users', uid);
      const snap = await getDoc(userDocRef);
      let activeItems: WatchlistItem[] = [];

      if (snap.exists() && Array.isArray(snap.data()['watchlist'])) {
        const remoteItems: WatchlistItem[] = snap.data()['watchlist'];

        if (remoteItems.length > 0) {
          // Cloud has items -> Cloud is source of truth
          activeItems = remoteItems;
        } else if (userLocal.length > 0) {
          // Safeguard: Cloud had empty list, but local had items -> restore local items to cloud
          activeItems = userLocal;
          await setDoc(userDocRef, { watchlist: userLocal, updatedAt: Date.now() }, { merge: true });
        } else {
          // Check if guest items exist to migrate
          const guestItems = this.loadLocal();
          if (guestItems.length > 0) {
            activeItems = guestItems;
            await setDoc(userDocRef, { watchlist: guestItems, updatedAt: Date.now() }, { merge: true });
          } else {
            activeItems = [];
          }
        }
      } else {
        // Document or watchlist field doesn't exist yet (brand new account)
        const fallback = userLocal.length > 0 ? userLocal : this.loadLocal();
        if (fallback.length > 0) {
          activeItems = fallback;
          await setDoc(userDocRef, { watchlist: fallback, updatedAt: Date.now() }, { merge: true });
        } else {
          activeItems = [];
        }
      }

      this.lastSavedHash = JSON.stringify(activeItems);
      this._items.set(activeItems);
      this.saveLocal(activeItems, uid);
      if (activeItems.length > 0) {
        this.saveBackup(activeItems, uid);
      }
      this.lastSyncedAt.set(Date.now());

      // Step C: Setup realtime listener
      if (this.snapshotUnsub) {
        this.snapshotUnsub();
      }

      this.snapshotUnsub = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.metadata.hasPendingWrites) {
          return;
        }

        if (docSnap.exists() && Array.isArray(docSnap.data()['watchlist'])) {
          const cloudItems: WatchlistItem[] = docSnap.data()['watchlist'];
          const cloudHash = JSON.stringify(cloudItems);

          if (cloudHash === this.lastSavedHash) {
            return;
          }

          // Anti-wipe safeguard: If remote suddenly sent empty [] but we currently have items,
          // don't wipe without explicit user intent
          if (cloudItems.length === 0 && this._items().length > 0) {
            return;
          }

          this.lastSavedHash = cloudHash;
          this._items.set(cloudItems);
          this.saveLocal(cloudItems, uid);
          if (cloudItems.length > 0) {
            this.saveBackup(cloudItems, uid);
          }
          this.lastSyncedAt.set(Date.now());
        }
      }, (error) => {
        console.warn('Watchlist snapshot listener warning:', error);
      });

    } catch (err) {
      console.warn('Failed initial cloud sync:', err);
      // Fallback to local cache or backup
      const fallbackLocal = this.loadLocal(uid);
      const fallbackBackup = this.loadBackup(uid);
      const fallback = fallbackLocal.length > 0 ? fallbackLocal : fallbackBackup;
      this.lastSavedHash = JSON.stringify(fallback);
      this._items.set(fallback);
    } finally {
      this.isSyncing.set(false);
      this.isInitialized = true;
    }
  }

  // ─── Logout handler: detach sync and switch to guest data cleanly ───
  private handleUserLogout() {
    this.isInitialized = false;

    if (this.snapshotUnsub) {
      this.snapshotUnsub();
      this.snapshotUnsub = null;
    }

    this.lastSavedHash = '';
    // Switch to guest storage
    const guestItems = this.loadLocal();
    this._items.set(guestItems);

    this.isSyncing.set(false);
    this.isInitialized = true;
  }

  // ─── Save items to Firestore with debounce & hash check ───
  private async saveToCloud(items: WatchlistItem[], uid: string) {
    if (!uid || !this.isInitialized) return;
    const currentHash = JSON.stringify(items);

    if (currentHash === this.lastSavedHash) {
      return;
    }

    try {
      this.isSyncing.set(true);
      this.lastSavedHash = currentHash;
      const userDocRef = doc(db, 'users', uid);
      await setDoc(userDocRef, { watchlist: items, updatedAt: Date.now() }, { merge: true });
      this.lastSyncedAt.set(Date.now());
    } catch (err) {
      console.warn('Failed saving watchlist to cloud:', err);
    } finally {
      this.isSyncing.set(false);
    }
  }

  // ─── Check if anime is in watchlist ───
  isInWatchlist(malId: number): boolean {
    return this._items().some(i => i.mal_id === malId);
  }

  getItem(malId: number): WatchlistItem | undefined {
    return this._items().find(i => i.mal_id === malId);
  }

  getStatus(malId: number): WatchStatus | null {
    return this.getItem(malId)?.status ?? null;
  }

  // ─── Add to watchlist ───
  addItem(anime: {
    mal_id: number;
    title: string;
    title_english: string | null;
    image_url: string;
    type: string | null;
    episodes: number | null;
    duration: string | null;
    score: number | null;
  }, status: WatchStatus = 'plan_to_watch'): void {
    if (this.isInWatchlist(anime.mal_id)) return;

    const now = Date.now();
    const item: WatchlistItem = {
      ...anime,
      status,
      episodesWatched: 0,
      personalScore: null,
      notes: '',
      addedAt: now,
      updatedAt: now,
    };

    this._items.update(items => [...items, item]);
  }

  // ─── Remove from watchlist ───
  removeItem(malId: number): void {
    this._items.update(items => items.filter(i => i.mal_id !== malId));
  }

  // ─── Update status ───
  updateStatus(malId: number, status: WatchStatus): void {
    this._items.update(items =>
      items.map(i =>
        i.mal_id === malId
          ? { ...i, status, updatedAt: Date.now() }
          : i
      )
    );
  }

  // ─── Mark episode watched ───
  markEpisodeWatched(malId: number): string | undefined {
    let duration: string | undefined;
    this._items.update(items =>
      items.map(i => {
        if (i.mal_id !== malId) return i;
        duration = i.duration ?? undefined;
        const newEp = i.episodesWatched + 1;
        const isComplete = i.episodes != null && newEp >= i.episodes;
        return {
          ...i,
          episodesWatched: newEp,
          status: isComplete ? 'completed' as WatchStatus : i.status,
          updatedAt: Date.now(),
        };
      })
    );
    return duration;
  }

  // ─── Update personal score ───
  updatePersonalScore(malId: number, score: number | null): void {
    this._items.update(items =>
      items.map(i =>
        i.mal_id === malId
          ? { ...i, personalScore: score, updatedAt: Date.now() }
          : i
      )
    );
  }

  // ─── Update notes ───
  updateNotes(malId: number, notes: string): void {
    this._items.update(items =>
      items.map(i =>
        i.mal_id === malId
          ? { ...i, notes, updatedAt: Date.now() }
          : i
      )
    );
  }

  // ─── Update episodes watched manually ───
  updateEpisodesWatched(malId: number, count: number): void {
    this._items.update(items =>
      items.map(i =>
        i.mal_id === malId
          ? { ...i, episodesWatched: Math.max(0, count), updatedAt: Date.now() }
          : i
      )
    );
  }

  // ─── Export as JSON ───
  exportJSON(): string {
    const data: WatchlistData = {
      version: CURRENT_VERSION,
      items: this._items(),
    };
    return JSON.stringify(data, null, 2);
  }

  // ─── Import from JSON ───
  importJSON(json: string): { success: boolean; count: number; error?: string } {
    try {
      const data = JSON.parse(json) as WatchlistData;
      if (!data.items || !Array.isArray(data.items)) {
        return { success: false, count: 0, error: 'รูปแบบข้อมูลไม่ถูกต้อง' };
      }

      // Merge: overwrite existing, add new
      const existing = new Map(this._items().map(i => [i.mal_id, i]));
      for (const item of data.items) {
        existing.set(item.mal_id, item);
      }

      const merged = Array.from(existing.values());
      this._items.set(merged);
      return { success: true, count: data.items.length };
    } catch {
      return { success: false, count: 0, error: 'ไม่สามารถอ่านไฟล์ JSON ได้' };
    }
  }

  // ─── localStorage helpers ───
  private getStorageKey(uid?: string): string {
    return uid ? `${STORAGE_KEY}:${uid}` : `${STORAGE_KEY}:guest`;
  }

  private loadLocal(uid?: string): WatchlistItem[] {
    try {
      const key = this.getStorageKey(uid);
      let raw = localStorage.getItem(key);
      if (!raw && !uid) {
        raw = localStorage.getItem(STORAGE_KEY);
      }
      if (!raw) return [];
      const data = JSON.parse(raw) as WatchlistData;
      return data.items ?? [];
    } catch {
      return [];
    }
  }

  private saveLocal(items: WatchlistItem[], uid?: string): void {
    try {
      const key = this.getStorageKey(uid);
      const data: WatchlistData = { version: CURRENT_VERSION, items };
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Storage full or unavailable
    }
  }

  private loadBackup(uid?: string): WatchlistItem[] {
    try {
      const key = uid ? `${STORAGE_KEY}:backup:${uid}` : `${STORAGE_KEY}:backup:latest`;
      const raw = localStorage.getItem(key) || localStorage.getItem(`${STORAGE_KEY}:backup:latest`);
      if (!raw) return [];
      const data = JSON.parse(raw) as WatchlistData;
      return data.items ?? [];
    } catch {
      return [];
    }
  }

  private saveBackup(items: WatchlistItem[], uid?: string): void {
    if (items.length === 0) return;
    try {
      const data: WatchlistData = { version: CURRENT_VERSION, items };
      const serialized = JSON.stringify(data);
      if (uid) {
        localStorage.setItem(`${STORAGE_KEY}:backup:${uid}`, serialized);
      }
      localStorage.setItem(`${STORAGE_KEY}:backup:latest`, serialized);
    } catch {
      // ignore
    }
  }
}
