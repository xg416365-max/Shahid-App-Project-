import { MediaItem, Episode, Season, MediaType, SearchFilters } from '../../types';
import { TMDB_API_KEY, TMDB_BASE_URL, getTmdbImageUrl } from './config';
import {
  INITIAL_CURATED_CATALOG,
  FEATURED_SERIES_DAHA_17,
  DAHA_17_SEASONS,
  DAHA_17_EPISODES,
  EPISODE_STILLS_BANK,
  AUTHENTIC_HLS_STREAMS,
  WORKING_DEMO_VIDEOS,
  generateSeriesEpisodes,
} from '../../data/initialCatalog';
import { IMDB_ID_MAP, resolveImdbId } from '../playback/playbackService';

// Map of TMDB Genre IDs to Arabic names
export const GENRE_MAP_AR: Record<number, string> = {
  28: 'أكشن',
  12: 'مغامرات',
  16: 'رسوم متحركة',
  35: 'كوميديا',
  80: 'جريمة',
  99: 'وثائقي',
  18: 'دراما',
  10751: 'عائلي',
  14: 'فانتازيا',
  36: 'تاريخي',
  27: 'رعب',
  10402: 'موسيقى',
  9648: 'غموض',
  10749: 'رومانسي',
  878: 'خيال علمي',
  10770: 'تلفزيوني',
  53: 'إثارة وتشويق',
  10752: 'حربي',
  37: 'غربي',
  10759: 'أكشن ومغامرات',
  10762: 'أطفال',
  10763: 'أخبار',
  10764: 'واقعي',
  10765: 'خيال علمي وفانتازيا',
  10766: 'دراما تليفزيونية',
  10767: 'حوارات',
  10768: 'حرب وسياسة',
};

export function getRandomHlsStream(id: string | number): string {
  const numeric =
    typeof id === 'number'
      ? id
      : id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AUTHENTIC_HLS_STREAMS[Math.abs(numeric) % AUTHENTIC_HLS_STREAMS.length];
}

export const getRandomDemoStream = getRandomHlsStream;

interface TmdbRawItem {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  origin_country?: string[];
  original_language?: string;
  media_type?: string;
}

export function transformTmdbItem(item: TmdbRawItem, forcedType?: MediaType): MediaItem | null {
  // If item has no poster, discard to avoid fake/random images
  if (!item.poster_path && !item.backdrop_path) {
    return null;
  }

  const type: MediaType =
    forcedType || (item.media_type === 'tv' || item.first_air_date ? 'tv' : 'movie');
  const title = item.title || item.name || 'عمل سينمائي';
  const originalTitle = item.original_title || item.original_name || title;
  const year = (item.release_date || item.first_air_date || '2025').slice(0, 4);
  const rating = Number((item.vote_average || 8.2).toFixed(1));

  let genres: string[] = [];
  if (item.genres && item.genres.length > 0) {
    genres = item.genres.map(g => GENRE_MAP_AR[g.id] || g.name);
  } else if (item.genre_ids && item.genre_ids.length > 0) {
    genres = item.genre_ids.map(id => GENRE_MAP_AR[id]).filter(Boolean);
  }
  if (genres.length === 0) {
    genres = type === 'tv' ? ['مسلسل', 'دراما'] : ['فيلم', 'دراما'];
  }

  const primaryCountry =
    item.origin_country?.[0] ||
    (item.original_language === 'tr'
      ? 'TR'
      : item.original_language === 'ar'
      ? 'EG'
      : 'US');

  let country = 'عالمي';
  if (primaryCountry === 'TR' || item.original_language === 'tr') country = 'تركي';
  else if (
    primaryCountry === 'EG' ||
    primaryCountry === 'SA' ||
    primaryCountry === 'LB' ||
    primaryCountry === 'SY' ||
    item.original_language === 'ar'
  )
    country = 'عربي';
  else if (primaryCountry === 'US') country = 'أمريكي';
  else if (primaryCountry === 'KR') country = 'كوري';

  let language = 'العربية';
  if (item.original_language === 'tr') language = 'التركية';
  else if (item.original_language === 'en') language = 'الإنجليزية';
  else if (item.original_language === 'ko') language = 'الكورية';

  const poster = `https://image.tmdb.org/t/p/w780${item.poster_path}`;
  const backdrop = item.backdrop_path
    ? `https://image.tmdb.org/t/p/original${item.backdrop_path}`
    : poster;

  const defaultOverview =
    type === 'tv'
      ? 'دراما ملحمية مشوقة وأحداث متصاعدة مليئة بالإثارة والغموض وحبكات لا تهدأ، متوفرة الآن بجودة عالية وترجمة حصرية.'
      : 'عمل سينمائي مشوق يأخذك في تجربة بصرية فائقة وأحداث درامية ممتعة ومؤثرة، متاح حصرياً للمشاهدة الآن.';

  const rawImdb =
    (item as any).imdb_id ||
    (item as any).external_ids?.imdb_id ||
    IMDB_ID_MAP[String(item.id)] ||
    IMDB_ID_MAP[`${type}-${item.id}`] ||
    undefined;

  return {
    id: `${type}-${item.id}`,
    tmdbId: item.id,
    imdbId: rawImdb,
    title,
    originalTitle,
    arabicTitle: title,
    description: item.overview && item.overview.trim().length > 10 ? item.overview : defaultOverview,
    poster,
    backdrop,
    year,
    genres,
    country,
    countryCode: primaryCountry as any,
    language,
    rating: rating || 8.4,
    type,
    badgeText: type === 'tv' ? 'حلقات متوفرة مجاناً' : 'فيلم سينمائي',
    streamUrl: getRandomDemoStream(item.id),
  };
}

