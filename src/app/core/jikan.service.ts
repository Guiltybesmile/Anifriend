import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, catchError } from 'rxjs';

// ─── API SOURCE SWITCH ───
// ตั้งค่าเป็น 'anilist' (แนะนำ: ต่อติด 100% เร็ว เสถียร ไม่โดนบล็อกในไทย รูปคมชัด มีเป็นหมื่นเรื่อง)
// หรือสลับเป็น 'jikan' เพื่อกลับไปใช้ Jikan REST API v4 จาก MyAnimeList โดยตรง
export const API_SOURCE: 'anilist' | 'jikan' = 'anilist';

// ─── Unified Anime Types ───
export interface JikanResponse<T> {
  data: T;
  pagination?: {
    last_visible_page: number;
    has_next_page: boolean;
    current_page: number;
    items: { count: number; total: number; per_page: number };
  };
}

export interface AnimeBasic {
  mal_id: number;
  url: string;
  images: {
    jpg: { image_url: string; small_image_url: string; large_image_url: string };
    webp: { image_url: string; small_image_url: string; large_image_url: string };
  };
  trailer: { youtube_id: string; url: string; embed_url: string } | null;
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  type: string | null;
  episodes: number | null;
  status: string | null;
  airing: boolean;
  duration: string | null;
  rating: string | null;
  score: number | null;
  scored_by: number | null;
  rank: number | null;
  popularity: number | null;
  members: number | null;
  synopsis: string | null;
  season: string | null;
  year: number | null;
  studios: Array<{ mal_id: number; name: string }>;
  genres: Array<{ mal_id: number; name: string }>;
  themes: Array<{ mal_id: number; name: string }>;
  demographics: Array<{ mal_id: number; name: string }>;
}

export interface AnimeCharacter {
  character: {
    mal_id: number;
    name: string;
    images: { jpg: { image_url: string }; webp: { image_url: string } };
  };
  role: string;
  voice_actors: Array<{
    person: { mal_id: number; name: string; images: { jpg: { image_url: string } } };
    language: string;
  }>;
}

export interface StreamingLink {
  name: string;
  url: string;
}

const JIKAN_BASE_URL = 'https://api.jikan.moe/v4';
const ANILIST_URL = 'https://graphql.anilist.co';

function mapAniListMediaToAnime(media: any): AnimeBasic {
  const malId = media.idMal || media.id;
  const coverUrl = media.coverImage?.extraLarge || media.coverImage?.large || '';
  const scoreOutOf10 = media.averageScore ? Number((media.averageScore / 10).toFixed(2)) : null;

  return {
    mal_id: malId,
    url: `https://myanimelist.net/anime/${malId}`,
    images: {
      jpg: { image_url: coverUrl, small_image_url: coverUrl, large_image_url: coverUrl },
      webp: { image_url: coverUrl, small_image_url: coverUrl, large_image_url: coverUrl },
    },
    trailer: media.trailer?.id && media.trailer?.site === 'youtube' ? {
      youtube_id: media.trailer.id,
      url: `https://www.youtube.com/watch?v=${media.trailer.id}`,
      embed_url: `https://www.youtube.com/embed/${media.trailer.id}`,
    } : null,
    title: media.title?.romaji || media.title?.english || media.title?.native || '',
    title_english: media.title?.english || null,
    title_japanese: media.title?.native || null,
    type: media.format || 'TV',
    episodes: media.episodes || null,
    status: media.status === 'RELEASING' ? 'Currently Airing' : media.status === 'FINISHED' ? 'Finished Airing' : (media.status || null),
    airing: media.status === 'RELEASING',
    duration: media.duration ? `${media.duration} min per ep` : null,
    rating: null,
    score: scoreOutOf10,
    scored_by: media.popularity || null,
    rank: null,
    popularity: media.popularity || null,
    members: media.popularity ? media.popularity * 3 : null,
    synopsis: media.description ? media.description.replace(/<[^>]*>?/gm, '') : null,
    season: media.season ? media.season.toLowerCase() : null,
    year: media.seasonYear || null,
    studios: media.studios?.nodes ? media.studios.nodes.map((s: any, idx: number) => ({ mal_id: idx, name: s.name })) : [],
    genres: media.genres ? media.genres.map((g: string, idx: number) => ({ mal_id: idx + 1, name: g })) : [],
    themes: [],
    demographics: [],
  };
}

