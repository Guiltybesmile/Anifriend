import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  selector: 'app-popular',
  standalone: true,
  imports: [CommonModule, AnimeCardComponent, SkeletonComponent],
  template: `
    <div class="space-y-8 w-full animate-fade-in">

      <!-- Header Banner -->
      <section class="relative overflow-hidden rounded-3xl glass-card p-6 sm:p-8" id="popular-header">
        <div class="absolute inset-0 bg-gradient-to-br from-amber-600/20 via-surface-950/70 to-primary-900/20 pointer-events-none"></div>
        <div class="relative z-10">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-3">
            <span>🌟 ตำนานและมาสเตอร์พีซ</span>
          </div>
          <h1 class="text-3xl sm:text-4xl font-extrabold font-[Outfit] tracking-tight mb-2">
            <span class="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">
              🌟 อนิเมะยอดฮิตตลอดกาล
            </span>
          </h1>
          <p class="text-sm sm:text-base text-surface-300 max-w-2xl leading-relaxed">
            รวมสุดยอดอนิเมะที่ครองใจแฟนอนิเมะทั่วโลก ได้รับคะแนนและความนิยมสูงสุดตลอดกาล พร้อมกรองตามหมวดหมู่ที่คุณชื่นชอบ
          </p>
        </div>
      </section>

      <!-- Multi-Genre Filters -->
      <section id="popular-genre-filters" class="w-full">
        <div class="flex items-center gap-3 mb-3">
          <h3 class="text-sm font-medium text-surface-300">🏷️ กรองหมวดหมู่</h3>
          @if (selectedGenreIds().size > 0) {
            <span class="px-2 py-0.5 rounded-full bg-amber-600 text-white text-xs font-bold animate-fade-in">
              {{ selectedGenreIds().size }} เลือกอยู่
            </span>
            <button (click)="clearGenres()"
                    class="text-xs text-surface-500 hover:text-error transition-colors cursor-pointer"
                    id="popular-clear-genres-btn">
              ✕ ล้างตัวกรอง
            </button>
          }
        </div>

        <div class="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-hide">
          <button (click)="clearGenres()"
                  class="flex-shrink-0 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer"
                  [class]="selectedGenreIds().size === 0
                    ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 scale-105'
                    : 'bg-surface-900/80 text-surface-300 hover:bg-surface-800 hover:text-white border border-surface-700/50'"
                  id="popular-genre-all">
            🔥 ทั้งหมด
          </button>
          @for (genre of genres; track genre.id) {
            <button (click)="toggleGenre(genre)"
                    class="flex-shrink-0 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer"
                    [class]="selectedGenreIds().has(genre.id)
                      ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 scale-105'
                      : 'bg-surface-900/80 text-surface-300 hover:bg-surface-800 hover:text-white border border-surface-700/50'"
                    [attr.id]="'popular-genre-' + genre.id">
              {{ genre.emoji }} {{ genre.name }}
              @if (selectedGenreIds().has(genre.id)) {
                <span class="ml-1 text-xs opacity-80">✓</span>
              }
            </button>
          }
        </div>
      </section>

      <!-- Anime Grid -->
      <section id="popular-grid-section" class="w-full">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-2.5">
            <h2 class="text-xl sm:text-2xl font-bold font-[Outfit] text-surface-100">
              {{ selectedGenreIds().size === 0 ? '🏆 ผลงานยอดนิยมตลอดกาล' : selectedGenreLabel() }}
            </h2>
            @if (loading()) {
              <span class="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 text-xs">
                <span class="w-2 h-2 rounded-full bg-amber-400 animate-spin"></span>
                กำลังโหลด...
              </span>
            }
          </div>
          <span class="text-xs text-surface-400">หน้า {{ page() }} / {{ lastPage() }}</span>
        </div>

        @if (loading() && animeList().length === 0) {
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-5">
            @for (i of skeletonArray; track i) {
              <app-skeleton type="card" />
            }
          </div>
        } @else if (error() && animeList().length === 0) {
          <div class="glass-card p-12 text-center">
            <p class="text-4xl mb-3">⚠️</p>
            <p class="text-surface-300 mb-2">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>
            <button (click)="loadAnime()" class="btn-primary mt-2">🔄 ลองใหม่อีกครั้ง</button>
          </div>
        } @else if (animeList().length > 0) {
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-5">
            @for (anime of animeList(); track anime.mal_id; let i = $index) {
              <app-anime-card [anime]="anime" [index]="i" />
            }
          </div>

          <!-- Pagination -->
          <div class="flex items-center justify-center gap-3 mt-10">
            <button (click)="prevPage()"
                    [disabled]="page() <= 1 || loading()"
                    class="btn-ghost text-sm disabled:opacity-40"
                    id="popular-prev-btn">
              ← ก่อนหน้า
            </button>
            <span class="text-sm text-surface-300 font-medium px-4">
              หน้า {{ page() }} / {{ lastPage() }}
            </span>
            <button (click)="nextPage()"
                    [disabled]="!hasNext() || loading()"
                    class="btn-ghost text-sm disabled:opacity-40"
                    id="popular-next-btn">
              ถัดไป →
            </button>
          </div>
        } @else if (!loading()) {
          <div class="glass-card p-12 text-center">
            <p class="text-4xl mb-3">🔍</p>
            <p class="text-surface-300 mb-2">ไม่พบอนิเมะตามหมวดหมู่ที่เลือก</p>
            <button (click)="clearGenres()" class="btn-primary mt-2">🔥 ดูทั้งหมด</button>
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
export class PopularComponent implements OnInit {
  private jikan = inject(JikanService);

  genres = GENRE_FILTERS;
  selectedGenreIds = signal<Set<number>>(new Set());
  skeletonArray = Array.from({ length: 14 }, (_, i) => i);

  animeList = signal<AnimeBasic[]>([]);
  loading = signal(false);
  error = signal(false);
  page = signal(1);
  lastPage = signal(1);
  hasNext = signal(false);

  selectedGenreLabel = computed(() => {
    const ids = this.selectedGenreIds();
    const names = GENRE_FILTERS.filter(g => ids.has(g.id));
    return names.map(g => g.emoji + ' ' + g.name).join(' + ');
  });

  ngOnInit() {
    this.loadAnime();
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
    this.page.set(1);
    this.animeList.set([]);
    this.loadAnime();
  }

  clearGenres() {
    if (this.selectedGenreIds().size === 0) return;
    this.selectedGenreIds.set(new Set());
    this.page.set(1);
    this.animeList.set([]);
    this.loadAnime();
  }

  loadAnime() {
    this.loading.set(true);
    this.error.set(false);

    const genreIds = this.selectedGenreIds();
    const p = this.page();

    const obs = genreIds.size === 0
      ? this.jikan.getTopAnime(p)
      : this.jikan.getAnimeByGenres(Array.from(genreIds), p);

    obs.subscribe({
      next: res => {
        if (res?.data && res.data.length > 0) {
          this.animeList.set(res.data);
          this.hasNext.set(res.pagination?.has_next_page ?? false);
          this.lastPage.set(res.pagination?.last_visible_page ?? 1);
        }
        this.loading.set(false);
      },
      error: () => {
        if (this.animeList().length === 0) {
          this.error.set(true);
        }
        this.loading.set(false);
      }
    });
  }

  nextPage() {
    this.page.update(p => p + 1);
    this.loadAnime();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  prevPage() {
    this.page.update(p => Math.max(1, p - 1));
    this.loadAnime();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
