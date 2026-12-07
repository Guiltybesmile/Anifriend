import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WatchlistService, WatchlistItem } from '../../core/watchlist.service';

interface Achievement {
  id: string;
  emoji: string;
  title: string;
  description: string;
  condition: (items: WatchlistItem[]) => boolean;
  progress: (items: WatchlistItem[]) => { current: number; target: number };
}

const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_anime',
    emoji: '🌟',
    title: 'ก้าวแรก',
    description: 'เพิ่มอนิเมะเรื่องแรกเข้า Watchlist',
    condition: items => items.length >= 1,
    progress: items => ({ current: Math.min(items.length, 1), target: 1 }),
  },
  {
    id: 'completed_5',
    emoji: '🎖️',
    title: 'นักดูตัวจริง',
    description: 'ดูจบ 5 เรื่อง',
    condition: items => items.filter(i => i.status === 'completed').length >= 5,
    progress: items => ({ current: items.filter(i => i.status === 'completed').length, target: 5 }),
  },
  {
    id: 'completed_10',
    emoji: '🏅',
    title: 'ขาประจำ',
    description: 'ดูจบ 10 เรื่อง',
    condition: items => items.filter(i => i.status === 'completed').length >= 10,
    progress: items => ({ current: items.filter(i => i.status === 'completed').length, target: 10 }),
  },
  {
    id: 'completed_25',
    emoji: '👑',
    title: 'ราชาอนิเมะ',
    description: 'ดูจบ 25 เรื่อง',
    condition: items => items.filter(i => i.status === 'completed').length >= 25,
    progress: items => ({ current: items.filter(i => i.status === 'completed').length, target: 25 }),
  },
  {
    id: 'completed_50',
    emoji: '🐉',
    title: 'ตำนาน',
    description: 'ดูจบ 50 เรื่อง',
    condition: items => items.filter(i => i.status === 'completed').length >= 50,
    progress: items => ({ current: items.filter(i => i.status === 'completed').length, target: 50 }),
  },
  {
    id: 'scored_10',
    emoji: '⭐',
    title: 'นักวิจารณ์',
    description: 'ให้คะแนนส่วนตัว 10 เรื่อง',
    condition: items => items.filter(i => i.personalScore != null).length >= 10,
    progress: items => ({ current: items.filter(i => i.personalScore != null).length, target: 10 }),
  },
  {
    id: 'perfect_score',
    emoji: '💎',
    title: 'มาสเตอร์พีซ',
    description: 'ให้คะแนน 10 เต็ม อย่างน้อย 1 เรื่อง',
    condition: items => items.some(i => i.personalScore === 10),
    progress: items => ({ current: items.filter(i => i.personalScore === 10).length, target: 1 }),
  },
  {
    id: 'note_writer',
    emoji: '📝',
    title: 'นักเขียน',
    description: 'เขียนโน้ต 5 เรื่อง',
    condition: items => items.filter(i => i.notes.trim().length > 0).length >= 5,
    progress: items => ({ current: items.filter(i => i.notes.trim().length > 0).length, target: 5 }),
  },
  {
    id: 'collector_30',
    emoji: '📚',
    title: 'คอลเล็คเตอร์',
    description: 'มี 30 เรื่องใน Watchlist',
    condition: items => items.length >= 30,
    progress: items => ({ current: items.length, target: 30 }),
  },
  {
    id: 'binge_100ep',
    emoji: '🔥',
    title: 'จอมมาราธอน',
    description: 'ดูรวมกัน 100 ตอน',
    condition: items => items.reduce((sum, i) => sum + i.episodesWatched, 0) >= 100,
    progress: items => ({ current: items.reduce((sum, i) => sum + i.episodesWatched, 0), target: 100 }),
  },
  {
    id: 'binge_500ep',
    emoji: '🌋',
    title: 'ตำนานแห่งการบิ้นจ์',
    description: 'ดูรวมกัน 500 ตอน',
    condition: items => items.reduce((sum, i) => sum + i.episodesWatched, 0) >= 500,
    progress: items => ({ current: items.reduce((sum, i) => sum + i.episodesWatched, 0), target: 500 }),
  },
  {
    id: 'plan_to_watch_10',
    emoji: '📋',
    title: 'วางแผนเก่ง',
    description: 'มี 10 เรื่องในรายการ "จะดู"',
    condition: items => items.filter(i => i.status === 'plan_to_watch').length >= 10,
    progress: items => ({ current: items.filter(i => i.status === 'plan_to_watch').length, target: 10 }),
  },
];

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-10 w-full max-w-4xl mx-auto animate-fade-in">

      <!-- Header -->
      <div id="stats-header">
        <h1 class="text-3xl font-bold font-[Outfit] gradient-text">📊 สถิติ & Achievements</h1>
        <p class="text-surface-400 text-sm mt-1">ดูประวัติการดู ความสำเร็จ และสุ่มเรื่องที่จะดู</p>
      </div>

      @if (watchlist.count() === 0) {
        <div class="glass-card p-12 text-center">
          <p class="text-5xl mb-4">📺</p>
          <p class="text-surface-300 text-lg mb-2">ยังไม่มีข้อมูลสถิติ</p>
          <p class="text-surface-500 text-sm mb-4">เพิ่มอนิเมะเข้า Watchlist เพื่อเริ่มสะสม</p>
          <a routerLink="/search" class="btn-primary">🔍 ค้นหาอนิเมะ</a>
        </div>
      } @else {

        <!-- Stats Overview Cards -->
        <section class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" id="stats-cards">

          <div class="glass-card p-5 text-center">
            <p class="text-3xl font-bold gradient-text">{{ totalAnime() }}</p>
            <p class="text-xs text-surface-400 mt-1">เรื่องทั้งหมด</p>
          </div>

          <div class="glass-card p-5 text-center">
            <p class="text-3xl font-bold text-success">{{ completedCount() }}</p>
            <p class="text-xs text-surface-400 mt-1">ดูจบแล้ว</p>
          </div>

          <div class="glass-card p-5 text-center">
            <p class="text-3xl font-bold text-primary-300">{{ watchingCount() }}</p>
            <p class="text-xs text-surface-400 mt-1">กำลังดู</p>
          </div>

          <div class="glass-card p-5 text-center">
            <p class="text-3xl font-bold text-accent-300">{{ planToWatchCount() }}</p>
            <p class="text-xs text-surface-400 mt-1">จะดู</p>
          </div>

          <div class="glass-card p-5 text-center">
            <p class="text-3xl font-bold text-yellow-400">{{ totalEpisodes() }}</p>
            <p class="text-xs text-surface-400 mt-1">ตอนที่ดู</p>
          </div>

          <div class="glass-card p-5 text-center">
            <p class="text-3xl font-bold text-yellow-300">
              {{ averageScore() || '—' }}
            </p>
            <p class="text-xs text-surface-400 mt-1">คะแนนเฉลี่ย</p>
          </div>

          <div class="glass-card p-5 text-center">
            <p class="text-3xl font-bold text-primary-200">{{ estimatedHours() }}</p>
            <p class="text-xs text-surface-400 mt-1">ชั่วโมงดู (ประมาณ)</p>
          </div>

          <div class="glass-card p-5 text-center">
            <p class="text-3xl font-bold text-accent-200">{{ scoredCount() }}</p>
            <p class="text-xs text-surface-400 mt-1">ให้คะแนนแล้ว</p>
          </div>

        </section>

        <!-- Top Genres -->
        @if (topGenres().length > 0) {
          <section class="glass-card p-6" id="top-genres">
            <h2 class="text-xl font-bold text-surface-100 mb-4">🎭 หมวดที่ดูเยอะสุด</h2>
            <div class="space-y-3">
              @for (g of topGenres(); track g.name; let i = $index) {
                <div class="flex items-center gap-3">
                  <span class="text-sm font-medium text-surface-300 w-28 truncate">{{ g.name }}</span>
                  <div class="flex-1 h-3 rounded-full bg-surface-800 overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-700"
                         [style.width.%]="(g.count / topGenres()[0].count) * 100"
                         [class]="i === 0 ? 'bg-gradient-to-r from-primary-500 to-accent-500' :
                                  i === 1 ? 'bg-primary-600' :
                                  i === 2 ? 'bg-primary-700' : 'bg-primary-800'">
                    </div>
                  </div>
                  <span class="text-xs text-surface-400 w-8 text-right">{{ g.count }}</span>
                </div>
              }
            </div>
          </section>
        }

        <!-- Random Picker -->
        <section class="glass-card p-6" id="random-picker">
          <h2 class="text-xl font-bold text-surface-100 mb-2">🎲 สุ่มเรื่องให้ดู</h2>
          <p class="text-sm text-surface-400 mb-4">สุ่มจากรายการ "จะดู" ของคุณ ({{ planToWatchCount() }} เรื่อง)</p>

          @if (planToWatchCount() === 0) {
            <p class="text-sm text-surface-500">ยังไม่มีเรื่องในรายการ "จะดู" — ไปเพิ่มกันเถอะ!</p>
          } @else {
            <button (click)="randomPick()"
                    class="btn-primary mb-4"
                    id="random-pick-btn">
              🎲 สุ่มเรื่องเลย!
            </button>

            @if (randomAnime()) {
              <div class="animate-fade-in mt-4">
                <a [routerLink]="['/anime', randomAnime()!.mal_id]"
                   class="group glass p-4 rounded-xl flex items-center gap-4 hover:border-primary-500/40 transition-all cursor-pointer">
                  <img [src]="randomAnime()!.image_url"
                       [alt]="randomAnime()!.title"
                       loading="lazy"
                       class="w-16 h-24 rounded-lg object-cover flex-shrink-0 group-hover:ring-2 group-hover:ring-primary-500/50 transition-all">
                  <div class="flex-1 min-w-0">
                    <h3 class="text-base font-semibold text-surface-100 group-hover:text-primary-300 transition-colors truncate">
                      {{ randomAnime()!.title }}
                    </h3>
                    <div class="flex items-center gap-2 mt-1 text-xs text-surface-400">
                      @if (randomAnime()!.type) { <span>{{ randomAnime()!.type }}</span> }
                      @if (randomAnime()!.episodes) { <span>· {{ randomAnime()!.episodes }} ตอน</span> }
                      @if (randomAnime()!.score) { <span>· ⭐ {{ randomAnime()!.score }}</span> }
                    </div>
                    <p class="text-xs text-primary-400 mt-2 font-medium">ไปดูเรื่องนี้กันเถอะ! →</p>
                  </div>
                </a>
              </div>
            }
          }
        </section>

        <!-- Achievements -->
        <section id="achievements">
          <div class="flex items-center gap-3 mb-4">
            <h2 class="text-xl font-bold text-surface-100">🏅 Achievements</h2>
            <span class="px-2.5 py-0.5 rounded-full bg-primary-600/20 text-primary-300 text-xs font-semibold">
              {{ unlockedCount() }} / {{ achievementList.length }}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            @for (ach of achievementList; track ach.id) {
              @let isUnlocked = ach.condition(watchlist.items());
              @let prog = ach.progress(watchlist.items());
              <div class="glass-card p-4 transition-all duration-300"
                   [class]="isUnlocked ? 'border-primary-500/30 bg-primary-900/10' : 'opacity-70'"
                   [attr.id]="'ach-' + ach.id">
                <div class="flex items-center gap-3">
                  <span class="text-2xl" [class]="isUnlocked ? '' : 'grayscale opacity-50'">{{ ach.emoji }}</span>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <h3 class="text-sm font-semibold"
                          [class]="isUnlocked ? 'text-primary-300' : 'text-surface-400'">
                        {{ ach.title }}
                      </h3>
                      @if (isUnlocked) {
                        <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-primary-600/30 text-primary-300">✓ ปลดล็อก</span>
                      }
                    </div>
                    <p class="text-xs text-surface-500">{{ ach.description }}</p>
                    <!-- Progress bar -->
                    @if (!isUnlocked) {
                      <div class="flex items-center gap-2 mt-1.5">
                        <div class="flex-1 h-1.5 rounded-full bg-surface-800 overflow-hidden">
                          <div class="h-full rounded-full bg-primary-600 transition-all duration-500"
                               [style.width.%]="Math.min(100, (prog.current / prog.target) * 100)">
                          </div>
                        </div>
                        <span class="text-[10px] text-surface-500">{{ prog.current }}/{{ prog.target }}</span>
                      </div>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        </section>

      }
    </div>
  `
})
export class StatsComponent {
  protected readonly watchlist = inject(WatchlistService);
  protected readonly Math = Math;

  achievementList = ACHIEVEMENTS;

  randomAnime = signal<WatchlistItem | null>(null);

  // ─── Computed Stats ───
  totalAnime = computed(() => this.watchlist.count());
  completedCount = computed(() => this.watchlist.completed().length);
  watchingCount = computed(() => this.watchlist.watching().length);
  planToWatchCount = computed(() => this.watchlist.planToWatch().length);

  totalEpisodes = computed(() =>
    this.watchlist.items().reduce((sum, i) => sum + i.episodesWatched, 0)
  );

  scoredCount = computed(() =>
    this.watchlist.items().filter(i => i.personalScore != null).length
  );

  averageScore = computed(() => {
    const scored = this.watchlist.items().filter(i => i.personalScore != null);
    if (scored.length === 0) return null;
    const avg = scored.reduce((sum, i) => sum + (i.personalScore || 0), 0) / scored.length;
    return avg.toFixed(1);
  });

  estimatedHours = computed(() => {
    const totalMinutes = this.watchlist.items().reduce((sum, item) => {
      const durationMin = this.parseDuration(item.duration);
      return sum + item.episodesWatched * durationMin;
    }, 0);
    return Math.round(totalMinutes / 60);
  });

  topGenres = computed(() => {
    const genreCount = new Map<string, number>();
    for (const item of this.watchlist.items()) {
      // Extract genre info from watchlist title/type - we'll count by type as a proxy
      // Since WatchlistItem doesn't store genres, we'll use a simplified approach
      if (item.type) {
        genreCount.set(item.type, (genreCount.get(item.type) || 0) + 1);
      }
    }
    return Array.from(genreCount.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  });

  unlockedCount = computed(() =>
    ACHIEVEMENTS.filter(a => a.condition(this.watchlist.items())).length
  );

  // ─── Random Picker ───
  randomPick() {
    const planItems = this.watchlist.planToWatch();
    if (planItems.length === 0) return;
    const idx = Math.floor(Math.random() * planItems.length);
    this.randomAnime.set(planItems[idx]);
  }

  private parseDuration(d?: string | null): number {
    if (!d) return 24;
    const hr  = /(\d+)\s*hr/i.exec(d)?.[1];
    const min = /(\d+)\s*min/i.exec(d)?.[1];
    const total = (hr ? +hr * 60 : 0) + (min ? +min : 0);
    return total > 0 ? total : 24;
  }
}
