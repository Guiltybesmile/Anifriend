import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JikanService, AnimeBasic } from '../../core/jikan.service';

interface GenreOption {
  name: string;
  emoji: string;
}

const GENRE_OPTIONS: GenreOption[] = [
  { name: 'Action',     emoji: '⚔️' },
  { name: 'Romance',    emoji: '💕' },
  { name: 'Sci-Fi',     emoji: '🚀' },
  { name: 'Comedy',     emoji: '😂' },
  { name: 'Fantasy',    emoji: '🧙' },
  { name: 'Slice of Life', emoji: '🌸' },
  { name: 'Drama',      emoji: '🎭' },
  { name: 'Adventure',  emoji: '🏔️' },
  { name: 'Mystery',    emoji: '🔎' },
  { name: 'Supernatural', emoji: '👻' },
  { name: 'Sports',     emoji: '⚽' },
  { name: 'Horror',     emoji: '🧟' },
];

const FORMAT_OPTIONS = [
  { key: '',        label: 'ทุกประเภท', emoji: '📺' },
  { key: 'TV',      label: 'TV Series',  emoji: '📡' },
  { key: 'MOVIE',   label: 'Movie',      emoji: '🎬' },
  { key: 'OVA',     label: 'OVA',        emoji: '📀' },
  { key: 'ONA',     label: 'ONA',        emoji: '🌐' },
  { key: 'SPECIAL', label: 'Special',    emoji: '🎁' },
];

