import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    title: 'AniFriend — ค้นพบอนิเมะยอดฮิต & ซีซั่นปัจจุบัน',
  },
  {
    path: 'search',
    loadComponent: () => import('./features/search/search.component').then(m => m.SearchComponent),
    title: 'AniFriend — ค้นหาอนิเมะ',
  },
  {
    path: 'anime/:id',
    loadComponent: () => import('./features/detail/detail.component').then(m => m.DetailComponent),
    title: 'AniFriend — รายละเอียดอนิเมะ',
  },
  {
    path: 'watchlist',
    loadComponent: () => import('./features/watchlist/watchlist.component').then(m => m.WatchlistComponent),
    title: 'AniFriend — Watchlist ของฉัน',
  },
  {
    path: 'rankings',
    loadComponent: () => import('./features/rankings/rankings.component').then(m => m.RankingsComponent),
    title: 'AniFriend — อันดับอนิเมะคะแนนสูงสุด',
  },
  {
    path: 'popular',
    loadComponent: () => import('./features/popular/popular.component').then(m => m.PopularComponent),
    title: 'AniFriend — อนิเมะยอดฮิตตลอดกาล',
  },
  {
    path: 'calendar',
    loadComponent: () => import('./features/calendar/calendar.component').then(m => m.CalendarComponent),
    title: 'AniFriend — ปฏิทินตอนใหม่ของเรื่องที่ดูอยู่',
  },
  {
    path: 'stats',
    loadComponent: () => import('./features/stats/stats.component').then(m => m.StatsComponent),
    title: 'AniFriend — สถิติการดู & Achievements',
  },
  {
    path: 'settings',
    loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent),
    title: 'AniFriend — ตั้งค่า & Health Guardian',
  },
  {
    path: 'roulette',
    loadComponent: () => import('./features/roulette/roulette.component').then(m => m.RouletteComponent),
    title: 'AniFriend — 🎲 วงล้อสุ่มอนิเมะ & ค้นหาตามอารมณ์',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
