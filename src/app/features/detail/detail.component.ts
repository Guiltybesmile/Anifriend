import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { JikanService, AnimeBasic, AnimeCharacter, StreamingLink } from '../../core/jikan.service';
import { WatchlistService, WatchStatus } from '../../core/watchlist.service';
import { SkeletonComponent } from '../../shared/skeleton/skeleton.component';
import { USE_LOGOS, fallbackPlatform } from '../../config/platforms.config';
import { SEARCH_LINKS, JUSTWATCH_LINK } from '../../config/search-links.config';
import { FALLBACK_TOP_ANIME } from '../../core/fallback-anime.data';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, SkeletonComponent],
  template: `
    @if (loading()) {
      <app-skeleton type="detail" />
    } @else if (error()) {
      <div class="glass-card p-12 text-center max-w-md mx-auto">
        <p class="text-4xl mb-3">⚠️</p>
        <p class="text-surface-300 mb-2">ไม่สามารถโหลดข้อมูลได้</p>
        <p class="text-surface-500 text-sm mb-4">ลองใหม่อีกครั้งในอีกสักครู่</p>
        <button (click)="retry()" class="btn-primary" id="retry-detail-btn">🔄 ลองอีกครั้ง</button>
      </div>
    } @else if (anime()) {
      <div class="animate-fade-in space-y-8" id="detail-container">

        <!-- Back button -->
        <button (click)="goBack()" class="btn-ghost text-sm" id="back-btn">
          ← กลับ
        </button>

        <!-- Main Info -->
        <div class="flex flex-col lg:flex-row gap-8">
          <!-- Poster -->
          <div class="flex-shrink-0 w-full lg:w-72">
            <div class="relative rounded-2xl overflow-hidden shadow-2xl gradient-border">
              <img [src]="anime()!.images?.webp?.large_image_url || anime()!.images?.jpg?.large_image_url"
                   [alt]="anime()!.title"
                   class="w-full object-cover"
                   id="detail-poster">
              @if (anime()!.airing) {
                <div class="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full
                           bg-success/90 text-white text-sm font-medium backdrop-blur-sm">
                  <span class="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                  กำลังฉาย
                </div>
              }
            </div>

            <!-- Action Buttons -->
            <div class="mt-4 space-y-2">
              @if (!watchlist.isInWatchlist(anime()!.mal_id)) {
                <button (click)="addToWatchlist('plan_to_watch')"
                        class="btn-primary w-full justify-center text-base py-3" id="add-watchlist-btn">
                  📋 เพิ่มเข้า Watchlist
                </button>
              } @else {
                <div class="glass-card p-3 space-y-2">
                  <p class="text-xs text-surface-400 text-center">อยู่ใน Watchlist แล้ว</p>
                  <div class="flex gap-2">
                    <button (click)="updateWatchStatus('watching')"
                            class="flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all"
                            [class]="watchlist.getStatus(anime()!.mal_id) === 'watching'
                              ? 'bg-primary-600 text-white' : 'bg-surface-800 text-surface-400 hover:bg-surface-700'"
                            id="status-watching-btn">
                      ▶️ ดูอยู่
                    </button>
                    <button (click)="updateWatchStatus('completed')"
                            class="flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all"
                            [class]="watchlist.getStatus(anime()!.mal_id) === 'completed'
                              ? 'bg-success text-white' : 'bg-surface-800 text-surface-400 hover:bg-surface-700'"
                            id="status-completed-btn">
                      ✅ ดูจบ
                    </button>
                    <button (click)="updateWatchStatus('plan_to_watch')"
                            class="flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-all"
                            [class]="watchlist.getStatus(anime()!.mal_id) === 'plan_to_watch'
                              ? 'bg-accent-600 text-white' : 'bg-surface-800 text-surface-400 hover:bg-surface-700'"
                            id="status-plan-btn">
                      📝 จะดู
                    </button>
                  </div>
                  <button (click)="removeFromWatchlist()"
                          class="w-full text-xs text-surface-500 hover:text-error transition-colors py-1"
                          id="remove-watchlist-btn">
                    ลบออกจาก Watchlist
                  </button>
                </div>
              }

              <a [href]="anime()!.url" target="_blank" rel="noopener"
                 class="btn-ghost w-full justify-center text-sm" id="mal-link">
                🔗 ดูบน MyAnimeList
              </a>
            </div>
          </div>

          <!-- Details -->
          <div class="flex-1 min-w-0 space-y-6">
            <!-- Title -->
            <div>
              <h1 class="text-3xl md:text-4xl font-bold font-[Outfit] text-surface-100 leading-tight"
                  id="detail-title">
                {{ anime()!.title }}
              </h1>
              @if (anime()!.title_english && anime()!.title_english !== anime()!.title) {
                <p class="text-lg text-surface-400 mt-1">{{ anime()!.title_english }}</p>
              }
              @if (anime()!.title_japanese) {
                <p class="text-sm text-surface-500 mt-1">{{ anime()!.title_japanese }}</p>
              }
            </div>

            <!-- Score & Stats -->
            <div class="flex flex-wrap gap-4">
              @if (anime()!.score) {
                <div class="glass-card px-5 py-3 flex items-center gap-2" id="score-badge">
                  <span class="text-2xl">⭐</span>
                  <div>
                    <p class="text-2xl font-bold text-yellow-400">{{ anime()!.score | number:'1.1-2' }}</p>
                    <p class="text-xs text-surface-500">{{ anime()!.scored_by | number }} คนให้คะแนน</p>
                  </div>
                </div>
              }
              @if (anime()!.rank) {
                <div class="glass-card px-5 py-3 text-center">
                  <p class="text-2xl font-bold text-primary-400">#{{ anime()!.rank }}</p>
                  <p class="text-xs text-surface-500">อันดับ</p>
                </div>
              }
              @if (anime()!.popularity) {
                <div class="glass-card px-5 py-3 text-center">
                  <p class="text-2xl font-bold text-accent-400">#{{ anime()!.popularity }}</p>
                  <p class="text-xs text-surface-500">ความนิยม</p>
                </div>
              }
            </div>

            <!-- Tags -->
            <div class="flex flex-wrap gap-2">
              @if (anime()!.type) {
                <span class="px-3 py-1 rounded-full text-xs font-medium bg-primary-900/60 text-primary-300
                             border border-primary-700/40">
                  {{ anime()!.type }}
                </span>
              }
              @if (anime()!.episodes) {
                <span class="px-3 py-1 rounded-full text-xs font-medium bg-surface-800 text-surface-300
                             border border-surface-700/40">
                  {{ anime()!.episodes }} ตอน
                </span>
              }
              @if (anime()!.duration) {
                <span class="px-3 py-1 rounded-full text-xs font-medium bg-surface-800 text-surface-300
                             border border-surface-700/40">
                  {{ anime()!.duration }}
                </span>
              }
              @if (anime()!.status) {
                <span class="px-3 py-1 rounded-full text-xs font-medium"
                      [class]="anime()!.airing
                        ? 'bg-success/20 text-success border border-success/30'
                        : 'bg-surface-800 text-surface-300 border border-surface-700/40'">
                  {{ anime()!.status }}
                </span>
              }
              @if (anime()!.rating) {
                <span class="px-3 py-1 rounded-full text-xs font-medium bg-surface-800 text-surface-400
                             border border-surface-700/40">
                  {{ anime()!.rating }}
                </span>
              }
            </div>

            <!-- Genres -->
            @if (anime()!.genres?.length) {
              <div class="flex flex-wrap gap-2">
                @for (genre of anime()!.genres; track genre.mal_id) {
                  <span class="px-3 py-1 rounded-full text-xs font-medium bg-accent-900/40 text-accent-300
                               border border-accent-700/30 hover:bg-accent-800/50 transition-colors cursor-default">
                    {{ genre.name }}
                  </span>
                }
              </div>
            }

            <!-- Studios & Season -->
            <div class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              @if (anime()!.studios?.length) {
                <div>
                  <span class="text-surface-500">สตูดิโอ:</span>
                  <span class="text-surface-200 ml-1">
                    {{ anime()!.studios.map(s => s.name).join(', ') }}
                  </span>
                </div>
              }
              @if (anime()!.season && anime()!.year) {
                <div>
                  <span class="text-surface-500">ซีซั่น:</span>
                  <span class="text-surface-200 ml-1 capitalize">{{ anime()!.season }} {{ anime()!.year }}</span>
                </div>
              }
            </div>

            <!-- Synopsis -->
            @if (anime()!.synopsis) {
              <div id="synopsis-section">
                <h2 class="text-lg font-semibold text-surface-100 mb-2">📖 เรื่องย่อ</h2>
                <p class="text-surface-300 leading-relaxed text-sm whitespace-pre-line">
                  {{ showFullSynopsis() ? anime()!.synopsis : (anime()!.synopsis!.slice(0, 400) + (anime()!.synopsis!.length > 400 ? '...' : '')) }}
                </p>
                @if (anime()!.synopsis!.length > 400) {
                  <button (click)="showFullSynopsis.set(!showFullSynopsis())"
                          class="text-primary-400 text-sm mt-2 hover:text-primary-300 transition-colors"
                          id="toggle-synopsis-btn">
                    {{ showFullSynopsis() ? 'ย่อ ▲' : 'อ่านเพิ่ม ▼' }}
                  </button>
                }
              </div>
            }
          </div>
        </div>

        <!-- Trailer -->
        @if (anime()!.trailer?.youtube_id) {
          <section class="space-y-3" id="trailer-section">
            <div class="flex items-center justify-between">
              <h2 class="text-xl font-bold font-[Outfit] text-surface-100">🎬 ตัวอย่าง</h2>
              <a [href]="anime()!.trailer?.url || 'https://www.youtube.com/watch?v=' + anime()!.trailer?.youtube_id"
                 target="_blank" rel="noopener"
                 class="btn-ghost text-xs inline-flex items-center gap-1.5 py-1 px-3 text-primary-300 hover:text-white"
                 id="watch-on-youtube-btn">
                <span>▶️ ดูบน YouTube โดยตรง</span>
                <span>↗</span>
              </a>
            </div>
            <div class="aspect-video rounded-2xl overflow-hidden glass-card">
              <iframe [src]="trailerUrl()"
                      class="w-full h-full"
                      frameborder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowfullscreen
                      loading="lazy"
                      referrerpolicy="strict-origin-when-cross-origin"
                      title="Anime Trailer">
              </iframe>
            </div>
          </section>
        }

        <!-- Where to Watch (3 Layers) -->
        <section class="space-y-6" id="where-to-watch-section">
          <h2 class="text-xl font-bold font-[Outfit] text-surface-100">📡 ช่องทางรับชม</h2>

          <!-- Layer 1: Confirmed from MAL -->
          <div class="glass-card p-5 space-y-3" id="streaming-confirmed">
            <div class="flex items-center gap-2 mb-3">
              <span class="text-lg">✅</span>
              <h3 class="font-semibold text-surface-100">ยืนยันจาก MyAnimeList</h3>
            </div>
            @if (streamingLoading()) {
              <div class="flex gap-2">
                <div class="skeleton h-10 w-32 rounded-lg"></div>
                <div class="skeleton h-10 w-32 rounded-lg"></div>
              </div>
            } @else if (streamingLinks().length > 0) {
              <div class="flex flex-wrap gap-2">
                @for (link of streamingLinks(); track link.name) {
                  <a [href]="link.url" target="_blank" rel="noopener"
                     class="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-white
                            hover:brightness-110 transition-all duration-200"
                     [style.borderColor]="getPlatformMeta(link.name).color"
                     [style.backgroundColor]="getPlatformMeta(link.name).color + '22'">
                    @if (useLogo && getPlatformMeta(link.name).icon) {
                      <img [src]="getPlatformMeta(link.name).icon!" [alt]="link.name"
                           class="h-5 w-5 rounded-sm" loading="lazy">
                    }
                    <span>{{ getPlatformMeta(link.name).label }}</span>
                  </a>
                }
              </div>
            } @else {
              <p class="text-surface-500 text-sm">ไม่พบข้อมูลจาก MyAnimeList สำหรับเรื่องนี้</p>
            }
          </div>

          <!-- Layer 2: Search on Thai platforms -->
          <div class="glass-card p-5 space-y-3" id="streaming-search">
            <div class="flex items-center gap-2 mb-3">
              <span class="text-lg">🔎</span>
              <h3 class="font-semibold text-surface-100">ลองค้นหาบนแพลตฟอร์มไทย</h3>
            </div>
            <div class="flex flex-wrap gap-2">
              @for (platform of searchLinks; track platform.name) {
                <a [href]="platform.url(anime()!.title)"
                   target="_blank" rel="noopener"
                   class="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-white
                          hover:brightness-110 transition-all duration-200"
                   [style.borderColor]="platform.color"
                   [style.backgroundColor]="platform.color + '22'">
                  @if (useLogo && platform.icon) {
                    <img [src]="platform.icon" [alt]="platform.name"
                         class="h-5 w-5 rounded-sm" loading="lazy">
                  }
                  <span>{{ platform.name }}</span>
                  <span class="text-xs opacity-60">↗</span>
                </a>
              }
            </div>
          </div>

          <!-- Layer 3: JustWatch -->
          <div id="streaming-justwatch">
            <a [href]="justWatchUrl()"
               target="_blank" rel="noopener"
               class="inline-flex items-center gap-2 rounded-lg border border-yellow-500/30 px-4 py-3
                      text-sm text-white hover:brightness-110 transition-all duration-200
                      bg-yellow-500/10">
              <img src="https://www.google.com/s2/favicons?domain=justwatch.com&sz=64"
                   alt="JustWatch" class="h-5 w-5 rounded-sm" loading="lazy">
              <span>🔎 ค้นหาบน JustWatch</span>
              <span class="text-xs opacity-60">↗</span>
            </a>
          </div>
        </section>

        <!-- Characters -->
        @if (characters().length > 0) {
          <section class="space-y-4" id="characters-section">
            <h2 class="text-xl font-bold font-[Outfit] text-surface-100">👥 ตัวละคร</h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              @for (char of characters().slice(0, showAllChars() ? 30 : 12); track char.character.mal_id) {
                <div class="glass-card p-3 text-center group hover:border-primary-500/30 transition-all">
                  <img [src]="char.character.images?.webp?.image_url || char.character.images?.jpg?.image_url"
                       [alt]="char.character.name"
                       loading="lazy"
                       class="w-16 h-16 rounded-full mx-auto mb-2 object-cover
                              ring-2 ring-surface-700 group-hover:ring-primary-500/50 transition-all">
                  <p class="text-xs font-medium text-surface-200 line-clamp-1">{{ char.character.name }}</p>
                  <p class="text-[10px] text-surface-500 mt-0.5">{{ char.role }}</p>
                  @if (char.voice_actors?.length) {
                    <p class="text-[10px] text-primary-400 mt-1 line-clamp-1">
                      🎙 {{ getJapaneseVA(char) }}
                    </p>
                  }
                </div>
              }
            </div>
            @if (characters().length > 12) {
              <button (click)="showAllChars.set(!showAllChars())"
                      class="btn-ghost text-sm mx-auto block"
                      id="toggle-chars-btn">
                {{ showAllChars() ? 'แสดงน้อยลง ▲' : 'ดูทั้งหมด ▼ (' + characters().length + ' ตัวละคร)' }}
              </button>
            }
          </section>
        }

      </div>
    }
  `,
  styles: [`
    .line-clamp-1 {
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class DetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private jikan = inject(JikanService);
  private sanitizer = inject(DomSanitizer);
  protected watchlist = inject(WatchlistService);

  anime = signal<AnimeBasic | null>(null);
  characters = signal<AnimeCharacter[]>([]);
  streamingLinks = signal<StreamingLink[]>([]);
  loading = signal(true);
  error = signal(false);
  streamingLoading = signal(true);
  showFullSynopsis = signal(false);
  showAllChars = signal(false);

  useLogo = USE_LOGOS;
  searchLinks = SEARCH_LINKS;

  private animeId = 0;

  ngOnInit() {
    this.animeId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadAnime();
  }

  loadAnime() {
    this.loading.set(true);
    this.error.set(false);

    this.jikan.getAnimeById(this.animeId).subscribe({
      next: res => {
        this.anime.set(res.data);
        this.loading.set(false);
        this.loadCharacters();
        this.loadStreaming();
      },
      error: () => {
        const fallback = FALLBACK_TOP_ANIME.find(a => a.mal_id === this.animeId);
        if (fallback) {
          this.anime.set(fallback);
          this.loading.set(false);
        } else {
          this.error.set(true);
          this.loading.set(false);
        }
      }
    });
  }

  private loadCharacters() {
    // Delay to respect rate limit
    setTimeout(() => {
      this.jikan.getAnimeCharacters(this.animeId).subscribe({
        next: res => this.characters.set(res.data),
        error: () => {} // silently fail
      });
    }, 500);
  }

  private loadStreaming() {
    this.streamingLoading.set(true);
    // Delay to respect rate limit
    setTimeout(() => {
      this.jikan.getAnimeStreaming(this.animeId).subscribe({
        next: res => {
          this.streamingLinks.set(res.data);
          this.streamingLoading.set(false);
        },
        error: () => this.streamingLoading.set(false)
      });
    }, 1000);
  }

  getPlatformMeta(name: string) {
    return fallbackPlatform(name);
  }

  trailerUrl(): SafeResourceUrl {
    const id = this.anime()?.trailer?.youtube_id;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${id}?origin=${encodeURIComponent(origin)}&rel=0`
    );
  }

  justWatchUrl(): string {
    return JUSTWATCH_LINK(this.anime()?.title ?? '');
  }

  getJapaneseVA(char: AnimeCharacter): string {
    const ja = char.voice_actors?.find(va => va.language === 'Japanese');
    return ja?.person?.name ?? '';
  }

  addToWatchlist(status: WatchStatus) {
    const a = this.anime()!;
    this.watchlist.addItem({
      mal_id: a.mal_id,
      title: a.title,
      title_english: a.title_english,
      image_url: a.images?.webp?.large_image_url || a.images?.jpg?.large_image_url,
      type: a.type,
      episodes: a.episodes,
      duration: a.duration,
      score: a.score,
    }, status);
  }

  updateWatchStatus(status: WatchStatus) {
    this.watchlist.updateStatus(this.anime()!.mal_id, status);
  }

  removeFromWatchlist() {
    this.watchlist.removeItem(this.anime()!.mal_id);
  }

  retry() {
    this.loadAnime();
  }

  goBack() {
    window.history.back();
  }
}
