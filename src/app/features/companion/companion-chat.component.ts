import { Component, inject, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanionService } from '../../core/companion.service';

@Component({
  selector: 'app-companion-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styles: [`
    .chat-messages::-webkit-scrollbar { width: 4px; }
    .chat-messages::-webkit-scrollbar-track { background: transparent; }
    .chat-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
    .chat-window { animation: slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1) both; }
    .fab-btn { animation: popIn 0.35s cubic-bezier(0.34,1.56,0.64,1) both; }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px) scale(0.92); }
      to   { opacity: 1; transform: none; }
    }
    @keyframes popIn {
      from { transform: scale(0.6); opacity: 0; }
      to   { transform: scale(1); opacity: 1; }
    }
    .typing-dot { animation: blink 1.2s infinite; }
    .typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .typing-dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes blink { 0%,80%,100% { opacity: 0.3; } 40% { opacity: 1; } }
    .msg-companion { animation: msgIn 0.25s ease both; }
    .msg-user { animation: msgIn 0.2s ease both; }
    @keyframes msgIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
    .char-picker { animation: pickerSlide 0.25s cubic-bezier(0.34,1.56,0.64,1) both; }
    @keyframes pickerSlide {
      from { opacity: 0; transform: translateY(-8px) scale(0.95); }
      to   { opacity: 1; transform: none; }
    }
    .char-item { transition: all 0.15s ease; }
    .char-item:hover { transform: translateY(-1px); }
  `],
  template: `