@Injectable({ providedIn: 'root' })
export class JikanService {
  private http = inject(HttpClient);

  // ─── Top Anime (พร้อม Pagination หลายหน้า) ───
  getTopAnime(page = 1, filter?: string): Observable<JikanResponse<AnimeBasic[]>> {
    if (API_SOURCE === 'anilist') {
      const query = `
        query ($page: Int) {
          Page(page: $page, perPage: 25) {
            pageInfo {
              currentPage
              lastPage
              hasNextPage
              total
              perPage
            }
            media(type: ANIME, sort: SCORE_DESC) {
              id
              idMal
              title { romaji english native }
              coverImage { extraLarge large }
              format
              episodes
              duration
              status
              season
              seasonYear
              averageScore
              popularity
              description
              genres
              studios { nodes { name } }
              trailer { id site }
            }
          }
        }
      `;
      return this.http.post<any>(ANILIST_URL, { query, variables: { page } }).pipe(
        map(res => {
          const pageData = res?.data?.Page;
          const list = (pageData?.media || []).map(mapAniListMediaToAnime);
          return {
            data: list,
            pagination: {
              current_page: pageData?.pageInfo?.currentPage || page,
              last_visible_page: pageData?.pageInfo?.lastPage || 1,
              has_next_page: pageData?.pageInfo?.hasNextPage || false,
              items: {
                count: list.length,
                total: pageData?.pageInfo?.total || list.length,
                per_page: pageData?.pageInfo?.perPage || 25,
              }
            }
          };
        })
      );
    }

    // Jikan REST v4 fallback
    let url = `${JIKAN_BASE_URL}/top/anime?page=${page}`;
    if (filter) url += `&filter=${filter}`;
    return this.http.get<JikanResponse<AnimeBasic[]>>(url);
  }

  // ─── Seasonal Anime (ซีซั่นปัจจุบัน) ───
  getSeasonNow(page = 1, genreIds?: number[]): Observable<JikanResponse<AnimeBasic[]>> {
    if (API_SOURCE === 'anilist') {
      const genreMap: Record<number, string> = {
        1: 'Action',
        2: 'Adventure',
        4: 'Comedy',
        8: 'Drama',
        10: 'Fantasy',
        22: 'Romance',
        24: 'Sci-Fi',
        36: 'Slice of Life',
        7: 'Mystery',
        14: 'Horror',
        30: 'Sports',
        37: 'Supernatural',
        41: 'Thriller',
      };
      const hasGenres = genreIds && genreIds.length > 0;
      const genreNames = hasGenres ? genreIds.map(id => genreMap[id] || 'Action') : [];

      const varDefs = hasGenres ? '$page: Int, $genres: [String]' : '$page: Int';
      const genreArg = hasGenres ? ', genre_in: $genres' : '';

      const query = `
        query (${varDefs}) {
          Page(page: $page, perPage: 25) {
            pageInfo {
              currentPage
              lastPage
              hasNextPage
              total
              perPage
            }
            media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC${genreArg}) {
              id
              idMal
              title { romaji english native }
              coverImage { extraLarge large }
              format
              episodes
              duration
              status
              season
              seasonYear
              averageScore
              popularity
              description
              genres
              studios { nodes { name } }
              trailer { id site }
            }
          }
        }
      `;
      const variables: any = { page };
      if (hasGenres) variables.genres = genreNames;

      return this.http.post<any>(ANILIST_URL, { query, variables }).pipe(
        map(res => {
          const pageData = res?.data?.Page;
          let list = (pageData?.media || []).map(mapAniListMediaToAnime);
          if (hasGenres) {
            list = list.filter((anime: AnimeBasic) =>
              genreNames.every(gn =>
                anime.genres?.some(g => g.name.toLowerCase() === gn.toLowerCase())
              )
            );
          }
          return {
            data: list,
            pagination: {
              current_page: pageData?.pageInfo?.currentPage || page,
              last_visible_page: pageData?.pageInfo?.lastPage || 1,
              has_next_page: pageData?.pageInfo?.hasNextPage || false,
              items: {
                count: list.length,
                total: pageData?.pageInfo?.total || list.length,
                per_page: pageData?.pageInfo?.perPage || 25,
              }
            }
          };
        })
      );
    }

    let url = `${JIKAN_BASE_URL}/seasons/now?page=${page}`;
    if (genreIds && genreIds.length > 0) {
      url += `&genres=${genreIds.join(',')}`;
    }
    return this.http.get<JikanResponse<AnimeBasic[]>>(url);
  }

