import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    @switch (type) {
      @case ('card') {
        <div class="glass-card overflow-hidden">
          <div class="skeleton aspect-[3/4]"></div>
          <div class="p-3 space-y-2">
            <div class="skeleton h-4 w-3/4"></div>
            <div class="skeleton h-3 w-1/2"></div>
            <div class="flex gap-1 mt-2">
              <div class="skeleton h-4 w-12 rounded-full"></div>
              <div class="skeleton h-4 w-16 rounded-full"></div>
            </div>
          </div>
        </div>
      }
      @case ('detail') {
        <div class="space-y-6">
          <div class="flex flex-col md:flex-row gap-6">
            <div class="skeleton w-full md:w-64 aspect-[3/4] rounded-xl"></div>
            <div class="flex-1 space-y-4">
              <div class="skeleton h-8 w-3/4"></div>
              <div class="skeleton h-4 w-1/2"></div>
              <div class="flex gap-2">
                <div class="skeleton h-8 w-20 rounded-full"></div>
                <div class="skeleton h-8 w-20 rounded-full"></div>
                <div class="skeleton h-8 w-20 rounded-full"></div>
              </div>
              <div class="skeleton h-4 w-full"></div>
              <div class="skeleton h-4 w-full"></div>
              <div class="skeleton h-4 w-2/3"></div>
            </div>
          </div>
        </div>
      }
      @case ('line') {
        <div class="skeleton h-4" [style.width]="width"></div>
      }
      @default {
        <div class="skeleton" [style.height]="height" [style.width]="width"></div>
      }
    }
  `
})
export class SkeletonComponent {
  @Input() type: 'card' | 'detail' | 'line' | 'block' = 'card';
  @Input() width = '100%';
  @Input() height = '200px';
}