@Component({
  selector: 'app-rankings',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-8 w-full animate-fade-in">

      <!-- Header -->
      <section class="relative overflow-hidden rounded-3xl glass-card p-6 sm:p-8" id="rankings-header">
        <div class="absolute inset-0 bg-gradient-to-br from-yellow-900/30 via-surface-950/60 to-primary-900/20 pointer-events-none"></div>
        <div class="relative z-10">
          <h1 class="text-3xl sm:text-4xl font-extrabold font-[Outfit] tracking-tight mb-2">
            <span class="bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">🏆 อันดับอนิเมะคะแนนสูงสุด</span>
          </h1>
          <p class="text-surface-400 text-sm sm:text-base">
            จัดอันดับอนิเมะตามคะแนนรีวิว กรองตามประเภทและหมวดหมู่ได้
          </p>
        </div>
        <div class="absolute -top-8 -right-8 w-48 h-48 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none"></div>
      </section>

      <!-- Format Filters -->
      <section id="format-filters">
        <h3 class="text-sm font-medium text-surface-300 mb-3">📺 ประเภท</h3>
        <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          @for (fmt of formats; track fmt.key) {
            <button (click)="selectFormat(fmt.key)"
                    class="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer"
                    [class]="selectedFormat() === fmt.key
                      ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 scale-105'
                      : 'bg-surface-900/80 text-surface-300 hover:bg-surface-800 hover:text-white border border-surface-700/50'"
                    [attr.id]="'fmt-' + (fmt.key || 'all')">
              {{ fmt.emoji }} {{ fmt.label }}
            </button>
          }
        </div>
      </section>

      <!-- Genre Filters (Multi-Select) -->
      <section id="ranking-genre-filters">
        <div class="flex items-center gap-3 mb-3">
          <h3 class="text-sm font-medium text-surface-300">🏷️ หมวดหมู่</h3>
          @if (selectedGenres().size > 0) {
            <span class="px-2 py-0.5 rounded-full bg-amber-600 text-white text-xs font-bold animate-fade-in">
              {{ selectedGenres().size }} เลือกอยู่
            </span>
            <button (click)="clearGenres()"
                    class="text-xs text-surface-500 hover:text-error transition-colors">
              ✕ ล้างหมวด
            </button>
          }
        </div>
        <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          @for (genre of genreOptions; track genre.name) {
            <button (click)="toggleGenre(genre.name)"
                    class="flex-shrink-0 px-3 py-2 rounded-full text-xs font-medium transition-all duration-200 whitespace-nowrap cursor-pointer"
                    [class]="selectedGenres().has(genre.name)
                      ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 scale-105'
                      : 'bg-surface-900/80 text-surface-300 hover:bg-surface-800 hover:text-white border border-surface-700/50'">
              {{ genre.emoji }} {{ genre.name }}
              @if (selectedGenres().has(genre.name)) {
                <span class="ml-1 opacity-80">✓</span>
              }
            </button>
          }
        </div>
      </section>

      <!-- Rankings List -->
      <section id="rankings-list">
        @if (loading() && animeList().length === 0) {
          <div class="space-y-4">
            @for (i of skeletonArray; track i) {
              <div class="glass-card p-4 animate-pulse">
                <div class="flex gap-4 items-center">
                  <div class="w-12 h-12 rounded-xl bg-surface-800"></div>
                  <div class="w-16 h-24 rounded-lg bg-surface-800"></div>
                  <div class="flex-1 space-y-2">
                    <div class="h-4 bg-surface-800 rounded w-3/4"></div>
                    <div class="h-3 bg-surface-800 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            }
          </div>
        } @else if (animeList().length > 0) {
          <div class="space-y-3">
            @for (anime of animeList(); track anime.mal_id; let i = $index) {
              <a [routerLink]="['/anime', anime.mal_id]"
                 class="group glass-card p-4 flex items-center gap-4 hover:border-primary-500/40 transition-all duration-300 animate-fade-in cursor-pointer"
                 [class]="getRankClass(i)"
                 [attr.id]="'rank-' + (i + 1 + (currentPage() - 1) * 25)">

                <!-- Rank Number -->
                <div class="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg"
                     [class]="getRankBadgeClass(i)">
                  @if (getRank(i) === 1) {
                    <span class="text-2xl">🥇</span>
                  } @else if (getRank(i) === 2) {
                    <span class="text-2xl">🥈</span>
                  } @else if (getRank(i) === 3) {
                    <span class="text-2xl">🥉</span>
                  } @else {
                    <span class="text-surface-300">#{{ getRank(i) }}</span>
                  }
                </div>

                <!-- Poster -->
                <img [src]="anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url"
                     [alt]="anime.title"
                     loading="lazy"
                     referrerpolicy="no-referrer"
                     class="w-14 h-20 rounded-lg object-cover flex-shrink-0 group-hover:ring-2 group-hover:ring-primary-500/50 transition-all">

                <!-- Info -->
                <div class="flex-1 min-w-0">
                  <h3 class="text-sm sm:text-base font-semibold text-surface-100 group-hover:text-primary-300 transition-colors truncate">
                    {{ anime.title }}
                  </h3>
                  @if (anime.title_english && anime.title_english !== anime.title) {
                    <p class="text-xs text-surface-500 truncate">{{ anime.title_english }}</p>
                  }
                  <div class="flex items-center gap-2 mt-1 text-xs text-surface-400 flex-wrap">
                    @if (anime.type) { <span class="px-1.5 py-0.5 rounded bg-surface-800 text-surface-300">{{ anime.type }}</span> }
                    @if (anime.episodes) { <span>{{ anime.episodes }} ตอน</span> }
                    @if (anime.season && anime.year) { <span class="capitalize">{{ anime.season }} {{ anime.year }}</span> }
                  </div>
                  <!-- Genres -->
                  @if (anime.genres?.length) {
                    <div class="flex flex-wrap gap-1 mt-1.5">
                      @for (genre of anime.genres.slice(0, 3); track genre.mal_id) {
                        <span class="px-1.5 py-0.5 text-[10px] rounded-full bg-primary-900/40 text-primary-300 border border-primary-700/30">
                          {{ genre.name }}
                        </span>
                      }
                    </div>
                  }
                </div>

                <!-- Score -->
                <div class="flex-shrink-0 text-right">
                  @if (anime.score) {
                    <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
                         [class]="anime.score >= 8.5 ? 'bg-yellow-500/20 border border-yellow-500/30'
                                : anime.score >= 7 ? 'bg-primary-600/20 border border-primary-500/30'
                                : 'bg-surface-800 border border-surface-700/50'">
                      <span class="text-yellow-400">⭐</span>
                      <span class="font-bold text-sm sm:text-base"
                            [class]="anime.score >= 8.5 ? 'text-yellow-300' : 'text-surface-100'">
                        {{ anime.score | number:'1.2-2' }}
                      </span>
                    </div>
                    @if (anime.scored_by) {
                      <p class="text-[10px] text-surface-500 mt-1">
                        {{ anime.scored_by | number }} คนให้คะแนน
                      </p>
                    }
                  }
                </div>
              </a>
            }
          </div>

          <!-- Pagination -->
          <div class="flex items-center justify-center gap-3 mt-8">
            <button (click)="prevPage()"
                    [disabled]="currentPage() <= 1"
                    class="btn-ghost text-sm"
                    id="rank-prev-btn">
              ← ก่อนหน้า
            </button>
            <span class="text-sm text-surface-400 px-4">
              หน้า {{ currentPage() }} / {{ lastPage() }}
            </span>
            <button (click)="nextPage()"
                    [disabled]="!hasNextPage()"
                    class="btn-ghost text-sm"
                    id="rank-next-btn">
              ถัดไป →
            </button>
          </div>
        } @else if (!loading()) {
          <div class="glass-card p-12 text-center">
            <p class="text-4xl mb-3">🔍</p>
            <p class="text-surface-300 mb-2">ไม่พบอนิเมะตามเงื่อนไขที่เลือก</p>
            <p class="text-surface-500 text-sm">ลองปรับตัวกรองใหม่</p>
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    .scrollbar-hide::-webkit-scrollbar { display: none; }
    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
    .rank-gold { border-left: 3px solid #f59e0b; }
    .rank-silver { border-left: 3px solid #94a3b8; }
    .rank-bronze { border-left: 3px solid #d97706; }
  `]
})
export class RankingsComponent implements OnInit {
  private jikan = inject(JikanService);

  formats = FORMAT_OPTIONS;
  genreOptions = GENRE_OPTIONS;
  skeletonArray = Array.from({ length: 10 }, (_, i) => i);

  selectedFormat = signal('');
  selectedGenres = signal<Set<string>>(new Set());

  animeList = signal<AnimeBasic[]>([]);
  loading = signal(false);
  currentPage = signal(1);
  lastPage = signal(1);
  hasNextPage = signal(false);

  ngOnInit() {
    this.loadRankings();
  }

  selectFormat(key: string) {
    this.selectedFormat.set(key);
    this.currentPage.set(1);
    this.animeList.set([]);
    this.loadRankings();
  }

  toggleGenre(name: string) {
    this.selectedGenres.update(set => {
      const newSet = new Set(set);
      if (newSet.has(name)) {
        newSet.delete(name);
      } else {
        newSet.add(name);
      }
      return newSet;
    });
    this.currentPage.set(1);
    this.animeList.set([]);
    this.loadRankings();
  }

  clearGenres() {
    this.selectedGenres.set(new Set());
    this.currentPage.set(1);
    this.animeList.set([]);
    this.loadRankings();
  }

  loadRankings() {
    this.loading.set(true);
    const page = this.currentPage();
    const format = this.selectedFormat() || undefined;
    const genres = this.selectedGenres();
    const genreNames = genres.size > 0 ? Array.from(genres) : undefined;

    this.jikan.getTopAnimeByScore(page, format, genreNames).subscribe({
      next: res => {
        if (res?.data) {
          this.animeList.set(res.data);
          this.hasNextPage.set(res.pagination?.has_next_page ?? false);
          this.lastPage.set(res.pagination?.last_visible_page ?? 1);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  nextPage() {
    this.currentPage.update(p => p + 1);
    this.loadRankings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  prevPage() {
    this.currentPage.update(p => Math.max(1, p - 1));
    this.loadRankings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getRank(index: number): number {
    return index + 1 + (this.currentPage() - 1) * 25;
  }

  getRankClass(index: number): string {
    const rank = this.getRank(index);
    if (rank === 1) return 'rank-gold';
    if (rank === 2) return 'rank-silver';
    if (rank === 3) return 'rank-bronze';
    return '';
  }

  getRankBadgeClass(index: number): string {
    const rank = this.getRank(index);
    if (rank <= 3) return 'bg-gradient-to-br from-yellow-500/20 to-amber-600/20 border border-yellow-500/30';
    if (rank <= 10) return 'bg-primary-900/40 border border-primary-700/30';
    return 'bg-surface-800/60 border border-surface-700/30';
  }
}
