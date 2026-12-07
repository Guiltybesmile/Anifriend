import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JikanService } from '../../core/jikan.service';
import { WatchlistService } from '../../core/watchlist.service';

export interface AiringEntry {
  mal_id: number;
  title: string;
  nextEpisode: number;
  airingAt: number; // ms timestamp
  image_url: string;
  format?: string;
  score?: number | null;
  episodesWatched?: number;
  totalEpisodes?: number | null;
  isInWatchlist?: boolean;
}

export interface TrendingAnime {
  mal_id: number;
  title: string;
  image_url: string;
  score: number | null;
  format: string;
  episodes: number | null;
  trending_rank: number;
}

export type CalendarViewMode = 'all' | 'watchlist';

interface DayTab {
  dayIndex: number;
  dayName: string;
  dateStr: string;
  isToday: boolean;
  timestamp: number;
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-8 w-full max-w-5xl mx-auto animate-fade-in pb-12">

      <!-- Header & Mode Switcher -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4" id="calendar-header">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-3xl">📅</span>
            <h1 class="text-3xl font-extrabold font-[Outfit] tracking-tight gradient-text">
              ผังออกอากาศประจำสัปดาห์
            </h1>
          </div>
          <p class="text-surface-400 text-sm mt-1">
            เช็กเวลาและกำหนดการออกอากาศของอนิเมะแต่ละตอนตลอดทั้งสัปดาห์นี้
          </p>
        </div>

        <!-- Mode Toggle -->
        <div class="flex items-center p-1 rounded-2xl bg-surface-900 border border-surface-800 shadow-inner">
          <button (click)="setViewMode('all')"
                  class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
                  [class]="viewMode() === 'all'
                    ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-md shadow-primary-500/25'
                    : 'text-surface-400 hover:text-surface-200'">
            <span>🌐 ทั้งหมดในสัปดาห์นี้</span>
          </button>
          <button (click)="setViewMode('watchlist')"
                  class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
                  [class]="viewMode() === 'watchlist'
                    ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-md shadow-primary-500/25'
                    : 'text-surface-400 hover:text-surface-200'">
            <span>📋 เฉพาะใน Watchlist</span>
            @if (watchlistWatchingCount() > 0) {
              <span class="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white">
                {{ watchlistWatchingCount() }}
              </span>
            }
          </button>
        </div>
      </div>

      <!-- 🔥 Trending This Week Section -->
      @if (trendingAnime().length > 0) {
        <div class="space-y-3" id="trending-section">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold font-[Outfit] text-surface-100 flex items-center gap-2">
              <span class="text-xl">🔥</span> เรื่องฮิตประจำสัปดาห์นี้
            </h2>
            <span class="text-xs text-surface-500">ซีซั่นปัจจุบัน · จัดอันดับตาม Trending</span>
          </div>

          <!-- Horizontal scrollable trending cards -->
          <div class="flex gap-3 overflow-x-auto pb-3 scrollbar-none" id="trending-scroll">
            @for (anime of trendingAnime(); track anime.mal_id) {
              <a [routerLink]="['/anime', anime.mal_id]"
                 class="group flex-shrink-0 w-36 rounded-2xl bg-surface-900/80 border border-surface-800 hover:border-primary-500/50 overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/10 hover:-translate-y-1 relative"
                 [attr.id]="'trending-' + anime.mal_id">

                <!-- Rank Badge -->
                <div class="absolute top-2 left-2 z-10 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shadow-md"
                     [class]="anime.trending_rank <= 3
                       ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                       : 'bg-surface-900/90 border border-surface-700 text-surface-300'">
                  {{ anime.trending_rank }}
                </div>

                <!-- Poster -->
                <div class="relative w-full aspect-[3/4] overflow-hidden">
                  <img [src]="anime.image_url"
                       [alt]="anime.title"
                       loading="lazy"
                       referrerpolicy="no-referrer"
                       class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                  <div class="absolute inset-0 bg-gradient-to-t from-surface-950 via-transparent to-transparent opacity-80"></div>

                  @if (anime.score) {
                    <div class="absolute bottom-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-surface-900/80 backdrop-blur-sm border border-surface-700/50 text-amber-400 text-[11px] font-bold">
                      ★ {{ anime.score }}
                    </div>
                  }
                </div>

                <!-- Title & Info -->
                <div class="p-2.5">
                  <h4 class="text-xs font-semibold text-surface-200 group-hover:text-primary-300 transition-colors line-clamp-2 leading-snug h-8">
                    {{ anime.title }}
                  </h4>
                  <div class="flex items-center gap-1 mt-1.5 text-[10px] text-surface-500">
                    <span class="px-1.5 py-0.5 bg-surface-800 rounded text-surface-400">{{ anime.format }}</span>
                    @if (anime.episodes) {
                      <span>{{ anime.episodes }} ตอน</span>
                    }
                  </div>
                </div>
              </a>
            }
          </div>
        </div>
      }