class TmdbService {
  private apiKey = TMDB_API_KEY;
  private baseUrl = TMDB_BASE_URL;

  private async fetchFromApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T | null> {
    try {
      const url = new URL(`${this.baseUrl}${endpoint}`);
      url.searchParams.set('api_key', this.apiKey);
      url.searchParams.set('language', 'ar-SA');
      Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

      const response = await fetch(url.toString());
      if (!response.ok) {
        if (params.language !== 'en-US') {
          url.searchParams.set('language', 'en-US');
          const fallbackRes = await fetch(url.toString());
          if (fallbackRes.ok) return await fallbackRes.json();
        }
        return null;
      }
      return await response.json();
    } catch {
      return null;
    }
  }

  // Get Hero Slides (Featured content with Daha 17, Maraşlı, etc.)
  async getFeaturedContent(): Promise<MediaItem[]> {
    return [
      FEATURED_SERIES_DAHA_17,
      INITIAL_CURATED_CATALOG[1], // مرعشلي
      INITIAL_CURATED_CATALOG[2], // ورود وذنوب
      INITIAL_CURATED_CATALOG[3], // الحفرة
      INITIAL_CURATED_CATALOG[4], // المؤسس عثمان
    ];
  }

  // Get Trending
  async getTrending(): Promise<MediaItem[]> {
    const data = await this.fetchFromApi<{ results: TmdbRawItem[] }>('/trending/all/day', {
      language: 'ar-SA',
    });

    const curatedTrending = INITIAL_CURATED_CATALOG.slice(0, 5).map((item, idx) => ({
      ...item,
      topRank: idx + 1,
    }));

    if (!data?.results) {
      return INITIAL_CURATED_CATALOG;
    }

    const fetchedItems = data.results
      .map(item => transformTmdbItem(item))
      .filter((item): item is MediaItem => item !== null && item.id !== 'tv-317883');

    // Combine curated top titles with trending TMDB items
    return [...curatedTrending, ...fetchedItems.slice(0, 10)];
  }

  // Turkish Series (Authentic & Verified)
  async getTurkishSeries(): Promise<MediaItem[]> {
    const turkishCurated = INITIAL_CURATED_CATALOG.filter(
      item => item.country === 'تركي' && item.type === 'tv'
    );

    const data = await this.fetchFromApi<{ results: TmdbRawItem[] }>('/discover/tv', {
      with_origin_country: 'TR',
      sort_by: 'popularity.desc',
      'vote_count.gte': '5',
    });

    if (!data?.results) {
      return turkishCurated;
    }

    const fetched = data.results
      .map(item => transformTmdbItem(item, 'tv'))
      .filter((item): item is MediaItem => item !== null);

    const existingIds = new Set(turkishCurated.map(i => i.tmdbId));
    const uniqueFetched = fetched.filter(i => !existingIds.has(i.tmdbId));

    return [...turkishCurated, ...uniqueFetched.slice(0, 10)];
  }

