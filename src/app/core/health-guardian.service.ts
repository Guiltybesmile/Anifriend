import { Injectable, signal, computed, effect, inject } from '@angular/core';

// ─── Health Guardian Service ───
// "เพื่อนที่เป็นห่วง ไม่ใช่ผู้คุม"
// Estimates watch time from episodes marked, not real-time tracking
// Gentle reminders that can always be dismissed

export function parseDurationMin(d?: string | null): number {
  if (!d) return 24;
  const hr  = /(\d+)\s*hr/i.exec(d)?.[1];
  const min = /(\d+)\s*min/i.exec(d)?.[1];
  const total = (hr ? +hr * 60 : 0) + (min ? +min : 0);
  return total > 0 ? total : 24;
}

export function formatMinutesToThai(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  if (h > 0 && m > 0) {
    if (m === 30) return `${h}.5 ชั่วโมง`;
    return `${h} ชม. ${m} นาที`;
  }
  if (h > 0) return `${h} ชั่วโมง`;
  return `${m} นาที`;
}

export type HealthMode = 'often' | 'normal' | 'rare' | 'off' | 'custom';

export type PersonalityType = 'caring' | 'funny' | 'tsundere' | 'senpai' | 'chill';

const PRESETS: Record<Exclude<HealthMode, 'off' | 'custom'>, number[]> = {
  often:  [90, 150, 240],    // 1.5h, 2.5h, 4h
  normal: [120, 210, 300],   // 2h, 3.5h, 5h
  rare:   [180, 300, 420],   // 3h, 5h, 7h
};

export const MODE_LABELS: Record<HealthMode, string> = {
  often:  '🔔 เตือนบ่อย',
  normal: '⚖️ พอดีๆ',
  rare:   '🌙 เตือนน้อย',
  off:    '🔕 ปิดการเตือน',
  custom: '⚙️ กำหนดเอง',
};

export const PERSONALITY_LABELS: Record<PersonalityType, string> = {
  caring:   '🤗 น่ารักอ่อนโยน',
  funny:    '😂 ตลก',
  tsundere: '😤 ซึนเดเระ',
  senpai:   '🎓 เซนเป้ย์',
  chill:    '😎 ชิลล์ๆ',
};

export const PERSONALITY_DESCRIPTIONS: Record<PersonalityType, string> = {
  caring:   'เตือนด้วยความรักและห่วงใย',
  funny:    'เตือนแบบขำๆ สนุกๆ',
  tsundere: 'ไม่ใช่ว่าห่วงนายนะ...แค่บังเอิญ!',
  senpai:   'คอยแนะนำอย่างใจดี',
  chill:    'สบายๆ ไม่กดดัน',
};

const PERSONALITY_MESSAGES: Record<PersonalityType, string[]> = {
  caring: [
    '', // level 0
    'ดูมาสักพักแล้วนะ ลองยืดเส้นยืดสายสักนิดไหม 🙆',
    'พักสายตาแป๊บนึง แล้วดื่มน้ำสักแก้วดีไหม 💧',
    'ดูมานานพอสมควรแล้ว ห่วงนะ ถ้าไหวก็ไม่เป็นไร แต่อย่าลืมพักบ้าง 🌿',
  ],
  funny: [
    '',
    'เฮ้ย ก้นแบนแล้วนะ! ลุกขึ้นยืดเส้นยืดสายหน่อย 🍑',
    'สายตาจะเป็น Sharingan แล้ว พักดวงตาสักนิด 👁️',
    'ขนาด Naruto ยังมีฉากฟิลเลอร์ไปพักเลย นายก็พักได้! 🍥',
  ],
  tsundere: [
    '',
    'ไ-ไม่ใช่ว่าห่วงนะ! แค่...แค่บอกให้พักเฉยๆ! 💢',
    'ดูนานขนาดนี้ นายไม่มีอะไรทำอื่นเหรอ?! ...ดื่มน้ำด้วยนะ 😤💧',
    'ทำไมไม่พักสักที! ...ก็แค่ไม่อยากให้นายไม่สบายน่ะ! >//< 🌸',
  ],
  senpai: [
    '',
    'โคไฮ ดูมาพอสมควรแล้วนะ ลองพักยืดเส้นสักหน่อยดีไหม 🎓',
    'เซนเป้ย์ว่านะ ถ้าพักสายตาแป๊บนึง กลับมาดูต่อจะสนุกกว่าเดิม ✨',
    'ดูมาเยอะแล้ว เซนเป้ย์ภูมิใจเลย แต่สุขภาพสำคัญกว่า พักก่อนนะ 🌟',
  ],
  chill: [
    '',
    'เฮ้ ดูมาสักพักแล้ว จะพักก็ได้นะ ตามสบาย~ ☕',
    'ดื่มน้ำ ยืดตัว แล้วกลับมาต่อ ไม่ต้องรีบ 🌊',
    'มาราธอนอยู่นะ เจ๋ง! แต่ถ้าเหนื่อยก็พักเลย ไม่มีใครรีบ 🏖️',
  ],
};

