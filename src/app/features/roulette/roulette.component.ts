import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { JikanService, AnimeBasic } from '../../core/jikan.service';
import { WatchlistService } from '../../core/watchlist.service';
import { FALLBACK_TOP_ANIME } from '../../core/fallback-anime.data';

export interface MoodOption {
  id: string;
  emoji: string;
  label: string;
  sublabel: string;
  genres: string[];
  themeColor: string;
  glowColor: string;
  badgeClass: string;
}

export const MOOD_CATEGORIES: MoodOption[] = [
  {
    id: 'comedy',
    emoji: '🤣',
    label: 'อยากหัวเราะจนปวดท้อง',
    sublabel: 'Comedy · อนิเมะตลก',
    genres: ['Comedy'],
    themeColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.4)',
    badgeClass: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 hover:border-amber-400/60 shadow-amber-500/20',
  },
  {
    id: 'romance',
    emoji: '💕',
    label: 'อยากฟินจิกหมอน',
    sublabel: 'Romance · อนิเมะโรแมนซ์',
    genres: ['Romance'],
    themeColor: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 0.4)',
    badgeClass: 'from-pink-500/20 to-rose-500/10 border-pink-500/30 hover:border-pink-400/60 shadow-pink-500/20',
  },
  {
    id: 'action',
    emoji: '⚡',
    label: 'อยากตื่นเต้นลุ้นระทึก',
    sublabel: 'Action · Shonen · Thriller',
    genres: ['Action'],
    themeColor: '#ef4444',
    glowColor: 'rgba(239, 68, 68, 0.4)',
    badgeClass: 'from-red-500/20 to-orange-500/10 border-red-500/30 hover:border-red-400/60 shadow-red-500/20',
  },
  {
    id: 'heal',
    emoji: '🌿',
    label: 'เหนื่อยอยากฮีลใจ',
    sublabel: 'Slice of Life · ผ่อนคลาย',
    genres: ['Slice of Life'],
    themeColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.4)',
    badgeClass: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 hover:border-emerald-400/60 shadow-emerald-500/20',
  },
  {
    id: 'fantasy',
    emoji: '🗡️',
    label: 'อยากผจญภัยต่างโลก',
    sublabel: 'Fantasy · Isekai · Magic',
    genres: ['Fantasy'],
    themeColor: '#8b5cf6',
    glowColor: 'rgba(139, 92, 246, 0.4)',
    badgeClass: 'from-violet-500/20 to-purple-500/10 border-violet-500/30 hover:border-violet-400/60 shadow-violet-500/20',
  },
  {
    id: 'mystery',
    emoji: '🔍',
    label: 'อยากคิดหนักปริศนาเข้ม',
    sublabel: 'Mystery · Psychological',
    genres: ['Mystery'],
    themeColor: '#0ea5e9',
    glowColor: 'rgba(14, 165, 233, 0.4)',
    badgeClass: 'from-sky-500/20 to-blue-500/10 border-sky-500/30 hover:border-sky-400/60 shadow-sky-500/20',
  },
];