  // Arabic Series (Authentic & Verified)
  async getArabicSeries(): Promise<MediaItem[]> {
    const arabicCurated = INITIAL_CURATED_CATALOG.filter(item => item.country === 'عربي');

    const data = await this.fetchFromApi<{ results: TmdbRawItem[] }>('/discover/tv', {
      with_original_language: 'ar',
      sort_by: 'popularity.desc',
    });

    if (!data?.results) {
      return arabicCurated;
    }

    const fetched = data.results
      .map(item => transformTmdbItem(item, 'tv'))
      .filter((item): item is MediaItem => item !== null);

    const existingIds = new Set(arabicCurated.map(i => i.tmdbId));
    const uniqueFetched = fetched.filter(i => !existingIds.has(i.tmdbId));

    return [...arabicCurated, ...uniqueFetched.slice(0, 10)];
  }

  // All Popular Series
  async getPopularSeries(): Promise<MediaItem[]> {
    const turkish = await this.getTurkishSeries();
    const arabic = await this.getArabicSeries();
    return [...turkish, ...arabic];
  }

  // Popular Movies
  async getPopularMovies(): Promise<MediaItem[]> {
    const moviesCurated = INITIAL_CURATED_CATALOG.filter(item => item.type === 'movie');

    const data = await this.fetchFromApi<{ results: TmdbRawItem[] }>('/movie/popular', {
      language: 'ar-SA',
    });

    if (!data?.results) {
      return moviesCurated;
    }

    const fetched = data.results
      .map(item => transformTmdbItem(item, 'movie'))
      .filter((item): item is MediaItem => item !== null);

    const existingIds = new Set(moviesCurated.map(i => i.tmdbId));
    const uniqueFetched = fetched.filter(i => !existingIds.has(i.tmdbId));

    return [...moviesCurated, ...uniqueFetched.slice(0, 10)];
  }

  // Horror section (Siccin series, The Cursed Hotel, and verified horror)
  async getHorrorContent(): Promise<MediaItem[]> {
    const horrorCurated = INITIAL_CURATED_CATALOG.filter(item =>
      item.genres.some(g => g.includes('رعب'))
    );

    const data = await this.fetchFromApi<{ results: TmdbRawItem[] }>('/discover/movie', {
      with_genres: '27',
      sort_by: 'popularity.desc',
    });

    if (!data?.results) {
      return horrorCurated;
    }

    const fetched = data.results
      .map(item => transformTmdbItem(item, 'movie'))
      .filter((item): item is MediaItem => item !== null);

    const existingIds = new Set(horrorCurated.map(i => i.tmdbId));
    const uniqueFetched = fetched.filter(i => !existingIds.has(i.tmdbId));

    return [...horrorCurated, ...uniqueFetched.slice(0, 10)];
  }

  // Romance section
  async getRomanceContent(): Promise<MediaItem[]> {
    const romanceCurated = INITIAL_CURATED_CATALOG.filter(item =>
      item.genres.some(g => g.includes('رومانسي'))
    );

    const data = await this.fetchFromApi<{ results: TmdbRawItem[] }>('/discover/tv', {
      with_genres: '10749',
      sort_by: 'popularity.desc',
    });

    if (!data?.results) {
      return romanceCurated;
    }

    const fetched = data.results
      .map(item => transformTmdbItem(item, 'tv'))
      .filter((item): item is MediaItem => item !== null);

    const existingIds = new Set(romanceCurated.map(i => i.tmdbId));
    const uniqueFetched = fetched.filter(i => !existingIds.has(i.tmdbId));

    return [...romanceCurated, ...uniqueFetched.slice(0, 10)];
  }

  // Action section
  async getActionContent(): Promise<MediaItem[]> {
    const actionCurated = INITIAL_CURATED_CATALOG.filter(item =>
      item.genres.some(g => g.includes('أكشن'))
    );

    const data = await this.fetchFromApi<{ results: TmdbRawItem[] }>('/discover/movie', {
      with_genres: '28',
      sort_by: 'popularity.desc',
    });

    if (!data?.results) {
      return actionCurated;
    }

    const fetched = data.results
      .map(item => transformTmdbItem(item, 'movie'))
      .filter((item): item is MediaItem => item !== null);

    const existingIds = new Set(actionCurated.map(i => i.tmdbId));
    const uniqueFetched = fetched.filter(i => !existingIds.has(i.tmdbId));

    return [...actionCurated, ...uniqueFetched.slice(0, 10)];
  }

  // Drama section
  async getDramaContent(): Promise<MediaItem[]> {
    return INITIAL_CURATED_CATALOG.filter(item => item.genres.some(g => g.includes('دراما')));
  }

