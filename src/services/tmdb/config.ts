// Centralized TMDB configuration for "شاهدني"

export const TMDB_API_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_TMDB_API_KEY) ||
  '09ba21667e5d466902b8979f1706fe06';

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const TMDB_IMAGE_SIZES = {
  posterSmall: `${TMDB_IMAGE_BASE_URL}/w342`,
  posterMedium: `${TMDB_IMAGE_BASE_URL}/w500`,
  posterLarge: `${TMDB_IMAGE_BASE_URL}/w780`,
  backdropSmall: `${TMDB_IMAGE_BASE_URL}/w780`,
  backdropLarge: `${TMDB_IMAGE_BASE_URL}/w1280`,
  backdropOriginal: `${TMDB_IMAGE_BASE_URL}/original`,
  profile: `${TMDB_IMAGE_BASE_URL}/w185`,
};

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: keyof typeof TMDB_IMAGE_SIZES = 'posterMedium',
  fallback: string = '/placeholder-poster.jpg'
): string {
  if (!path) return fallback;
  if (path.startsWith('http')) return path;
  return `${TMDB_IMAGE_SIZES[size]}${path}`;
}
