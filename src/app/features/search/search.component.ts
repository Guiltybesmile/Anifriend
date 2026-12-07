import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, switchMap, tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { JikanService, AnimeBasic } from '../../core/jikan.service';
import { AnimeCardComponent } from '../../shared/anime-card/anime-card.component';
import { SkeletonComponent } from '../../shared/skeleton/skeleton.component';
import { FALLBACK_TOP_ANIME } from '../../core/fallback-anime.data';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AnimeCardComponent, SkeletonComponent],
  template: `
    <div class="space-y-8 w-full max-w-5xl mx-auto">
      <!-- Search Header -->
      <div class="text-center" id="search-header">
        <h1 class="text-3xl md:text-4xl font-bold font-[Outfit] gradient-text mb-3">
          🔍 ค้นหาอนิเมะ
        </h1>
        <p class="text-surface-400">พิมพ์ชื่ออนิเมะที่ต้องการค้นหา (อย่างน้อย 3 ตัวอักษร)</p>
      </div>

      <!-- Search Input -->
      <div class="max-w-2xl mx-auto" id="search-input-container">
        <div class="relative group">
          <div class="absolute inset-0 bg-gradient-to-r from-primary-500/20 to-accent-500/20 rounded-2xl blur-xl
                       group-focus-within:from-primary-500/30 group-focus-within:to-accent-500/30 transition-all duration-300"></div>
          <div class="relative">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xl">🔍</span>
            <input [formControl]="searchControl"
                   type="text"
                   placeholder="เช่น Naruto, Attack on Titan, ชื่ออนิเมะที่ชอบ..."
                   class="w-full pl-12 pr-4 py-4 rounded-2xl bg-surface-900/80 backdrop-blur-sm
                          border border-surface-700/50 text-surface-100 text-lg
                          placeholder:text-surface-500
                          focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20
                          transition-all duration-300"
                   id="search-input">
            @if (searchControl.value) {
              <button (click)="clearSearch()"
                      class="absolute right-4 top-1/2 -translate-y-1/2 text-surface-500 hover:text-surface-300
                             transition-colors text-lg"
                      id="clear-search-btn">
                ✕
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-5">
          @for (i of skeletonArray; track i) {
            <app-skeleton type="card" />
          }
        </div>
      }

      <!-- Results -->
      @if (!loading() && results().length > 0) {
        <div>
          <p class="text-sm text-surface-400 mb-4">
            พบ {{ totalItems() }} รายการ
            @if (hasNextPage()) {
              <span> · หน้า {{ currentPage() }} / {{ lastPage() }}</span>
            }
          </p>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 md:gap-5">
            @for (anime of results(); track anime.mal_id; let i = $index) {
              <app-anime-card [anime]="anime" [index]="i" />
            }
          </div>

          <!-- Pagination -->
          @if (lastPage() > 1) {
            <div class="flex items-center justify-center gap-3 mt-8">
              <button (click)="goToPage(currentPage() - 1)"
                      [disabled]="currentPage() <= 1"
                      class="btn-ghost text-sm"
                      id="search-prev-btn">
                ← ก่อนหน้า
              </button>
              <span class="text-sm text-surface-400 px-4">
                หน้า {{ currentPage() }} / {{ lastPage() }}
              </span>
              <button (click)="goToPage(currentPage() + 1)"
                      [disabled]="!hasNextPage()"
                      class="btn-ghost text-sm"
                      id="search-next-btn">
                ถัดไป →
              </button>
            </div>
          }
        </div>
      }

      <!-- Empty state -->
      @if (!loading() && results().length === 0 && hasSearched()) {
        <div class="glass-card p-12 text-center max-w-md mx-auto">
          <p class="text-5xl mb-4">🔍</p>
          <p class="text-surface-300 text-lg mb-2">ไม่พบอนิเมะที่ค้นหา</p>
          <p class="text-surface-500 text-sm">ลองค้นหาด้วยชื่ออื่นดูนะ</p>
        </div>
      }

      <!-- Initial state -->
      @if (!loading() && results().length === 0 && !hasSearched()) {
        <div class="glass-card p-12 text-center max-w-lg mx-auto">
          <p class="text-6xl mb-4 animate-float">📺</p>
          <p class="text-surface-300 text-lg mb-2">พิมพ์ชื่ออนิเมะเพื่อเริ่มค้นหา</p>
          <p class="text-surface-500 text-sm">ระบบจะค้นหาอัตโนมัติขณะพิมพ์</p>
        </div>
      }

      <!-- Error -->
      @if (error()) {
        <div class="glass-card p-12 text-center max-w-md mx-auto">
          <p class="text-4xl mb-3">⚠️</p>
          <p class="text-surface-300 mb-2">เซิร์ฟเวอร์ข้อมูลกำลังคับคั่ง</p>
          <p class="text-surface-500 text-sm mb-4">ลองใหม่อีกครั้งในอีกสักครู่</p>
          <button (click)="retrySearch()" class="btn-primary" id="retry-search-btn">
            🔄 ลองอีกครั้ง
          </button>
        </div>
      }
    </div>
  `
})
export class SearchComponent implements OnInit, OnDestroy {
  private jikan = inject(JikanService);
  private sub!: Subscription;

