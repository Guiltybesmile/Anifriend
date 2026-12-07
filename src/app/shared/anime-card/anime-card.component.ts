import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AnimeBasic } from '../../core/jikan.service';

@Component({
  selector: 'app-anime-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a [routerLink]="['/anime', anime.mal_id]"
       class="group block glass-card overflow-hidden cursor-pointer animate-fade-in"
       [class]="'stagger-' + (index % 8 + 1)"
       [attr.id]="'anime-card-' + anime.mal_id">

      <!-- Image -->
      <div class="relative overflow-hidden aspect-[3/4]">
        <img [src]="anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url"
             [alt]="anime.title"
             loading="lazy"
             referrerpolicy="no-referrer"
             (error)="onImgError($event)"
             class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">

        <!-- Gradient Overlay -->
        <div class="absolute inset-0 bg-gradient-to-t from-surface-950/90 via-surface-950/20 to-transparent
                     opacity-60 group-hover:opacity-80 transition-opacity duration-300"></div>

        <!-- Score Badge -->
        @if (anime.score) {
          <div class="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-full
                       bg-surface-900/80 backdrop-blur-sm border border-primary-500/30 text-xs font-semibold">
            <span class="text-yellow-400">⭐</span>
            <span class="text-white">{{ anime.score | number:'1.1-2' }}</span>
          </div>
        }

        <!-- Type Badge -->
        @if (anime.type) {
          <div class="absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium
                       bg-accent-600/80 backdrop-blur-sm text-white">
            {{ anime.type }}
          </div>
        }

        <!-- Airing indicator -->
        @if (anime.airing) {
          <div class="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-1 rounded-full text-xs
                       bg-success/80 backdrop-blur-sm text-white font-medium">
            <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            กำลังฉาย
          </div>
        }
      </div>

      <!-- Info -->
      <div class="p-3">
        <h3 class="text-sm font-semibold text-surface-100 line-clamp-2 group-hover:text-primary-300
                    transition-colors duration-200 mb-1" [title]="anime.title">
          {{ anime.title }}
        </h3>

        @if (anime.title_english && anime.title_english !== anime.title) {
          <p class="text-xs text-surface-400 line-clamp-1 mb-2">{{ anime.title_english }}</p>
        }

        <div class="flex items-center gap-2 text-xs text-surface-400">
          @if (anime.episodes) {
            <span>{{ anime.episodes }} ตอน</span>
          }
          @if (anime.episodes && anime.season) {
            <span class="text-surface-600">•</span>
          }
          @if (anime.season && anime.year) {
            <span class="capitalize">{{ anime.season }} {{ anime.year }}</span>
          }
        </div>

        <!-- Genres (first 2) -->
        @if (anime.genres?.length) {
          <div class="flex flex-wrap gap-1 mt-2">
            @for (genre of anime.genres.slice(0, 2); track genre.mal_id) {
              <span class="px-2 py-0.5 text-[10px] rounded-full bg-primary-900/50 text-primary-300
                           border border-primary-700/30">
                {{ genre.name }}
              </span>
            }
          </div>
        }
      </div>
    </a>
  `,
  styles: [`
    :host {
      display: block;
    }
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
export class AnimeCardComponent {
  @Input({ required: true }) anime!: AnimeBasic;
  @Input() index = 0;

  onImgError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (img && !img.dataset['fallbackApplied']) {
      img.dataset['fallbackApplied'] = 'true';
      img.src = 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx16498-buvcRTBx4NSm.jpg';
    }
  }
}