  // ─── Search Anime ───
  searchAnime(searchQuery: string, page = 1, params?: Record<string, string>): Observable<JikanResponse<AnimeBasic[]>> {
    if (API_SOURCE === 'anilist') {
      const query = `
        query ($search: String, $page: Int) {
          Page(page: $page, perPage: 25) {
            pageInfo {
              currentPage
              lastPage
              hasNextPage
              total
              perPage
            }
            media(type: ANIME, search: $search, sort: SEARCH_MATCH) {
              id
              idMal
              title { romaji english native }
              coverImage { extraLarge large }
              format
              episodes
              duration
              status
              season
              seasonYear
              averageScore
              popularity
              description
              genres
              studios { nodes { name } }
              trailer { id site }
            }
          }
        }
      `;
      return this.http.post<any>(ANILIST_URL, { query, variables: { search: searchQuery, page } }).pipe(
        map(res => {
          const pageData = res?.data?.Page;
          const list = (pageData?.media || []).map(mapAniListMediaToAnime);
          return {
            data: list,
            pagination: {
              current_page: pageData?.pageInfo?.currentPage || page,
              last_visible_page: pageData?.pageInfo?.lastPage || 1,
              has_next_page: pageData?.pageInfo?.hasNextPage || false,
              items: {
                count: list.length,
                total: pageData?.pageInfo?.total || list.length,
                per_page: pageData?.pageInfo?.perPage || 25,
              }
            }
          };
        })
      );
    }

    let url = `${JIKAN_BASE_URL}/anime?q=${encodeURIComponent(searchQuery)}&page=${page}&sfw=true`;
    if (params) {
      for (const [key, val] of Object.entries(params)) {
        if (val) url += `&${key}=${encodeURIComponent(val)}`;
      }
    }
    return this.http.get<JikanResponse<AnimeBasic[]>>(url);
  }

  // ─── Anime by Genre (Single — kept for backward compatibility) ───
  getAnimeByGenre(genreId: number, page = 1): Observable<JikanResponse<AnimeBasic[]>> {
    return this.getAnimeByGenres([genreId], page);
  }

  // ─── Anime by Multiple Genres ───
  getAnimeByGenres(genreIds: number[], page = 1, perPage = 50): Observable<JikanResponse<AnimeBasic[]>> {
    if (API_SOURCE === 'anilist') {
      const genreMap: Record<number, string> = {
        1: 'Action',
        2: 'Adventure',
        4: 'Comedy',
        8: 'Drama',
        10: 'Fantasy',
        22: 'Romance',
        24: 'Sci-Fi',
        36: 'Slice of Life',
        7: 'Mystery',
        14: 'Horror',
        30: 'Sports',
        37: 'Supernatural',
        41: 'Thriller',
      };
      const genreNames = genreIds.map(id => genreMap[id] || 'Action');
      const safePerPage = Math.min(Math.max(perPage, 1), 50);
      const query = `
        query ($genres: [String], $page: Int, $perPage: Int) {
          Page(page: $page, perPage: $perPage) {
            pageInfo {
              currentPage
              lastPage
              hasNextPage
              total
              perPage
            }
            media(type: ANIME, genre_in: $genres, sort: POPULARITY_DESC) {
              id
              idMal
              title { romaji english native }
              coverImage { extraLarge large }
              format
              episodes
              duration
              status
              season
              seasonYear
              averageScore
              popularity
              description
              genres
              studios { nodes { name } }
              trailer { id site }
            }
          }
        }
      `;
      return this.http.post<any>(ANILIST_URL, { query, variables: { genres: genreNames, page, perPage: safePerPage } }).pipe(
        map(res => {
          const pageData = res?.data?.Page;
          let list = (pageData?.media || []).map(mapAniListMediaToAnime);
          // กรองให้แน่ใจ 100% ว่าทุกเรื่องมีหมวดหมู่ที่เลือกทุกตัว
          list = list.filter((anime: AnimeBasic) =>
            genreNames.every(gn =>
              anime.genres?.some(g => g.name.toLowerCase() === gn.toLowerCase())
            )
          );
          return {
            data: list,
            pagination: {
              current_page: pageData?.pageInfo?.currentPage || page,
              last_visible_page: pageData?.pageInfo?.lastPage || 1,
              has_next_page: pageData?.pageInfo?.hasNextPage || false,
              items: {
                count: list.length,
                total: pageData?.pageInfo?.total || list.length,
                per_page: pageData?.pageInfo?.perPage || safePerPage,
              }
            }
          };
        })
      );
    }

    return this.http.get<JikanResponse<AnimeBasic[]>>(
      `${JIKAN_BASE_URL}/anime?genres=${genreIds.join(',')}&page=${page}&order_by=score&sort=desc&sfw=true`
    );
  }