  // Search by query
  async search(query: string, filters: SearchFilters = {}): Promise<MediaItem[]> {
    if (!query.trim()) return [];

    const lower = query.toLowerCase().trim();
    // Check in-memory curated titles first for instant matching
    const curatedMatches = INITIAL_CURATED_CATALOG.filter(
      item =>
        item.title.toLowerCase().includes(lower) ||
        (item.arabicTitle && item.arabicTitle.toLowerCase().includes(lower)) ||
        (item.originalTitle && item.originalTitle.toLowerCase().includes(lower))
    );

    const searchType = filters.type === 'movie' ? 'movie' : filters.type === 'tv' ? 'tv' : 'multi';
    const data = await this.fetchFromApi<{ results: TmdbRawItem[] }>(`/search/${searchType}`, {
      query: encodeURIComponent(query),
    });

    if (!data?.results) {
      return curatedMatches;
    }

    const fetched = data.results
      .map(item => transformTmdbItem(item))
      .filter((item): item is MediaItem => item !== null);

    const existingIds = new Set(curatedMatches.map(i => i.tmdbId));
    const uniqueFetched = fetched.filter(i => !existingIds.has(i.tmdbId));

    return [...curatedMatches, ...uniqueFetched];
  }

  // Get Detailed info + Seasons/Episodes + Similar titles
  // Get Detailed info + Seasons/Episodes + Similar titles
  async getMediaDetails(
    id: string | number,
    type: MediaType
  ): Promise<{
    item?: MediaItem;
    seasons?: Season[];
    similar?: MediaItem[];
  }> {
    // If it's Daha 17
    if (id === 'daha-17' || id === 'tv-317883' || id === 317883) {
      // Try to fetch live TMDB season data if available to enhance
      try {
        const liveSeason = await this.fetchFromApi<any>('/tv/317883/season/1', { language: 'ar-SA' });
        if (liveSeason?.episodes && liveSeason.episodes.length > 0) {
          // Merge live TMDB episodes with our rich Arabic translations
          liveSeason.episodes.forEach((liveEp: any) => {
            const matchIndex = DAHA_17_EPISODES.findIndex(e => e.episodeNumber === liveEp.episode_number);
            if (matchIndex !== -1 && liveEp.still_path) {
              DAHA_17_EPISODES[matchIndex].thumbnail = `https://image.tmdb.org/t/p/w780${liveEp.still_path}`;
              if (liveEp.overview && liveEp.overview.trim().length > 10) {
                DAHA_17_EPISODES[matchIndex].description = liveEp.overview;
              }
            }
          });
        }
      } catch {
        // use rich curated
      }

      return {
        item: FEATURED_SERIES_DAHA_17,
        seasons: DAHA_17_SEASONS,
        similar: INITIAL_CURATED_CATALOG.filter(i => i.id !== 'daha-17').slice(0, 6),
      };
    }

    // Check curated items
    const curated = INITIAL_CURATED_CATALOG.find(i => i.id === id || i.tmdbId === Number(id));
    const numericTmdbId = curated?.tmdbId || (typeof id === 'number' ? id : (!isNaN(Number(id)) ? Number(id) : (!isNaN(Number(String(id).replace(/^(tv|movie)-/, ''))) ? Number(String(id).replace(/^(tv|movie)-/, '')) : undefined)));
    const rawId = numericTmdbId ? String(numericTmdbId) : (typeof id === 'string' ? id.replace(/^(tv|movie)-/, '') : String(id));
    const details = await this.fetchFromApi<any>(`/${type}/${rawId}`, {
      append_to_response: 'external_ids,credits,similar',
    });
    const similarData = await this.fetchFromApi<{ results: TmdbRawItem[] }>(`/${type}/${rawId}/similar`);

    let seasons: Season[] = [];

    if (type === 'tv') {
      const tvDetails = details || curated;
      const validSeasons = tvDetails?.seasons?.filter((s: any) => s.season_number > 0) || (
        curated?.seasonCount
          ? Array.from({ length: curated.seasonCount }, (_, idx) => ({
              season_number: idx + 1,
              name: `الموسم ${idx + 1}`,
              episode_count: Math.ceil((curated.episodeCount || 10) / (curated.seasonCount || 1)),
            }))
          : [{ season_number: 1, name: 'الموسم 1', episode_count: tvDetails?.episodeCount || 10 }]
      );

      for (const s of validSeasons) {
        const sNum = s.season_number || 1;
        // Attempt to fetch real TMDB Season Episodes
        let seasonEpData = await this.fetchFromApi<any>(`/tv/${rawId}/season/${sNum}`, { language: 'ar-SA' });
        if (!seasonEpData || !seasonEpData.episodes || seasonEpData.episodes.length === 0) {
          seasonEpData = await this.fetchFromApi<any>(`/tv/${rawId}/season/${sNum}`, { language: 'en-US' });
        }
        if (!seasonEpData || !seasonEpData.episodes || seasonEpData.episodes.length === 0) {
          seasonEpData = await this.fetchFromApi<any>(`/tv/${rawId}/season/${sNum}`, { language: 'tr-TR' });
        }

        let episodes: Episode[] = [];

        if (seasonEpData?.episodes && seasonEpData.episodes.length > 0) {
          episodes = seasonEpData.episodes.map((ep: any, epIdx: number) => {
            const epNum = ep.episode_number || (epIdx + 1);
            const defaultBackdrop = details?.backdrop_path
              ? `https://image.tmdb.org/t/p/w780${details.backdrop_path}`
              : (curated?.backdrop || curated?.poster || '');
            const still = ep.still_path
              ? `https://image.tmdb.org/t/p/w780${ep.still_path}`
              : defaultBackdrop;
            
            const title = ep.name && !ep.name.startsWith('Episode')
              ? `الحلقة ${epNum}: ${ep.name}`
              : `الحلقة ${epNum}`;

            const desc = ep.overview && ep.overview.trim().length > 5
              ? ep.overview
              : `أحداث مشوقة ومثيرة في الحلقة ${epNum} حيث تتصاعد وتيرة الصراع وتنكشف حقائق ومفاجآت جديدة تغير مجرى الأحداث.`;

            const runtime = ep.runtime ? `${ep.runtime}:00` : '45:00';

            return {
              id: `${rawId}-s${sNum}-ep-${epNum}`,
              seriesId: String(id),
              seasonNumber: sNum,
              episodeNumber: epNum,
              title,
              description: desc,
              thumbnail: still,
              duration: runtime,
              introStart: 5,
              introEnd: 45,
              streamUrl: WORKING_DEMO_VIDEOS[epIdx % WORKING_DEMO_VIDEOS.length],
            };
          });
        } else {
          const epCount = Math.max(6, Math.min(s.episode_count || curated?.episodeCount || 10, 40));
          const backdrop = s.poster_path
            ? `https://image.tmdb.org/t/p/w780${s.poster_path}`
            : (details?.backdrop_path ? `https://image.tmdb.org/t/p/w780${details.backdrop_path}` : curated?.backdrop || curated?.poster || '');

          episodes = generateSeriesEpisodes(
            String(id),
            sNum,
            epCount,
            backdrop,
            undefined,
            curated?.arabicTitle || curated?.title || details?.name
          );
        }

        seasons.push({
          id: `season-${sNum}`,
          seasonNumber: sNum,
          name: s.name || `الموسم ${sNum}`,
          episodeCount: episodes.length,
          episodes,
        });
      }
    }

    const similar = similarData?.results
      ? similarData.results
          .map(item => transformTmdbItem(item, type))
          .filter((item): item is MediaItem => item !== null)
      : INITIAL_CURATED_CATALOG.filter(i => i.id !== id).slice(0, 6);

    const mergedItem = details
      ? transformTmdbItem(details, type) || curated
      : curated;

    if (mergedItem) {
      mergedItem.imdbId =
        details?.external_ids?.imdb_id ||
        details?.imdb_id ||
        mergedItem.imdbId ||
        curated?.imdbId ||
        resolveImdbId(mergedItem);

      if (details?.tagline) {
        mergedItem.tagline = details.tagline;
      }

      // Extract director / creator
      const directorMember = details?.credits?.crew?.find((c: any) => c.job === 'Director');
      const creatorMember = details?.created_by?.[0];
      if (directorMember?.name) {
        mergedItem.director = directorMember.name;
      } else if (creatorMember?.name) {
        mergedItem.director = creatorMember.name;
      }

      // Extract rich cast with photos & characters
      if (details?.credits?.cast && Array.isArray(details.credits.cast) && details.credits.cast.length > 0) {
        mergedItem.cast = details.credits.cast.slice(0, 12).map((c: any) => ({
          id: c.id,
          name: c.name,
          character: c.character || 'دور رئيسي',
          profilePath: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null,
        }));
      }
    }

    return {
      item: mergedItem,
      seasons: seasons.length > 0 ? seasons : undefined,
      similar,
    };
  }
}

export const tmdbService = new TmdbService();
