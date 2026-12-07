// ─── Search Links for Thai Platforms ───
// ลิงก์ค้นหาแพลตฟอร์มไทยและสากล
export interface SearchLink {
  name: string;
  icon?: string;
  color: string;
  url: (query: string) => string;
}

export const SEARCH_LINKS: SearchLink[] = [
  {
    name: 'Netflix',
    color: '#E50914',
    icon: 'https://www.google.com/s2/favicons?domain=netflix.com&sz=64',
    url: (q: string) => `https://www.netflix.com/search?q=${encodeURIComponent(q)}`
  },
  {
    name: 'Crunchyroll',
    color: '#F47521',
    icon: 'https://www.google.com/s2/favicons?domain=crunchyroll.com&sz=64',
    url: (q: string) => `https://www.crunchyroll.com/search?q=${encodeURIComponent(q)}`
  },
  {
    name: 'Bilibili',
    color: '#00A1D6',
    icon: 'https://www.google.com/s2/favicons?domain=bilibili.tv&sz=64',
    url: (q: string) => `https://www.bilibili.tv/th/search-result?keyword=${encodeURIComponent(q)}`
  },
  {
    name: 'Muse Thailand (YouTube)',
    color: '#E60012',
    icon: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=64',
    url: (q: string) => `https://www.youtube.com/@MuseThailand/search?query=${encodeURIComponent(q)}`
  },
  {
    name: 'Ani-One Asia (YouTube)',
    color: '#FF0000',
    icon: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=64',
    url: (q: string) => `https://www.youtube.com/@AniOneAsia/search?query=${encodeURIComponent(q)}`
  },
];

export const JUSTWATCH_LINK = (q: string) =>
  `https://www.justwatch.com/th/search?q=${encodeURIComponent(q)}`;