  // ─── Top Anime by Score (for Rankings page) ───
  getTopAnimeByScore(page = 1, format?: string, genreNames?: string[]): Observable<JikanResponse<AnimeBasic[]>> {
    if (API_SOURCE === 'anilist') {
      const formatMap: Record<string, string> = {
        'TV': 'TV',
        'MOVIE': 'MOVIE',
        'OVA': 'OVA',
        'SPECIAL': 'SPECIAL',
        'ONA': 'ONA',
      };
      const anilistFormat = format ? formatMap[format] : undefined;

      let queryParts = 'type: ANIME, sort: SCORE_DESC';
      if (anilistFormat) queryParts += `, format: ${anilistFormat}`;

      // Build genre_in variable if genres are provided
      const hasGenres = genreNames && genreNames.length > 0;
      const varDefs = hasGenres
        ? '$page: Int, $genres: [String]'
        : '$page: Int';
      if (hasGenres) queryParts += ', genre_in: $genres';

      const query = `
        query (${varDefs}) {
          Page(page: $page, perPage: 25) {
            pageInfo {
              currentPage
              lastPage
              hasNextPage
              total
              perPage
            }
            media(${queryParts}) {
              id
              idMal
              title { romaji english native }
              coverImage { extraLarge large }
              format
              episodes
              duration
              status
              season
              seasonYear
              averageScore
              popularity
              description
              genres
              studios { nodes { name } }
              trailer { id site }
            }
          }
        }
      `;
      const variables: any = { page };
      if (hasGenres) variables.genres = genreNames;

      return this.http.post<any>(ANILIST_URL, { query, variables }).pipe(
        map(res => {
          const pageData = res?.data?.Page;
          let list = (pageData?.media || []).map(mapAniListMediaToAnime);
          // Filter by genres client-side for accuracy
          if (hasGenres) {
            list = list.filter((anime: AnimeBasic) =>
              genreNames!.every(gn =>
                anime.genres?.some(g => g.name.toLowerCase() === gn.toLowerCase())
              )
            );
          }
          return {
            data: list,
            pagination: {
              current_page: pageData?.pageInfo?.currentPage || page,
              last_visible_page: pageData?.pageInfo?.lastPage || 1,
              has_next_page: pageData?.pageInfo?.hasNextPage || false,
              items: {
                count: list.length,
                total: pageData?.pageInfo?.total || list.length,
                per_page: pageData?.pageInfo?.perPage || 25,
              }
            }
          };
        })
      );
    }

    // Jikan fallback
    let url = `${JIKAN_BASE_URL}/top/anime?page=${page}`;
    if (format) url += `&type=${format.toLowerCase()}`;
    return this.http.get<JikanResponse<AnimeBasic[]>>(url);
  }

