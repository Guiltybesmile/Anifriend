import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WatchlistService, WatchlistItem, WatchStatus } from '../../core/watchlist.service';
import { AuthService } from '../../core/auth.service';
import { JikanService, AnimeBasic } from '../../core/jikan.service';
import { FALLBACK_TOP_ANIME, FALLBACK_SEASONAL_ANIME } from '../../core/fallback-anime.data';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="space-y-8 w-full animate-fade-in pb-16">

      <!-- Header Section -->
      <div class="glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden" id="watchlist-header">
        <div class="absolute -top-16 -right-16 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-16 -left-16 w-64 h-64 bg-accent-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div class="space-y-2">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-300 text-xs font-semibold">
              <span>📋 รายการรับชมของฉัน</span>
            </div>
            <h1 class="text-3xl sm:text-4xl font-extrabold font-[Outfit] tracking-tight text-white flex items-center gap-3">
              <span class="gradient-text">Watchlist</span>
              <span class="text-lg font-normal text-surface-400">({{ watchlist.count() }} เรื่อง)</span>
            </h1>
            <p class="text-surface-300 text-xs sm:text-sm">
              จัดการอนิเมะที่คุณกำลังติดตาม บันทึกความคืบหน้า และคะแนนรีวิวส่วนตัว
            </p>
          </div>

          <!-- Quick Stats Pills & Actions -->
          <div class="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-900/80 border border-surface-800 text-xs">
              <span class="w-2 h-2 rounded-full bg-primary-400"></span>
              <span class="text-surface-400">กำลังดู:</span>
              <span class="font-bold text-white">{{ watchlist.watching().length }}</span>
            </div>
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-900/80 border border-surface-800 text-xs">
              <span class="w-2 h-2 rounded-full bg-success"></span>
              <span class="text-surface-400">ดูจบ:</span>
              <span class="font-bold text-white">{{ watchlist.completed().length }}</span>
            </div>
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-900/80 border border-surface-800 text-xs">
              <span class="w-2 h-2 rounded-full bg-accent-400"></span>
              <span class="text-surface-400">จะดู:</span>
              <span class="font-bold text-white">{{ watchlist.planToWatch().length }}</span>
            </div>

            <div class="flex items-center gap-2 ml-auto sm:ml-2">
              <button (click)="exportWatchlist()" class="btn-ghost text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5" id="export-btn" title="ส่งออกเป็นไฟล์ JSON">
                <span>📤</span>
                <span class="hidden sm:inline">Export</span>
              </button>
              <label class="btn-ghost text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer" id="import-btn" title="นำเข้าจากไฟล์ JSON">
                <span>📥</span>
                <span class="hidden sm:inline">Import</span>
                <input type="file" accept=".json" (change)="importWatchlist($event)" class="hidden">
              </label>
            </div>
          </div>
        </div>

        <!-- Cloud Sync Bar -->
        <div class="mt-6 pt-4 border-t border-surface-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-2.5 text-surface-300">
            <span class="text-base flex-shrink-0">☁️</span>
            @if (auth.isLoggedIn()) {
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-medium text-emerald-400">ซิงค์กับบัญชี Google:</span>
                <span class="text-surface-100 font-mono bg-surface-900/90 px-2 py-0.5 rounded-md border border-surface-700/60 text-[11px]">
                  {{ auth.userProfile()?.email }}
                </span>
                <span class="text-[10px] text-surface-400 flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full" [class]="watchlist.isSyncing() ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'"></span>
                  {{ watchlist.isSyncing() ? 'กำลังซิงค์...' : 'ข้อมูลอัปเดตเรียลไทม์' }}
                </span>
              </div>
            } @else {
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-surface-400">โหมดผู้มาเยือน (Guest) · ข้อมูลอยู่ในเครื่องนี้</span>
                <span class="text-surface-500 hidden sm:inline">— เข้าสู่ระบบเพื่อซิงค์ข้อมูลข้ามอุปกรณ์</span>
              </div>
            }
          </div>

          @if (!auth.isLoggedIn()) {
            <button (click)="login()"
                    class="group relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white
                           bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500
                           shadow-md shadow-primary-600/20 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                    id="watchlist-cloud-login-btn">
              <span>🔑 เข้าสู่ระบบด้วย Google</span>
            </button>
          }
        </div>
      </div>

      <!-- Import/Export Feedback Toast -->
      @if (statusMessage()) {
        <div class="glass-card p-3 rounded-2xl text-sm animate-fade-in flex items-center gap-2"
             [class]="statusSuccess() ? 'border-success/30 text-success' : 'border-error/30 text-error'">
          <span>{{ statusSuccess() ? '✓' : '✕' }}</span>
          <span>{{ statusMessage() }}</span>
        </div>
      }

      <!-- Tab Filters -->
      <div class="flex items-center justify-between gap-3 overflow-x-auto pb-1" id="watchlist-tabs">
        <div class="flex gap-2">
          @for (tab of tabs; track tab.key) {
            <button (click)="activeTab.set(tab.key)"
                    class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer"
                    [class]="activeTab() === tab.key
                      ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-md shadow-primary-500/25'
                      : 'bg-surface-900/80 text-surface-300 hover:bg-surface-800 hover:text-white border border-surface-800'"
                    [attr.id]="'tab-' + tab.key">
              <span>{{ tab.emoji }}</span>
              <span>{{ tab.label }}</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] font-bold"
                    [class]="activeTab() === tab.key ? 'bg-white/20 text-white' : 'bg-surface-800 text-surface-400'">
                {{ tab.count() }}
              </span>
            </button>
          }
        </div>
      </div>

      <!-- Watchlist Content Grid -->
      @if (filteredItems().length > 0) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          @for (item of filteredItems(); track item.mal_id) {
            <div class="glass-card p-4 rounded-2xl hover:border-primary-500/40 hover:shadow-xl hover:shadow-primary-500/5 transition-all duration-300 flex flex-col justify-between"
                 [attr.id]="'wl-item-' + item.mal_id">
              <div class="flex gap-3.5 sm:gap-4">
                <!-- Poster Image -->
                <a [routerLink]="['/anime', item.mal_id]" class="flex-shrink-0 group relative overflow-hidden rounded-xl">
                  <img [src]="item.image_url"
                       [alt]="item.title"
                       loading="lazy"
                       referrerpolicy="no-referrer"
                       class="w-20 h-28 sm:w-24 sm:h-32 object-cover rounded-xl group-hover:scale-105 transition-transform duration-300 bg-surface-800 shadow-md">
                  <div class="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </a>

                <!-- Details & Status -->
                <div class="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div class="flex items-start justify-between gap-2">
                      <a [routerLink]="['/anime', item.mal_id]"
                         class="text-sm sm:text-base font-bold text-surface-100 hover:text-primary-300 transition-colors line-clamp-1 leading-snug"
                         [title]="item.title">
                        {{ item.title }}
                      </a>

                      <!-- Status Dropdown Pill -->
                      <select [ngModel]="item.status"
                              (ngModelChange)="changeStatus(item.mal_id, $event)"
                              class="text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-lg border outline-none cursor-pointer transition-colors"
                              [class]="item.status === 'watching' ? 'bg-primary-950/60 border-primary-500/50 text-primary-300'
                                     : item.status === 'completed' ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                                     : 'bg-accent-950/60 border-accent-500/50 text-accent-300'">
                        <option value="watching">▶️ ดูอยู่</option>
                        <option value="completed">✅ ดูจบแล้ว</option>
                        <option value="plan_to_watch">📝 จะดู</option>
                      </select>
                    </div>

                    <div class="flex items-center gap-2 text-[11px] text-surface-400 mt-1">
                      @if (item.type) { <span class="px-1.5 py-0.2 bg-surface-800 rounded text-surface-300">{{ item.type }}</span> }
                      @if (item.episodes) { <span>{{ item.episodes }} ตอน</span> }
                      @if (item.score) { <span class="text-amber-400 font-semibold">★ {{ item.score }}</span> }
                    </div>
                  </div>

                  <!-- Episode Progress Controls -->
                  <div class="mt-3 pt-2.5 border-t border-surface-800/80">
                    <div class="flex items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-1.5">
                        <span class="text-surface-400 text-[11px]">ตอน:</span>
                        <div class="flex items-center bg-surface-900 border border-surface-700/60 rounded-lg p-0.5 shadow-inner">
                          <button (click)="decrementEp(item)"
                                  class="w-6 h-6 rounded-md bg-surface-800 hover:bg-surface-700 text-surface-300 hover:text-white transition-all flex items-center justify-center text-xs cursor-pointer"
                                  [disabled]="item.episodesWatched <= 0"
                                  title="ลบ 1 ตอน">
                            −
                          </button>
                          <span class="w-8 text-center font-bold text-surface-100 text-xs">
                            {{ item.episodesWatched }}
                          </span>
                          <button (click)="markEpisode(item)"
                                  class="w-6 h-6 rounded-md bg-primary-600/40 hover:bg-primary-600 text-primary-200 hover:text-white transition-all flex items-center justify-center text-xs cursor-pointer"
                                  [attr.id]="'mark-ep-' + item.mal_id"
                                  title="เพิ่ม 1 ตอน">
                            +
                          </button>
                        </div>
                        @if (item.episodes) {
                          <span class="text-surface-500 text-[11px]">/ {{ item.episodes }}</span>
                        }
                      </div>

                      @if (item.status === 'watching') {
                        <button (click)="markEpisode(item)"
                                class="px-2.5 py-1 rounded-lg bg-primary-600/20 hover:bg-primary-600/40 text-primary-300 hover:text-primary-200 border border-primary-500/30 text-[11px] font-semibold transition-all cursor-pointer"
                                [attr.id]="'complete-ep-' + item.mal_id">
                          ✅ ดูจบตอนนี้
                        </button>
                      }
                    </div>

                    <!-- Progress bar -->
                    @if (item.episodes) {
                      <div class="w-full h-1.5 rounded-full bg-surface-800 overflow-hidden mt-2">
                        <div class="h-full rounded-full transition-all duration-500"
                             [class]="item.episodesWatched >= item.episodes ? 'bg-emerald-400' : 'bg-primary-500'"
                             [style.width.%]="(item.episodesWatched / item.episodes) * 100">
                        </div>
                      </div>
                    }
                  </div>
                </div>
              </div>

              <!-- Item Footer (Score, Notes, Remove) -->
              <div class="mt-3 pt-2.5 border-t border-surface-800/80 flex items-center justify-between gap-3 text-xs">
                <div class="flex items-center gap-2">
                  <span class="text-surface-400 text-[11px]">คะแนนฉัน:</span>
                  <select [ngModel]="item.personalScore || ''"
                          (ngModelChange)="updateScore(item.mal_id, $event)"
                          class="bg-surface-900 border border-surface-700/80 rounded-md px-2 py-0.5 text-xs text-amber-300 focus:outline-none focus:border-primary-500">
                    <option value="">-- ยังไม่ให้ --</option>
                    @for (s of scoreOptions; track s) {
                      <option [value]="s">★ {{ s }}/10</option>
                    }
                  </select>
                </div>

                <div class="flex items-center gap-2 ml-auto">
                  <button (click)="toggleNotes(item.mal_id)"
                          class="px-2 py-1 rounded-md text-surface-400 hover:text-primary-300 hover:bg-surface-800 text-[11px] transition-colors cursor-pointer">
                    {{ editingNotes() === item.mal_id ? '💾 บันทึก' : (item.notes ? '📝 แก้ไขโน้ต' : '+ โน้ต') }}
                  </button>
                  <button (click)="removeItem(item.mal_id)"
                          class="px-2 py-1 rounded-md text-surface-500 hover:text-error hover:bg-error/10 text-[11px] transition-colors cursor-pointer"
                          title="ลบออกจาก Watchlist">
                    🗑️ ลบ
                  </button>
                </div>
              </div>

              <!-- Expandable Notes Area -->
              @if (editingNotes() === item.mal_id) {
                <div class="mt-2.5 pt-2 border-t border-surface-800/60 animate-fade-in">
                  <textarea [ngModel]="item.notes"
                            (ngModelChange)="updateNotes(item.mal_id, $event)"
                            rows="2"
                            placeholder="พิมพ์ความคิดเห็นหรือความรู้สึกเกี่ยวกับเรื่องนี้..."
                            class="w-full bg-surface-900/90 border border-surface-700 rounded-xl px-3 py-2 text-xs text-surface-100 placeholder:text-surface-500 focus:outline-none focus:border-primary-500 resize-none">
                  </textarea>
                </div>
              }
            </div>
          }
        </div>
      } @else {
        <!-- Empty State (Centered & Beautiful) -->
        <div class="glass-card p-10 sm:p-14 text-center rounded-3xl relative overflow-hidden border border-surface-800">
          <div class="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-primary-600/30 via-accent-500/20 to-neon-blue/30 flex items-center justify-center text-4xl shadow-inner mb-4">
            {{ activeTab() === 'all' ? '📺' : activeTab() === 'watching' ? '▶️' : activeTab() === 'completed' ? '✅' : '📝' }}
          </div>
          <h3 class="text-xl sm:text-2xl font-bold font-[Outfit] text-surface-100 mb-2">
            {{ activeTab() === 'all' ? 'Watchlist ของคุณยังว่างอยู่' : 'ไม่มีอนิเมะในหมวดนี้' }}
          </h3>
          <p class="text-surface-400 text-sm max-w-md mx-auto mb-6">
            {{ activeTab() === 'all'
               ? 'เลือกอนิเมะแนะนำด้านล่าง หรือใช้ช่องค้นหาด้านบน เพื่อเพิ่มอนิเมะเรื่องโปรดเข้า Watchlist ได้ทันที!'
               : 'คุณสามารถเปลี่ยนสถานะอนิเมะเรื่องอื่นมาไว้ที่หมวดนี้ หรือเพิ่มเรื่องใหม่ได้เลย' }}
          </p>
          <a routerLink="/" class="btn-primary inline-flex items-center gap-2 text-sm px-6 py-2.5 rounded-full" id="go-discover-btn">
            <span>🌸 สำรวจอนิเมะซีซั่นนี้</span>
          </a>
        </div>
      }

      <!-- ═══════════════════════════════════════════════
           Recommended Anime Section (Quick Add to Watchlist)
           ═══════════════════════════════════════════════ -->
      <section class="space-y-4 pt-4 border-t border-surface-800/80" id="watchlist-recommendations">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-400 mb-1">
              <span>✨ เมะยอดฮิตแนะนำ</span>
            </div>
            <h2 class="text-xl sm:text-2xl font-bold font-[Outfit] text-surface-100 flex items-center gap-2">
              🔥 เพิ่มเข้า Watchlist ได้ทันที
            </h2>
            <p class="text-xs text-surface-400">อนิเมะยอดนิยมและซีซั่นปัจจุบันที่ผู้ชมชื่นชอบ กดปุ่มบวกเพื่อเริ่มติดตามได้เลย</p>
          </div>

          <a routerLink="/rankings" class="text-xs text-primary-400 hover:text-primary-300 font-semibold flex items-center gap-1">
            ดูอันดับทั้งหมด »
          </a>
        </div>

        <!-- Recommendations Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-3.5 sm:gap-4">
          @for (anime of recommendedAnime(); track anime.mal_id) {
            <div class="glass-card rounded-2xl overflow-hidden hover:border-primary-500/50 hover:shadow-xl hover:shadow-primary-500/10 transition-all duration-300 flex flex-col justify-between group">
              <!-- Poster -->
              <a [routerLink]="['/anime', anime.mal_id]" class="relative aspect-[3/4] overflow-hidden block bg-surface-900">
                <img [src]="anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url"
                     [alt]="anime.title"
                     loading="lazy"
                     referrerpolicy="no-referrer"
                     class="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500">
                <div class="absolute inset-0 bg-gradient-to-t from-surface-950 via-transparent to-transparent opacity-75"></div>

                @if (anime.score) {
                  <span class="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-surface-950/80 backdrop-blur-sm border border-surface-700/60 text-amber-400 text-[10px] font-bold flex items-center gap-1">
                    ★ {{ anime.score }}
                  </span>
                }

                @if (anime.type) {
                  <span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-surface-900/80 backdrop-blur-sm text-[10px] text-surface-300 font-medium">
                    {{ anime.type }}
                  </span>
                }
              </a>

              <!-- Info & Quick Add Action -->
              <div class="p-3 flex-1 flex flex-col justify-between space-y-2">
                <a [routerLink]="['/anime', anime.mal_id]"
                   class="text-xs font-semibold text-surface-200 group-hover:text-primary-300 transition-colors line-clamp-2 leading-snug h-8"
                   [title]="anime.title">
                  {{ anime.title }}
                </a>

                <div>
                  @if (watchlist.isInWatchlist(anime.mal_id)) {
                    <div class="w-full py-1.5 rounded-xl bg-surface-800/80 border border-surface-700/60 text-[11px] font-semibold text-emerald-400 flex items-center justify-center gap-1">
                      <span>✓ อยู่ในคลังแล้ว</span>
                    </div>
                  } @else {
                    <button (click)="quickAdd(anime)"
                            class="w-full py-1.5 rounded-xl bg-primary-600/30 hover:bg-primary-600 border border-primary-500/40 hover:border-primary-500 text-[11px] font-bold text-primary-200 hover:text-white transition-all duration-200 flex items-center justify-center gap-1 shadow-sm cursor-pointer active:scale-95">
                      <span>+ เพิ่มใน Watchlist</span>
                    </button>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      </section>

    </div>
  `,
  styles: [`
    .line-clamp-1 {
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class WatchlistComponent implements OnInit {
  protected watchlist = inject(WatchlistService);
  protected auth = inject(AuthService);
  private jikan = inject(JikanService);

  activeTab = signal<'all' | WatchStatus>('all');
  editingNotes = signal<number | null>(null);
  statusMessage = signal('');
  statusSuccess = signal(true);

  readonly recommendedAnime = signal<AnimeBasic[]>([]);

  scoreOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  tabs = [
    { key: 'all' as const, label: 'ทั้งหมด', emoji: '📋', count: this.watchlist.count },
    { key: 'watching' as const, label: 'กำลังดู', emoji: '▶️', count: computed(() => this.watchlist.watching().length) },
    { key: 'completed' as const, label: 'ดูจบแล้ว', emoji: '✅', count: computed(() => this.watchlist.completed().length) },
    { key: 'plan_to_watch' as const, label: 'จะดู', emoji: '📝', count: computed(() => this.watchlist.planToWatch().length) },
  ];

  filteredItems = computed(() => {
    const tab = this.activeTab();
    if (tab === 'all') return this.watchlist.items();
    return this.watchlist.items().filter(i => i.status === tab);
  });

  ngOnInit() {
    this.loadRecommendations();
  }

  private loadRecommendations() {
    // Combine seasonal and top anime for a rich 16-item recommendation shelf
    const pool = [...FALLBACK_SEASONAL_ANIME, ...FALLBACK_TOP_ANIME];
    const unique = pool.filter((v, idx, arr) => arr.findIndex(t => t.mal_id === v.mal_id) === idx);
    this.recommendedAnime.set(unique.slice(0, 16));

    // Try live API for freshness
    this.jikan.getSeasonNow(1).subscribe({
      next: res => {
        if (res?.data && res.data.length > 0) {
          this.recommendedAnime.set(res.data.slice(0, 16));
        }
      },
      error: () => {
        // Keep fallback pool
      }
    });
  }

  quickAdd(anime: AnimeBasic) {
    this.watchlist.addItem({
      mal_id: anime.mal_id,
      title: anime.title,
      title_english: anime.title_english || null,
      image_url: anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url || '',
      type: anime.type || null,
      episodes: anime.episodes || null,
      duration: anime.duration || null,
      score: anime.score || null,
    }, 'plan_to_watch');

    this.showStatus(`✨ เพิ่ม "${anime.title}" ใน Watchlist แล้ว!`, true);
  }

  changeStatus(malId: number, status: WatchStatus) {
    this.watchlist.updateStatus(malId, status);
  }

  async login() {
    try {
      await this.auth.loginWithGoogle();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') return;
      if (err.code === 'auth/unauthorized-domain') {
        alert(
          '🔒 การล็อกอิน Google ผ่านลิงก์ออนไลน์แชร์นี้ (Cloudflare):\n\n' +
          '• เพื่อนของคุณสามารถเข้าใช้งานเว็บ ดูอนิเมะ สุ่มวงล้อ และจัด Watchlist ได้ทันทีโดยไม่ต้องเข้าสู่ระบบครับ!\n\n' +
          '• หากต้องการให้ล็อกอิน Google ผ่านลิงก์แชร์ได้ ให้เจ้าของโปรเจกต์เข้าไปที่ Firebase Console > Authentication > Settings > Authorized domains แล้วกดเพิ่ม "trycloudflare.com"'
        );
      } else {
        alert('เข้าสู่ระบบไม่สำเร็จ: ' + (err.message || err));
      }
    }
  }

  markEpisode(item: WatchlistItem) {
    this.watchlist.markEpisodeWatched(item.mal_id);
  }

  decrementEp(item: WatchlistItem) {
    if (item.episodesWatched > 0) {
      this.watchlist.updateEpisodesWatched(item.mal_id, item.episodesWatched - 1);
    }
  }

  updateScore(malId: number, value: string) {
    const score = value ? Number(value) : null;
    this.watchlist.updatePersonalScore(malId, score);
  }

  updateNotes(malId: number, notes: string) {
    this.watchlist.updateNotes(malId, notes);
  }

  toggleNotes(malId: number) {
    this.editingNotes.set(this.editingNotes() === malId ? null : malId);
  }

  removeItem(malId: number) {
    this.watchlist.removeItem(malId);
  }

  exportWatchlist() {
    const json = this.watchlist.exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anifriend-watchlist-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    this.showStatus('📤 Export สำเร็จ!', true);
  }

  importWatchlist(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = this.watchlist.importJSON(reader.result as string);
      if (result.success) {
        this.showStatus(`📥 Import สำเร็จ! นำเข้า ${result.count} รายการ`, true);
      } else {
        this.showStatus(`❌ Import ไม่สำเร็จ: ${result.error}`, false);
      }
    };
    reader.readAsText(file);
  }

  private showStatus(msg: string, success: boolean) {
    this.statusMessage.set(msg);
    this.statusSuccess.set(success);
    setTimeout(() => this.statusMessage.set(''), 4000);
  }
}