<!-- Floating Container -->
<div class="fixed bottom-20 right-4 md:bottom-8 md:right-6 z-50 flex flex-col items-end gap-3">

  <!-- Chat Window -->
  @if (companion.isOpen()) {
    <div class="chat-window w-[350px] sm:w-[400px] h-[520px] max-h-[82vh] rounded-3xl overflow-hidden
                bg-surface-950/95 backdrop-blur-2xl
                border border-surface-800/80
                shadow-2xl shadow-black/60
                flex flex-col">

      <!-- Header -->
      <div class="flex items-center justify-between px-4 py-3.5
                  bg-gradient-to-r from-primary-600/20 via-accent-500/15 to-violet-600/15
                  border-b border-surface-800/60 flex-shrink-0 relative">
        <!-- Clickable avatar + name to open character picker -->
        <button (click)="companion.toggleCharacterPicker()"
                class="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                title="เปลี่ยนตัวละคร">
          <div class="w-9 h-9 rounded-2xl bg-gradient-to-br from-primary-500/40 to-accent-500/40
                      border border-primary-400/30 flex items-center justify-center text-xl shadow-inner
                      hover:border-primary-300/60 hover:shadow-primary-500/20 transition-all">
            {{ companion.companionAvatar() }}
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <p class="font-bold text-white text-sm leading-tight">{{ companion.companionName() }}</p>
              <svg class="w-3 h-3 text-surface-400 transition-transform duration-200"
                   [class.rotate-180]="companion.showCharacterPicker()"
                   fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
              </svg>
            </div>
            <div class="flex items-center gap-1.5 mt-0.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span class="text-[10px] text-emerald-400 font-medium">เพื่อนคู่ใจออนไลน์</span>
            </div>
          </div>
        </button>
        <div class="flex items-center gap-1">
          <button (click)="companion.clearHistory()" title="ล้างประวัติ"
                  class="p-2 rounded-xl hover:bg-surface-800 text-surface-400 hover:text-surface-200 text-xs transition-colors cursor-pointer">
            🗑️
          </button>
          <button (click)="companion.close()" title="ปิด"
                  class="p-2 rounded-xl hover:bg-surface-800 text-surface-400 hover:text-surface-200 text-lg leading-none transition-colors cursor-pointer">
            ×
          </button>
        </div>

        <!-- Character Picker Dropdown -->
        @if (companion.showCharacterPicker()) {
          <!-- Backdrop for closing -->
          <div class="fixed inset-0 z-40" (click)="companion.closeCharacterPicker()"></div>
          <div class="char-picker absolute top-full left-0 right-0 z-50
                      bg-surface-900/98 backdrop-blur-2xl
                      border border-surface-700/80
                      rounded-2xl mt-1 mx-2
                      shadow-2xl shadow-black/60
                      overflow-hidden">
            <div class="px-3 pt-3 pb-2">
              <p class="text-[10px] text-surface-400 font-semibold uppercase tracking-wider mb-2">🎭 เลือกตัวละคร</p>
            </div>
            <div class="px-2 pb-2 space-y-0.5 max-h-[240px] overflow-y-auto">
              @for (char of companion.allCharacters(); track char.key) {
                <button (click)="companion.selectCharacter(char.key)"
                        class="char-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all"
                        [class]="char.active
                          ? 'bg-gradient-to-r from-primary-600/25 to-accent-600/20 border border-primary-500/40'
                          : 'hover:bg-surface-800/60 border border-transparent'">
                  <div class="w-8 h-8 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                       [class]="char.active
                         ? 'bg-gradient-to-br from-primary-500/40 to-accent-500/40 border border-primary-400/30'
                         : 'bg-surface-800 border border-surface-700'">
                    {{ char.avatar }}
                  </div>
                  <div class="flex-1 text-left">
                    <p class="text-xs font-bold" [class]="char.active ? 'text-white' : 'text-surface-300'">
                      {{ char.name }}
                    </p>
                    <p class="text-[10px] text-surface-500">{{ getCharDesc(char.key) }}</p>
                  </div>
                  @if (char.active) {
                    <span class="w-5 h-5 rounded-full bg-primary-500 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">✓</span>
                  }
                </button>
              }
            </div>
          </div>
        }
      </div>

      <!-- Messages -->
      <div #messagesEl
           class="chat-messages flex-1 overflow-y-auto p-4 space-y-3 min-h-0"
           (click)="companion.closeCharacterPicker()">
        @if (companion.messages().length === 0) {
          <div class="flex flex-col items-center justify-center h-full py-8 text-center space-y-2">
            <div class="text-4xl">{{ companion.companionAvatar() }}</div>
            <p class="text-surface-400 text-xs">เริ่มการสนทนากันเลย!</p>
          </div>
        }
        @for (msg of companion.messages(); track msg.id) {
          @if (msg.role === 'companion') {
            <div class="msg-companion flex items-end gap-2">
              <div class="w-7 h-7 rounded-xl bg-primary-500/20 border border-primary-400/20
                          flex items-center justify-center text-sm flex-shrink-0">
                {{ companion.companionAvatar() }}
              </div>
              <div class="max-w-[78%] px-3.5 py-2.5 rounded-2xl rounded-bl-sm
                          bg-surface-800/90 border border-surface-700/60
                          text-surface-100 text-xs leading-relaxed whitespace-pre-line">
                {{ msg.text }}
              </div>
            </div>
          } @else {
            <div class="msg-user flex justify-end">
              <div class="max-w-[78%] px-3.5 py-2.5 rounded-2xl rounded-br-sm
                          bg-gradient-to-br from-primary-600/80 to-accent-600/60
                          border border-primary-500/30
                          text-white text-xs leading-relaxed">
                {{ msg.text }}
              </div>
            </div>
          }
        }

        <!-- Typing indicator -->
        @if (companion.isTyping()) {
          <div class="flex items-end gap-2">
            <div class="w-7 h-7 rounded-xl bg-primary-500/20 border border-primary-400/20
                        flex items-center justify-center text-sm flex-shrink-0">
              {{ companion.companionAvatar() }}
            </div>
            <div class="px-4 py-3 rounded-2xl rounded-bl-sm bg-surface-800/90 border border-surface-700/60 flex items-center gap-1">
              <span class="typing-dot w-1.5 h-1.5 rounded-full bg-surface-400 inline-block"></span>
              <span class="typing-dot w-1.5 h-1.5 rounded-full bg-surface-400 inline-block"></span>
              <span class="typing-dot w-1.5 h-1.5 rounded-full bg-surface-400 inline-block"></span>
            </div>
          </div>
        }
        <div #bottomAnchor></div>
      </div>

      <!-- Quick Prompts -->
      <div class="px-3 pb-2 flex gap-1.5 overflow-x-auto flex-shrink-0"
           style="scrollbar-width:none">
        @for (prompt of quickPrompts; track prompt) {
          <button (click)="sendQuick(prompt)"
                  class="flex-shrink-0 px-3 py-1.5 rounded-full bg-surface-800/80 hover:bg-surface-700
                         border border-surface-700 hover:border-surface-600
                         text-[10px] text-surface-300 hover:text-white transition-all cursor-pointer whitespace-nowrap">
            {{ prompt }}
          </button>
        }
      </div>

      <!-- Input -->
      <div class="px-3 pb-3.5 flex-shrink-0">
        <form (submit)="$event.preventDefault(); sendMsg()" class="flex items-center gap-2">
          <input #inputEl [(ngModel)]="inputText" name="msg"
                 placeholder="พิมพ์อะไรก็ได้..."
                 [disabled]="companion.isTyping()"
                 class="flex-1 px-4 py-2.5 rounded-2xl bg-surface-800/80 border border-surface-700
                        focus:border-primary-500 focus:ring-1 focus:ring-primary-500/30
                        text-xs text-surface-100 placeholder:text-surface-500
                        outline-none transition-all disabled:opacity-50"
                 id="companion-input"
                 autocomplete="off">
          <button type="submit"
                  [disabled]="!inputText.trim() || companion.isTyping()"
                  class="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-accent-600
                         flex items-center justify-center text-white text-sm
                         shadow-lg shadow-primary-500/30
                         hover:shadow-xl hover:shadow-primary-500/50
                         active:scale-90 transition-all cursor-pointer
                         disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100">
            ›
          </button>
        </form>
      </div>
    </div>
  }

  <!-- FAB Button -->
  <button (click)="companion.toggle()"
          id="companion-fab-btn"
          class="fab-btn relative w-14 h-14 rounded-2xl
                 bg-gradient-to-br from-primary-600 via-accent-500 to-violet-600
                 shadow-xl shadow-primary-500/40
                 hover:shadow-2xl hover:shadow-primary-500/60
                 hover:scale-110 active:scale-95
                 transition-all duration-300 cursor-pointer
                 flex items-center justify-center
                 border border-primary-400/30">
    <!-- Pulse ring when closed -->
    @if (!companion.isOpen()) {
      <div class="absolute inset-0 rounded-2xl bg-primary-500/30 animate-ping"></div>
    }
    <span class="relative text-2xl transition-transform duration-300"
          [class]="companion.isOpen() ? 'rotate-0' : ''">
      @if (companion.isOpen()) { ✕ } @else { {{ companion.companionAvatar() }} }
    </span>
    <!-- Unread badge (if has messages and closed) -->
    @if (!companion.isOpen() && companion.messages().length > 0) {
      <span class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent-500
                   flex items-center justify-center text-[9px] font-bold text-white
                   shadow-sm shadow-accent-500/60">
        {{ companion.messages().length > 9 ? '9+' : companion.messages().length }}
      </span>
    }
  </button>

