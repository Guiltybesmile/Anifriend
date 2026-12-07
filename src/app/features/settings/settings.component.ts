import { Component, inject, signal, computed, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HealthGuardianService, HealthMode, MODE_LABELS, PersonalityType, PERSONALITY_LABELS, PERSONALITY_DESCRIPTIONS, SoundType, SOUND_LABELS, BUILTIN_SOUND_KEYS, COUNTDOWN_PERSONALITY_ALERTS, formatMinutesToThai, CustomSoundEntry } from '../../core/health-guardian.service';

import { AuthService } from '../../core/auth.service';
import { WatchlistService } from '../../core/watchlist.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="w-full space-y-8 animate-fade-in pb-16">

      <!-- Header -->
      <div class="glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden" id="health-guardian-header">
        <div class="absolute -top-16 -right-16 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-16 -left-16 w-64 h-64 bg-accent-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div class="space-y-2">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-300 text-xs font-semibold">
              <span>🛡️ ระบบดูแลสุขภาพคนรักอนิเมะ</span>
            </div>
            <h1 class="text-3xl sm:text-4xl font-extrabold font-[Outfit] tracking-tight text-white flex items-center gap-3">
              <span class="gradient-text">Health Guardian</span>
            </h1>
            <p class="text-surface-300 text-xs sm:text-sm">
              เพื่อนที่คอยเตือนด้วยความเป็นห่วง พร้อมระบบคลาวด์ซิงค์และบันทึกข้อมูลส่วนตัว
            </p>
          </div>

          <!-- Current Session Quick Badge & Active Countdown -->
          <div class="flex flex-wrap items-center gap-3">
            @if (hg.countdownIsRunning()) {
              <div class="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold shadow-lg shadow-emerald-950/50 animate-pulse">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>⏳ นับถอยหลัง: {{ hg.countdownFormatted() }}</span>
              </div>
            }

            <div class="flex items-center gap-3 p-3 rounded-2xl bg-surface-900/90 border border-surface-800 shadow-inner">
              <div class="w-10 h-10 rounded-xl bg-primary-600/30 flex items-center justify-center text-xl">
                ⏱
              </div>
              <div>
                <p class="text-[10px] text-surface-400">เวลาดูสะสมวันนี้</p>
                <p class="text-base font-bold text-white">{{ hg.minutes() }} นาที</p>
              </div>
              <button (click)="hg.reset()"
                      class="ml-2 px-3 py-1.5 rounded-lg bg-surface-800 hover:bg-surface-700 text-surface-300 hover:text-white text-xs font-medium transition-all cursor-pointer"
                      id="header-reset-timer-btn"
                      title="รีเซ็ตเวลา">
                🔄 รีเซ็ต
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Main 2-Column Responsive Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        <!-- Left Column: Health Guardian Notification Settings (8 Cols on LG) -->
        <div class="lg:col-span-7 xl:col-span-8 space-y-6">

          <!-- ============================================== -->
          <!-- ⏳ Countdown Timer Card (ตั้งเวลานับถอยหลัง) -->
          <!-- ============================================== -->
          <section class="glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden border border-primary-500/35 shadow-2xl shadow-primary-950/40 space-y-6" id="countdown-timer-section">
            <div class="absolute -top-16 -right-16 w-56 h-56 bg-primary-500/15 rounded-full blur-3xl pointer-events-none"></div>
            <div class="absolute -bottom-16 -left-16 w-56 h-56 bg-accent-500/15 rounded-full blur-3xl pointer-events-none"></div>

            <div class="relative z-10 space-y-6">

              <!-- Header of Countdown Card -->
              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-surface-800/80">
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <span class="text-2xl">⏳</span>
                    <h2 class="text-xl font-extrabold text-white tracking-wide">
                      ตัวนับเวลาถอยหลัง (Countdown Timer)
                    </h2>
                  </div>
                  <p class="text-xs text-surface-400 leading-relaxed">
                    กำหนดเวลาเองได้ กดเริ่มแล้วสลับไปดูอนิเมะหรือ YouTube เต็มจอ เมื่อครบเวลาจะเด้งเตือนมุมขวาล่างพร้อมเสียง
                  </p>
                </div>

                <!-- Status Badge -->
                <div class="flex-shrink-0">
                  @if (hg.mode() === 'off') {
                    <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-800/80 border border-surface-700/60 text-surface-400 text-xs font-semibold">
                      <span>🔕</span> ปิดการเตือนอยู่
                    </span>
                  } @else if (hg.countdownRemainingSec() === 0) {
                    <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-accent-500/25 border border-accent-500/60 text-accent-300 text-xs font-semibold animate-bounce">
                      <span>🎉</span> ครบเวลาแล้ว!
                    </span>
                  } @else if (hg.countdownIsRunning()) {
                    <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-semibold">
                      <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      กำลังนับถอยหลัง
                    </span>
                  } @else if (hg.countdownRemainingSec() < hg.countdownDurationSec()) {
                    <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold">
                      <span>⏸️</span> หยุดชั่วคราว
                    </span>
                  } @else {
                    <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-800/90 border border-surface-700 text-surface-300 text-xs font-semibold">
                      <span>⏱️</span> พร้อมเริ่มนับ
                    </span>
                  }
                </div>
              </div>

              <!-- Browser Permission Warning if 'denied' -->
              @if (hg.browserPermission() === 'denied') {
                <div class="p-4 rounded-2xl bg-error/15 border-2 border-error/50 text-error space-y-2 animate-fade-in" id="notification-permission-denied-alert">
                  <div class="flex items-center justify-between">
                    <p class="font-bold text-sm flex items-center gap-2 text-red-300">
                      <span>⚠️ เบราว์เซอร์ถูกตั้งค่าบล็อกการแจ้งเตือน (Notifications: Blocked)</span>
                    </p>
                    <button (click)="checkBrowserPermission()"
                            class="px-3 py-1 rounded-xl bg-surface-900 hover:bg-surface-800 text-white text-xs font-semibold border border-surface-700 transition-all flex items-center gap-1 cursor-pointer">
                      <span>🔄</span> ตรวจสอบสิทธิ์อีกครั้ง
                    </button>
                  </div>
                  <p class="text-xs text-surface-200 leading-relaxed">
                    กล่องข้อความจะไม่สามารถเด้งขึ้นหน้าจอได้จนกว่าจะเปิดสิทธิ์ในเบราว์เซอร์:
                    <br>👉 <strong>กดที่ไอคอนรูปกุญแจ 🔒 หรือรูปตั้งค่า ⚙️ (ซ้ายมือของช่อง URL <code class="bg-surface-950 px-1.5 py-0.5 rounded text-primary-300">localhost:4200</code>) ➜ ตรงหัวข้อ "การแจ้งเตือน" (Notifications) ให้เปลี่ยนเป็น "อนุญาต" (Allow) แล้วกดปุ่มตรวจสอบอีกครั้ง</strong>
                  </p>
                </div>
              } @else if (hg.browserPermission() === 'default') {
                <div class="p-4 rounded-2xl bg-amber-500/15 border-2 border-amber-500/40 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in" id="notification-permission-default-alert">
                  <div class="space-y-1">
                    <p class="font-bold text-sm flex items-center gap-2 text-amber-300">
                      <span>🔔 ยังไม่ได้กดยืนยันอนุญาตการแจ้งเตือน</span>
                    </p>
                    <p class="text-xs text-surface-300 leading-relaxed">
                      กดปุ่มเพื่ออนุญาตให้เบราว์เซอร์ส่งข้อความเตือนเด้งมุมขวาล่างของหน้าจอ แม้จะดู YouTube อยู่ก็ตาม
                    </p>
                  </div>
                  <button (click)="requestNotificationPermission()"
                          class="btn-primary text-xs px-4 py-2 rounded-xl flex-shrink-0 cursor-pointer font-bold">
                    <span>🔔</span> กดยืนยันอนุญาตการแจ้งเตือน
                  </button>
                </div>
              }

              <!-- Personality Finished Alert Banner (shows when time expires) -->
              @if (hg.countdownFinishedAlert(); as alert) {
                <div class="p-5 rounded-2xl bg-gradient-to-r from-accent-600/30 via-primary-600/25 to-accent-600/20 border-2 border-accent-500 shadow-xl shadow-accent-500/20 animate-fade-in relative overflow-hidden" id="countdown-finished-banner">
                  <div class="flex items-start justify-between gap-3">
                    <div class="space-y-1">
                      <div class="flex items-center gap-2">
                        <span class="text-xl">🔔</span>
                        <h3 class="font-extrabold text-base text-white tracking-wide">
                          {{ alert.title }}
                        </h3>
                      </div>
                      <p class="text-sm text-surface-200 leading-relaxed font-medium">
                        {{ alert.body }}
                      </p>
                    </div>
                    <button (click)="hg.clearCountdownAlert()"
                            class="px-3 py-1.5 rounded-xl bg-surface-900/80 hover:bg-surface-800 text-surface-300 hover:text-white text-xs font-semibold border border-surface-700 transition-all cursor-pointer flex-shrink-0"
                            title="ปิดการแจ้งเตือน">
                      ✕ ปิด
                    </button>
                  </div>
                </div>
              }

              @if (hg.mode() === 'off') {
                <!-- Complete OFF State: No timers, no ticking, clean and truly disabled -->
                <div class="p-8 sm:p-12 rounded-3xl bg-surface-950/70 border border-surface-800/80 text-center relative overflow-hidden space-y-4 animate-fade-in" id="countdown-off-state">
                  <div class="w-16 h-16 mx-auto rounded-3xl bg-surface-900 border border-surface-800 flex items-center justify-center text-3xl shadow-inner text-surface-400">
                    🔕
                  </div>
                  <div class="space-y-1.5">
                    <h3 class="text-xl sm:text-2xl font-bold text-surface-200">
                      ปิดการเตือนอยู่
                    </h3>
                    <p class="text-xs sm:text-sm text-surface-400 max-w-md mx-auto leading-relaxed">
                      ระบบการเตือนทั้งหมดถูกปิดไว้ จะไม่มีการนับเวลา เสียงเตือน หรือข้อความรบกวนใดๆ
                    </p>
                  </div>
                  <div class="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button (click)="selectMode('normal')"
                            class="btn-primary text-xs px-5 py-2.5 rounded-xl font-bold cursor-pointer inline-flex items-center gap-2 shadow-lg shadow-primary-500/20 active:scale-95 transition-all">
                      <span>🔔</span>
                      <span>เปิดใช้งานการเตือน (โหมดพอดีๆ)</span>
                    </button>
                    <button (click)="selectMode('often')"
                            class="px-4 py-2.5 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 text-surface-200 text-xs font-semibold cursor-pointer active:scale-95 transition-all">
                      <span>⚡</span>
                      <span>โหมดเตือนบ่อย</span>
                    </button>
                  </div>
                </div>
              } @else {
                <!-- Big Visual Countdown Box -->
                <div class="p-6 sm:p-8 rounded-2xl bg-surface-950/75 border border-surface-800/90 text-center relative overflow-hidden group shadow-inner">
                  <div class="absolute inset-0 bg-gradient-to-b from-primary-500/5 via-transparent to-accent-500/5 pointer-events-none"></div>

                  <div class="relative z-10 space-y-2">
                    <div class="text-[11px] uppercase tracking-widest text-surface-400 font-semibold">
                      เวลาที่เหลืออยู่
                    </div>
                    <div class="text-5xl sm:text-7xl font-black font-mono tracking-wider text-white drop-shadow-[0_0_30px_rgba(99,102,241,0.35)] select-all py-1">
                      {{ hg.countdownFormatted() }}
                    </div>
                    <div class="text-xs text-surface-400 flex items-center justify-center gap-2">
                      <span>ตั้งไว้:</span>
                      <strong class="text-surface-200 font-semibold">{{ formatDurationText(hg.countdownDurationSec()) }}</strong>
                      <span class="text-surface-500">•</span>
                      <span>ผ่านไป {{ hg.countdownProgressPct() }}%</span>
                    </div>
                  </div>

                  <!-- Animated Progress Bar -->
                  <div class="relative z-10 mt-5 w-full bg-surface-900 rounded-full h-3 overflow-hidden border border-surface-800/80 p-0.5">
                    <div class="h-full bg-gradient-to-r from-primary-500 via-accent-500 to-emerald-400 transition-all duration-1000 ease-linear rounded-full shadow-sm"
                         [style.width.%]="hg.countdownProgressPct()"></div>
                  </div>
                </div>

                <!-- Main Control Buttons -->
                <div class="flex flex-wrap items-center gap-3">
                  @if (!hg.countdownIsRunning()) {
                    <button (click)="startTimer()"
                            class="flex-1 min-w-[170px] py-3.5 px-6 rounded-2xl bg-gradient-to-r from-primary-600 via-primary-500 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white font-bold text-base shadow-xl shadow-primary-500/25 hover:shadow-primary-500/40 transition-all transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                            id="btn-countdown-start">
                      <span>▶️</span>
                      <span>เริ่มนับถอยหลัง</span>
                    </button>
                  } @else {
                    <button (click)="pauseTimer()"
                            class="flex-1 min-w-[170px] py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold text-base shadow-xl shadow-amber-500/25 transition-all transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                            id="btn-countdown-pause">
                      <span>⏸️</span>
                      <span>หยุดชั่วคราว</span>
                    </button>
                  }

                  <button (click)="resetTimer()"
                          class="px-5 py-3.5 rounded-2xl bg-surface-900/90 hover:bg-surface-800 text-surface-300 hover:text-white border border-surface-700/80 font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                          id="btn-countdown-reset"
                          title="รีเซ็ตเวลากลับไปเริ่มต้น">
                    <span>🔄</span>
                    <span>รีเซ็ต</span>
                  </button>

                  <button (click)="quickTestSeconds(10)"
                          class="px-4 py-3.5 rounded-2xl bg-primary-500/10 hover:bg-primary-500/20 text-primary-300 hover:text-primary-200 border border-primary-500/30 hover:border-primary-500/60 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ml-auto"
                          id="btn-countdown-test-10s"
                          title="ทดสอบนับถอยหลัง 10 วินาที เพื่อเช็คเสียงและแจ้งเตือนทันที">
                    <span>⚡</span>
                    <span>ทดสอบด่วน 10 วิ</span>
                  </button>
                </div>

                <!-- Dynamic Presets linked to Selected Mode -->
                <div class="space-y-2 pt-2">
                  <div class="flex items-center justify-between">
                    <label class="text-xs font-semibold text-surface-300 flex items-center gap-1.5">
                      <span>⚡ เลือกระยะเวลาตามโหมดการเตือน ({{ currentModeLabel() }}):</span>
                    </label>
                    <span class="text-[11px] text-surface-500">คลิกเพื่อตั้งเวลานับถอยหลัง</span>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    @for (preset of dynamicPresets(); track preset.mins) {
                      <button (click)="selectPresetMinutes(preset.mins)"
                              class="p-3.5 sm:p-4 rounded-2xl border text-center transition-all cursor-pointer relative group"
                              [class]="isPresetActive(preset.mins)
                                ? 'bg-gradient-to-b from-primary-600/35 to-accent-600/25 border-primary-400 text-white shadow-xl shadow-primary-500/20 ring-1 ring-primary-400'
                                : 'bg-surface-900/60 border-surface-800 text-surface-300 hover:border-surface-700 hover:bg-surface-800/60'"
                              [attr.id]="'preset-' + preset.mins">
                        @if (preset.recommended) {
                          <span class="absolute -top-2 right-3 px-2 py-0.5 bg-gradient-to-r from-accent-500 to-primary-500 text-[10px] font-black text-white rounded-full uppercase tracking-wider shadow">
                            ⭐ ค่าแนะนำ
                          </span>
                        }
                        <p class="font-extrabold text-base">{{ preset.label }}</p>
                        <p class="text-xs text-surface-400 mt-1">{{ preset.desc }}</p>
                      </button>
                    }
                  </div>
                </div>

                <!-- Custom Duration Input -->
                <div class="p-4 rounded-2xl bg-surface-900/70 border border-surface-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div class="space-y-0.5">
                    <label class="text-xs font-semibold text-surface-200 flex items-center gap-1.5">
                      <span>⚙️ กำหนดเวลาเองตามใจชอบ:</span>
                    </label>
                    <p class="text-[11px] text-surface-400">ระบุจำนวนนาทีที่ต้องการนับถอยหลัง (เช่น 15, 45, 90, 150 นาที)</p>
                  </div>
                  <div class="flex items-center gap-2">
                    <div class="relative w-36">
                      <input type="number"
                             [ngModel]="customCountdownMinutes()"
                             (ngModelChange)="customCountdownMinutes.set($event)"
                             min="1"
                             max="720"
                             class="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-100 text-right pr-12 focus:outline-none focus:border-primary-500 font-mono font-bold"
                             id="input-custom-minutes">
                      <span class="absolute right-3 top-2.5 text-xs text-surface-400 pointer-events-none">นาที</span>
                    </div>
                    <button (click)="applyCustomMinutes()"
                            class="btn-primary text-xs px-4 py-2 rounded-xl cursor-pointer font-semibold whitespace-nowrap"
                            id="btn-apply-custom-minutes">
                      ตั้งเวลา
                    </button>
                  </div>
                </div>
              }

              <!-- Card Footer: Quick Audio & Notification Status -->
              <div class="pt-2 border-t border-surface-800/60 flex flex-wrap items-center justify-between text-xs text-surface-400 gap-2">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full" [class]="hg.desktopNotification() ? 'bg-emerald-400' : 'bg-surface-600'"></span>
                  <span>แจ้งเตือน Windows Desktop: <strong class="text-surface-200">{{ hg.desktopNotification() ? 'เปิดอยู่ (มุมขวาล่าง)' : 'ปิดอยู่' }}</strong></span>
                </div>
                <div class="flex items-center gap-2">
                  <span>เสียงเตือน:</span>
                  <strong class="text-primary-300">{{ currentSoundLabel() }}</strong>
                  <button (click)="hg.playSound()"
                          class="hover:text-white transition-colors cursor-pointer text-[11px] px-2.5 py-1 rounded-lg bg-surface-800 hover:bg-surface-700 border border-surface-700"
                          title="ฟังเสียงเตือน">
                    ▶️ ฟังเสียง
                  </button>
                </div>
              </div>

            </div>
          </section>

          <!-- Health Guardian Settings Section -->
          <section class="glass-card p-6 sm:p-8 rounded-3xl space-y-6" id="health-settings">
            <div class="flex items-center justify-between pb-4 border-b border-surface-800/80">
              <div>
                <h2 class="text-xl font-bold text-surface-100 flex items-center gap-2">
                  <span>🛡️ ตั้งค่าเพื่อนเตือนสุขภาพ</span>
                </h2>
                <p class="text-xs text-surface-400 mt-1">เพื่อนที่เป็นห่วง ไม่ใช่ผู้คุม — เตือนเบาๆ ไม่ขัดจังหวะการดู</p>
              </div>
              @if (hg.isSnoozedToday()) {
                <span class="px-3 py-1 rounded-full bg-warning/20 border border-warning/40 text-warning text-xs font-semibold">
                  🔕 ปิดเตือนวันนี้แล้ว
                </span>
              }
            </div>

            <!-- Personality Selection -->
            <div class="space-y-3" id="personality-selection">
              <label class="text-sm font-semibold text-surface-200 flex items-center gap-2">
                <span>🎭 บุคลิกเพื่อนเตือน (เลือกสไตล์ที่ชอบ)</span>
              </label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                @for (p of personalities; track p.key) {
                  <button (click)="selectPersonality(p.key)"
                          class="p-4 rounded-2xl text-left transition-all duration-200 border cursor-pointer relative overflow-hidden"
                          [class]="hg.personality() === p.key
                            ? 'bg-gradient-to-br from-accent-600/25 to-primary-600/20 border-accent-500 shadow-lg shadow-accent-500/10 text-white'
                            : 'bg-surface-900/60 border-surface-800 text-surface-300 hover:border-surface-700 hover:bg-surface-800/40'"
                          [attr.id]="'personality-' + p.key">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-sm text-surface-100">{{ p.label }}</span>
                      @if (hg.personality() === p.key) {
                        <span class="w-5 h-5 rounded-full bg-accent-500 text-white flex items-center justify-center text-xs font-bold">✓</span>
                      }
                    </div>
                    <p class="text-xs text-surface-400 mt-1.5 leading-relaxed">{{ p.desc }}</p>
                  </button>
                }
              </div>
            </div>

            <!-- Mode Selection -->
            <div class="space-y-3 pt-2" id="mode-selection">
              <label class="text-sm font-semibold text-surface-200 flex items-center gap-2">
                <span>⏰ ความถี่และโหมดการเตือน</span>
              </label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                @for (mode of modes; track mode.key) {
                  <button (click)="selectMode(mode.key)"
                          class="p-4 rounded-2xl text-left transition-all duration-200 border cursor-pointer"
                          [class]="hg.mode() === mode.key
                            ? 'bg-gradient-to-br from-primary-600/25 to-accent-600/20 border-primary-500 shadow-lg shadow-primary-500/10 text-white'
                            : 'bg-surface-900/60 border-surface-800 text-surface-300 hover:border-surface-700 hover:bg-surface-800/40'"
                          [attr.id]="'mode-' + mode.key">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-sm text-surface-100">{{ mode.label }}</span>
                      @if (hg.mode() === mode.key) {
                        <span class="w-5 h-5 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">✓</span>
                      }
                    </div>
                    @if (mode.desc) {
                      <p class="text-xs text-surface-400 mt-1.5 leading-relaxed">{{ mode.desc }}</p>
                    }
                  </button>
                }
              </div>
            </div>

            <!-- Custom Thresholds -->
            @if (hg.mode() === 'custom') {
              <div class="space-y-3 p-5 rounded-2xl bg-surface-900/90 border border-primary-500/30 animate-fade-in" id="custom-thresholds">
                <label class="text-sm font-semibold text-primary-300">⚙️ กำหนดเวลาเตือนด้วยตนเอง (นาที)</label>
                <div class="grid grid-cols-3 gap-3">
                  @for (i of [0, 1, 2]; track i) {
                    <div>
                      <label class="text-xs text-surface-400 mb-1.5 block">ระดับที่ {{ i + 1 }}</label>
                      <input type="number"
                             [ngModel]="customValues()[i]"
                             (ngModelChange)="updateCustomValue(i, $event)"
                             [min]="30"
                             class="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-100 focus:outline-none focus:border-primary-500">
                    </div>
                  }
                </div>
                @if (customError()) {
                  <p class="text-xs text-error">{{ customError() }}</p>
                }
                <button (click)="saveCustom()" class="btn-primary text-xs px-4 py-2 rounded-xl mt-2 cursor-pointer" id="save-custom-btn">
                  💾 บันทึกการตั้งค่าเวลา
                </button>
              </div>
            }

            <!-- Sound & Desktop Notification Settings -->
            <div class="space-y-4 pt-4 border-t border-surface-800/80" id="notification-channels-section">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-sm font-semibold text-surface-200 flex items-center gap-2">
                    <span>🔔 การแจ้งเตือนบนหน้าจอ (Windows Desktop Toast)</span>
                  </h3>
                  <p class="text-xs text-surface-400 mt-0.5">
                    เด้งเตือนมุมขวาล่างของหน้าจอ แม้จะดู YouTube เต็มจอ (Fullscreen) หรือสลับไปแท็บอื่น
                  </p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox"
                         [checked]="hg.desktopNotification()"
                         (change)="toggleDesktopNotification($event)"
                         class="sr-only peer">
                  <div class="w-11 h-6 bg-surface-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>

              <!-- Sound Selector -->
              <div class="space-y-2 pt-2">
                <label class="text-xs font-semibold text-surface-300 flex items-center gap-2">
                  <span>🔊 เสียงเตือนตอนเริ่มแจ้งเตือน (เลือกเสียงที่ต้องการ)</span>
                </label>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  @for (s of soundList; track s.key) {
                    <button (click)="selectSound(s.key)"
                            class="px-3.5 py-2.5 rounded-xl text-left transition-all duration-200 border cursor-pointer flex items-center justify-between"
                            [class]="hg.sound() === s.key
                              ? 'bg-primary-600/25 border-primary-500 text-primary-200 shadow-sm'
                              : 'bg-surface-900/60 border-surface-800 text-surface-300 hover:border-surface-700 hover:bg-surface-800/40'">
                      <span class="text-xs font-medium">{{ s.label }}</span>
                      <span class="text-xs opacity-75">▶️ ฟังเสียง</span>
                    </button>
                  }
                </div>
              </div>

              <!-- Custom Sound Upload Section -->
              @if (auth.isLoggedIn()) {
                <div class="space-y-4 pt-3" id="custom-sound-section">
                  <div class="flex items-center justify-between">
                    <h3 class="text-xs font-semibold text-surface-300 flex items-center gap-2">
                      <span>🎤 เสียงที่อัปโหลดเอง (MP3 - สูงสุด 10MB)</span>
                    </h3>
                    <span class="text-[11px] text-surface-500">เก็บแยกตามบัญชีผู้ใช้</span>
                  </div>

                  <!-- Upload Area -->
                  <div class="p-4 rounded-2xl bg-surface-900/70 border-2 border-dashed border-surface-700 hover:border-primary-500/50 transition-all space-y-3" id="custom-sound-upload-area">
                    <div class="flex flex-col sm:flex-row sm:items-end gap-3">
                      <div class="flex-1 space-y-1">
                        <label class="text-xs text-surface-300 font-medium">🎧 ตั้งชื่อเสียง:</label>
                        <input type="text"
                               [(ngModel)]="customSoundName"
                               placeholder="เช่น เสียงปลุกแมวน่ารัก"
                               class="w-full bg-surface-950 border border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-100 focus:outline-none focus:border-primary-500 placeholder:text-surface-500"
                               id="input-custom-sound-name">
                      </div>
                      <div class="flex items-center gap-2">
                        <button (click)="triggerFileInput()"
                                class="px-4 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 text-surface-200 text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5"
                                id="btn-choose-sound-file">
                          <span>📂</span>
                          <span>{{ selectedFileName() || 'เลือกไฟล์ MP3' }}</span>
                        </button>
                        <input #soundFileInput
                               type="file"
                               accept="audio/mpeg,audio/mp3,audio/*"
                               (change)="onSoundFileSelected($event)"
                               class="hidden"
                               id="input-sound-file">
                        <button (click)="uploadCustomSound()"
                                [disabled]="!selectedSoundFile() || uploadingSoundFile()"
                                class="px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                                [class]="selectedSoundFile() && !uploadingSoundFile()
                                  ? 'bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white shadow-lg shadow-primary-500/20'
                                  : 'bg-surface-800 text-surface-500 cursor-not-allowed border border-surface-700'"
                                id="btn-upload-custom-sound">
                          @if (uploadingSoundFile()) {
                            <span class="animate-spin">⏳</span>
                            <span>กำลังอัปโหลด...</span>
                          } @else {
                            <span>⬆️</span>
                            <span>อัปโหลดเสียง</span>
                          }
                        </button>
                      </div>
                    </div>
                    @if (uploadFeedback()) {
                      <p class="text-xs font-medium animate-fade-in" [class]="uploadFeedback().startsWith('✓') ? 'text-emerald-400' : 'text-red-400'">
                        {{ uploadFeedback() }}
                      </p>
                    }
                  </div>

                  <!-- Uploaded Custom Sounds List -->
                  @if (hg.customSounds().length > 0) {
                    <div class="space-y-2" id="custom-sounds-list">
                      <div class="text-xs text-surface-400 font-semibold flex items-center justify-between">
                        <span>🎵 เสียงที่อัปโหลดแล้ว ({{ hg.customSounds().length }} เสียง)</span>
                      </div>
                      @for (cs of hg.customSounds(); track cs.id) {
                        <div class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl transition-all duration-200 border"
                             [class]="hg.sound() === 'custom:' + cs.id
                               ? 'bg-primary-600/25 border-primary-500 text-primary-200 shadow-sm'
                               : 'bg-surface-900/60 border-surface-800 text-surface-300 hover:border-surface-700 hover:bg-surface-800/40'">
                          <button (click)="selectSound('custom:' + cs.id)"
                                  class="flex-1 text-left flex items-center gap-2.5 cursor-pointer min-w-0">
                            <span class="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                                  [class]="hg.sound() === 'custom:' + cs.id ? 'bg-primary-500/30 text-primary-300' : 'bg-surface-800 text-surface-400'">
                              🎤
                            </span>
                            <div class="min-w-0 flex-1">
                              <p class="text-xs font-semibold truncate">{{ cs.name }}</p>
                              <p class="text-[10px] text-surface-500 truncate">{{ formatFileSize(cs.blob.size) }} • {{ formatDate(cs.createdAt) }}</p>
                            </div>
                            @if (hg.sound() === 'custom:' + cs.id) {
                              <span class="w-5 h-5 rounded-full bg-primary-500 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">✓</span>
                            }
                          </button>
                          <div class="flex items-center gap-1 flex-shrink-0">
                            <button (click)="previewCustomSound(cs.id)"
                                    class="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-white transition-all cursor-pointer text-[11px]"
                                    title="ฟังเสียง">
                              ▶️
                            </button>
                            <button (click)="deleteCustomSound(cs.id, cs.name)"
                                    class="p-1.5 rounded-lg hover:bg-red-500/20 text-surface-400 hover:text-red-400 transition-all cursor-pointer text-[11px]"
                                    title="ลบเสียงนี้">
                              🗑️
                            </button>
                          </div>
                        </div>
                      }
                    </div>
                  }
                </div>
              } @else {
                <div class="p-4 rounded-2xl bg-surface-900/60 border border-surface-800 text-center space-y-2" id="custom-sound-login-required">
                  <p class="text-xs text-surface-400">🔒 เข้าสู่ระบบเพื่ออัปโหลดเสียงที่กำหนดเอง</p>
                  <p class="text-[11px] text-surface-500">เสียงจะถูกเก็บแยกตามบัญชีผู้ใช้ บัญชีอื่นจะไม่เห็น</p>
                </div>
              }

              <!-- Test Button -->
              <div class="pt-2 flex items-center gap-3">
                <button (click)="testNotification()"
                        class="btn-ghost text-xs px-4 py-2 rounded-xl flex items-center gap-2 border border-surface-700/60 hover:border-primary-500/50 cursor-pointer"
                        id="test-notification-btn">
                  <span>🔔 ทดสอบยิงแจ้งเตือนมุมขวาล่าง + เล่นเสียง</span>
                </button>
                @if (testFeedback()) {
                  <span class="text-xs text-emerald-400 font-medium animate-fade-in">
                    {{ testFeedback() }}
                  </span>
                }
              </div>
            </div>

            <!-- Privacy Note -->
            <div class="flex items-center gap-3 text-xs text-surface-400 bg-surface-900/60 rounded-2xl p-4 border border-surface-800">
              <span class="text-lg">🔒</span>
              <p>ข้อมูลสุขภาพและเวลาการดูของคุณเก็บไว้เฉพาะในบราวเซอร์เครื่องนี้ ไม่มีการส่งข้อมูลส่วนตัวออกภายนอก</p>
            </div>
          </section>

        </div>

        <!-- Right Column: Account & Cloud Sync + About (5 Cols on LG, 4 on XL) -->
        <div class="lg:col-span-5 xl:col-span-4 space-y-6">

          <!-- Account & Cloud Sync Section -->
          <section class="glass-card p-6 sm:p-7 rounded-3xl space-y-4" id="account-settings">
            <div>
              <div class="flex items-center justify-between">
                <h2 class="text-lg font-bold text-surface-100 flex items-center gap-2">
                  <span>👤 บัญชี & คลาวด์ซิงค์</span>
                </h2>
                @if (auth.isLoggedIn()) {
                  <span class="px-2.5 py-0.5 rounded-full bg-success/20 border border-success/40 text-success text-[11px] font-semibold">
                    เชื่อมต่อแล้ว ☁️
                  </span>
                }
              </div>
              <p class="text-xs text-surface-400 mt-1 leading-relaxed">
                ซิงค์ Watchlist กับบัญชี Google เพื่อให้ข้อมูลไม่สูญหายและเปิดได้ทุกเครื่อง
              </p>
            </div>

            @if (!auth.isLoggedIn()) {
              <div class="p-5 rounded-2xl bg-surface-900/80 border border-surface-800 text-center space-y-3">
                <div class="w-12 h-12 mx-auto rounded-2xl bg-surface-800 flex items-center justify-center text-2xl">
                  ☁️
                </div>
                <div class="space-y-1">
                  <p class="text-sm font-semibold text-surface-200">ยังไม่ได้เข้าสู่ระบบ</p>
                  <p class="text-xs text-surface-400 leading-relaxed">
                    ข้อมูล Watchlist ปัจจุบันจะถูกสำรองขึ้นบัญชี Google ทันทีเมื่อเข้าสู่ระบบ
                  </p>
                </div>
                <button (click)="login()"
                        class="btn-primary w-full justify-center flex items-center gap-2 text-xs py-2.5 rounded-xl cursor-pointer"
                        id="settings-login-btn">
                  <span>🔑 เข้าสู่ระบบด้วย Google</span>
                </button>
              </div>
            } @else {
              <div class="p-4 rounded-2xl bg-surface-900/90 border border-surface-800 space-y-4">
                <div class="flex items-center gap-3">
                  @if (auth.userProfile()?.photoURL) {
                    <img [src]="auth.userProfile()?.photoURL"
                         alt="avatar"
                         referrerpolicy="no-referrer"
                         class="w-12 h-12 rounded-full ring-2 ring-primary-500/40 object-cover flex-shrink-0">
                  } @else {
                    <div class="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center font-bold text-white text-lg flex-shrink-0">
                      {{ auth.userProfile()?.displayName?.slice(0, 1) || 'U' }}
                    </div>
                  }
                  <div class="min-w-0 flex-1">
                    <p class="font-bold text-sm text-surface-100 truncate">{{ auth.userProfile()?.displayName }}</p>
                    <p class="text-xs text-surface-400 truncate">{{ auth.userProfile()?.email }}</p>
                  </div>
                </div>

                <!-- Sync Status Details -->
                <div class="pt-3 border-t border-surface-800/80 space-y-2 text-xs">
                  <div class="flex items-center justify-between text-surface-400">
                    <span>Watchlist ในคลาวด์:</span>
                    <strong class="text-primary-300 font-semibold">{{ watchlist.count() }} เรื่อง</strong>
                  </div>
                  <div class="flex items-center justify-between text-surface-500 text-[11px]">
                    <span>สถานะซิงค์:</span>
                    <span class="flex items-center gap-1.5 text-emerald-400 font-medium">
                      <span class="w-2 h-2 rounded-full" [class]="watchlist.isSyncing() ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'"></span>
                      {{ watchlist.isSyncing() ? 'กำลังเชื่อมต่อ...' : 'ซิงค์แบบเรียลไทม์' }}
                    </span>
                  </div>
                </div>

                <button (click)="logout()"
                        class="w-full py-2 rounded-xl border border-error/30 hover:bg-error/15 text-error text-xs font-semibold transition-all cursor-pointer text-center"
                        id="settings-logout-btn">
                  🚪 ออกจากระบบ
                </button>
              </div>
            }
          </section>

          <!-- About Section -->
          <section class="glass-card p-6 sm:p-7 rounded-3xl space-y-3" id="about-section">
            <h2 class="text-base font-bold text-surface-100 flex items-center gap-2">
              <span>📺 เกี่ยวกับ AniFriend</span>
            </h2>
            <div class="space-y-2 text-xs text-surface-400 leading-relaxed">
              <p>เว็บแอปพลิเคชันค้นหาอนิเมะ ติดตามตารางฉายประจำซีซั่น จัดการ Watchlist พร้อมเพื่อนเตือนสุขภาพที่ไม่รบกวนการชม</p>
              <div class="pt-2 border-t border-surface-800/60 space-y-1">
                <p>ข้อมูลจาก <span class="text-surface-200">MyAnimeList & AniList</span></p>
                <p>เชื่อมต่อผ่าน <span class="text-surface-200">GraphQL & Jikan REST API v4</span></p>
                <p class="text-surface-500 text-[10px]">ลิขสิทธิ์ทั้งหมดเป็นของเจ้าของแต่ละราย</p>
              </div>
            </div>
          </section>

      </div>

      <!-- Floating Alert Notification (Always visible at bottom-right corner) -->
      @if (hg.countdownFinishedAlert(); as alert) {
        <div class="fixed bottom-6 right-6 z-50 max-w-sm sm:max-w-md w-[calc(100%-3rem)] p-5 rounded-3xl bg-surface-900/95 border-2 border-primary-500 shadow-2xl shadow-primary-950/90 backdrop-blur-2xl animate-bounce text-white space-y-3" id="floating-alert-toast">
          <div class="flex items-start justify-between gap-3">
            <h4 class="font-extrabold text-sm sm:text-base text-primary-300 flex items-center gap-2">
              <span>🔔</span>
              <span>{{ alert.title }}</span>
            </h4>
            <button (click)="hg.clearCountdownAlert()" class="text-surface-400 hover:text-white text-xs px-2 py-1 rounded-lg bg-surface-800 hover:bg-surface-700 border border-surface-700 cursor-pointer">✕</button>
          </div>
          <p class="text-xs sm:text-sm text-surface-200 leading-relaxed font-medium">{{ alert.body }}</p>
          <div class="pt-1 flex items-center justify-between">
            <span class="text-[11px] text-surface-400">Health Guardian เตือนตามเวลาที่คุณตั้ง</span>
            <button (click)="hg.clearCountdownAlert()" class="btn-primary text-xs px-4 py-2 rounded-xl font-bold cursor-pointer">
              รับทราบแล้ว 👍
            </button>
          </div>
        </div>
      }

    </div>
  `
})
export class SettingsComponent {
  protected hg = inject(HealthGuardianService);
  protected auth = inject(AuthService);
  protected watchlist = inject(WatchlistService);

  async login() {
    try {
      await this.auth.loginWithGoogle();
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        alert('เข้าสู่ระบบไม่สำเร็จ: ' + (err.message || err));
      }
    }
  }

  async logout() {
    await this.auth.logout();
  }

  customValues = signal<number[]>([...this.hg.customThresholds()]);
  customError = signal('');

  // ─── Countdown Timer Properties ───
  customCountdownMinutes = signal<number>(90);

  readonly currentSoundLabel = computed(() => {
    const s = this.hg.sound();
    if (s.startsWith('custom:')) {
      return this.hg.getCustomSoundName(s);
    }
    return SOUND_LABELS[s] || 'ไม่มี';
  });
  readonly currentModeLabel = computed(() => MODE_LABELS[this.hg.mode()] || 'โหมดปัจจุบัน');

  readonly dynamicPresets = computed(() => {
    if (this.hg.mode() === 'off') {
      return [];
    }
    let thresholds = this.hg.thresholds();
    if (!thresholds || thresholds.length === 0) {
      thresholds = this.hg.customThresholds();
    }
    if (!thresholds || thresholds.length === 0) {
      thresholds = [90, 150, 240];
    }

    return thresholds.map((mins, idx) => {
      const label = formatMinutesToThai(mins);
      const desc = `ระดับที่ ${idx + 1} (${mins} นาที)`;
      return {
        mins,
        label,
        desc,
        recommended: idx === 0,
      };
    });
  });

  isPresetActive(mins: number): boolean {
    return Math.round(this.hg.countdownDurationSec() / 60) === mins;
  }

  formatDurationText(sec: number): string {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0 && m > 0) return `${h} ชม. ${m} นาที`;
    if (h > 0) return `${h} ชั่วโมง`;
    if (m > 0 && s > 0) return `${m} นาที ${s} วินาที`;
    if (m > 0) return `${m} นาที`;
    return `${s} วินาที`;
  }

  async startTimer() {
    if (this.hg.desktopNotification()) {
      await this.hg.requestPermission();
    }
    this.hg.startCountdown();
  }

  pauseTimer() {
    this.hg.pauseCountdown();
  }

  resetTimer() {
    this.hg.resetCountdown();
  }

  selectPresetMinutes(mins: number) {
    this.customCountdownMinutes.set(mins);
    this.hg.setCountdownMinutes(mins);
  }

  applyCustomMinutes() {
    const mins = Number(this.customCountdownMinutes());
    if (mins && mins > 0) {
      this.hg.setCountdownMinutes(mins);
    }
  }

  async quickTestSeconds(sec: number) {
    this.hg.setCountdownSeconds(sec);
    await this.startTimer();
  }

  modes: Array<{ key: HealthMode; label: string; desc: string }> = [
    { key: 'often',  label: MODE_LABELS['often'],  desc: 'เตือนที่ 1.5, 2.5, 4 ชั่วโมง' },
    { key: 'normal', label: MODE_LABELS['normal'], desc: 'เตือนที่ 2, 3.5, 5 ชั่วโมง (ค่าเริ่มต้น)' },
    { key: 'rare',   label: MODE_LABELS['rare'],   desc: 'เตือนที่ 3, 5, 7 ชั่วโมง' },
    { key: 'off',    label: MODE_LABELS['off'],    desc: 'ไม่เตือนเลย' },
    { key: 'custom', label: MODE_LABELS['custom'], desc: 'กำหนดเวลาเตือนเอง' },
  ];

  personalities: Array<{ key: PersonalityType; label: string; desc: string }> = [
    { key: 'caring',   label: PERSONALITY_LABELS['caring'],   desc: PERSONALITY_DESCRIPTIONS['caring'] },
    { key: 'funny',    label: PERSONALITY_LABELS['funny'],    desc: PERSONALITY_DESCRIPTIONS['funny'] },
    { key: 'tsundere', label: PERSONALITY_LABELS['tsundere'], desc: PERSONALITY_DESCRIPTIONS['tsundere'] },
    { key: 'senpai',   label: PERSONALITY_LABELS['senpai'],   desc: PERSONALITY_DESCRIPTIONS['senpai'] },
    { key: 'chill',    label: PERSONALITY_LABELS['chill'],    desc: PERSONALITY_DESCRIPTIONS['chill'] },
  ];

  soundList: Array<{ key: SoundType; label: string }> = [
    { key: 'gentle',  label: SOUND_LABELS['gentle'] },
    { key: 'chime',   label: SOUND_LABELS['chime'] },
    { key: 'digital', label: SOUND_LABELS['digital'] },
    { key: 'nature',  label: SOUND_LABELS['nature'] },
    { key: 'off',     label: SOUND_LABELS['off'] },
  ];

  testFeedback = signal('');

  // ─── Custom Sound Upload Properties ───
  customSoundName = '';
  selectedSoundFile = signal<File | null>(null);
  selectedFileName = signal('');
  uploadingSoundFile = signal(false);
  uploadFeedback = signal('');
  @ViewChild('soundFileInput') soundFileInput!: ElementRef<HTMLInputElement>;

  selectMode(mode: HealthMode) {
    this.hg.setMode(mode);
    if (mode === 'custom') {
      this.customValues.set([...this.hg.customThresholds()]);
    }
    // Update countdown timer immediately to the 1st threshold of the selected mode
    const thresholds = mode === 'custom' ? this.hg.customThresholds() : this.hg.thresholds();
    if (thresholds && thresholds.length > 0) {
      const firstMins = thresholds[0];
      this.customCountdownMinutes.set(firstMins);
      this.hg.setCountdownMinutes(firstMins);
    }
  }

  selectPersonality(personality: PersonalityType) {
    this.hg.setPersonality(personality);
  }

  selectSound(sound: SoundType) {
    this.hg.setSound(sound);
  }

  toggleDesktopNotification(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.hg.setDesktopNotification(checked);
  }

  async testNotification() {
    this.hg.playSound();
    const alertData = COUNTDOWN_PERSONALITY_ALERTS[this.hg.personality()] || COUNTDOWN_PERSONALITY_ALERTS.caring;
    const randomMsg = alertData.messages[Math.floor(Math.random() * alertData.messages.length)];
    const success = await this.hg.showSystemNotification(
      alertData.title,
      randomMsg
    );
    if (success) {
      this.testFeedback.set('✓ ยิงการแจ้งเตือนสำเร็จแล้ว!');
    } else {
      this.testFeedback.set('⚠️ โปรดกดยอมรับสิทธิ์แจ้งเตือนในเบราว์เซอร์');
    }
    setTimeout(() => this.testFeedback.set(''), 4000);
  }

  updateCustomValue(index: number, value: number) {
    this.customValues.update(vals => {
      const newVals = [...vals];
      newVals[index] = value;
      return newVals;
    });
    this.customError.set('');
  }

  saveCustom() {
    const vals = this.customValues();

    if (vals.some(v => v < 1)) {
      this.customError.set('ค่าขั้นต่ำต้องไม่น้อยกว่า 1 นาที');
      return;
    }

    for (let i = 1; i < vals.length; i++) {
      if (vals[i] <= vals[i - 1]) {
        this.customError.set('ระดับต้องเรียงจากน้อยไปมาก');
        return;
      }
    }

    const success = this.hg.setCustomThresholds(vals);
    if (success) {
      this.customError.set('✓ บันทึกเวลาเตือนสำเร็จแล้ว');
      // Update countdown timer immediately to the 1st level of custom thresholds!
      if (vals.length > 0) {
        this.customCountdownMinutes.set(vals[0]);
        this.hg.setCountdownMinutes(vals[0]);
      }
      setTimeout(() => this.customError.set(''), 3000);
    }
  }

  checkBrowserPermission() {
    const res = this.hg.checkPermission();
    if (res === 'granted') {
      this.testFeedback.set('✓ อนุญาตการแจ้งเตือนสำเร็จแล้ว!');
      setTimeout(() => this.testFeedback.set(''), 4000);
    }
  }

  async requestNotificationPermission() {
    const res = await this.hg.requestPermission();
    if (res === 'granted') {
      this.testFeedback.set('✓ อนุญาตการแจ้งเตือนสำเร็จแล้ว!');
      this.testNotification();
    } else if (res === 'denied') {
      this.testFeedback.set('⚠️ เบราว์เซอร์บล็อกการแจ้งเตือน โปรดเปิดสิทธิ์ที่รูป 🔒 หน้า URL');
    }
    setTimeout(() => this.testFeedback.set(''), 5000);
  }

  // ─── Custom Sound Upload Methods ───

  triggerFileInput(): void {
    this.soundFileInput?.nativeElement?.click();
  }

  onSoundFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      if (!file.type.startsWith('audio/')) {
        this.uploadFeedback.set('⚠️ ไฟล์นี้ไม่ใช่ไฟล์เสียง โปรดเลือกไฟล์ MP3');
        setTimeout(() => this.uploadFeedback.set(''), 4000);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        this.uploadFeedback.set('⚠️ ไฟล์ใหญ่เกินไป (10MB สูงสุด)');
        setTimeout(() => this.uploadFeedback.set(''), 4000);
        return;
      }
      this.selectedSoundFile.set(file);
      this.selectedFileName.set(file.name);
      // Auto-fill name from filename if empty
      if (!this.customSoundName) {
        this.customSoundName = file.name.replace(/\.[^/.]+$/, '');
      }
    }
  }

  async uploadCustomSound(): Promise<void> {
    const file = this.selectedSoundFile();
    if (!file) return;

    this.uploadingSoundFile.set(true);
    this.uploadFeedback.set('');

    const name = this.customSoundName.trim() || file.name.replace(/\.[^/.]+$/, '');
    const success = await this.hg.uploadCustomSound(file, name);

    this.uploadingSoundFile.set(false);

    if (success) {
      this.uploadFeedback.set(`✓ อัปโหลดเสียง "${name}" สำเร็จแล้ว!`);
      // Reset inputs
      this.customSoundName = '';
      this.selectedSoundFile.set(null);
      this.selectedFileName.set('');
      if (this.soundFileInput?.nativeElement) {
        this.soundFileInput.nativeElement.value = '';
      }
    } else {
      this.uploadFeedback.set('⚠️ อัปโหลดไม่สำเร็จ โปรดตรวจสอบไฟล์และลองใหม่');
    }
    setTimeout(() => this.uploadFeedback.set(''), 5000);
  }

  async deleteCustomSound(id: string, name: string): Promise<void> {
    if (!confirm(`ลบเสียง "${name}" ออกหรือไม่?`)) return;
    const success = await this.hg.deleteCustomSound(id);
    if (success) {
      this.uploadFeedback.set(`✓ ลบเสียง "${name}" เรียบร้อยแล้ว`);
    } else {
      this.uploadFeedback.set('⚠️ ลบเสียงไม่สำเร็จ');
    }
    setTimeout(() => this.uploadFeedback.set(''), 4000);
  }

  previewCustomSound(id: string): void {
    this.hg.playSound(`custom:${id}`);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  formatDate(ts: number): string {
    return new Date(ts).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  }
}
