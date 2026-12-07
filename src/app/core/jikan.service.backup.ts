import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

// ─── Jikan API v4 Types ───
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

export interface ScheduleDay {
  day: string;
  anime: AnimeBasic[];
}

const BASE_URL = 'https://api.jikan.moe/v4';

@Injectable({ providedIn: 'root' })
export class JikanService {
  private http = inject(HttpClient);

  // ─── Top Anime ───
  getTopAnime(page = 1, filter?: string): Observable<JikanResponse<AnimeBasic[]>> {
    let url = `${BASE_URL}/top/anime?page=${page}`;
    if (filter) url += `&filter=${filter}`;
    return this.http.get<JikanResponse<AnimeBasic[]>>(url);
  }

  // ─── Seasonal Anime ───
  getSeasonNow(page = 1): Observable<JikanResponse<AnimeBasic[]>> {
    return this.http.get<JikanResponse<AnimeBasic[]>>(`${BASE_URL}/seasons/now?page=${page}`);
  }

  getSeasonList(): Observable<JikanResponse<Array<{ year: number; seasons: string[] }>>> {
    return this.http.get<JikanResponse<Array<{ year: number; seasons: string[] }>>>(`${BASE_URL}/seasons`);
  }

  getSeason(year: number, season: string, page = 1): Observable<JikanResponse<AnimeBasic[]>> {
    return this.http.get<JikanResponse<AnimeBasic[]>>(`${BASE_URL}/seasons/${year}/${season}?page=${page}`);
  }

  // ─── Search ───
  searchAnime(query: string, page = 1, params?: Record<string, string>): Observable<JikanResponse<AnimeBasic[]>> {
    let url = `${BASE_URL}/anime?q=${encodeURIComponent(query)}&page=${page}&sfw=true`;
    if (params) {
      for (const [key, val] of Object.entries(params)) {
        if (val) url += `&${key}=${encodeURIComponent(val)}`;
      }
    }
    return this.http.get<JikanResponse<AnimeBasic[]>>(url);
  }

  // ─── Anime by Genre ───
  getAnimeByGenre(genreId: number, page = 1): Observable<JikanResponse<AnimeBasic[]>> {
    return this.http.get<JikanResponse<AnimeBasic[]>>(`${BASE_URL}/anime?genres=${genreId}&page=${page}&order_by=score&sort=desc&sfw=true`);
  }

  // ─── Anime Detail ───
  getAnimeById(id: number): Observable<JikanResponse<AnimeBasic>> {
    return this.http.get<JikanResponse<AnimeBasic>>(`${BASE_URL}/anime/${id}/full`);
  }

  // ─── Characters ───
  getAnimeCharacters(id: number): Observable<JikanResponse<AnimeCharacter[]>> {
    return this.http.get<JikanResponse<AnimeCharacter[]>>(`${BASE_URL}/anime/${id}/characters`);
  }

  // ─── Streaming Links ───
  getAnimeStreaming(id: number): Observable<JikanResponse<StreamingLink[]>> {
    return this.http.get<JikanResponse<StreamingLink[]>>(`${BASE_URL}/anime/${id}/streaming`);
  }

  // ─── Schedules ───
  getSchedules(day?: string): Observable<JikanResponse<AnimeBasic[]>> {
    let url = `${BASE_URL}/schedules`;
    if (day) url += `?filter=${day}`;
    return this.http.get<JikanResponse<AnimeBasic[]>>(url);
  }

  // ─── Recommendations ───
  getAnimeRecommendations(id: number): Observable<JikanResponse<Array<{ entry: AnimeBasic }>>> {
    return this.http.get<JikanResponse<Array<{ entry: AnimeBasic }>>>(`${BASE_URL}/anime/${id}/recommendations`);
  }
}