</div>
  `,
})
export class CompanionChatComponent implements AfterViewChecked {
  readonly companion = inject(CompanionService);

  @ViewChild('bottomAnchor') private bottomAnchor?: ElementRef<HTMLDivElement>;
  @ViewChild('inputEl') private inputEl?: ElementRef<HTMLInputElement>;

  inputText = '';

  readonly quickPrompts = [
    '🎲 สุ่มอนิเมะให้หน่อย',
    '🔥 อนิเมะมาแรงช่วงนี้มีเรื่องไหน?',
    '👀 ดูกี่ตอนควรพักสายตา?',
    '⚔️ ขอแนวต่อสู้มันส์ๆ',
    '🌸 ขอแนวโรแมนติกฟินๆ',
    '🍃 ขออนิเมะฮีลใจ สบายตา',
    '✨ ขอแนวต่างโลก (Isekai)',
    '🤣 ขอเรื่องตลกคลายเครียด',
    '🍜 เมนูอาหารน่ากินในอนิเมะ',
    '🏆 อนิเมะขึ้นหิ้งตลอดกาล',
    '🎨 ชอบสตูดิโอไหนเป็นพิเศษ?',
    '📺 ดูถูกลิขสิทธิ์ที่ไหนดี?',
    '📋 ลิสต์ดองฉันมีกี่เรื่อง?',
    '😂 เล่ามุกตลกว่าด้วยโอตาคุหน่อย',
  ];

  private readonly charDescriptions: Record<string, string> = {
    caring: 'น่ารัก อ่อนโยน เป็นห่วง~',
    funny: 'สายฮา ตลก มุกเยอะ!',
    tsundere: 'ดุ แต่แอบห่วง! 💢',
    senpai: 'รุ่นพี่ ใจดี เชื่อถือได้',
    chill: 'ชิลๆ สบายๆ ไม่ซีเรียส',
  };

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  getCharDesc(key: string): string {
    return this.charDescriptions[key] ?? '';
  }

  async sendMsg() {
    if (!this.inputText.trim() || this.companion.isTyping()) return;
    const text = this.inputText;
    this.inputText = '';
    await this.companion.sendUserMessage(text);
  }

  async sendQuick(prompt: string) {
    await this.companion.sendUserMessage(prompt);
  }

  private scrollToBottom() {
    this.bottomAnchor?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }
}
