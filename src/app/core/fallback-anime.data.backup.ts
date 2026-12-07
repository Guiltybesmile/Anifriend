import { AnimeBasic } from './jikan.service';

// ─── Curated High-Quality Anime Data ───
// ใช้เป็นแคชเริ่มต้นและ Fallback หาก Jikan API ติด Rate Limit, เครือข่ายช้า หรือเซิร์ฟเวอร์ขัดข้อง
// ทำให้หน้าเว็บมีข้อมูลสวยงามเต็มหน้าจอทันที ไม่ติดหน้าโหลด Skeleton ว่างเปล่า

export const FALLBACK_SEASONAL_ANIME: AnimeBasic[] = [
  {
    mal_id: 52991,
    url: 'https://myanimelist.net/anime/52991/Sousou_no_Frieren',
    title: 'Sousou no Frieren',
    title_english: 'Frieren: Beyond Journey\'s End',
    title_japanese: '葬送のフリーレン',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1015/138006l.webp'
      }
    },
    trailer: { youtube_id: 'ZEkwCGJ3o7M', url: 'https://www.youtube.com/watch?v=ZEkwCGJ3o7M', embed_url: 'https://www.youtube.com/embed/ZEkwCGJ3o7M' },
    type: 'TV',
    episodes: 28,
    status: 'Currently Airing',
    airing: true,
    duration: '24 min per ep',
    rating: 'PG-13',
    score: 9.38,
    scored_by: 450000,
    rank: 1,
    popularity: 85,
    members: 890000,
    synopsis: 'เรื่องราวหลังการพิชิตราชาปีศาจของกลุ่มผู้กล้า ฟรีเรน เมจเอลฟ์ผู้มีอายุขัยยืนยาวหลายพันปี ต้องออกเดินทางครั้งใหม่เพื่อเรียนรู้หัวใจของมนุษย์และความหมายของช่วงเวลาที่ผ่านเลยไป',
    season: 'fall',
    year: 2023,
    studios: [{ mal_id: 11, name: 'Madhouse' }],
    genres: [{ mal_id: 2, name: 'Adventure' }, { mal_id: 8, name: 'Drama' }, { mal_id: 10, name: 'Fantasy' }],
    themes: [],
    demographics: [{ mal_id: 27, name: 'Shounen' }]
  },
  {
    mal_id: 52299,
    url: 'https://myanimelist.net/anime/52299/Ore_dake_Level_Up_na_Ken',
    title: 'Ore dake Level Up na Ken',
    title_english: 'Solo Leveling',
    title_japanese: '俺だけレベルアップな件',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1838/141014l.webp'
      }
    },
    trailer: { youtube_id: 'w_HQZ3iBgtA', url: 'https://www.youtube.com/watch?v=w_HQZ3iBgtA', embed_url: 'https://www.youtube.com/embed/w_HQZ3iBgtA' },
    type: 'TV',
    episodes: 12,
    status: 'Currently Airing',
    airing: true,
    duration: '24 min per ep',
    rating: 'R - 17+',
    score: 8.35,
    scored_by: 320000,
    rank: 180,
    popularity: 92,
    members: 650000,
    synopsis: 'ในโลกที่มีเกตเชื่อมโยงมิติลึกลับ ซองจินอู ฮันเตอร์แรงค์ E ผู้ถูกขนานนามว่า "อาวุธที่อ่อนแอที่สุดของมนุษยชาติ" ได้รับระบบปริศนาที่ทำให้เขาสามารถเลเวลอัปได้เพียงคนเดียว',
    season: 'winter',
    year: 2024,
    studios: [{ mal_id: 56, name: 'A-1 Pictures' }],
    genres: [{ mal_id: 1, name: 'Action' }, { mal_id: 2, name: 'Adventure' }, { mal_id: 10, name: 'Fantasy' }],
    themes: [],
    demographics: []
  },
  {
    mal_id: 51179,
    url: 'https://myanimelist.net/anime/51179/Mushoku_Tensei_II',
    title: 'Mushoku Tensei II: Isekai Ittara Honki Dasu',
    title_english: 'Mushoku Tensei: Jobless Reincarnation Season 2',
    title_japanese: '無職転生 II ～異世界行ったら本気だす～',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1183/136709.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1183/136709t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1183/136709l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1183/136709.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1183/136709t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1183/136709l.webp'
      }
    },
    trailer: { youtube_id: 'sC_t-t4X39I', url: 'https://www.youtube.com/watch?v=sC_t-t4X39I', embed_url: 'https://www.youtube.com/embed/sC_t-t4X39I' },
    type: 'TV',
    episodes: 24,
    status: 'Currently Airing',
    airing: true,
    duration: '24 min per ep',
    rating: 'R - 17+',
    score: 8.52,
    scored_by: 280000,
    rank: 110,
    popularity: 115,
    members: 580000,
    synopsis: 'การผจญภัยบทใหม่ของรูเดียส เกรย์แรท หลังจากการพลัดพรากจากเอริส รูเดียสต้องออกเดินทางสู่อาณาจักรทางเหนือและเผชิญหน้ากับความเจ็บปวดในอดีตเพื่อเติบโตขึ้น',
    season: 'spring',
    year: 2024,
    studios: [{ mal_id: 1993, name: 'Studio Bind' }],
    genres: [{ mal_id: 2, name: 'Adventure' }, { mal_id: 8, name: 'Drama' }, { mal_id: 10, name: 'Fantasy' }],
    themes: [{ mal_id: 62, name: 'Isekai' }],
    demographics: []
  },
  {
    mal_id: 57334,
    url: 'https://myanimelist.net/anime/57334/Dandadan',
    title: 'Dandadan',
    title_english: 'DAN DA DAN',
    title_japanese: 'ダンダダン',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1587/142995.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1587/142995t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1587/142995l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1587/142995.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1587/142995t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1587/142995l.webp'
      }
    },
    trailer: { youtube_id: 'Gv2hMhB9t1s', url: 'https://www.youtube.com/watch?v=Gv2hMhB9t1s', embed_url: 'https://www.youtube.com/embed/Gv2hMhB9t1s' },
    type: 'TV',
    episodes: 12,
    status: 'Currently Airing',
    airing: true,
    duration: '24 min per ep',
    rating: 'R - 17+',
    score: 8.68,
    scored_by: 180000,
    rank: 65,
    popularity: 140,
    members: 420000,
    synopsis: 'เรื่องราวสุดมันส์และฮากระจายของ โมโมะ เด็กสาวที่เชื่อเรื่องผี และ โอคารุน เด็กหนุ่มที่เชื่อเรื่องเอเลี่ยน เมื่อทั้งคู่ต้องมาพัวพันกับพลังลี้ลับและคำสาปเหนือธรรมชาติ',
    season: 'fall',
    year: 2024,
    studios: [{ mal_id: 1591, name: 'Science SARU' }],
    genres: [{ mal_id: 1, name: 'Action' }, { mal_id: 4, name: 'Comedy' }, { mal_id: 37, name: 'Supernatural' }],
    themes: [],
    demographics: [{ mal_id: 27, name: 'Shounen' }]
  },
  {
    mal_id: 54492,
    url: 'https://myanimelist.net/anime/54492/Kusuriya_no_Hitorigoto',
    title: 'Kusuriya no Hitorigoto',
    title_english: 'The Apothecary Diaries',
    title_japanese: '薬屋のひとりごと',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1708/138033l.webp'
      }
    },
    trailer: { youtube_id: 'i8c7V1qM6Z4', url: 'https://www.youtube.com/watch?v=i8c7V1qM6Z4', embed_url: 'https://www.youtube.com/embed/i8c7V1qM6Z4' },
    type: 'TV',
    episodes: 24,
    status: 'Currently Airing',
    airing: true,
    duration: '23 min per ep',
    rating: 'PG-13',
    score: 8.89,
    scored_by: 290000,
    rank: 31,
    popularity: 130,
    members: 510000,
    synopsis: 'เหมาเหมา เด็กสาวผู้มีความรู้ลึกซึ้งด้านเภสัชกรรมและยาพิษ ถูกลักพาตัวเข้ามาทำงานในวังหลวง และต้องใช้ไหวพริบคลี่คลายคดีปริศนาในราชสำนัก',
    season: 'fall',
    year: 2023,
    studios: [{ mal_id: 28, name: 'OLM' }, { mal_id: 112, name: 'TOHO animation STUDIO' }],
    genres: [{ mal_id: 8, name: 'Drama' }, { mal_id: 7, name: 'Mystery' }],
    themes: [{ mal_id: 13, name: 'Historical' }],
    demographics: []
  },
  {
    mal_id: 52034,
    url: 'https://myanimelist.net/anime/52034/Oshi_no_Ko',
    title: 'Oshi no Ko',
    title_english: '【OSHI NO KO】',
    title_japanese: '【推しの子】',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1812/134736.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1812/134736t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1812/134736l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1812/134736.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1812/134736t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1812/134736l.webp'
      }
    },
    trailer: { youtube_id: 'g3bb9f1Q4eA', url: 'https://www.youtube.com/watch?v=g3bb9f1Q4eA', embed_url: 'https://www.youtube.com/embed/g3bb9f1Q4eA' },
    type: 'TV',
    episodes: 11,
    status: 'Currently Airing',
    airing: true,
    duration: '29 min per ep',
    rating: 'PG-13',
    score: 8.65,
    scored_by: 410000,
    rank: 72,
    popularity: 95,
    members: 760000,
    synopsis: 'เรื่องราวเบื้องลึกเบื้องหลังอันดำมืดของวงการบันเทิงญี่ปุ่น เมื่อคุณหมอหนุ่มได้กลับชาติมาเกิดเป็นลูกชายของไอดอลสาวที่ตนเองชื่นชอบอย่าง โฮชิโนะ ไอ',
    season: 'spring',
    year: 2023,
    studios: [{ mal_id: 95, name: 'Doga Kobo' }],
    genres: [{ mal_id: 8, name: 'Drama' }, { mal_id: 37, name: 'Supernatural' }],
    themes: [],
    demographics: [{ mal_id: 42, name: 'Seinen' }]
  }
];