      <!-- Weekly Day Tabs -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" id="calendar-day-tabs">
        <button (click)="selectDay(-1)"
                class="flex-shrink-0 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-200 flex flex-col items-center cursor-pointer"
                [class]="selectedDay() === -1
                  ? 'bg-primary-600/20 text-primary-300 border-primary-500 shadow-md shadow-primary-500/10'
                  : 'bg-surface-900/60 text-surface-400 border-surface-800 hover:bg-surface-800 hover:text-surface-200'">
          <span class="font-bold">ทั้งสัปดาห์</span>
          <span class="text-[10px] opacity-70">ทั้งหมด</span>
        </button>

        @for (day of weekDays(); track day.dayIndex) {
          <button (click)="selectDay(day.dayIndex)"
                  class="flex-shrink-0 min-w-[76px] px-3 py-2 rounded-xl border text-xs font-medium transition-all duration-200 flex flex-col items-center cursor-pointer relative"
                  [class]="selectedDay() === day.dayIndex
                    ? 'bg-primary-600 text-white border-primary-400 shadow-lg shadow-primary-500/20'
                    : day.isToday
                      ? 'bg-surface-900 text-primary-300 border-primary-500/50 hover:bg-surface-800'
                      : 'bg-surface-900/60 text-surface-400 border-surface-800 hover:bg-surface-800 hover:text-surface-200'">
            @if (day.isToday) {
              <span class="absolute -top-1.5 px-1.5 py-0.2 rounded-full text-[8px] font-bold bg-accent-500 text-white tracking-wide">
                วันนี้
              </span>
            }
            <span class="font-bold text-sm">{{ day.dayName }}</span>
            <span class="text-[10px] opacity-80 mt-0.5">{{ day.dateStr }}</span>
          </button>
        }
      </div>

