import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HealthGuardianService } from '../../core/health-guardian.service';

@Component({
  selector: 'app-health-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (hg.shouldShow()) {
      <div class="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 animate-fade-in-up"
           id="health-banner">
        <div class="glass rounded-2xl p-4 border"
             [class]="level() === 3 ? 'border-accent-500/40' : level() === 2 ? 'border-warning/30' : 'border-primary-500/30'"
             [style.background]="level() === 3
               ? 'linear-gradient(135deg, rgba(236,72,153,0.15), rgba(15,23,42,0.9))'
               : level() === 2
                 ? 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(15,23,42,0.9))'
                 : 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(15,23,42,0.9))'">

          <!-- Message -->
          <div class="flex items-start gap-3">
            <span class="text-2xl flex-shrink-0 mt-0.5">
              {{ getPersonalityEmoji() }}
            </span>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-surface-100 leading-relaxed">
                {{ hg.message() }}
              </p>
              <p class="text-xs text-surface-500 mt-1">
                ⏱ ดูไปแล้วประมาณ {{ hg.minutes() }} นาที
                <span class="text-surface-600">· ประมาณการจากตอนที่คุณมาร์ก</span>
              </p>
            </div>
          </div>

          <!-- Buttons -->
          <div class="flex items-center gap-2 mt-3 ml-9">
            <button (click)="hg.dismiss()"
                    class="btn-ghost text-xs px-3 py-1.5"
                    id="health-dismiss-btn">
              โอเค ขอบคุณ 😊
            </button>
            <button (click)="hg.snoozeToday()"
                    class="text-xs text-surface-500 hover:text-surface-300 transition-colors px-2 py-1.5"
                    id="health-snooze-btn">
              ไม่ต้องเตือนอีกวันนี้
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class HealthBannerComponent {
  protected readonly hg = inject(HealthGuardianService);
  protected readonly level = this.hg.level;

  getPersonalityEmoji(): string {
    const lvl = this.level();
    const p = this.hg.personality();
    if (p === 'funny') return lvl === 3 ? '🍥' : lvl === 2 ? '👁️' : '🍑';
    if (p === 'tsundere') return lvl === 3 ? '🌸' : lvl === 2 ? '😤' : '💢';
    if (p === 'senpai') return lvl === 3 ? '🌟' : lvl === 2 ? '✨' : '🎓';
    if (p === 'chill') return lvl === 3 ? '🏖️' : lvl === 2 ? '🌊' : '☕';
    return lvl === 3 ? '🌿' : lvl === 2 ? '💧' : '🙆';
  }
}