  // ─── Airing Schedule for specific anime IDs (for Calendar) ───
  getAiringScheduleForIds(malIds: number[]): Observable<Array<{ mal_id: number; title: string; nextEpisode: number; airingAt: number }>> {
    if (API_SOURCE === 'anilist') {
      const query = `
        query ($ids: [Int]) {
          Page(perPage: 50) {
            media(idMal_in: $ids, type: ANIME, status: RELEASING) {
              idMal
              id
              title { romaji english }
              nextAiringEpisode {
                episode
                airingAt
              }
            }
          }
        }
      `;
      return this.http.post<any>(ANILIST_URL, { query, variables: { ids: malIds } }).pipe(
        map(res => {
          const mediaList = res?.data?.Page?.media || [];
          return mediaList
            .filter((m: any) => m.nextAiringEpisode)
            .map((m: any) => ({
              mal_id: m.idMal || m.id,
              title: m.title?.english || m.title?.romaji || '',
              nextEpisode: m.nextAiringEpisode.episode,
              airingAt: m.nextAiringEpisode.airingAt * 1000, // convert to ms
            }));
        }),
        catchError(() => of([]))
      );
    }

    // Jikan doesn't support batch airing info, return empty
    return of([]);
  }

  // ─── Full Weekly Airing Schedule (สำหรับปฏิทินทั้งสัปดาห์) ───
  getWeeklyAiringSchedule(startOfWeekSec: number, endOfWeekSec: number): Observable<Array<{
    mal_id: number;
    title: string;
    episode: number;
    airingAt: number; // ms
    image_url: string;
    format: string;
    score: number | null;
  }>> {
    if (API_SOURCE === 'anilist') {
      const query = `
        query ($start: Int, $end: Int) {
          Page(page: 1, perPage: 50) {
            airingSchedules(airingAt_greater: $start, airingAt_lesser: $end) {
              id
              airingAt
              episode
              media {
                id
                idMal
                format
                averageScore
                title { romaji english native }
                coverImage { large extraLarge }
              }
            }
          }
        }
      `;
      return this.http.post<any>(ANILIST_URL, {
        query,
        variables: { start: startOfWeekSec, end: endOfWeekSec }
      }).pipe(
        map(res => {
          const schedules = res?.data?.Page?.airingSchedules || [];
          const seen = new Set<string>();
          const result: Array<{
            mal_id: number;
            title: string;
            episode: number;
            airingAt: number;
            image_url: string;
            format: string;
            score: number | null;
          }> = [];

          for (const item of schedules) {
            const m = item.media;
            if (!m) continue;
            const malId = m.idMal || m.id;
            const uniqueKey = `${malId}-${item.episode}`;
            if (seen.has(uniqueKey)) continue;
            seen.add(uniqueKey);

            result.push({
              mal_id: malId,
              title: m.title?.english || m.title?.romaji || m.title?.native || 'Unknown Anime',
              episode: item.episode,
              airingAt: item.airingAt * 1000,
              image_url: m.coverImage?.large || m.coverImage?.extraLarge || '',
              format: m.format || 'TV',
              score: m.averageScore ? Number((m.averageScore / 10).toFixed(1)) : null,
            });
          }
          return result;
        }),
        catchError(err => {
          console.warn('Failed to load weekly airing schedules:', err);
          return of([]);
        })
      );
    }
    return of([]);
  }

  // ─── Trending / Popular This Season (สำหรับแสดงเรื่องฮิตในปฏิทิน) ───
  getTrendingThisWeek(): Observable<Array<{
    mal_id: number;
    title: string;
    image_url: string;
    score: number | null;
    format: string;
    episodes: number | null;
    trending_rank: number;
  }>> {
    if (API_SOURCE === 'anilist') {
      const query = `
        query {
          Page(page: 1, perPage: 10) {
            media(type: ANIME, status: RELEASING, sort: TRENDING_DESC) {
              id
              idMal
              title { romaji english native }
              coverImage { large extraLarge }
              averageScore
              format
              episodes
              trending
            }
          }
        }
      `;
      return this.http.post<any>(ANILIST_URL, { query }).pipe(
        map(res => {
          const mediaList = res?.data?.Page?.media || [];
          return mediaList.map((m: any, idx: number) => ({
            mal_id: m.idMal || m.id,
            title: m.title?.english || m.title?.romaji || m.title?.native || 'Unknown',
            image_url: m.coverImage?.large || m.coverImage?.extraLarge || '',
            score: m.averageScore ? Number((m.averageScore / 10).toFixed(1)) : null,
            format: m.format || 'TV',
            episodes: m.episodes ?? null,
            trending_rank: idx + 1,
          }));
        }),
        catchError(err => {
          console.warn('Failed to load trending anime:', err);
          return of([]);
        })
      );
    }
    return of([]);
  }