export const FALLBACK_TOP_ANIME: AnimeBasic[] = [
  ...FALLBACK_SEASONAL_ANIME,
  {
    mal_id: 5114,
    url: 'https://myanimelist.net/anime/5114/Fullmetal_Alchemist__Brotherhood',
    title: 'Fullmetal Alchemist: Brotherhood',
    title_english: 'Fullmetal Alchemist: Brotherhood',
    title_japanese: '鋼の錬金術師 FULLMETAL ALCHEMIST',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1208/94745l.webp'
      }
    },
    trailer: { youtube_id: '--IcmZkvL0Q', url: 'https://www.youtube.com/watch?v=--IcmZkvL0Q', embed_url: 'https://www.youtube.com/embed/--IcmZkvL0Q' },
    type: 'TV',
    episodes: 64,
    status: 'Finished Airing',
    airing: false,
    duration: '24 min per ep',
    rating: 'R - 17+',
    score: 9.09,
    scored_by: 2100000,
    rank: 2,
    popularity: 3,
    members: 3300000,
    synopsis: 'สองพี่น้องเอ็ดเวิร์ดและอัลฟองเซ เอลริค ฝ่าฝืนข้อห้ามชุบชีวิตมนุษย์ด้วยการเล่นแร่แปรธาตุ ทำให้สูญเสียร่างกายและต้องออกตามหาศิลานักปราชญ์เพื่อนำร่างกายเดิมกลับคืนมา',
    season: 'spring',
    year: 2009,
    studios: [{ mal_id: 4, name: 'Bones' }],
    genres: [{ mal_id: 1, name: 'Action' }, { mal_id: 2, name: 'Adventure' }, { mal_id: 8, name: 'Drama' }, { mal_id: 10, name: 'Fantasy' }],
    themes: [{ mal_id: 38, name: 'Military' }],
    demographics: [{ mal_id: 27, name: 'Shounen' }]
  },
  {
    mal_id: 9253,
    url: 'https://myanimelist.net/anime/9253/Steins_Gate',
    title: 'Steins;Gate',
    title_english: 'Steins;Gate',
    title_japanese: 'STEINS;GATE',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1935/127974l.webp'
      }
    },
    trailer: { youtube_id: '27OZcZhumt4', url: 'https://www.youtube.com/watch?v=27OZcZhumt4', embed_url: 'https://www.youtube.com/embed/27OZcZhumt4' },
    type: 'TV',
    episodes: 24,
    status: 'Finished Airing',
    airing: false,
    duration: '24 min per ep',
    rating: 'PG-13',
    score: 9.07,
    scored_by: 1400000,
    rank: 3,
    popularity: 13,
    members: 2500000,
    synopsis: 'โอคาเบะ รินทาโร่ นักวิทยาศาสตร์สติเฟื่อง ค้นพบวิธีส่งข้อความย้อนเวลาสู่อดีตผ่านเตาไมโครเวฟที่ดัดแปลง นำไปสู่การเปลี่ยนแปลงเส้นเวลาและชะตากรรมที่ไม่อาจหวนกลับ',
    season: 'spring',
    year: 2011,
    studios: [{ mal_id: 314, name: 'White Fox' }],
    genres: [{ mal_id: 8, name: 'Drama' }, { mal_id: 24, name: 'Sci-Fi' }, { mal_id: 41, name: 'Suspense' }],
    themes: [{ mal_id: 78, name: 'Time Travel' }],
    demographics: []
  },
  {
    mal_id: 16498,
    url: 'https://myanimelist.net/anime/16498/Shingeki_no_Kyojin',
    title: 'Shingeki no Kyojin',
    title_english: 'Attack on Titan',
    title_japanese: '進撃の巨人',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/10/47347.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/10/47347t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/10/47347l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/10/47347.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/10/47347t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/10/47347l.webp'
      }
    },
    trailer: { youtube_id: 'LHtdKWJjeg4', url: 'https://www.youtube.com/watch?v=LHtdKWJjeg4', embed_url: 'https://www.youtube.com/embed/LHtdKWJjeg4' },
    type: 'TV',
    episodes: 25,
    status: 'Finished Airing',
    airing: false,
    duration: '24 min per ep',
    rating: 'R - 17+',
    score: 8.55,
    scored_by: 2800000,
    rank: 98,
    popularity: 1,
    members: 3800000,
    synopsis: 'มนุษยชาติต้องอาศัยอยู่หลังกำแพงขนาดใหญ่เพื่อเอาชีวิตรอดจากเหล่ายักษ์กินคน เอเรน เยเกอร์ สาบานว่าจะกำจัดยักษ์ทุกตัวให้หมดสิ้นหลังบ้านเกิดถูกทำลาย',
    season: 'spring',
    year: 2013,
    studios: [{ mal_id: 858, name: 'Wit Studio' }],
    genres: [{ mal_id: 1, name: 'Action' }, { mal_id: 8, name: 'Drama' }, { mal_id: 41, name: 'Suspense' }],
    themes: [{ mal_id: 58, name: 'Gore' }, { mal_id: 38, name: 'Military' }],
    demographics: [{ mal_id: 27, name: 'Shounen' }]
  },
  {
    mal_id: 40748,
    url: 'https://myanimelist.net/anime/40748/Jujutsu_Kaisen',
    title: 'Jujutsu Kaisen',
    title_english: 'Jujutsu Kaisen',
    title_japanese: '呪術廻戦',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1171/109222l.webp'
      }
    },
    trailer: { youtube_id: '4A_XgUpPISM', url: 'https://www.youtube.com/watch?v=4A_XgUpPISM', embed_url: 'https://www.youtube.com/embed/4A_XgUpPISM' },
    type: 'TV',
    episodes: 24,
    status: 'Finished Airing',
    airing: false,
    duration: '23 min per ep',
    rating: 'R - 17+',
    score: 8.59,
    scored_by: 1600000,
    rank: 82,
    popularity: 20,
    members: 2300000,
    synopsis: 'อิตาโดริ ยูจิ นักเรียนมัธยมปลายธรรมดาที่มีพละกำลังเหนือมนุษย์ ได้กลืนกินนิ้วต้องสาปของเรียวเมน สุคุนะ เพื่อช่วยเพื่อน จนต้องเข้าสู่วิทยาลัยไสยเวทเพื่อปัดเป่าคำสาป',
    season: 'fall',
    year: 2020,
    studios: [{ mal_id: 569, name: 'MAPPA' }],
    genres: [{ mal_id: 1, name: 'Action' }, { mal_id: 10, name: 'Fantasy' }, { mal_id: 37, name: 'Supernatural' }],
    themes: [],
    demographics: [{ mal_id: 27, name: 'Shounen' }]
  },
  {
    mal_id: 38000,
    url: 'https://myanimelist.net/anime/38000/Kimetsu_no_Yaiba',
    title: 'Kimetsu no Yaiba',
    title_english: 'Demon Slayer: Kimetsu no Yaiba',
    title_japanese: '鬼滅の刃',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1286/99889l.webp'
      }
    },
    trailer: { youtube_id: '6vMuWuWlW4I', url: 'https://www.youtube.com/watch?v=6vMuWuWlW4I', embed_url: 'https://www.youtube.com/embed/6vMuWuWlW4I' },
    type: 'TV',
    episodes: 26,
    status: 'Finished Airing',
    airing: false,
    duration: '23 min per ep',
    rating: 'R - 17+',
    score: 8.47,
    scored_by: 2200000,
    rank: 125,
    popularity: 5,
    members: 2900000,
    synopsis: 'ทันจิโร่ เด็กหนุ่มผู้สูญเสียครอบครัวจากอสูรและน้องสาว เนซึโกะ กลายเป็นอสูร ตัดสินใจเข้าร่วมหน่วยพิฆาตอสูรเพื่อหาทางทำให้น้องสาวกลับมาเป็นมนุษย์อีกครั้ง',
    season: 'spring',
    year: 2019,
    studios: [{ mal_id: 43, name: 'ufotable' }],
    genres: [{ mal_id: 1, name: 'Action' }, { mal_id: 10, name: 'Fantasy' }],
    themes: [{ mal_id: 13, name: 'Historical' }],
    demographics: [{ mal_id: 27, name: 'Shounen' }]
  },
  {
    mal_id: 50265,
    url: 'https://myanimelist.net/anime/50265/Spy_x_Family',
    title: 'Spy x Family',
    title_english: 'Spy x Family',
    title_japanese: 'SPY×FAMILY',
    images: {
      jpg: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795.jpg',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795t.jpg',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795l.jpg'
      },
      webp: {
        image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795.webp',
        small_image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795t.webp',
        large_image_url: 'https://cdn.myanimelist.net/images/anime/1441/122795l.webp'
      }
    },
    trailer: { youtube_id: 'ofXigq9aIpo', url: 'https://www.youtube.com/watch?v=ofXigq9aIpo', embed_url: 'https://www.youtube.com/embed/ofXigq9aIpo' },
    type: 'TV',
    episodes: 12,
    status: 'Finished Airing',
    airing: false,
    duration: '24 min per ep',
    rating: 'PG-13',
    score: 8.50,
    scored_by: 1300000,
    rank: 112,
    popularity: 28,
    members: 1800000,
    synopsis: 'สุดยอดสปาย โค้ดเนม สนธยา ต้องสร้างครอบครัวปลอมเพื่อปฏิบัติภารกิจลับ โดยไม่รู้เลยว่าภรรยาคือมือสังหาร และลูกสาวบุญธรรมคือผู้มีพลังอ่านใจคน',
    season: 'spring',
    year: 2022,
    studios: [{ mal_id: 858, name: 'Wit Studio' }, { mal_id: 1835, name: 'CloverWorks' }],
    genres: [{ mal_id: 1, name: 'Action' }, { mal_id: 4, name: 'Comedy' }],
    themes: [{ mal_id: 53, name: 'Childcare' }],
    demographics: [{ mal_id: 27, name: 'Shounen' }]
  }
];