  searchControl = new FormControl('');
  results = signal<AnimeBasic[]>([]);
  loading = signal(false);
  error = signal(false);
  hasSearched = signal(false);
  currentPage = signal(1);
  lastPage = signal(1);
  hasNextPage = signal(false);
  totalItems = signal(0);

  skeletonArray = Array.from({ length: 12 }, (_, i) => i);
  private lastQuery = '';

  ngOnInit() {
    // Layer 1 UI: debounce + distinct + minLength + switchMap
    this.sub = this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      filter((q): q is string => !!q && q.length >= 3),
      tap(() => {
        this.loading.set(true);
        this.error.set(false);
        this.currentPage.set(1);
      }),
      switchMap(q => {
        this.lastQuery = q;
        return this.jikan.searchAnime(q, 1).pipe(
          catchError(() => {
            const qLower = q.toLowerCase();
            const matched = FALLBACK_TOP_ANIME.filter(a =>
              a.title.toLowerCase().includes(qLower) ||
              (a.title_english && a.title_english.toLowerCase().includes(qLower)) ||
              (a.synopsis && a.synopsis.toLowerCase().includes(qLower))
            );
            if (matched.length > 0) {
              return of({ data: matched, pagination: undefined });
            }
            this.error.set(true);
            return of({ data: [], pagination: undefined });
          })
        );
      })
    ).subscribe(res => {
      this.results.set(res.data);
      this.totalItems.set(res.pagination?.items?.total ?? res.data.length);
      this.lastPage.set(res.pagination?.last_visible_page ?? 1);
      this.hasNextPage.set(res.pagination?.has_next_page ?? false);
      this.loading.set(false);
      this.hasSearched.set(true);
    });
  }

  clearSearch() {
    this.searchControl.setValue('');
    this.results.set([]);
    this.hasSearched.set(false);
    this.error.set(false);
  }

  goToPage(page: number) {
    if (!this.lastQuery || page < 1) return;
    this.loading.set(true);
    this.currentPage.set(page);

    this.jikan.searchAnime(this.lastQuery, page).subscribe({
      next: res => {
        this.results.set(res.data);
        this.hasNextPage.set(res.pagination?.has_next_page ?? false);
        this.lastPage.set(res.pagination?.last_visible_page ?? 1);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  retrySearch() {
    if (this.lastQuery) {
      this.error.set(false);
      this.loading.set(true);
      this.jikan.searchAnime(this.lastQuery, this.currentPage()).subscribe({
        next: res => {
          this.results.set(res.data);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        }
      });
    }
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
