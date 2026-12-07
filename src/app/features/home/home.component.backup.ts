import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JikanService, AnimeBasic } from '../../core/jikan.service';
import { AnimeCardComponent } from '../../shared/anime-card/anime-card.component';
import { SkeletonComponent } from '../../shared/skeleton/skeleton.component';
import { FALLBACK_SEASONAL_ANIME, FALLBACK_TOP_ANIME } from '../../core/fallback-anime.data';

interface GenreFilter {
  id: number;
  name: string;
  emoji: string;
}

const GENRE_FILTERS: GenreFilter[] = [
  { id: 0,  name: 'ทั้งหมด',    emoji: '🔥' },
  { id: 1,  name: 'Action',     emoji: '⚔️' },
  { id: 22, name: 'Romance',    emoji: '💕' },
  { id: 24, name: 'Sci-Fi',     emoji: '🚀' },
  { id: 4,  name: 'Comedy',     emoji: '😂' },
  { id: 10, name: 'Fantasy',    emoji: '🧙' },
  { id: 36, name: 'Slice of Life', emoji: '🌸' },
  { id: 8,  name: 'Drama',      emoji: '🎭' },
  { id: 2,  name: 'Adventure',  emoji: '🏔️' },
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, AnimeCardComponent, SkeletonComponent],
  template: `
    <div class="space-y-10 w-full animate-fade-in">

      <!-- Hero Section -->
      <section class="relative overflow-hidden rounded-3xl glass-card p-6 sm:p-10 md:p-14 mb-8" id="hero-section">
        <div class="absolute inset-0 bg-gradient-to-br from-primary-900/40 via-surface-950/60 to-accent-900/30 pointer-events-none"></div>
        <div class="relative z-10 max-w-4xl">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-300 text-xs font-semibold mb-4">
            <span>✨ อนิเมะซีซั่นใหม่ & คลังข้อมูลครบครัน</span>
          </div>
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-[Outfit] tracking-tight mb-4 leading-tight">
            <span class="gradient-text">AniFriend</span>
            <span class="block text-2xl sm:text-3xl lg:text-4xl text-surface-200 font-semibold mt-1">จักรวาลอนิเมะในมือคุณ</span>
          </h1>
          <p class="text-base sm:text-lg md:text-xl text-surface-300 max-w-3xl leading-relaxed">
            ค้นหาข้อมูลอนิเมะ คะแนนรีวิว หาช่องทางรับชมถูกลิขสิทธิ์
            จัดการ Watchlist ติดตามตอนที่ดู พร้อมระบบเพื่อนเตือนสุขภาพที่คอยห่วงใยคุณ 🌿
          </p>
          <div class="flex flex-wrap items-center gap-3 mt-8">
            <a routerLink="/search" class="btn-primary" id="hero-search-btn">
              🔍 ค้นหาอนิเมะ
            </a>
            <a routerLink="/watchlist" class="btn-ghost" id="hero-watchlist-btn">
              📋 Watchlist ของฉัน
            </a>
            <a routerLink="/settings" class="btn-ghost text-xs text-surface-400" id="hero-health-btn">
              🛡️ เพื่อนเตือนสุขภาพ
            </a>
          </div>
        </div>
        <!-- Decorative elements -->
        <div class="absolute -top-12 -right-12 w-64 h-64 bg-primary-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-12 -left-12 w-64 h-64 bg-accent-500/15 rounded-full blur-3xl pointer-events-none"></div>
      </section>

      <!-- Genre Filters -->
      <section id="genre-filters" class="w-full">
        <div class="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-hide">
          @for (genre of genres; track genre.id) {
            <button (click)="selectGenre(genre)"
                    class="flex-shrink-0 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer"
                    [class]="selectedGenre().id === genre.id
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30 scale-105'
                      : 'bg-surface-900/80 text-surface-300 hover:bg-surface-800 hover:text-white border border-surface-700/50'"
                    [attr.id]="'genre-' + genre.id">
              {{ genre.emoji }} {{ genre.name }}
            </button>
          }
        </div>
      </section>

      <!-- Seasonal Anime -->
      <section id="seasonal-section" class="w-full">
        <div class="flex items-center justify-between mb-6">
          <div>
            <div class="flex items-center gap-2.5">
              <h2 class="text-2xl sm:text-3xl font-bold font-[Outfit] text-surface-100">
                🌸 อนิเมะซีซั่นนี้
              </h2>
              @if (seasonalLoading()) {
                <span class="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-500/10 text-primary-300 text-xs">
                  <span class="w-2 h-2 rounded-full bg-primary-400 animate-spin"></span>
                  กำลังอัปเดตข้อมูลสด
                </span>
              }
            </div>
            <p class="text-sm text-surface-400 mt-1">อนิเมะยอดนิยมที่กำลังออกอากาศอยู่ในซีซั่นปัจจุบัน</p>
          </div>
          <button (click)="loadMoreSeasonal()"
                  [disabled]="!seasonalHasNext() || seasonalLoading()"
                  class="btn-ghost text-xs"
                  id="seasonal-more-btn">
            โหลดเพิ่ม →
          </button>
        </div>

        @if (seasonalLoading() && seasonalAnime().length === 0) {
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-5">
            @for (i of skeletonArray; track i) {
              <app-skeleton type="card" />
            }
          </div>
        } @else if (seasonalAnime().length > 0) {
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-5">
            @for (anime of seasonalAnime(); track anime.mal_id; let i = $index) {
              <app-anime-card [anime]="anime" [index]="i" />
            }
          </div>
          @if (seasonalLoading()) {
            <div class="flex justify-center mt-6">
              <div class="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          }
        } @else {
          <div class="glass-card p-12 text-center">
            <p class="text-4xl mb-3">📺</p>
            <p class="text-surface-400">ไม่พบข้อมูลอนิเมะซีซั่นนี้</p>
          </div>
        }
      </section>

      <!-- Top Anime / Genre Filtered -->
      <section id="top-section" class="w-full">
        <div class="flex items-center justify-between mb-6">
          <div>
            <div class="flex items-center gap-2.5">
              <h2 class="text-2xl sm:text-3xl font-bold font-[Outfit] text-surface-100">
                {{ selectedGenre().id === 0 ? '🏆 อนิเมะยอดฮิตตลอดกาล' : selectedGenre().emoji + ' ' + selectedGenre().name }}
              </h2>
              @if (topLoading()) {
                <span class="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-500/10 text-primary-300 text-xs">
                  <span class="w-2 h-2 rounded-full bg-primary-400 animate-spin"></span>
                  กำลังอัปเดตข้อมูลสด
                </span>
              }
            </div>
            <p class="text-sm text-surface-400 mt-1">
              {{ selectedGenre().id === 0 ? 'อนิเมะที่ได้คะแนนสูงสุดและได้รับความนิยมสูงสุดบน MyAnimeList' : 'กรองตามหมวดหมู่ที่เลือก' }}
            </p>
          </div>
        </div>

        @if (topLoading() && topAnime().length === 0) {
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-5">
            @for (i of skeletonArray; track i) {
              <app-skeleton type="card" />
            }
          </div>
        } @else if (topError() && topAnime().length === 0) {
          <div class="glass-card p-12 text-center">
            <p class="text-4xl mb-3">⚠️</p>
            <p class="text-surface-300 mb-2">เซิร์ฟเวอร์ข้อมูลกำลังคับคั่ง</p>
            <p class="text-surface-500 text-sm mb-4">ลองใหม่อีกครั้งในอีกสักครู่</p>
            <button (click)="retryTop()" class="btn-primary" id="retry-top-btn">
              🔄 ลองอีกครั้ง
            </button>
          </div>
        } @else if (topAnime().length > 0) {
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-5">
            @for (anime of topAnime(); track anime.mal_id; let i = $index) {
              <app-anime-card [anime]="anime" [index]="i" />
            }
          </div>

          <!-- Pagination -->
          <div class="flex items-center justify-center gap-3 mt-8">
            <button (click)="prevTopPage()"
                    [disabled]="topPage() <= 1"
                    class="btn-ghost text-sm"
                    id="top-prev-btn">
              ← ก่อนหน้า
            </button>
            <span class="text-sm text-surface-400 px-4">
              หน้า {{ topPage() }} / {{ topLastPage() }}
            </span>
            <button (click)="nextTopPage()"
                    [disabled]="!topHasNext()"
                    class="btn-ghost text-sm"
                    id="top-next-btn">
              ถัดไป →
            </button>
          </div>
        }
      </section>

    </div>
  `,
  styles: [`
    .scrollbar-hide::-webkit-scrollbar { display: none; }
    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class HomeComponent implements OnInit {
  private jikan = inject(JikanService);

  genres = GENRE_FILTERS;
  selectedGenre = signal<GenreFilter>(GENRE_FILTERS[0]);
  skeletonArray = Array.from({ length: 12 }, (_, i) => i);

  // Seasonal — Initialized with authentic fallback data for instant zero-wait UI
  seasonalAnime = signal<AnimeBasic[]>(FALLBACK_SEASONAL_ANIME);
  seasonalLoading = signal(false);
  seasonalPage = signal(1);
  seasonalHasNext = signal(false);

  // Top / Genre — Initialized with authentic fallback data for instant zero-wait UI
  topAnime = signal<AnimeBasic[]>(FALLBACK_TOP_ANIME);
  topLoading = signal(false);
  topError = signal(false);
  topPage = signal(1);
  topLastPage = signal(1);
  topHasNext = signal(false);

  ngOnInit() {
    this.loadSeasonal();
    this.loadTop();
  }

  selectGenre(genre: GenreFilter) {
    this.selectedGenre.set(genre);
    this.topPage.set(1);
    this.loadTop();
  }

  // ─── Seasonal ───
  loadSeasonal() {
    this.seasonalLoading.set(true);
    this.jikan.getSeasonNow(this.seasonalPage()).subscribe({
      next: res => {
        if (res?.data && res.data.length > 0) {
          if (this.seasonalPage() === 1) {
            this.seasonalAnime.set(res.data);
          } else {
            this.seasonalAnime.update(list => [...list, ...res.data]);
          }
          this.seasonalHasNext.set(res.pagination?.has_next_page ?? false);
        }
        this.seasonalLoading.set(false);
      },
      error: () => {
        // Keeps fallback data gracefully on network/rate-limit issues
        this.seasonalLoading.set(false);
      }
    });
  }

  loadMoreSeasonal() {
    this.seasonalPage.update(p => p + 1);
    this.loadSeasonal();
  }

  // ─── Top / Genre ───
  loadTop() {
    this.topLoading.set(true);
    this.topError.set(false);

    const genre = this.selectedGenre();
    const page = this.topPage();

    const obs = genre.id === 0
      ? this.jikan.getTopAnime(page)
      : this.jikan.getAnimeByGenre(genre.id, page);

    obs.subscribe({
      next: res => {
        if (res?.data && res.data.length > 0) {
          this.topAnime.set(res.data);
          this.topHasNext.set(res.pagination?.has_next_page ?? false);
          this.topLastPage.set(res.pagination?.last_visible_page ?? 1);
        }
        this.topLoading.set(false);
      },
      error: () => {
        if (this.topAnime().length === 0) {
          this.topError.set(true);
        }
        this.topLoading.set(false);
      }
    });
  }

  nextTopPage() {
    this.topPage.update(p => p + 1);
    this.loadTop();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  prevTopPage() {
    this.topPage.update(p => Math.max(1, p - 1));
    this.loadTop();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  retryTop() {
    this.loadTop();
  }
}