      <!-- Airing List Content -->
      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          @for (i of [0,1,2,3,4,5]; track i) {
            <div class="glass-card p-4 rounded-2xl flex gap-4 animate-pulse">
              <div class="w-16 h-24 rounded-xl bg-surface-800 flex-shrink-0"></div>
              <div class="flex-1 space-y-3 py-1">
                <div class="h-4 bg-surface-800 rounded w-3/4"></div>
                <div class="h-3 bg-surface-800 rounded w-1/2"></div>
                <div class="h-3 bg-surface-800 rounded w-1/3"></div>
              </div>
            </div>
          }
        </div>
      } @else if (filteredEntries().length > 0) {
        <div class="space-y-4">
          <div class="flex items-center justify-between text-xs text-surface-400 px-1">
            <span>พบ {{ filteredEntries().length }} รายการตอนใหม่</span>
            <span>เวลาตามเวลาประเทศไทย (GMT+7)</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (entry of filteredEntries(); track (entry.mal_id + '-' + entry.nextEpisode)) {
              <div class="glass-card p-4 hover:border-primary-500/50 hover:shadow-xl hover:shadow-primary-500/10 transition-all duration-300 flex flex-col justify-between group rounded-2xl relative overflow-hidden"
                   [class.ring-1]="isToday(entry.airingAt)"
                   [class.ring-primary-500]="isToday(entry.airingAt)">

                @if (isToday(entry.airingAt)) {
                  <div class="absolute top-0 right-0 w-24 h-24 pointer-events-none overflow-hidden">
                    <div class="absolute transform rotate-45 bg-primary-500 text-white text-[9px] font-extrabold py-0.5 right-[-35px] top-[18px] w-[120px] text-center shadow-sm">
                      ฉายวันนี้
                    </div>
                  </div>
                }

                <div>
                  <!-- Top Badge Line -->
                  <div class="flex items-center gap-2 mb-3 flex-wrap">
                    <span class="px-2 py-0.5 rounded-lg text-xs font-bold"
                          [class]="isToday(entry.airingAt)
                            ? 'bg-primary-600 text-white'
                            : isTomorrow(entry.airingAt)
                              ? 'bg-accent-600/30 text-accent-300 border border-accent-500/30'
                              : 'bg-surface-800 text-surface-300 border border-surface-700/60'">
                      {{ formatDate(entry.airingAt) }}
                    </span>

                    <span class="px-2 py-0.5 rounded-lg bg-surface-800/80 border border-surface-700/60 text-xs font-mono font-semibold text-primary-300 flex items-center gap-1">
                      🕒 {{ formatTime(entry.airingAt) }} น.
                    </span>

                    <span class="text-[11px] text-surface-400">
                      {{ getCountdown(entry.airingAt) }}
                    </span>

                    @if (entry.isInWatchlist) {
                      <span class="ml-auto px-1.5 py-0.5 rounded-md bg-accent-500/20 text-accent-300 text-[10px] font-semibold border border-accent-500/30">
                        ใน Watchlist
                      </span>
                    }
                  </div>

                  <!-- Anime Details Card -->
                  <a [routerLink]="['/anime', entry.mal_id]" class="group/item flex items-center gap-4">
                    <img [src]="entry.image_url"
                         [alt]="entry.title"
                         loading="lazy"
                         referrerpolicy="no-referrer"
                         class="w-16 h-24 rounded-xl object-cover flex-shrink-0 shadow-md group-hover/item:scale-105 group-hover/item:ring-2 group-hover/item:ring-primary-500/60 transition-all duration-300">

                    <div class="flex-1 min-w-0">
                      <h3 class="text-sm font-bold text-surface-100 group-hover/item:text-primary-300 transition-colors line-clamp-2 leading-snug">
                        {{ entry.title }}
                      </h3>

                      <div class="flex items-center gap-2 mt-1.5">
                        <span class="px-2 py-0.5 rounded-md bg-primary-500/15 text-primary-300 text-xs font-bold border border-primary-500/30">
                          ตอนที่ {{ entry.nextEpisode }}
                        </span>
                        @if (entry.totalEpisodes) {
                          <span class="text-xs text-surface-500">จากทั้งหมด {{ entry.totalEpisodes }} ตอน</span>
                        }
                      </div>

                      @if (entry.episodesWatched !== undefined && entry.episodesWatched > 0) {
                        <div class="flex items-center gap-2 mt-2">
                          <span class="text-[11px] text-surface-400">คุณดูถึงตอนที่ {{ entry.episodesWatched }}</span>
                          @if (entry.totalEpisodes) {
                            <div class="flex-1 max-w-20 h-1.5 rounded-full bg-surface-800 overflow-hidden">
                              <div class="h-full rounded-full bg-primary-500 transition-all duration-500"
                                   [style.width.%]="(entry.episodesWatched / entry.totalEpisodes) * 100">
                              </div>
                            </div>
                          }
                        </div>
                      } @else if (entry.score) {
                        <div class="flex items-center gap-1.5 text-xs text-amber-400 font-semibold mt-2">
                          <span>★</span>
                          <span>{{ entry.score }}</span>
                        </div>
                      }
                    </div>
                  </a>
                </div>

                <!-- Footer -->
                <div class="mt-3 pt-2.5 border-t border-surface-800/80 flex items-center justify-between text-xs">
                  <a [routerLink]="['/anime', entry.mal_id]" class="text-surface-400 hover:text-primary-300 transition-colors flex items-center gap-1">
                    <span>ดูรายละเอียด →</span>
                  </a>

                  @if (!entry.isInWatchlist) {
                    <button (click)="addToWatchlist(entry)"
                            class="px-2.5 py-1 rounded-lg bg-surface-800 hover:bg-primary-600/30 hover:text-primary-200 text-surface-300 transition-all text-xs font-medium cursor-pointer">
                      + ติดตามเรื่องนี้
                    </button>
                  } @else {
                    <span class="text-success text-[11px] font-medium flex items-center gap-1">
                      ✓ กำลังติดตาม
                    </span>
                  }
                </div>

              </div>
            }
          </div>
        </div>
      } @else if (viewMode() === 'watchlist') {
        <div class="glass-card p-12 text-center rounded-3xl">
          <p class="text-5xl mb-4">📋</p>
          <p class="text-surface-200 text-lg font-bold mb-2">ไม่มีตอนใหม่ใน Watchlist ของคุณสำหรับช่วงเวลานี้</p>
          <p class="text-surface-400 text-sm mb-6 max-w-md mx-auto">
            คุณสามารถสลับไปดู "ทั้งหมดในสัปดาห์นี้" หรือเพิ่มอนิเมะที่คุณกำลังติดตามเข้าสู่ Watchlist
          </p>
          <div class="flex items-center justify-center gap-3">
            <button (click)="setViewMode('all')" class="btn-primary">
              🌐 ดูอนิเมะทั้งหมดในสัปดาห์นี้
            </button>
            <a routerLink="/search" class="btn-ghost">
              🔍 ค้นหาอนิเมะ
            </a>
          </div>
        </div>
      } @else {
        <div class="glass-card p-12 text-center rounded-3xl">
          <p class="text-5xl mb-4">💤</p>
          <p class="text-surface-200 text-lg font-bold mb-2">ไม่มีกำหนดการฉายในวันที่เลือก</p>
          <p class="text-surface-400 text-sm">ลองเลือกดูวันอื่น หรือคลิก "ทั้งสัปดาห์" ด้านบน</p>
        </div>
      }
    </div>
  `
})
export class CalendarComponent implements OnInit {
  private jikan = inject(JikanService);
  protected watchlist = inject(WatchlistService);

  viewMode = signal<CalendarViewMode>('all');
  selectedDay = signal<number>(-1); // -1 = ทั้งสัปดาห์, 0-6 = อาทิตย์-เสาร์
  allEntries = signal<AiringEntry[]>([]);
  watchlistEntries = signal<AiringEntry[]>([]);
  trendingAnime = signal<TrendingAnime[]>([]);
  loading = signal(false);

  readonly watchlistWatchingCount = computed(() => this.watchlist.watching().length);

  readonly weekDays = computed<DayTab[]>(() => {
    const now = new Date();
    const currentDay = now.getDay();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - currentDay);
    sunday.setHours(0, 0, 0, 0);

    const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสฯ', 'ศุกร์', 'เสาร์'];
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

    return dayNames.map((name, i) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      const isToday = d.toDateString() === now.toDateString();
      return {
        dayIndex: i,
        dayName: name,
        dateStr: `${d.getDate()} ${months[d.getMonth()]}`,
        isToday,
        timestamp: d.getTime(),
      };
    });
  });

  readonly filteredEntries = computed(() => {
    const list = this.viewMode() === 'watchlist'
      ? this.watchlistEntries()
      : this.allEntries();

    const selected = this.selectedDay();
    if (selected === -1) {
      return list;
    }
    return list.filter(entry => {
      const d = new Date(entry.airingAt);
      return d.getDay() === selected;
    });
  });

  ngOnInit() {
    this.selectedDay.set(new Date().getDay());
    this.loadAllSchedules();
    this.loadTrending();
  }

  setViewMode(mode: CalendarViewMode) {
    this.viewMode.set(mode);
    if (mode === 'watchlist' && this.watchlistEntries().length === 0) {
      this.loadWatchlistSchedule();
    }
  }

  selectDay(dayIndex: number) {
    this.selectedDay.set(dayIndex);
  }

  private loadTrending() {
    this.jikan.getTrendingThisWeek().subscribe({
      next: (list) => {
        this.trendingAnime.set(list);
      }
    });
  }

  private loadAllSchedules() {
    this.loading.set(true);

    const now = new Date();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - now.getDay());
    sunday.setHours(0, 0, 0, 0);
    const startOfWeekSec = Math.floor(sunday.getTime() / 1000);

    const nextSunday = new Date(sunday);
    nextSunday.setDate(sunday.getDate() + 7);
    nextSunday.setHours(23, 59, 59, 999);
    const endOfWeekSec = Math.floor(nextSunday.getTime() / 1000);

    this.jikan.getWeeklyAiringSchedule(startOfWeekSec, endOfWeekSec).subscribe({
      next: (schedules) => {
        const watchingIds = new Set(this.watchlist.watching().map(w => w.mal_id));
        const entries: AiringEntry[] = schedules.map(s => ({
          mal_id: s.mal_id,
          title: s.title,
          nextEpisode: s.episode,
          airingAt: s.airingAt,
          image_url: s.image_url,
          format: s.format,
          score: s.score,
          isInWatchlist: watchingIds.has(s.mal_id),
        }));

        entries.sort((a, b) => a.airingAt - b.airingAt);
        this.allEntries.set(entries);
        this.loading.set(false);

        this.loadWatchlistSchedule();
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  private loadWatchlistSchedule() {
    const watching = this.watchlist.watching();
    if (watching.length === 0) {
      this.watchlistEntries.set([]);
      return;
    }

    const malIds = watching.map(w => w.mal_id);
    this.jikan.getAiringScheduleForIds(malIds).subscribe({
      next: (schedules) => {
        const entries: AiringEntry[] = schedules.map(s => {
          const wl = watching.find(w => w.mal_id === s.mal_id);
          return {
            mal_id: s.mal_id,
            title: wl?.title || s.title,
            nextEpisode: s.nextEpisode,
            airingAt: s.airingAt,
            image_url: wl?.image_url || '',
            episodesWatched: wl?.episodesWatched || 0,
            totalEpisodes: wl?.episodes || null,
            isInWatchlist: true,
          };
        });
        entries.sort((a, b) => a.airingAt - b.airingAt);
        this.watchlistEntries.set(entries);
      }
    });
  }

  addToWatchlist(entry: AiringEntry) {
    this.watchlist.addItem({
      mal_id: entry.mal_id,
      title: entry.title,
      title_english: null,
      image_url: entry.image_url,
      type: entry.format || 'TV',
      episodes: entry.totalEpisodes ?? null,
      duration: null,
      score: entry.score ?? null,
    }, 'watching');

    this.allEntries.update(items =>
      items.map(i => i.mal_id === entry.mal_id ? { ...i, isInWatchlist: true } : i)
    );
  }

  isToday(ts: number): boolean {
    const d = new Date(ts);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }

  isTomorrow(ts: number): boolean {
    const d = new Date(ts);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return d.toDateString() === tomorrow.toDateString();
  }

  formatDate(ts: number): string {
    if (this.isToday(ts)) return 'วันนี้';
    if (this.isTomorrow(ts)) return 'พรุ่งนี้';
    const d = new Date(ts);
    const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
  }

  formatTime(ts: number): string {
    const d = new Date(ts);
    return d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
  }

  getCountdown(ts: number): string {
    const diff = ts - Date.now();
    if (diff <= 0) return '(ออกแล้ว)';
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);
    const remainHours = hours % 24;
    if (days > 0) return `(อีก ${days} วัน ${remainHours} ชม.)`;
    if (hours > 0) return `(อีก ${hours} ชม.)`;
    const mins = Math.floor(diff / 60000);
    return `(อีก ${mins} นาที)`;
  }
}
