import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JikanService, AnimeBasic } from '../../core/jikan.service';
import { AnimeCardComponent } from '../../shared/anime-card/anime-card.component';
import { SkeletonComponent } from '../../shared/skeleton/skeleton.component';

interface GenreFilter {
  id: number;
  name: string;
  emoji: string;
}

const GENRE_FILTERS: GenreFilter[] = [
  { id: 1,  name: 'Action',        emoji: '⚔️' },
  { id: 22, name: 'Romance',       emoji: '💕' },
  { id: 24, name: 'Sci-Fi',        emoji: '🚀' },
  { id: 4,  name: 'Comedy',        emoji: '😂' },
  { id: 10, name: 'Fantasy',       emoji: '🧙' },
  { id: 36, name: 'Slice of Life', emoji: '🌸' },
  { id: 8,  name: 'Drama',         emoji: '🎭' },
  { id: 2,  name: 'Adventure',     emoji: '🏔️' },
  { id: 7,  name: 'Mystery',       emoji: '🔎' },
  { id: 37, name: 'Supernatural',  emoji: '👻' },
  { id: 30, name: 'Sports',        emoji: '⚽' },
  { id: 14, name: 'Horror',        emoji: '🧟' },
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, AnimeCardComponent, SkeletonComponent],
  template: `
    <div class="space-y-10 w-full animate-fade-in">

      <!-- Hero Section -->
      <section class="relative overflow-hidden rounded-3xl glass-card p-8 sm:p-12 md:p-16" id="hero-section">
        <div class="relative z-10 max-w-4xl">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-300 text-xs font-semibold mb-4">
            <span>✨ อนิเมะซีซั่นปัจจุบัน & คลังข้อมูลครบครัน</span>
          </div>
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-[Outfit] tracking-tight mb-4 leading-tight">
            <span class="gradient-text">AniFriend</span>
            <span class="block text-2xl sm:text-3xl lg:text-4xl text-surface-200 font-semibold mt-1">อนิเมะประจำซีซั่นในมือคุณ</span>
          </h1>
          <p class="text-base sm:text-lg md:text-xl text-surface-300 max-w-3xl leading-relaxed">
            ติดตามอนิเมะใหม่ล่าสุดประจำซีซั่น ดูคะแนนรีวิว หาช่องทางรับชมถูกลิขสิทธิ์
            จัดการ Watchlist พร้อมระบบเพื่อนเตือนสุขภาพที่คอยห่วงใยคุณ 🌿
          </p>
          <div class="flex flex-wrap items-center gap-3 mt-8">
            <a routerLink="/search" class="btn-primary" id="hero-search-btn">
              🔍 ค้นหาอนิเมะ
            </a>
            <a routerLink="/watchlist" class="btn-ghost" id="hero-watchlist-btn">
              📋 Watchlist ของฉัน
            </a>
            <a routerLink="/rankings" class="btn-ghost" id="hero-rankings-btn">
              🏆 อันดับคะแนน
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

      <!-- Genre Filters (Multi-Select for Seasonal Anime) -->
      <section id="genre-filters" class="w-full">
        <div class="flex items-center gap-3 mb-3">
          <h3 class="text-sm font-medium text-surface-300">🏷️ กรองหมวดหมู่อนิเมะซีซั่นนี้</h3>
          @if (selectedGenreIds().size > 0) {
            <span class="px-2 py-0.5 rounded-full bg-primary-600 text-white text-xs font-bold animate-fade-in">
              {{ selectedGenreIds().size }} เลือกอยู่
            </span>
            <button (click)="clearGenres()"
                    class="text-xs text-surface-500 hover:text-error transition-colors cursor-pointer"
                    id="clear-genres-btn">
              ✕ ล้างตัวกรอง
            </button>
          }
        </div>
        <div class="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-hide">
          <!-- "ทั้งหมด" button -->
          <button (click)="clearGenres()"
                  class="flex-shrink-0 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer"
                  [class]="selectedGenreIds().size === 0
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30 scale-105'
                    : 'bg-surface-900/80 text-surface-300 hover:bg-surface-800 hover:text-white border border-surface-700/50'"
                  id="genre-all">
            🔥 ทั้งหมด
          </button>
          @for (genre of genres; track genre.id) {
            <button (click)="toggleGenre(genre)"
                    class="flex-shrink-0 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer"
                    [class]="selectedGenreIds().has(genre.id)
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30 scale-105'
                      : 'bg-surface-900/80 text-surface-300 hover:bg-surface-800 hover:text-white border border-surface-700/50'"
                    [attr.id]="'genre-' + genre.id">
              {{ genre.emoji }} {{ genre.name }}
              @if (selectedGenreIds().has(genre.id)) {
                <span class="ml-1 text-xs opacity-80">✓</span>
              }
            </button>
          }
        </div>
      </section>

      <!-- Seasonal Anime Grid (Only Section) -->
      <section id="seasonal-section" class="w-full">
        <div class="flex items-center justify-between mb-6">
          <div>
            <div class="flex items-center gap-2.5">
              <h2 class="text-2xl sm:text-3xl font-bold font-[Outfit] text-surface-100">
                {{ selectedGenreIds().size === 0 ? '🌸 อนิเมะประจำซีซั่นนี้' : '🌸 ' + selectedGenreLabel() }}
              </h2>
              @if (seasonalLoading()) {
                <span class="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-500/10 text-primary-300 text-xs">
                  <span class="w-2 h-2 rounded-full bg-primary-400 animate-spin"></span>
                  กำลังอัปเดตข้อมูลสด
                </span>
              }
            </div>
            <p class="text-sm text-surface-400 mt-1">
              {{ selectedGenreIds().size === 0 ? 'อนิเมะยอดนิยมที่กำลังออกอากาศอยู่ในซีซั่นปัจจุบัน' : 'กรองเฉพาะอนิเมะซีซั่นปัจจุบันที่มีทุกหมวดที่เลือก' }}
            </p>
          </div>
          <span class="text-xs text-surface-400 hidden sm:inline">หน้า {{ seasonalPage() }} / {{ seasonalLastPage() }}</span>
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

          <!-- Pagination -->
          <div class="flex items-center justify-center gap-3 mt-10">
            <button (click)="prevSeasonalPage()"
                    [disabled]="seasonalPage() <= 1 || seasonalLoading()"
                    class="btn-ghost text-sm disabled:opacity-40"
                    id="seasonal-prev-btn">
              ← ก่อนหน้า
            </button>
            <span class="text-sm text-surface-300 font-medium px-4">
              หน้า {{ seasonalPage() }} / {{ seasonalLastPage() }}
            </span>
            <button (click)="nextSeasonalPage()"
                    [disabled]="!seasonalHasNext() || seasonalLoading()"
                    class="btn-ghost text-sm disabled:opacity-40"
                    id="seasonal-next-btn">
              ถัดไป →
            </button>
          </div>
        } @else if (!seasonalLoading()) {
          <div class="glass-card p-12 text-center">
            <p class="text-4xl mb-3">🔍</p>
            <p class="text-surface-300 mb-2">ไม่พบอนิเมะซีซั่นนี้ตามหมวดหมู่ที่เลือก</p>
            <p class="text-surface-500 text-sm mb-4">ลองลดจำนวนหมวดหมู่ที่เลือกดูนะ</p>
            <button (click)="clearGenres()" class="btn-primary" id="clear-genres-fallback-btn">
              🔥 ดูทั้งหมดในซีซั่นนี้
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
  selectedGenreIds = signal<Set<number>>(new Set());
  skeletonArray = Array.from({ length: 14 }, (_, i) => i);

  // Computed label for selected genres
  selectedGenreLabel = computed(() => {
    const ids = this.selectedGenreIds();
    const names = GENRE_FILTERS.filter(g => ids.has(g.id));
    return names.map(g => g.emoji + ' ' + g.name).join(' + ');
  });

  seasonalAnime = signal<AnimeBasic[]>([]);
  seasonalLoading = signal(false);
  seasonalPage = signal(1);
  seasonalLastPage = signal(1);
  seasonalHasNext = signal(false);

  ngOnInit() {
    this.loadSeasonal();
  }

  toggleGenre(genre: GenreFilter) {
    this.selectedGenreIds.update(ids => {
      const newIds = new Set(ids);
      if (newIds.has(genre.id)) {
        newIds.delete(genre.id);
      } else {
        newIds.add(genre.id);
      }
      return newIds;
    });
    this.seasonalPage.set(1);
    this.seasonalAnime.set([]);
    this.loadSeasonal();
  }

  clearGenres() {
    if (this.selectedGenreIds().size === 0) return;
    this.selectedGenreIds.set(new Set());
    this.seasonalPage.set(1);
    this.seasonalAnime.set([]);
    this.loadSeasonal();
  }

  loadSeasonal() {
    this.seasonalLoading.set(true);
    const genreIds = Array.from(this.selectedGenreIds());
    const page = this.seasonalPage();

    this.jikan.getSeasonNow(page, genreIds).subscribe({
      next: res => {
        if (res?.data) {
          this.seasonalAnime.set(res.data);
          this.seasonalHasNext.set(res.pagination?.has_next_page ?? false);
          this.seasonalLastPage.set(res.pagination?.last_visible_page ?? 1);
        }
        this.seasonalLoading.set(false);
      },
      error: () => {
        this.seasonalLoading.set(false);
      }
    });
  }

  nextSeasonalPage() {
    this.seasonalPage.update(p => p + 1);
    this.loadSeasonal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  prevSeasonalPage() {
    this.seasonalPage.update(p => Math.max(1, p - 1));
    this.loadSeasonal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