// Keep old default export for backward compatibility
export const BANNER_MESSAGES = PERSONALITY_MESSAGES.caring;

export const BANNER_COLORS = [
  '',                        // level 0
  'from-primary-600/20',     // level 1 — subtle
  'from-warning/20',         // level 2 — slightly warmer
  'from-accent-600/20',      // level 3 — gentle pink
];

export type SoundType = 'gentle' | 'chime' | 'digital' | 'nature' | 'off' | string; // string for custom:<id>

export const SOUND_LABELS: Record<string, string> = {
  gentle:  '🎵 อ่อนโยน (Marimba Chime)',
  chime:   '🔔 กระดิ่งใส (Crystal Bell)',
  digital: '✨ ดิจิทัลโมเดิร์น (Modern Ping)',
  nature:  '🌿 ธรรมชาติ (Warm Bowl)',
  off:     '🔇 ปิดเสียงเตือน',
};

export const BUILTIN_SOUND_KEYS = ['gentle', 'chime', 'digital', 'nature', 'off'] as const;

// ─── Custom Sound IndexedDB Storage ───
export interface CustomSoundEntry {
  id: string;       // unique ID
  name: string;     // user-chosen display name
  blob: Blob;       // the MP3 file data
  uid: string;      // firebase user UID (owner)
  createdAt: number; // timestamp
}

const IDB_NAME = 'anifriend-custom-sounds';
const IDB_VERSION = 1;
const IDB_STORE = 'sounds';

function openCustomSoundDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject('IndexedDB unavailable');
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        const store = db.createObjectStore(IDB_STORE, { keyPath: 'id' });
        store.createIndex('uid', 'uid', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAllByUid(uid: string): Promise<CustomSoundEntry[]> {
  const db = await openCustomSoundDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const store = tx.objectStore(IDB_STORE);
    const idx = store.index('uid');
    const req = idx.getAll(uid);
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function idbPutSound(entry: CustomSoundEntry): Promise<void> {
  const db = await openCustomSoundDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    const req = store.put(entry);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function idbDeleteSound(id: string): Promise<void> {
  const db = await openCustomSoundDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export interface CountdownPersonalityAlert {
  title: string;
  messages: string[];
}

export const COUNTDOWN_PERSONALITY_ALERTS: Record<PersonalityType, CountdownPersonalityAlert> = {
  caring: {
    title: '🌸 ติ๊ง! สัญญาของเราครบเวลาแล้วนะ~',
    messages: [
      'ดูเพลินเลยใช่ไหมล่ะคะ? ลองวางเมาส์ ดื่มน้ำเย็นๆ สักแก้ว แล้วพักสายตาสัก 2 นาทีนะ เป็นห่วงสายตานายที่สุดเลย 💧✨',
      'ครบเวลาแล้วจ้า! เก่งมากที่ดูจนจบตอน ตอนนี้ลุกขึ้นบิดขี้เกียจก่อนนะ สุขภาพนายสำคัญที่สุดในโลกเลย 🙆💕',
      'ดูหน้าจอตาแป๋วมานานแล้วน้าา พักสายตามองออกไปนอกหน้าต่างดูท้องฟ้าสักครู่ดีไหมคะ 🌿🌸',
    ],
  },
  funny: {
    title: '🚨 เฮ้ย! ตาจะกลายเป็นเนตรวงแหวน (Sharingan) แล้วโว้ย!',
    messages: [
      'มูฟออนจากจอเดี๋ยวนี้! ก้นนายแบนจนจะหลอมรวมติดกับเก้าอี้แล้ว ลุกไปยืดเส้นยืดสายเร็ว ก่อนกระดูกหลังจะร้องไห้ 🍑🤣',
      'ขนาดนารูโตะยังมีตอนฟิลเลอร์ โกคูยังต้องกินถั่วเซียน! นายเป็นใครจะไม่พัก? ลุกไปกินน้ำเดี๋ยวนี้ไอ้ต้าวโอตาคุ! 🍥🧋',
      'เก้าอี้ข้างล่างฝากมาบอกว่า: "ปล่อยกูไปเถอะมึง นั่งทับมานานเกินไปแล้ว!" ลุกขึ้นเดินสัก 2 นาทีเพื่อน 🪑😂',
      'เตือนภัยระดับพระกาฬ! สปีดการดูอนิเมะของคุณเร็วเกินไปแล้ว พักเบรกเดี๋ยวนี้ก่อนที่สมองจะ Overheat 💥🔥',
    ],
  },
  tsundere: {
    title: '💢 ม...หมดเวลาแล้วนะยะ! ไม่ได้ตั้งใจจะมาเตือนสักหน่อย!',
    messages: [
      'อย่าเข้าใจผิดนะ! ไม่ใช่ว่าฉันเป็นห่วงอะไรนายหรอกนะ... แค่บังเอิญนาฬิกามันดังเฉยๆ! รีบๆ พักสายตาแล้วไปดื่มน้ำซะสิ เจ้าบ้า! 😤💧',
      'ดูตาแฉะขนาดนั้น ถ้าสายตาสั้นขึ้นมาใครจะรับผิดชอบห้ะ?! ฉันไม่ได้แคร์นายหรอกนะ แต่ถ้าไม่พักฉันจะโกรธจริงๆ ด้วย บากะ! >//< 🌸',
      'ฮึ่ย! ทำไมต้องให้บอกซ้ำบอกซากด้วยเนี่ย! กดหยุดแล้วไปพักเดี๋ยวนี้เลยนะ... อย่ามาทำหน้าแบบนั้นสิ! 💢🙈',
    ],
  },
  senpai: {
    title: '🎓 โคไฮ! ครบกำหนดเวลาแล้วนะ เซนเป้ย์มาตามแล้ว',
    messages: [
      'ดูอนิเมะอย่างมีวินัยนี่แหละคือโคไฮที่ดี! ตอนนี้พักสายตา พักสมองสัก 5 นาทีนะ แล้วค่อยกลับมาลุยต่อ ✨📚',
      'มาราธอนมาได้ยอดเยี่ยมมาก! แต่การดูแลตัวเองก็เป็นหน้าที่สำคัญเหมือนกันนะ ดื่มน้ำแล้วไปยืดกล้ามเนื้อหน่อยนะคนเก่ง ☕💪',
      'เซนเป้ย์เตือนด้วยความหวังดีเสมอ พักสายตาสักนิด มองต้นไม้สีเขียวๆ แล้วค่อยมาคุยเรื่องตอนต่อไปกัน 🌿🌟',
    ],
  },
  chill: {
    title: '☕ โยว่~ เวลาหมดแล้ว พักชิลล์ๆ สักแป๊บไหม',
    messages: [
      'ปล่อยจอยก่อนเพื่อน ยืดขา บิดตัว จิบชา/กาแฟเย็นๆ สักอึก ไม่ต้องรีบ โลกยังไม่แตก ดูต่อเมื่อไหร่ก็ได้ 🏖️🌊',
      'อนิเมะมันไม่หนีไปไหนหรอกน่า แต่สุขภาพนายมีร่างเดียวนะ พักสายตา ฟังเพลงสบายๆ สัก 2-3 นาทีกัน 🎶🎧',
      'ครบเวลาชิลล์แล้วเพื่อน ลุกไปเข้าห้องน้ำ ยืดเส้น แล้วค่อยมาเปิดตอนต่อไปแบบฟินๆ 🛋️✨',
    ],
  },
};

interface HgState {
  minutes: number;
  lastMarkAt: number;
  dismissedLevel: number;
  mode: HealthMode;
  custom: number[];
  snoozeDate: string | null;
  personality: PersonalityType;
  desktopNotification: boolean;
  sound: SoundType;
  // Dedicated Countdown Timer (in seconds)
  countdownDurationSec: number;
  countdownRemainingSec: number;
  countdownIsRunning: boolean;
  countdownTargetTimestamp: number | null;
}

const STORAGE_KEY = 'hg:v2';
const GAP_MS = 90 * 60_000; // 90 minutes gap = new session

const today = () => new Date().toISOString().slice(0, 10);

const DEFAULT_STATE: HgState = {
  minutes: 0,
  lastMarkAt: 0,
  dismissedLevel: 0,
  mode: 'normal',
  custom: [90, 150, 240], // Default 1.5h, 2.5h, 4h
  snoozeDate: null,
  personality: 'caring',
  desktopNotification: true,
  sound: 'gentle',
  countdownDurationSec: 90 * 60, // 1.5 Hours default (90 mins)
  countdownRemainingSec: 90 * 60,
  countdownIsRunning: false,
  countdownTargetTimestamp: null,
};

import { AuthService } from './auth.service';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase.config';

@Injectable({ providedIn: 'root' })
export class HealthGuardianService {
  private readonly auth = inject(AuthService);
  private readonly state = signal<HgState>(this.load());

  // ─── Custom Sounds ───
  readonly customSounds = signal<CustomSoundEntry[]>([]);
  private customSoundUrls = new Map<string, string>(); // id → objectURL cache

  // ─── Countdown Signals ───
  readonly countdownDurationSec = computed(() => this.state().countdownDurationSec);
  readonly countdownRemainingSec = computed(() => this.state().countdownRemainingSec);
  readonly countdownIsRunning = computed(() => this.state().countdownIsRunning);

  readonly countdownFormatted = computed(() => {
    const sec = this.state().countdownRemainingSec;
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  });

  readonly countdownProgressPct = computed(() => {
    const total = this.state().countdownDurationSec;
    const remaining = this.state().countdownRemainingSec;
    if (total <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round(((total - remaining) / total) * 100)));
  });

  // Active alert payload when countdown finishes (for in-app banner/modal)
  readonly countdownFinishedAlert = signal<{ title: string; body: string } | null>(null);

  // Real browser Notification.permission status
  readonly browserPermission = signal<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  checkPermission(): NotificationPermission {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const p = Notification.permission;
      this.browserPermission.set(p);
      return p;
    }
    return 'denied';
  }

  clearCountdownAlert(): void {
    this.countdownFinishedAlert.set(null);
  }

  // ─── Computed Signals ───
  readonly thresholds = computed(() => {
    const s = this.state();
    if (s.mode === 'off') return [];
    if (s.mode === 'custom') return s.custom;
    return PRESETS[s.mode];
  });

  readonly minutes = computed(() => this.state().minutes);
  readonly mode = computed(() => this.state().mode);
  readonly personality = computed(() => this.state().personality);
  readonly customThresholds = computed(() => this.state().custom);

  readonly level = computed(() => {
    const s = this.state();
    if (s.mode === 'off' || s.snoozeDate === today()) return 0;
    const thresholds = this.thresholds();
    const reached = thresholds.filter(t => s.minutes >= t).length;
    return reached > s.dismissedLevel ? reached : 0;
  });

  readonly message = computed(() => {
    const lvl = this.level();
    const personality = this.state().personality;
    const messages = PERSONALITY_MESSAGES[personality] || PERSONALITY_MESSAGES.caring;
    return messages[lvl] ?? messages[3];
  });

  readonly bannerColor = computed(() => {
    const lvl = this.level();
    return BANNER_COLORS[lvl] ?? BANNER_COLORS[3];
  });

  readonly shouldShow = computed(() => this.level() > 0);
  readonly isSnoozedToday = computed(() => this.state().snoozeDate === today());

  readonly desktopNotification = computed(() => this.state().desktopNotification);
  readonly sound = computed(() => this.state().sound);

  private timerInterval?: any;
  private countdownInterval?: any;
  private audioCtx?: AudioContext;
  private lastNotifiedLevel = 0;

  constructor() {
    // Initialize lastNotifiedLevel to current level so notifications never fire retroactively on load/refresh
    this.lastNotifiedLevel = this.level();

    // Auto-persist to localStorage
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state()));
      } catch { /* storage unavailable */ }
    });

    // Cloud sync settings when user logs in + load custom sounds
    effect(() => {
      const user = this.auth.user();
      if (user) {
        this.loadCloudSettings(user.uid);
        this.loadCustomSounds(user.uid);
      } else {
        // Clear custom sounds when logged out
        this.revokeAllObjectUrls();
        this.customSounds.set([]);
      }
    });

    // Watch level changes to trigger Desktop Notification + Sound ONLY when transitioning to a higher level
    effect(() => {
      const lvl = this.level();
      if (lvl > this.lastNotifiedLevel && lvl > 0) {
        this.lastNotifiedLevel = lvl;
        this.handleLevelTrigger(lvl);
      } else if (lvl < this.lastNotifiedLevel) {
        this.lastNotifiedLevel = lvl;
      }
    });

    // If countdown was running before reload, resume using timestamp
    this.resumeCountdownIfNeeded();

    // Start background ticking interval (checks every 60 seconds)
    this.startBackgroundTimer();
  }

  // ─── Countdown Control Methods ───

  setCountdownSeconds(sec: number): void {
    const validSec = Math.max(5, Math.round(sec));
    this.stopCountdownLoop();
    this.state.update(s => ({
      ...s,
      countdownDurationSec: validSec,
      countdownRemainingSec: validSec,
      countdownIsRunning: false,
      countdownTargetTimestamp: null,
    }));
  }

  setCountdownMinutes(mins: number): void {
    this.setCountdownSeconds(mins * 60);
  }

  startCountdown(): void {
    // Unlock AudioContext on user click so background chime can play when time is up
    try {
      if (typeof window !== 'undefined') {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          if (!this.audioCtx) {
            this.audioCtx = new AudioContextClass();
          }
          if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
          }
        }
      }
    } catch { /* ignore */ }

    const s = this.state();
    if (s.countdownRemainingSec <= 0) {
      this.setCountdownSeconds(s.countdownDurationSec);
    }

    const remaining = this.state().countdownRemainingSec;
    const target = Date.now() + remaining * 1000;

    this.state.update(curr => ({
      ...curr,
      countdownIsRunning: true,
      countdownTargetTimestamp: target,
    }));

    this.runCountdownLoop();

    // Request notification permission smoothly if enabled
    if (this.state().desktopNotification) {
      this.requestPermission();
    }
  }

  pauseCountdown(): void {
    this.stopCountdownLoop();
    this.state.update(s => ({
      ...s,
      countdownIsRunning: false,
      countdownTargetTimestamp: null,
    }));
  }

  resetCountdown(): void {
    this.stopCountdownLoop();
    this.clearCountdownAlert();
    const duration = this.state().countdownDurationSec;
    this.state.update(s => ({
      ...s,
      countdownRemainingSec: duration,
      countdownIsRunning: false,
      countdownTargetTimestamp: null,
    }));
  }

  private runCountdownLoop(): void {
    this.stopCountdownLoop();
    if (typeof window === 'undefined') return;

    this.countdownInterval = setInterval(() => {
      const s = this.state();
      if (!s.countdownIsRunning || !s.countdownTargetTimestamp) {
        this.stopCountdownLoop();
        return;
      }

      const diffSec = Math.max(0, Math.round((s.countdownTargetTimestamp - Date.now()) / 1000));
      this.state.update(curr => ({
        ...curr,
        countdownRemainingSec: diffSec,
      }));

      if (diffSec <= 0) {
        this.stopCountdownLoop();
        this.handleCountdownFinished();
      }
    }, 1000);
  }

  private stopCountdownLoop(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }

  private resumeCountdownIfNeeded(): void {
    const s = this.state();
    if (s.countdownIsRunning && s.countdownTargetTimestamp) {
      const diffSec = Math.max(0, Math.round((s.countdownTargetTimestamp - Date.now()) / 1000));
      if (diffSec <= 0) {
        this.state.update(curr => ({
          ...curr,
          countdownIsRunning: false,
          countdownRemainingSec: 0,
          countdownTargetTimestamp: null,
        }));
        this.handleCountdownFinished();
      } else {
        this.state.update(curr => ({
          ...curr,
          countdownRemainingSec: diffSec,
        }));
        this.runCountdownLoop();
      }
    }
  }

  private flashInterval?: any;

  private handleCountdownFinished(): void {
    const s = this.state();
    const personality = s.personality;
    const alertData = COUNTDOWN_PERSONALITY_ALERTS[personality] || COUNTDOWN_PERSONALITY_ALERTS.caring;
    const randomMsg = alertData.messages[Math.floor(Math.random() * alertData.messages.length)];
    const title = alertData.title;
    const body = randomMsg;

    // In-app alert banner
    this.countdownFinishedAlert.set({ title, body });

    // 1. Play chosen sound
    this.playSound(s.sound);

    // 2. Fire system toast notification
    if (s.desktopNotification) {
      this.showSystemNotification(title, body);
    }

    // 3. Tab title visual alert
    this.flashTabTitle(title);
  }

  flashTabTitle(alertTitle: string): void {
    if (typeof document === 'undefined') return;
    if (this.flashInterval) {
      clearInterval(this.flashInterval);
    }
    const orig = 'AniFriend - เพื่อนคนรักอนิเมะของคุณ';
    let isAlert = true;
    let count = 0;
    this.flashInterval = setInterval(() => {
      document.title = isAlert ? alertTitle : orig;
      isAlert = !isAlert;
      count++;
      if (count >= 30) {
        clearInterval(this.flashInterval);
        document.title = orig;
      }
    }, 1000);
  }

  private startBackgroundTimer(): void {
    if (typeof window === 'undefined') return;
    this.timerInterval = setInterval(() => {
      const s = this.state();
      if (s.mode === 'off' || s.snoozeDate === today()) return;
      
      // If user has been watching (lastMarkAt within last 90 minutes)
      // Accumulate 1 minute of active watch session
      const now = Date.now();
      if (s.lastMarkAt > 0 && now - s.lastMarkAt < GAP_MS) {
        this.state.update(curr => ({
          ...curr,
          minutes: curr.minutes + 1,
        }));
      }
    }, 60_000);
  }

  private handleLevelTrigger(lvl: number): void {
    const s = this.state();
    const personality = s.personality;
    const messages = PERSONALITY_MESSAGES[personality] || PERSONALITY_MESSAGES.caring;
    const bodyMsg = messages[lvl] ?? messages[3];

    // 1. Play chosen sound
    this.playSound(s.sound);

    // 2. Fire system toast notification if enabled
    if (s.desktopNotification) {
      this.showSystemNotification(`🛡️ Health Guardian (${s.minutes} นาที)`, bodyMsg);
    }
  }

  /** Plays synthesized pleasant notification chime or custom MP3 */
  playSound(type: SoundType = this.state().sound): void {
    if (type === 'off' || typeof window === 'undefined') return;

    // Check if it's a custom sound (format: "custom:<id>")
    if (type.startsWith('custom:')) {
      this.playCustomSound(type);
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!this.audioCtx || this.audioCtx.state === 'suspended') {
        this.audioCtx = new AudioContextClass();
      }

      const ctx = this.audioCtx;
      const now = ctx.currentTime;

      if (type === 'gentle') {
        // Marimba warm double chime (C5 -> G5)
        this.playTone(ctx, 523.25, now, 0.4, 'sine');
        this.playTone(ctx, 783.99, now + 0.15, 0.6, 'sine');
      } else if (type === 'chime') {
        // Crystal bell triad (E5 -> G#5 -> B5)
        this.playTone(ctx, 659.25, now, 0.35, 'triangle');
        this.playTone(ctx, 830.61, now + 0.12, 0.4, 'triangle');
        this.playTone(ctx, 987.77, now + 0.24, 0.7, 'sine');
      } else if (type === 'digital') {
        // Modern soft ping
        this.playTone(ctx, 880.00, now, 0.1, 'sine');
        this.playTone(ctx, 1760.0, now + 0.08, 0.35, 'sine');
      } else if (type === 'nature') {
        // Warm singing bowl resonance
        this.playTone(ctx, 432.00, now, 0.9, 'sine');
        this.playTone(ctx, 648.00, now + 0.05, 0.8, 'sine');
      }
    } catch (e) {
      console.warn('Audio playback not allowed or failed:', e);
    }
  }

  /** Play a custom uploaded MP3 sound */
  private playCustomSound(type: string): void {
    const id = type.replace('custom:', '');
    const url = this.customSoundUrls.get(id);
    if (!url) {
      console.warn('Custom sound not found in cache:', id);
      // Fallback to gentle
      this.playSound('gentle');
      return;
    }
    try {
      const audio = new Audio(url);
      audio.volume = 1.0;
      audio.play().catch(err => {
        console.warn('Custom audio playback failed:', err);
        this.playSound('gentle');
      });
    } catch (e) {
      console.warn('Custom audio error:', e);
      this.playSound('gentle');
    }
  }

  private playTone(ctx: AudioContext, freq: number, startTime: number, duration: number, type: OscillatorType): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    // Smooth envelope attack and decay
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.2, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  /** Trigger OS-level desktop notification via Service Worker / Web Notification API */
  async showSystemNotification(title: string, body: string): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }

    let permission = Notification.permission;
    if (permission !== 'granted' && permission !== 'denied') {
      try {
        permission = await Notification.requestPermission();
      } catch {
        permission = Notification.permission;
      }
    }

    if (permission !== 'granted') {
      console.warn('Desktop Notification permission not granted:', permission);
      return false;
    }

    const options: any = {
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'anifriend-' + Date.now(), // unique tag guarantees fresh Windows banner popup
      renotify: true,
      requireInteraction: true, // Forces Windows to keep toast banner visible until clicked/dismissed
      silent: false, // Must be false so Windows Action Center shows banner in background/fullscreen!
      vibrate: [200, 100, 200],
      data: {
        url: window.location.href,
      },
    };

    let delivered = false;

    // 1. First attempt: ServiceWorker showNotification (essential for background tabs & Windows toasts)
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, options);
          delivered = true;
        }
      }
    } catch (swErr) {
      console.warn('ServiceWorker showNotification error, falling back:', swErr);
    }

    // 2. Fallback: Standard Notification constructor
    if (!delivered) {
      try {
        const notif = new Notification(title, options);
        notif.onclick = () => {
          window.focus();
          notif.close();
        };
        delivered = true;
      } catch (err) {
        console.warn('Fallback Notification constructor failed:', err);
      }
    }

    return delivered;
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      this.browserPermission.set('denied');
      return 'denied';
    }
    try {
      const res = await Notification.requestPermission();
      this.browserPermission.set(res);
      return res;
    } catch {
      const p = Notification.permission;
      this.browserPermission.set(p);
      return p;
    }
  }

  setDesktopNotification(enabled: boolean): void {
    this.state.update(s => ({ ...s, desktopNotification: enabled }));
    if (enabled) {
      this.requestPermission();
    }
    this.saveCloudSettings();
  }

  setSound(sound: SoundType): void {
    this.state.update(s => ({ ...s, sound }));
    this.playSound(sound); // Preview the sound immediately
    this.saveCloudSettings();
  }

  // ─── Custom Sound Management (IndexedDB per user UID) ───

  async loadCustomSounds(uid: string): Promise<void> {
    try {
      const entries = await idbGetAllByUid(uid);
      // Sort by createdAt descending (newest first)
      entries.sort((a, b) => b.createdAt - a.createdAt);

      // Revoke old URLs before replacing
      this.revokeAllObjectUrls();

      // Build fresh Object URL cache
      for (const entry of entries) {
        const url = URL.createObjectURL(entry.blob);
        this.customSoundUrls.set(entry.id, url);
      }

      this.customSounds.set(entries);
    } catch (err) {
      console.warn('Failed loading custom sounds from IndexedDB:', err);
    }
  }

  async uploadCustomSound(file: File, name: string): Promise<boolean> {
    const user = this.auth.user();
    if (!user) return false;

    // Validate file
    if (!file.type.startsWith('audio/')) {
      console.warn('Invalid file type:', file.type);
      return false;
    }
    // Max 10MB
    if (file.size > 10 * 1024 * 1024) {
      console.warn('File too large:', file.size);
      return false;
    }

    const id = `cs_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const entry: CustomSoundEntry = {
      id,
      name: name.trim() || file.name.replace(/\.mp3$/i, ''),
      blob: file,
      uid: user.uid,
      createdAt: Date.now(),
    };

    try {
      await idbPutSound(entry);

      // Add to Object URL cache
      const url = URL.createObjectURL(entry.blob);
      this.customSoundUrls.set(id, url);

      // Update signal
      this.customSounds.update(list => [entry, ...list]);
      return true;
    } catch (err) {
      console.warn('Failed saving custom sound:', err);
      return false;
    }
  }

  async deleteCustomSound(id: string): Promise<boolean> {
    try {
      await idbDeleteSound(id);

      // Revoke Object URL
      const url = this.customSoundUrls.get(id);
      if (url) {
        URL.revokeObjectURL(url);
        this.customSoundUrls.delete(id);
      }

      // Update signal
      this.customSounds.update(list => list.filter(s => s.id !== id));

      // If the currently selected sound was this one, reset to 'gentle'
      if (this.state().sound === `custom:${id}`) {
        this.setSound('gentle');
      }

      return true;
    } catch (err) {
      console.warn('Failed deleting custom sound:', err);
      return false;
    }
  }

  getCustomSoundName(type: string): string {
    if (!type.startsWith('custom:')) return '';
    const id = type.replace('custom:', '');
    const entry = this.customSounds().find(s => s.id === id);
    return entry ? `🎵 ${entry.name}` : '🎵 เสียงที่กำหนดเอง';
  }

  private revokeAllObjectUrls(): void {
    for (const url of this.customSoundUrls.values()) {
      URL.revokeObjectURL(url);
    }
    this.customSoundUrls.clear();
  }

  private async loadCloudSettings(uid: string) {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists() && snap.data()['healthSettings']) {
        const hs = snap.data()['healthSettings'];
        this.state.update(s => ({
          ...s,
          mode: hs.mode || s.mode,
          personality: hs.personality || s.personality,
          custom: hs.custom || s.custom,
          desktopNotification: hs.desktopNotification ?? s.desktopNotification,
          sound: hs.sound || s.sound,
        }));
      } else {
        // Save local settings to cloud on first sync
        const s = this.state();
        await setDoc(doc(db, 'users', uid), {
          healthSettings: {
            mode: s.mode,
            personality: s.personality,
            custom: s.custom,
            desktopNotification: s.desktopNotification,
            sound: s.sound
          }
        }, { merge: true });
      }
    } catch (err) {
      console.warn('Failed loading cloud health settings:', err);
    }
  }

  private async saveCloudSettings() {
    const user = this.auth.user();
    if (!user) return;
    try {
      const s = this.state();
      await setDoc(doc(db, 'users', user.uid), {
        healthSettings: {
          mode: s.mode,
          personality: s.personality,
          custom: s.custom,
          desktopNotification: s.desktopNotification,
          sound: s.sound
        }
      }, { merge: true });
    } catch (err) {
      console.warn('Failed saving cloud health settings:', err);
    }
  }

  // ─── Actions ───

  /** Called when user marks an episode as watched */
  markEpisode(durationStr?: string | null): void {
    const now = Date.now();
    this.state.update(s => {
      const fresh = now - s.lastMarkAt > GAP_MS;
      return {
        ...s,
        minutes: (fresh ? 0 : s.minutes) + parseDurationMin(durationStr),
        lastMarkAt: now,
        dismissedLevel: fresh ? 0 : s.dismissedLevel,
      };
    });
  }

  /** Dismiss current level banner (won't show same level again) */
  dismiss(): void {
    const currentLevel = this.level();
    this.state.update(s => ({ ...s, dismissedLevel: currentLevel }));
  }

  /** Don't remind again today */
  snoozeToday(): void {
    this.state.update(s => ({ ...s, snoozeDate: today() }));
  }

  /** Change health mode */
  setMode(mode: HealthMode): void {
    this.state.update(s => ({
      ...s,
      mode,
      ...(mode === 'off' ? {
        countdownIsRunning: false,
        countdownRemainingSec: 0,
        countdownTargetTimestamp: null,
      } : {})
    }));
    if (mode === 'off') {
      this.stopCountdownLoop();
      this.clearCountdownAlert();
    }
    this.saveCloudSettings();
  }

  /** Change personality */
  setPersonality(personality: PersonalityType): void {
    this.state.update(s => ({ ...s, personality }));
    this.saveCloudSettings();
  }

  /** Set custom thresholds (validated: min 30, ascending) */
  setCustomThresholds(thresholds: number[]): boolean {
    if (thresholds.length !== 3) return false;
    if (thresholds.some(t => t < 30)) return false;
    for (let i = 1; i < thresholds.length; i++) {
      if (thresholds[i] <= thresholds[i - 1]) return false;
    }

    this.state.update(s => ({ ...s, custom: thresholds, mode: 'custom' }));
    this.saveCloudSettings();
    return true;
  }

  /** Reset accumulated watch time */
  reset(): void {
    this.lastNotifiedLevel = 0;
    this.state.update(s => ({
      ...s,
      minutes: 0,
      lastMarkAt: 0,
      dismissedLevel: 0,
    }));
    this.saveCloudSettings();
  }

  // ─── Private ───
  private load(): HgState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      return { ...DEFAULT_STATE, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_STATE };
    }
  }
}