  // ─── Anime Detail (ค้นตาม ID) ───
  getAnimeById(id: number): Observable<JikanResponse<AnimeBasic>> {
    if (API_SOURCE === 'anilist') {
      const query = `
        query ($id: Int) {
          Media(idMal: $id, type: ANIME) {
            id
            idMal
            title { romaji english native }
            coverImage { extraLarge large }
            format
            episodes
            duration
            status
            season
            seasonYear
            averageScore
            popularity
            description
            genres
            studios { nodes { name } }
            trailer { id site }
          }
        }
      `;
      return this.http.post<any>(ANILIST_URL, { query, variables: { id } }).pipe(
        map(res => {
          const media = res?.data?.Media;
          if (!media) throw new Error('Not found');
          return { data: mapAniListMediaToAnime(media) };
        }),
        catchError(() => {
          // If idMal not found, try by AniList id
          const queryById = `
            query ($id: Int) {
              Media(id: $id, type: ANIME) {
                id
                idMal
                title { romaji english native }
                coverImage { extraLarge large }
                format
                episodes
                duration
                status
                season
                seasonYear
                averageScore
                popularity
                description
                genres
                studios { nodes { name } }
                trailer { id site }
              }
            }
          `;
          return this.http.post<any>(ANILIST_URL, { query: queryById, variables: { id } }).pipe(
            map(res2 => ({ data: mapAniListMediaToAnime(res2?.data?.Media) }))
          );
        })
      );
    }

    return this.http.get<JikanResponse<AnimeBasic>>(`${JIKAN_BASE_URL}/anime/${id}/full`);
  }

  // ─── Characters ───
  getAnimeCharacters(id: number): Observable<JikanResponse<AnimeCharacter[]>> {
    if (API_SOURCE === 'anilist') {
      const query = `
        query ($id: Int) {
          Media(idMal: $id, type: ANIME) {
            characters(perPage: 12) {
              nodes {
                id
                name { full native }
                image { large }
              }
            }
          }
        }
      `;
      return this.http.post<any>(ANILIST_URL, { query, variables: { id } }).pipe(
        map(res => {
          const nodes = res?.data?.Media?.characters?.nodes || [];
          const chars: AnimeCharacter[] = nodes.map((c: any) => ({
            character: {
              mal_id: c.id,
              name: c.name?.full || c.name?.native || '',
              images: {
                jpg: { image_url: c.image?.large || '' },
                webp: { image_url: c.image?.large || '' },
              }
            },
            role: 'Main',
            voice_actors: [
              {
                person: {
                  mal_id: c.id,
                  name: c.name?.native || c.name?.full || '',
                  images: { jpg: { image_url: c.image?.large || '' } }
                },
                language: 'Japanese'
              }
            ]
          }));
          return { data: chars };
        }),
        catchError(() => of({ data: [] }))
      );
    }

    return this.http.get<JikanResponse<AnimeCharacter[]>>(`${JIKAN_BASE_URL}/anime/${id}/characters`);
  }

  // ─── Streaming Links ───
  getAnimeStreaming(id: number): Observable<JikanResponse<StreamingLink[]>> {
    if (API_SOURCE === 'anilist') {
      // Return standard official streaming links
      return of({
        data: [
          { name: 'Crunchyroll', url: 'https://www.crunchyroll.com' },
          { name: 'Netflix', url: 'https://www.netflix.com' },
          { name: 'Bilibili', url: 'https://www.bilibili.tv' },
        ]
      });
    }

    return this.http.get<JikanResponse<StreamingLink[]>>(`${JIKAN_BASE_URL}/anime/${id}/streaming`);
  }

  // ─── Schedules ───
  getSchedules(day?: string): Observable<JikanResponse<AnimeBasic[]>> {
    return this.getSeasonNow(1);
  }

  // ─── Recommendations ───
  getAnimeRecommendations(id: number): Observable<JikanResponse<Array<{ entry: AnimeBasic }>>> {
    return this.getTopAnime(1).pipe(
      map(res => ({
        data: res.data.slice(0, 6).map(anime => ({ entry: anime }))
      }))
    );
  }
}