// Fallback high quality anime pool for each category
const FALLBACK_CATEGORY_POOLS: Record<string, Partial<AnimeBasic>[]> = {
  comedy: [
    { mal_id: 918, title: 'Gintama', title_english: 'Gintama', score: 8.94, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/10/73249.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/73249.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/10/73249.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/73249.jpg' } } },
    { mal_id: 30831, title: 'Kono Subarashii Sekai ni Shukufuku wo!', title_english: 'KonoSuba: God\'s Blessing on This Wonderful World!', score: 8.11, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/8/77831.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/8/77831.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/8/77831.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/8/77831.jpg' } } },
    { mal_id: 50265, title: 'Spy x Family', title_english: 'SPY x FAMILY', score: 8.50, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795.jpg' } } },
    { mal_id: 47917, title: 'Bocchi the Rock!', title_english: 'BOCCHI THE ROCK!', score: 8.79, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1448/127956.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1448/127956.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1448/127956.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1448/127956.jpg' } } },
    { mal_id: 10165, title: 'Nichijou', title_english: 'Nichijou - My Ordinary Life', score: 8.44, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/3/75617.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/3/75617.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/3/75617.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/3/75617.jpg' } } },
    { mal_id: 37105, title: 'Grand Blue', title_english: 'Grand Blue Dreaming', score: 8.41, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1586/94833.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1586/94833.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1586/94833.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1586/94833.jpg' } } },
    { mal_id: 33255, title: 'Saiki Kusuo no Ψ-nan', title_english: 'The Disastrous Life of Saiki K.', score: 8.42, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/13/81334.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/13/81334.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/13/81334.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/13/81334.jpg' } } },
    { mal_id: 11843, title: 'Danshi Koukousei no Nichijou', title_english: 'Daily Lives of High School Boys', score: 8.24, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/11/38331.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/11/38331.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/11/38331.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/11/38331.jpg' } } },
  ],
  romance: [
    { mal_id: 43608, title: 'Kaguya-sama wa Kokurasetai: Ultra Romantic', title_english: 'Kaguya-sama: Love is War Season 3', score: 9.03, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1160/122624.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1160/122624.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1160/122624.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1160/122624.jpg' } } },
    { mal_id: 42897, title: 'Horimiya', title_english: 'Horimiya', score: 8.20, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1572/112082.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1572/112082.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1572/112082.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1572/112082.jpg' } } },
    { mal_id: 52578, title: 'Boku no Kokoro no Yabai Yatsu', title_english: 'The Dangers in My Heart', score: 8.84, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1915/141094.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1915/141094.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1915/141094.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1915/141094.jpg' } } },
    { mal_id: 23273, title: 'Shigatsu wa Kimi no Uso', title_english: 'Your Lie in April', score: 8.65, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/3/67177.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/3/67177.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/3/67177.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/3/67177.jpg' } } },
    { mal_id: 4224, title: 'Toradora!', title_english: 'Toradora!', score: 8.07, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/13/22128.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/13/22128.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/13/22128.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/13/22128.jpg' } } },
    { mal_id: 32281, title: 'Kimi no Na wa.', title_english: 'Your Name.', score: 8.84, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg' } } },
    { mal_id: 14813, title: 'Yahari Ore no Seishun Love Comedy wa Machigatteiru.', title_english: 'My Teen Romantic Comedy SNAFU', score: 8.35, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1247/106202.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1247/106202.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1247/106202.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1247/106202.jpg' } } },
    { mal_id: 38000, title: 'Kimetsu no Yaiba', title_english: 'Demon Slayer: Kimetsu no Yaiba', score: 8.48, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889.jpg' } } },
  ],
  action: [
    { mal_id: 16498, title: 'Shingeki no Kyojin', title_english: 'Attack on Titan', score: 8.55, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/10/47347.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/47347.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/10/47347.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/47347.jpg' } } },
    { mal_id: 40748, title: 'Jujutsu Kaisen', title_english: 'JUJUTSU KAISEN', score: 8.61, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222.jpg' } } },
    { mal_id: 41467, title: 'Bleach: Sennen Kessen-hen', title_english: 'Bleach: Thousand-Year Blood War', score: 8.98, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1764/126627.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1764/126627.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1764/126627.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1764/126627.jpg' } } },
    { mal_id: 44511, title: 'Chainsaw Man', title_english: 'Chainsaw Man', score: 8.49, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1806/126216.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1806/126216.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1806/126216.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1806/126216.jpg' } } },
    { mal_id: 11061, title: 'Hunter x Hunter (2011)', title_english: 'Hunter x Hunter', score: 9.04, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1337/99013.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1337/99013.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1337/99013.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1337/99013.jpg' } } },
    { mal_id: 21, title: 'One Piece', title_english: 'ONE PIECE', score: 8.73, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1244/138851.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1244/138851.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1244/138851.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1244/138851.jpg' } } },
    { mal_id: 5114, title: 'Fullmetal Alchemist: Brotherhood', title_english: 'Fullmetal Alchemist: Brotherhood', score: 9.10, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1223/96541.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1223/96541.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1223/96541.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1223/96541.jpg' } } },
    { mal_id: 52299, title: 'Ore dake Level Up na Ken', title_english: 'Solo Leveling', score: 8.30, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014.jpg' } } },
  ],
  heal: [
    { mal_id: 34798, title: 'Yuru Camp△', title_english: 'Laid-Back Camp', score: 8.27, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1078/141527.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1078/141527.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1078/141527.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1078/141527.jpg' } } },
    { mal_id: 440, title: 'Natsume Yuujinchou', title_english: 'Natsume\'s Book of Friends', score: 8.31, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1988/143534.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1988/143534.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1988/143534.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1988/143534.jpg' } } },
    { mal_id: 17549, title: 'Non Non Biyori', title_english: 'Non Non Biyori', score: 7.93, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/10/53123.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/53123.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/10/53123.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/53123.jpg' } } },
    { mal_id: 22789, title: 'Barakamon', title_english: 'Barakamon', score: 8.36, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/13/64977.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/13/64977.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/13/64977.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/13/64977.jpg' } } },
    { mal_id: 457, title: 'Mushishi', title_english: 'Mushi-Shi', score: 8.66, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/2/73862.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/2/73862.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/2/73862.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/2/73862.jpg' } } },
    { mal_id: 33352, title: 'Violet Evergarden', title_english: 'Violet Evergarden', score: 8.69, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1795/95088.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1795/95088.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1795/95088.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1795/95088.jpg' } } },
    { mal_id: 5680, title: 'K-On!', title_english: 'K-ON!', score: 7.86, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/10/76120.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/76120.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/10/76120.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/76120.jpg' } } },
    { mal_id: 50425, title: 'Skip to Loafer', title_english: 'Skip and Loafer', score: 8.17, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1699/134449.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1699/134449.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1699/134449.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1699/134449.jpg' } } },
  ],
  fantasy: [
    { mal_id: 52991, title: 'Sousou no Frieren', title_english: 'Frieren: Beyond Journey\'s End', score: 9.38, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006.jpg' } } },
    { mal_id: 39535, title: 'Mushoku Tensei: Isekai Ittara Honki Dasu', title_english: 'Mushoku Tensei: Jobless Reincarnation', score: 8.36, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1530/117776.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1530/117776.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1530/117776.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1530/117776.jpg' } } },
    { mal_id: 31240, title: 'Re:Zero kara Hajimeru Isekai Seikatsu', title_english: 'Re:ZERO -Starting Life in Another World-', score: 8.23, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1565/111305.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1565/111305.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1565/111305.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1565/111305.jpg' } } },
    { mal_id: 37430, title: 'Tensei shitara Slime Datta Ken', title_english: 'That Time I Got Reincarnated as a Slime', score: 8.12, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1749/116962.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1749/116962.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1749/116962.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1749/116962.jpg' } } },
    { mal_id: 29803, title: 'Overlord', title_english: 'Overlord', score: 7.91, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/7/88019.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/7/88019.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/7/88019.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/7/88019.jpg' } } },
    { mal_id: 34599, title: 'Made in Abyss', title_english: 'Made in Abyss', score: 8.66, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/6/86733.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/6/86733.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/6/86733.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/6/86733.jpg' } } },
    { mal_id: 35790, title: 'Tate no Yuusha no Nariagari', title_english: 'The Rising of the Shield Hero', score: 7.97, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1490/101365.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1490/101365.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1490/101365.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1490/101365.jpg' } } },
    { mal_id: 19815, title: 'No Game No Life', title_english: 'No Game, No Life', score: 8.07, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1074/111944.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1074/111944.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1074/111944.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1074/111944.jpg' } } },
  ],
  mystery: [
    { mal_id: 1535, title: 'Death Note', title_english: 'Death Note', score: 8.62, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/9/9453.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/9/9453.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/9/9453.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/9/9453.jpg' } } },
    { mal_id: 9253, title: 'Steins;Gate', title_english: 'Steins;Gate', score: 9.07, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg' } } },
    { mal_id: 19, title: 'Monster', title_english: 'Monster', score: 8.88, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/10/61405.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/61405.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/10/61405.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/61405.jpg' } } },
    { mal_id: 54492, title: 'Kusuriya no Hitorigoto', title_english: 'The Apothecary Diaries', score: 8.84, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033.jpg' } } },
    { mal_id: 13601, title: 'Psycho-Pass', title_english: 'Psycho-Pass', score: 8.33, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/5/43399.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/5/43399.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/5/43399.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/5/43399.jpg' } } },
    { mal_id: 37779, title: 'Yakusoku no Neverland', title_english: 'The Promised Neverland', score: 8.50, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1125/96929.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1125/96929.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1125/96929.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1125/96929.jpg' } } },
    { mal_id: 31043, title: 'Boku dake ga Inai Machi', title_english: 'ERASED', score: 8.29, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/10/77957.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/77957.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/10/77957.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/10/77957.jpg' } } },
    { mal_id: 46102, title: 'Odd Taxi', title_english: 'ODD TAXI', score: 8.70, images: { jpg: { image_url: 'https://cdn.myanimelist.net/images/anime/1984/114444.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1984/114444.jpg' }, webp: { image_url: 'https://cdn.myanimelist.net/images/anime/1984/114444.jpg', small_image_url: '', large_image_url: 'https://cdn.myanimelist.net/images/anime/1984/114444.jpg' } } },
  ],
};

const GENRE_ID_MAP: Record<string, number> = {
  Comedy: 4, Romance: 22, Action: 1, 'Slice of Life': 36,
  Fantasy: 10, Mystery: 7, Adventure: 2, Drama: 8,
};

const SLICE_PALETTE = [
  '#4338ca', '#0284c7', '#059669', '#d97706',
  '#dc2626', '#db2777', '#7c3aed', '#0891b2',
  '#65a30d', '#ea580c',
];

@Component({
  selector: 'app-roulette',
  standalone: true,
  imports: [CommonModule],
  styles: [`
    .spin-wheel { transition: transform 4.5s cubic-bezier(0.12, 0.82, 0.16, 1.0); }
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.25); border-radius: 8px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(168, 85, 247, 0.45); border-radius: 8px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(168, 85, 247, 0.85); }
    @keyframes card-pop { 0%{opacity:0;transform:scale(0.92) translateY(12px);} 100%{opacity:1;transform:none;} }
    .card-pop { animation: card-pop 0.45s cubic-bezier(0.34,1.56,0.64,1) both; }
    @keyframes astral-pulse {
      0%, 100% { filter: drop-shadow(0 0 10px rgba(168, 85, 247, 0.5)); transform: scale(1); }
      50% { filter: drop-shadow(0 0 22px rgba(236, 72, 153, 0.7)); transform: scale(1.02); }
    }
    .astral-glow { animation: astral-pulse 3s infinite ease-in-out; }
    @keyframes pointer-quiver {
      0%, 100% { transform: translate(-50%, 0) rotate(0deg); }
      25% { transform: translate(-50%, 0) rotate(-12deg); }
      75% { transform: translate(-50%, 0) rotate(12deg); }
    }
    .pointer-active { animation: pointer-quiver 0.09s infinite linear; }
    @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
    .shimmer {
      background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.04) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }
    @keyframes victory-halo {
      0%, 100% { box-shadow: 0 0 35px rgba(168, 85, 247, 0.35), inset 0 0 20px rgba(168, 85, 247, 0.15); }
      50% { box-shadow: 0 0 55px rgba(236, 72, 153, 0.45), inset 0 0 30px rgba(236, 72, 153, 0.25); }
    }
    .victory-halo { animation: victory-halo 2.5s infinite ease-in-out; }
  `],
  template: `
<div class="w-full space-y-8 animate-fade-in pb-16">

  <!-- ── Header ── -->
  <div class="glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden">
    <div class="absolute -top-20 -right-20 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute -bottom-20 -left-20 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl pointer-events-none"></div>
    <div class="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="space-y-2">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-500/15 border border-accent-500/30 text-accent-300 text-xs font-semibold">
          <span>✨ วงล้อเสี่ยงทายอนิเมะ & ค้นหาตามอารมณ์</span>
        </div>
        <h1 class="text-3xl sm:text-4xl font-extrabold font-[Outfit] tracking-tight text-white">
          <span class="gradient-text">วันนี้ดูเรื่องไหนดี?</span>
        </h1>
        <p class="text-surface-300 text-xs sm:text-sm">
          เลือกหมวดตามอารมณ์ของคุณ แล้วให้วงล้อเวทมนตร์เสี่ยงทายอนิเมะที่ดีที่สุดให้เลย!
        </p>
      </div>

      <!-- Category info pills -->
      <div class="flex items-center gap-2 flex-wrap">
        <div class="px-4 py-2 rounded-2xl bg-surface-900/80 border border-surface-700 text-xs text-surface-300 flex items-center gap-1.5">
          <span>{{ currentCategoryEmoji() }}</span>
          <span>หมวด:</span>
          <span class="font-bold text-white">{{ currentCategoryLabel() }}</span>
        </div>
        <div class="px-3.5 py-2 rounded-2xl bg-surface-900/80 border border-surface-700 text-xs text-accent-300 font-semibold">
          🎨 แสดงโปสเตอร์แท้ในวงล้อ
        </div>
      </div>
    </div>
  </div>

  <!-- ── Category Selector Pills (Top Bar) ── -->
  <div class="flex items-center gap-2 overflow-x-auto pb-1 px-1 custom-scrollbar">
    <button (click)="selectCategory('all')"
            [class]="activeCategory() === 'all'
              ? 'bg-gradient-to-r from-accent-600 to-primary-600 text-white shadow-lg shadow-accent-500/30 border-accent-400'
              : 'bg-surface-900/80 text-surface-300 hover:text-white border-surface-700/80 hover:bg-surface-800'"
            class="px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer active:scale-95">
      <span>🌟</span>
      <span>ยอดนิยมทั้งหมด</span>
    </button>

    @for (cat of moodCategories; track cat.id) {
      <button (click)="selectCategory(cat.id)"
              [class]="activeCategory() === cat.id
                ? 'bg-gradient-to-r from-accent-600 to-primary-600 text-white shadow-lg shadow-accent-500/30 border-accent-400'
                : 'bg-surface-900/80 text-surface-300 hover:text-white border-surface-700/80 hover:bg-surface-800'"
              class="px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer active:scale-95">
        <span>{{ cat.emoji }}</span>
        <span>{{ cat.label.replace('อยาก', '') }}</span>
      </button>
    }
  </div>

  <!-- ── Main Grid ── -->
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">

    <!-- ── LEFT: Anime Magic Wheel ── -->
    <div class="glass-card rounded-3xl p-6 sm:p-8 space-y-5 relative overflow-hidden flex flex-col justify-between" id="anime-wheel-card">
      <div class="absolute top-0 right-0 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute bottom-0 left-0 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <!-- Header with Wheel Controls -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-surface-800/80 pb-3 relative z-10">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent-500/30 to-primary-600/30 border border-accent-500/30 flex items-center justify-center text-2xl shadow-lg shadow-accent-500/10">
            {{ currentCategoryEmoji() }}
          </div>
          <div>
            <h2 class="font-bold text-lg text-white font-[Outfit] flex items-center gap-2">
              <span>วงล้อเสี่ยงทายอนิเมะ</span>
              <span class="text-[10px] px-2.5 py-0.5 rounded-full bg-accent-500/20 text-accent-300 border border-accent-500/30 font-semibold tracking-wider">
                {{ currentCategoryLabel() }}
              </span>
            </h2>
            <p class="text-surface-400 text-xs">
              มีรูปภาพอนิเมะในหมวด "{{ currentCategoryLabel() }}" อยู่ในทุกช่อง
            </p>
          </div>
        </div>

        <!-- Wheel Controls -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <!-- Slices mode toggle -->
          <div class="flex items-center rounded-xl bg-surface-900 border border-surface-700/80 p-0.5 text-[11px] font-semibold">
            <button (click)="sliceCount.set(6)"
                    [class]="sliceCount() === 6 ? 'bg-primary-600 text-white shadow-sm' : 'text-surface-400 hover:text-surface-200'"
                    class="px-2 py-1 rounded-lg transition-all cursor-pointer">
              6 ช่องใหญ่
            </button>
            <button (click)="sliceCount.set(8)"
                    [class]="sliceCount() === 8 ? 'bg-primary-600 text-white shadow-sm' : 'text-surface-400 hover:text-surface-200'"
                    class="px-2.5 py-1 rounded-lg transition-all cursor-pointer">
              8 ช่อง
            </button>
            <button (click)="sliceCount.set(10)"
                    [class]="sliceCount() === 10 ? 'bg-primary-600 text-white shadow-sm' : 'text-surface-400 hover:text-surface-200'"
                    class="px-2 py-1 rounded-lg transition-all cursor-pointer">
              10 ช่อง
            </button>
          </div>

          <!-- Shuffle pool button -->
          <button (click)="shuffleWheelItems()"
                  [disabled]="isSpinning()"
                  title="สลับอนิเมะชุดใหม่เข้าวงล้อ"
                  class="p-1.5 px-3 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 text-surface-300 hover:text-white text-xs font-bold transition-all cursor-pointer active:scale-95 disabled:opacity-50 flex items-center gap-1">
            <span>🎲</span>
            <span>สลับเรื่องใหม่</span>
          </button>

          <!-- Audio mute button -->
          <button (click)="isMuted.set(!isMuted())"
                  [title]="isMuted() ? 'เปิดเสียงวงล้อ' : 'ปิดเสียงวงล้อ'"
                  class="p-1.5 px-2.5 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 text-surface-300 hover:text-white text-xs font-bold transition-all cursor-pointer active:scale-95">
            {{ isMuted() ? '🔇' : '🔊' }}
          </button>
        </div>
      </div>

      <!-- Loading state for wheel -->
      @if (wheelLoading()) {
        <div class="flex flex-col items-center justify-center gap-4 py-24">
          <div class="w-72 h-72 rounded-full shimmer border-4 border-accent-500/30 shadow-2xl"></div>
          <p class="text-surface-400 text-xs animate-pulse font-medium">กำลังเตรียมโปสเตอร์อนิเมะใส่วงล้อ...</p>
        </div>
      } @else {
        <!-- Grand Celestial Anime Wheel -->
        <div class="flex flex-col items-center gap-6 py-2 relative z-10">
          <div class="relative w-80 h-80 sm:w-96 sm:h-96 md:w-[420px] md:h-[420px] mx-auto filter drop-shadow-[0_20px_45px_rgba(0,0,0,0.85)] my-2">

            <!-- ── Celestial Crystal Pointer (Top Needle at 12 o'clock) ── -->
            <div class="absolute -top-4 sm:-top-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none drop-shadow-[0_8px_20px_rgba(244,63,94,0.8)]"
                 [class.pointer-active]="isSpinning()">
              <svg width="48" height="58" viewBox="0 0 48 58">
                <defs>
                  <linearGradient id="crystal-pointer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#f43f5e"/>
                    <stop offset="35%" stop-color="#ec4899"/>
                    <stop offset="75%" stop-color="#a855f7"/>
                    <stop offset="100%" stop-color="#3b82f6"/>
                  </linearGradient>
                  <linearGradient id="crystal-inner-core" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#ffffff"/>
                    <stop offset="60%" stop-color="#fbcfe8"/>
                    <stop offset="100%" stop-color="#ec4899"/>
                  </linearGradient>
                </defs>
                <!-- Blade -->
                <path d="M 10 4 L 38 4 L 24 54 Z" fill="url(#crystal-pointer-grad)" stroke="#ffffff" stroke-width="1.6"/>
                <!-- Inner Glow core -->
                <path d="M 16 8 L 32 8 L 24 45 Z" fill="url(#crystal-inner-core)" opacity="0.85"/>
                <!-- Top Axis Gem -->
                <circle cx="24" cy="14" r="7" fill="#ffffff" stroke="#ec4899" stroke-width="2"/>
                <circle cx="24" cy="14" r="3.5" fill="#f43f5e"/>
              </svg>
            </div>

            <!-- ── SVG Grand Anime Wheel ── -->
            <svg viewBox="0 0 420 420" class="w-full h-full select-none overflow-visible">
              <defs>
                <!-- Celestial Outer Rim Gradient -->
                <linearGradient id="celestial-rim-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#c084fc"/>
                  <stop offset="25%" stop-color="#38bdf8"/>
                  <stop offset="50%" stop-color="#ec4899"/>
                  <stop offset="75%" stop-color="#facc15"/>
                  <stop offset="100%" stop-color="#818cf8"/>
                </linearGradient>

                <!-- Center Mana Crystal Hub Gradient -->
                <radialGradient id="mana-hub-grad" cx="40%" cy="35%" r="65%">
                  <stop offset="0%" stop-color="#7e22ce"/>
                  <stop offset="40%" stop-color="#3b0764"/>
                  <stop offset="85%" stop-color="#0f0728"/>
                  <stop offset="100%" stop-color="#030014"/>
                </radialGradient>

                <!-- Star gold gradient -->
                <linearGradient id="star-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#fef08a"/>
                  <stop offset="50%" stop-color="#facc15"/>
                  <stop offset="100%" stop-color="#ca8a04"/>
                </linearGradient>

                <!-- Shadow for pegs / dividers -->
                <filter id="star-drop-shadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#000000" flood-opacity="0.85"/>
                </filter>

                <!-- Clip Paths for each segment wedge -->
                @for (seg of wheelSegments(); track seg.index) {
                  <clipPath [id]="'seg-clip-' + seg.index">
                    <path [attr.d]="seg.path"/>
                  </clipPath>
                }
              </defs>

              <!-- Outer Celestial Rings -->
              <circle cx="210" cy="210" r="207" fill="none" stroke="url(#celestial-rim-grad)" stroke-width="2.5" opacity="0.6"/>
              <circle cx="210" cy="210" r="199" fill="#090616" stroke="rgba(168, 85, 247, 0.4)" stroke-width="4"/>
              <circle cx="210" cy="210" r="193" fill="none" stroke="rgba(255, 255, 255, 0.15)" stroke-width="1.2"/>

              <!-- ── The Rotating Anime Wheel Body ── -->
              <g [style.transform]="'rotate(' + wheelRotation() + 'deg)'"
                 [style.transform-origin]="'210px 210px'"
                 [style.transition]="isSpinning() ? 'transform 4.5s cubic-bezier(0.12, 0.82, 0.16, 1.0)' : 'transform 0.3s ease'">

                <!-- Slices with ANIME POSTER IMAGES -->
                @for (seg of wheelSegments(); track seg.index) {
                  <g [attr.clip-path]="'url(#seg-clip-' + seg.index + ')'">
                    <!-- Base color backdrop -->
                    <path [attr.d]="seg.path" [attr.fill]="seg.color"/>

                    <!-- Anime Poster Image positioned inside slice -->
                    <!-- In this rotated frame, +X points along the spoke -->
                    <!-- When this slice reaches 12 o'clock (pointer), rotate(90) makes the poster face upright! -->
                    <g [attr.transform]="'rotate(' + seg.midDeg + ', 210, 210)'">
                      <g transform="translate(325, 210) rotate(90)">
                        <image [attr.href]="seg.imageUrl"
                               x="-55" y="-82"
                               width="110" height="164"
                               preserveAspectRatio="xMidYMid slice"
                               class="transition-opacity duration-300"/>
                      </g>

                      <!-- Dark gradient shade for contrast & readability -->
                      <rect x="235" y="100" width="180" height="220"
                            fill="rgba(10, 8, 24, 0.38)"/>

                      <!-- Anime Title and Rating Overlays -->
                      <g transform="translate(315, 210) rotate(90)">
                        <!-- Rating Star Pill (towards outer rim) -->
                        @if (seg.score) {
                          <rect x="-24" y="-74" width="48" height="18" rx="9"
                                fill="rgba(10, 8, 22, 0.9)"
                                stroke="#fbbf24" stroke-width="0.9"/>
                          <text x="0" y="-61.5"
                                text-anchor="middle"
                                fill="#fbbf24"
                                font-family="'Outfit', sans-serif"
                                font-size="9"
                                font-weight="800"
                                class="pointer-events-none select-none">
                            ★ {{ seg.score }}
                          </text>
                        }

                        <!-- Anime Title Pill (towards inner hub) -->
                        <rect x="-48" y="24" width="96" height="22" rx="11"
                              fill="rgba(8, 6, 20, 0.92)"
                              stroke="rgba(255, 255, 255, 0.35)" stroke-width="0.8"/>
                        <text x="0" y="38.5"
                              text-anchor="middle"
                              fill="#ffffff"
                              font-family="'Outfit', sans-serif"
                              font-size="9"
                              font-weight="800"
                              class="pointer-events-none select-none tracking-tight">
                          {{ seg.shortTitle }}
                        </text>
                      </g>
                    </g>

                    <!-- Slice Boundary Stroke -->
                    <path [attr.d]="seg.path" fill="none" stroke="rgba(255, 255, 255, 0.45)" stroke-width="1.6"/>
                  </g>
                }

                <!-- Star Diamond Markers at boundary lines -->
                @for (p of boundaryMarkers(); track p.index) {
                  <g [attr.transform]="'translate(' + p.x + ',' + p.y + ')'" filter="url(#star-drop-shadow)">
                    <polygon points="0,-4 3.5,0 0,4 -3.5,0" fill="#fde047" stroke="#ca8a04" stroke-width="0.6"/>
                  </g>
                }

                <!-- ── Center Anime Mana Crystal Hub ── -->
                <circle cx="210" cy="210" r="46" fill="url(#mana-hub-grad)" stroke="rgba(168, 85, 247, 0.7)" stroke-width="2.5" class="astral-glow"/>
                <circle cx="210" cy="210" r="36" fill="#0b071e" stroke="rgba(255, 255, 255, 0.3)" stroke-width="1.2"/>
                <circle cx="210" cy="210" r="28" fill="none" stroke="rgba(168, 85, 247, 0.5)" stroke-width="1" stroke-dasharray="3 3"/>

                <!-- Anime Astral Compass Star -->
                <g transform="translate(210, 210) scale(1.15)">
                  <polygon points="0,-16 4.5,-4.5 16,0 4.5,4.5 0,16 -4.5,4.5 -16,0 -4.5,-4.5"
                           fill="url(#star-gold-grad)"/>
                  <circle cx="0" cy="0" r="3" fill="#ffffff"/>
                </g>
              </g>
            </svg>
          </div>

          <!-- Big Spin Button -->
          <div class="flex flex-col items-center gap-2 pt-1 w-full sm:w-auto">
            <button (click)="spinWheel()" [disabled]="isSpinning() || wheelAnime().length === 0"
                    id="spin-wheel-btn"
                    class="group relative w-full sm:w-auto px-12 py-4 rounded-2xl font-black text-lg text-white
                           bg-gradient-to-r from-accent-600 via-pink-600 to-primary-600
                           shadow-[0_0_35px_rgba(168,85,247,0.4)] hover:shadow-[0_0_50px_rgba(236,72,153,0.6)]
                           hover:scale-105 active:scale-95 transition-all duration-300 overflow-hidden cursor-pointer
                           disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
              <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 pointer-events-none"></div>
              <span class="relative flex items-center justify-center gap-2.5 drop-shadow-md">
                @if (isSpinning()) {
                  <span class="inline-block animate-spin text-2xl">✨</span>
                  <span>กำลังเสี่ยงทาย...</span>
                } @else {
                  <span class="text-2xl">✨</span>
                  <span>หมุนวงล้อเลย!</span>
                  <span class="text-2xl">🎯</span>
                }
              </span>
            </button>
            <p class="text-[11px] text-surface-400">
              @if (isSpinning()) {
                <span class="text-accent-300 font-semibold animate-pulse">กำลังสุ่มเรื่องที่ใช่ในหมวด "{{ currentCategoryLabel() }}"...</span>
              } @else {
                <span>คลิกเพื่อเริ่มหมุน หรือกดสลับเรื่องใหม่ด้านบน</span>
              }
            </p>
          </div>
        </div>

        <!-- Spin Result Card -->
        @if (spinResult() && !isSpinning()) {
          <div class="p-5 rounded-3xl bg-gradient-to-br from-accent-500/20 via-pink-500/15 to-primary-500/20 border-2 border-accent-400/50 card-pop victory-halo space-y-4 shadow-2xl relative overflow-hidden" id="spin-result-card">
            <div class="absolute -right-10 -bottom-10 w-36 h-36 bg-accent-500/20 rounded-full blur-2xl pointer-events-none"></div>

            <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div class="flex items-center gap-2">
                <span class="text-2xl animate-bounce">✨</span>
                <div>
                  <p class="text-xs text-accent-300 font-extrabold uppercase tracking-wider">วงล้อหยุดที่เรื่องนี้แล้ว!</p>
                  <p class="text-sm font-bold text-white">เรื่องที่จักรวาลเลือกให้คุณในหมวด "{{ currentCategoryLabel() }}"</p>
                </div>
              </div>
              <span class="text-xs px-3 py-1 rounded-full bg-gradient-to-r from-accent-500 to-pink-500 text-white font-black shadow-md">
                SELECTED!
              </span>
            </div>

            <div class="flex items-start gap-4">
              <div class="relative flex-shrink-0">
                <img [src]="spinResult()!.images?.webp?.image_url || spinResult()!.images?.jpg?.image_url"
                     [alt]="spinResult()!.title"
                     class="w-20 h-28 rounded-2xl object-cover shadow-2xl ring-2 ring-accent-400/60">
                @if (spinResult()!.score) {
                  <span class="absolute -top-2 -left-2 px-2 py-0.5 rounded-lg bg-surface-950/90 text-amber-400 text-xs font-black border border-amber-400/40 shadow-md">
                    ★ {{ spinResult()!.score }}
                  </span>
                }
              </div>

              <div class="min-w-0 flex-1 space-y-1.5">
                <p class="font-black text-white text-base sm:text-lg line-clamp-2 leading-tight">
                  {{ spinResult()!.title }}
                </p>
                @if (spinResult()!.title_english && spinResult()!.title_english !== spinResult()!.title) {
                  <p class="text-surface-300 text-xs line-clamp-1">{{ spinResult()!.title_english }}</p>
                }
                <div class="flex items-center gap-2 flex-wrap text-xs text-surface-300">
                  @if (spinResult()!.type) { <span class="px-2 py-0.5 rounded-md bg-surface-800 text-[11px] font-semibold">{{ spinResult()!.type }}</span> }
                  @if (spinResult()!.episodes) { <span class="px-2 py-0.5 rounded-md bg-surface-800 text-[11px] font-semibold">{{ spinResult()!.episodes }} ตอน</span> }
                </div>
                @if (spinResult()!.genres?.length) {
                  <div class="flex gap-1.5 flex-wrap pt-0.5">
                    @for (g of spinResult()!.genres!.slice(0, 3); track g.mal_id) {
                      <span class="px-2 py-0.5 rounded-full bg-accent-500/15 border border-accent-500/30 text-[10px] text-accent-300 font-semibold">{{ g.name }}</span>
                    }
                  </div>
                }
              </div>
            </div>

            <div class="flex gap-2.5 pt-1 flex-wrap">
              <button (click)="viewDetail(spinResult()!.mal_id)"
                      class="flex-1 min-w-[140px] py-3 rounded-2xl bg-gradient-to-r from-accent-600 to-primary-600 hover:from-accent-500 hover:to-primary-500 text-white text-xs font-extrabold shadow-lg shadow-accent-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95">
                <span>📖 ดูรายละเอียดเรื่องนี้</span>
              </button>
              <button (click)="addToWatchlist(spinResult()!)"
                      class="py-3 px-4 rounded-2xl bg-surface-800 hover:bg-surface-700 border border-surface-700 text-surface-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                      title="เพิ่มเข้า Watchlist">
                <span>+ ดองไว้</span>
              </button>
              <button (click)="spinWheel()"
                      class="py-3 px-4 rounded-2xl bg-surface-800 hover:bg-surface-700 border border-surface-700 text-accent-300 hover:text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1 active:scale-95"
                      title="หมุนใหม่อีกรอบ">
                <span>🔄 หมุนใหม่</span>
              </button>
            </div>
          </div>
        }
      }
    </div>

    <!-- ── RIGHT: Mood Matcher Cards (ตามหมวดในรูปเลย) ── -->
    <div class="glass-card rounded-3xl p-6 sm:p-8 space-y-5 relative overflow-hidden">
      <div class="absolute bottom-0 left-0 w-48 h-48 bg-accent-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-2xl bg-accent-500/20 flex items-center justify-center text-xl">🎭</div>
        <div>
          <h2 class="font-bold text-lg text-white font-[Outfit]">เลือกตามอารมณ์</h2>
          <p class="text-surface-400 text-xs">บอกอารมณ์ตอนนี้ แล้ววงล้อจะเปลี่ยนรูปอนิเมะตามหมวดนั้นทันที</p>
        </div>
      </div>

      <!-- Mood Cards Grid (6 Categories from User Screenshot) -->
      <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-2.5">
        @for (mood of moodCategories; track mood.id) {
          <button (click)="selectCategory(mood.id)"
                  [class]="'group p-3.5 rounded-2xl border bg-gradient-to-br text-left transition-all duration-200 cursor-pointer hover:scale-[1.025] active:scale-[0.98] shadow-md ' + mood.badgeClass + (activeCategory() === mood.id ? ' scale-[1.025] ring-2 ring-white/30 shadow-xl' : '')"
                  [id]="'mood-btn-' + mood.id">
            <div class="text-2xl mb-1.5">{{ mood.emoji }}</div>
            <p class="font-semibold text-white text-xs leading-snug line-clamp-2">{{ mood.label }}</p>
            <p class="text-[10px] text-surface-400 mt-0.5">{{ mood.sublabel }}</p>
          </button>
        }
      </div>

      <!-- Mood Details & Full Anime List -->
      <div class="space-y-3 animate-fade-in pt-1">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-base font-bold text-white">{{ currentCategoryEmoji() }} อนิเมะในหมวด "{{ currentCategoryLabel() }}"</span>
              <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-accent-500/15 border border-accent-500/30 text-accent-300 font-semibold">
                {{ categoryAnimePool().length }} เรื่อง
              </span>
            </div>
            <a href="#mood-full-gallery" class="text-xs text-accent-300 hover:text-accent-200 hover:underline flex items-center gap-1 font-semibold transition-colors">
              <span>🖼️ ดูแบบการ์ดทั้งหมด</span>
              <span>↓</span>
            </a>
          </div>

          <!-- Action buttons -->
          <div class="flex items-center gap-2">
            <button (click)="shuffleWheelItems()"
                    title="สลับอนิเมะในวงล้อ"
                    class="flex-1 py-2 px-3 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 text-surface-200 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95">
              <span>🎲 สลับชุดในวงล้อ</span>
            </button>
            <button (click)="spinWheel()"
                    [disabled]="isSpinning()"
                    class="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-accent-600 to-primary-600 hover:from-accent-500 hover:to-primary-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-accent-500/20 disabled:opacity-50">
              <span>✨ หมุนวงล้อทันที</span>
            </button>
          </div>
        </div>

        <!-- Anime List Scrollable -->
        <div class="space-y-1.5 max-h-[440px] overflow-y-auto pr-1.5 custom-scrollbar">
          @for (item of categoryAnimePool(); track item.mal_id) {
            <div (click)="viewDetail(item.mal_id)"
                 class="flex items-center gap-3 p-2.5 rounded-xl bg-surface-900/70 hover:bg-surface-800/80 border border-surface-800 hover:border-surface-700 transition-all cursor-pointer group">
              <img [src]="item.images?.webp?.image_url || item.images?.jpg?.image_url"
                   [alt]="item.title"
                   loading="lazy"
                   class="w-9 h-[52px] rounded-lg object-cover flex-shrink-0 group-hover:ring-1 group-hover:ring-accent-500/40 transition-all">
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold text-surface-200 group-hover:text-accent-300 transition-colors line-clamp-1">{{ item.title }}</p>
                <div class="flex items-center gap-1.5 mt-0.5 text-[10px] text-surface-400">
                  @if (item.score) { <span class="text-amber-400 font-bold">★ {{ item.score }}</span> }
                  @if (item.type) { <span>{{ item.type }}</span> }
                  @if (item.episodes) { <span>{{ item.episodes }} ตอน</span> }
                </div>
              </div>
              <div class="flex flex-col items-end gap-1 flex-shrink-0">
                <button (click)="$event.stopPropagation(); addToWatchlist(item)"
                        class="text-[9px] px-2 py-0.5 rounded-lg bg-surface-800 hover:bg-surface-600 border border-surface-700 text-surface-400 hover:text-white transition-all cursor-pointer"
                        title="เพิ่มดอง">
                  + ดอง
                </button>
                <span class="text-surface-600 group-hover:text-surface-300 text-sm transition-colors">›</span>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  </div>

  <!-- ── Full Mood Anime Showcase (Gallery Grid) ── -->
  @if (categoryAnimePool().length > 0) {
    <div class="glass-card rounded-3xl p-6 sm:p-8 space-y-6 animate-fade-in" id="mood-full-gallery">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-surface-800 pb-4">
        <div>
          <div class="flex items-center gap-2.5">
            <span class="text-3xl">{{ currentCategoryEmoji() }}</span>
            <div>
              <h3 class="text-xl sm:text-2xl font-bold text-white font-[Outfit]">
                อนิเมะทั้งหมดในหมวด "{{ currentCategoryLabel() }}"
              </h3>
              <p class="text-xs text-surface-400 mt-0.5">
                พบทั้งหมด <span class="text-accent-300 font-bold">{{ categoryAnimePool().length }} เรื่อง</span> พร้อมสุ่มในวงล้อ
              </p>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <button (click)="shuffleWheelItems()"
                  title="สลับอนิเมะเข้าวงล้อ"
                  class="px-4 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 border border-surface-700 text-surface-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95">
            <span>🎲 สลับเข้าวงล้อ</span>
          </button>
          <button (click)="spinWheel()"
                  [disabled]="isSpinning()"
                  class="px-4 py-2 rounded-xl bg-gradient-to-r from-accent-600 to-primary-600 hover:from-accent-500 hover:to-primary-500 text-white text-xs font-bold shadow-md shadow-accent-500/20 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 disabled:opacity-50">
            <span>✨ หมุนวงล้อเรื่องนี้</span>
          </button>
        </div>
      </div>

      <!-- Grid of all anime in category -->
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
        @for (item of categoryAnimePool(); track item.mal_id) {
          <div (click)="viewDetail(item.mal_id)"
               class="group flex flex-col rounded-2xl bg-surface-900/80 hover:bg-surface-800 border border-surface-800 hover:border-accent-500/40 overflow-hidden transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-accent-500/10">
            <!-- Poster -->
            <div class="relative aspect-[3/4] overflow-hidden bg-surface-950">
              <img [src]="item.images?.webp?.image_url || item.images?.jpg?.image_url"
                   [alt]="item.title"
                   loading="lazy"
                   class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
              @if (item.score) {
                <span class="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-surface-950/80 backdrop-blur-md text-[11px] font-bold text-amber-400 border border-amber-400/20">
                  ★ {{ item.score }}
                </span>
              }
              <button (click)="$event.stopPropagation(); addToWatchlist(item)"
                      class="absolute bottom-2 right-2 p-1.5 rounded-xl bg-surface-950/80 hover:bg-accent-600 text-surface-300 hover:text-white border border-surface-700 transition-all cursor-pointer shadow-md text-xs"
                      title="เพิ่มเข้า Watchlist">
                + ดอง
              </button>
            </div>
            <!-- Info -->
            <div class="p-3 flex-1 flex flex-col justify-between">
              <div>
                <p class="text-xs font-semibold text-white group-hover:text-accent-300 transition-colors line-clamp-2 leading-snug">
                  {{ item.title }}
                </p>
                @if (item.title_english && item.title_english !== item.title) {
                  <p class="text-[10px] text-surface-400 line-clamp-1 mt-0.5">
                    {{ item.title_english }}
                  </p>
                }
              </div>
              <div class="flex items-center justify-between text-[10px] text-surface-400 mt-2 pt-2 border-t border-surface-800/60">
                <span>{{ item.type || 'TV' }}</span>
                <span>{{ item.episodes ? item.episodes + ' ตอน' : '' }}</span>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  }

  <!-- ── Added to watchlist toast ── -->
  @if (toastMsg()) {
    <div class="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] animate-fade-in">
      <div class="px-5 py-3 rounded-2xl bg-emerald-900/90 border border-emerald-500/40 text-emerald-300 text-sm font-semibold shadow-xl backdrop-blur-xl">
        {{ toastMsg() }}
      </div>
    </div>
  }

</div>
`
})
export class RouletteComponent implements OnInit {
  readonly watchlist = inject(WatchlistService);
  private readonly jikan = inject(JikanService);
  private readonly router = inject(Router);

  readonly moodCategories = MOOD_CATEGORIES;

  // Active Category ('all' or one of the 6 mood category IDs)
  readonly activeCategory = signal<string>('fantasy'); // Default to popular fantasy/isekai or top
  readonly categoryAnimePool = signal<AnimeBasic[]>([]);

  // Wheel state
  readonly wheelLoading = signal(true);
  readonly isSpinning = signal(false);
  readonly wheelRotation = signal(0);
  readonly spinResult = signal<AnimeBasic | null>(null);
  readonly wheelAnime = signal<AnimeBasic[]>([]);
  readonly sliceCount = signal<6 | 8 | 10>(8);
  readonly isMuted = signal(false);

  // Toast
  readonly toastMsg = signal('');

  private audioCtx: AudioContext | null = null;

  // Computed helper for category label & emoji
  readonly currentCategoryOption = computed(() => {
    return this.moodCategories.find(c => c.id === this.activeCategory()) || null;
  });

  readonly currentCategoryLabel = computed(() => {
    const opt = this.currentCategoryOption();
    return opt ? opt.label : 'ยอดนิยมตลอดกาล';
  });

  readonly currentCategoryEmoji = computed(() => {
    const opt = this.currentCategoryOption();
    return opt ? opt.emoji : '🌟';
  });

  // Boundary markers around the wheel
  readonly boundaryMarkers = computed(() => {
    const count = this.sliceCount();
    const step = 360 / count;
    const cx = 210, cy = 210, r = 194;
    return Array.from({ length: count }).map((_, i) => {
      const rad = (i * step - 90) * (Math.PI / 180);
      return {
        index: i,
        x: Number((cx + r * Math.cos(rad)).toFixed(1)),
        y: Number((cy + r * Math.sin(rad)).toFixed(1)),
      };
    });
  });

  // Wheel SVG segments with Anime Poster Images
  readonly wheelSegments = computed(() => {
    const items = this.wheelAnime();
    if (!items.length) return [];
    const count = this.sliceCount();
    const slice = items.slice(0, count);
    const step = 360 / count;
    const cx = 210, cy = 210, rOuter = 192, rInner = 46;

    return slice.map((item, i) => {
      const startDeg = i * step - 90;
      const endDeg = (i + 1) * step - 90;
      const startA = startDeg * (Math.PI / 180);
      const endA = endDeg * (Math.PI / 180);

      const x1 = cx + rOuter * Math.cos(startA);
      const y1 = cy + rOuter * Math.sin(startA);
      const x2 = cx + rOuter * Math.cos(endA);
      const y2 = cy + rOuter * Math.sin(endA);

      const ix1 = cx + rInner * Math.cos(startA);
      const iy1 = cy + rInner * Math.sin(startA);
      const ix2 = cx + rInner * Math.cos(endA);
      const iy2 = cy + rInner * Math.sin(endA);

      const midDeg = i * step + step / 2 - 90;

      const t = item.title_english || item.title || '';
      const maxLen = count === 6 ? 14 : count === 8 ? 11 : 9;
      const shortTitle = t.length > maxLen ? t.slice(0, maxLen) + '…' : t;

      const img = item.images?.webp?.large_image_url
        || item.images?.jpg?.large_image_url
        || item.images?.webp?.image_url
        || item.images?.jpg?.image_url
        || '';

      return {
        index: i,
        item,
        path: `M ${ix1.toFixed(1)} ${iy1.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${ix2.toFixed(1)} ${iy2.toFixed(1)} A ${rInner} ${rInner} 0 0 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z`,
        color: SLICE_PALETTE[i % SLICE_PALETTE.length],
        imageUrl: img,
        label: t,
        shortTitle,
        midDeg,
        score: item.score,
      };
    });
  });

  ngOnInit() {
    this.selectCategory('fantasy');
  }

  selectCategory(categoryId: string) {
    this.activeCategory.set(categoryId);
    this.spinResult.set(null);
    this.wheelLoading.set(true);

    // 1. Immediately populate from fallback so user sees instant anime posters!
    let initialList: AnimeBasic[] = [];
    if (categoryId === 'all') {
      initialList = [...FALLBACK_TOP_ANIME];
    } else {
      const fbList = FALLBACK_CATEGORY_POOLS[categoryId] || [];
      initialList = fbList.map(a => ({
        mal_id: a.mal_id || 1,
        url: a.url || `https://myanimelist.net/anime/${a.mal_id}`,
        title: a.title || '',
        title_english: a.title_english || null,
        title_japanese: a.title_japanese || null,
        images: a.images || {
          jpg: { image_url: '', small_image_url: '', large_image_url: '' },
          webp: { image_url: '', small_image_url: '', large_image_url: '' }
        },
        trailer: null,
        type: 'TV',
        episodes: a.episodes || 12,
        status: 'Finished Airing',
        airing: false,
        duration: '24 min per ep',
        rating: 'PG-13',
        score: a.score || 8.0,
        scored_by: 100000,
        rank: 1,
        popularity: 1,
        members: 100000,
        synopsis: a.synopsis || '',
        season: 'fall',
        year: 2023,
        studios: [],
        genres: [{ mal_id: 1, name: categoryId }],
        themes: [],
        demographics: []
      }));
    }

    // Set immediate pool and shuffle into wheel
    const shuffledImmediate = [...initialList].sort(() => Math.random() - 0.5);
    this.categoryAnimePool.set(initialList);
    this.wheelAnime.set(shuffledImmediate);
    this.wheelLoading.set(false);

    // 2. Fetch live data from AniList / Jikan in the background for extra fresh anime
    if (categoryId === 'all') {
      forkJoin([
        this.jikan.getTopAnime(1).pipe(catchError(() => of({ data: [] }))),
        this.jikan.getTopAnime(2).pipe(catchError(() => of({ data: [] }))),
      ]).subscribe({
        next: ([res1, res2]) => {
          const list = [...(res1?.data || []), ...(res2?.data || [])];
          if (list.length > 0) {
            this.mergeFreshAnime(list);
          }
        }
      });
    } else {
      const opt = this.moodCategories.find(c => c.id === categoryId);
      if (opt) {
        const genreIds = opt.genres.map(g => GENRE_ID_MAP[g] ?? 1);
        forkJoin([
          this.jikan.getAnimeByGenres(genreIds, 1, 50).pipe(catchError(() => of({ data: [] }))),
          this.jikan.getAnimeByGenres(genreIds, 2, 50).pipe(catchError(() => of({ data: [] }))),
        ]).subscribe({
          next: ([res1, res2]) => {
            const list = [...(res1?.data || []), ...(res2?.data || [])];
            if (list.length > 0) {
              this.mergeFreshAnime(list);
            }
          }
        });
      }
    }
  }

  private mergeFreshAnime(freshList: AnimeBasic[]) {
    const existing = this.categoryAnimePool();
    const map = new Map<number, AnimeBasic>();
    existing.forEach(a => map.set(a.mal_id, a));
    freshList.forEach(a => {
      if (a && a.mal_id && (!map.has(a.mal_id) || !map.get(a.mal_id)!.images?.webp?.large_image_url)) {
        map.set(a.mal_id, a);
      }
    });
    const combined = Array.from(map.values()).filter(a => a.score == null || a.score >= 6.5);
    this.categoryAnimePool.set(combined);

    // Shuffle fresh pool into wheel while keeping count
    const shuffled = [...combined].sort(() => Math.random() - 0.5);
    this.wheelAnime.set(shuffled);
  }

  shuffleWheelItems() {
    const pool = this.categoryAnimePool();
    if (!pool.length) return;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    this.wheelAnime.set(shuffled);
    this.spinResult.set(null);
    this.showToast('🎲 สลับเรื่องใหม่ในวงล้อแล้ว!');
  }

  private playTick() {
    if (this.isMuted()) return;
    try {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, this.audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.045);
    } catch {}
  }

  private playWinFanfare() {
    if (this.isMuted()) return;
    try {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = this.audioCtx!.createOscillator();
        const gain = this.audioCtx!.createGain();
        osc.type = 'sine';
        const start = this.audioCtx!.currentTime + idx * 0.1;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.14, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
        osc.connect(gain);
        gain.connect(this.audioCtx!.destination);
        osc.start(start);
        osc.stop(start + 0.39);
      });
    } catch {}
  }

  spinWheel() {
    const count = this.sliceCount();
    const items = this.wheelAnime().slice(0, count);
    if (!items.length || this.isSpinning()) return;

    this.isSpinning.set(true);
    this.spinResult.set(null);

    const step = 360 / count;
    const targetIdx = Math.floor(Math.random() * count);

    // Rotate 7-9 full rotations + offset so targetIdx lands at 12 o'clock pointer
    const fullSpins = 360 * 8;
    const targetAngle = 360 - (targetIdx * step + step / 2);
    const extra = fullSpins + targetAngle;
    this.wheelRotation.update(r => r + extra);

    // Audio chime ticks during spin
    let tickCount = 0;
    const maxTicks = 36;
    const tickInterval = setInterval(() => {
      tickCount++;
      this.playTick();
      if (tickCount >= maxTicks || !this.isSpinning()) {
        clearInterval(tickInterval);
      }
    }, 115);

    setTimeout(() => {
      this.isSpinning.set(false);
      this.spinResult.set(items[targetIdx]);
      this.playWinFanfare();
    }, 4500);
  }

  addToWatchlist(anime: AnimeBasic) {
    this.watchlist.addItem({
      mal_id: anime.mal_id,
      title: anime.title,
      title_english: anime.title_english,
      image_url: anime.images?.webp?.large_image_url || anime.images?.webp?.image_url || anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || '',
      type: anime.type,
      episodes: anime.episodes,
      duration: anime.duration,
      score: anime.score,
    }, 'plan_to_watch');
    this.showToast(`✅ เพิ่ม "${anime.title}" เข้ารายการดองแล้ว!`);
  }

  viewDetail(id: number) {
    this.router.navigate(['/anime', id]);
  }

  private showToast(msg: string) {
    this.toastMsg.set(msg);
    setTimeout(() => this.toastMsg.set(''), 2800);
  }
}
