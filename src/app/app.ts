import { Component, inject, signal, ElementRef, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { WatchlistService } from './core/watchlist.service';
import { HealthGuardianService } from './core/health-guardian.service';
import { AuthService } from './core/auth.service';
import { JikanService, AnimeBasic } from './core/jikan.service';
import { HealthBannerComponent } from './shared/health-banner/health-banner.component';
import { CompanionChatComponent } from './features/companion/companion-chat.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    ReactiveFormsModule,
    HealthBannerComponent,
    CompanionChatComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  readonly watchlist = inject(WatchlistService);
  readonly hg = inject(HealthGuardianService);
  readonly auth = inject(AuthService);
  private readonly jikan = inject(JikanService);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef);

  readonly searchControl = new FormControl('');
  readonly searchResults = signal<AnimeBasic[]>([]);
  readonly searchLoading = signal(false);
  readonly searchDropdownOpen = signal(false);

  private searchSub?: Subscription;

  ngOnInit() {
    this.searchSub = this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(term => {
          const q = (term || '').trim();
          if (q.length < 2) {
            this.searchLoading.set(false);
            this.searchResults.set([]);
            return [];
          }
          this.searchLoading.set(true);
          return this.jikan.searchAnime(q, 1);
        })
      )
      .subscribe({
        next: res => {
          this.searchLoading.set(false);
          const list = (res?.data || []).slice(0, 6);
          this.searchResults.set(list);
          this.searchDropdownOpen.set(list.length > 0);
        },
        error: () => {
          this.searchLoading.set(false);
          this.searchResults.set([]);
        }
      });
  }

  ngOnDestroy() {
    this.searchSub?.unsubscribe();
  }

  onSearchFocus() {
    if (this.searchResults().length > 0) {
      this.searchDropdownOpen.set(true);
    }
  }

  onSearchSubmit() {
    const q = (this.searchControl.value || '').trim();
    if (q) {
      this.searchDropdownOpen.set(false);
      this.router.navigate(['/search'], { queryParams: { q } });
    }
  }

  selectSearchResult(animeId: number) {
    this.searchDropdownOpen.set(false);
    this.searchControl.setValue('', { emitEvent: false });
    this.router.navigate(['/anime', animeId]);
  }

  clearSearch() {
    this.searchControl.setValue('');
    this.searchResults.set([]);
    this.searchDropdownOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    if (!this.elementRef.nativeElement.querySelector('#header-search-container')?.contains(event.target)) {
      this.searchDropdownOpen.set(false);
    }
  }

  async handleGoogleLogin() {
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
        alert('เกิดข้อผิดพลาดในการเข้าสู่ระบบ: ' + (err.message || err));
      }
    }
  }

  async handleLogout() {
    await this.auth.logout();
  }
}

