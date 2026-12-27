export type MediaType = 'movie' | 'tv';

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath?: string | null;
}

export interface MediaItem {
  id: string | number;
  tmdbId?: number | string;
  imdbId?: string;
  title: string;
  originalTitle?: string;
  arabicTitle?: string;
  description: string;
  poster: string;
  backdrop: string;
  year: number | string;
  genres: string[];
  country: string;
  countryCode?: string;
  language: string;
  rating: number;
  type: MediaType;
  cast?: string[] | CastMember[];
  director?: string;
  seasonCount?: number;
  episodeCount?: number;
  isFeatured?: boolean;
  topRank?: number;
  freeEpisodeCount?: number;
  tagline?: string;
  subtitleSummary?: string;
  audioSummary?: string;
  badgeText?: string;
  trailerUrl?: string;
  streamUrl?: string;
}

export interface Episode {
  id: string | number;
  tmdbId?: number | string;
  imdbId?: string;
  seriesId: string | number;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  arabicTitle?: string;
  description: string;
  thumbnail: string;
  duration?: string;
  durationSeconds?: number;
  airDate?: string;
  streamUrl?: string;
  introStart?: number;
  introEnd?: number;
}

export interface Season {
  id: string | number;
  seasonNumber: number;
  name: string;
  episodeCount: number;
  episodes: Episode[];
  poster?: string;
  overview?: string;
}

export interface AudioTrack {
  id: string;
  name: string;
  language: string;
  isOriginal?: boolean;
}

export interface SubtitleTrack {
  id: string;
  name: string;
  srclang: string;
  src?: string;
  isDefault?: boolean;
}

export interface StreamingServer {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  type: 'embed' | 'hls' | 'mp4' | 'youtube';
  url: string;
  provider: string;
  resolution: string;
  statusText: string;
  iconType: 'crown' | 'bolt' | 'film' | 'rocket' | 'diamond' | 'youtube' | 'radio' | 'link';
  imdbId?: string;
  tmdbId?: string | number;
  isRealContent?: boolean;
}

export interface PlaybackSource {
  videoUrl?: string;
  streamUrl?: string;
  hlsUrl?: string;
  streamType?: 'hls' | 'mp4' | 'youtube' | 'embed';
  qualities: string[];
  speeds?: number[];
  audioTracks: AudioTrack[];
  subtitleTracks: SubtitleTrack[];
  introStart?: number;
  introEnd?: number;
  nextEpisode?: Episode | null;
  previousEpisode?: Episode | null;
  servers?: StreamingServer[];
  currentServer?: StreamingServer;
}

export interface WatchProgress {
  contentId: string | number;
  episodeId?: string | number;
  contentType: MediaType;
  title: string;
  arabicTitle?: string;
  episodeTitle?: string;
  seasonNumber?: number;
  episodeNumber?: number;
  currentPosition: number;
  duration: number;
  lastWatchedTime: number;
  poster: string;
  backdrop: string;
}

export interface SearchFilters {
  type?: 'all' | 'movie' | 'tv';
  genreId?: number | string;
  country?: string;
  year?: string;
  language?: string;
  sortBy?: 'popularity.desc' | 'vote_average.desc' | 'primary_release_date.desc';
}

export interface Genre {
  id: number | string;
  name: string;
  arabicName: string;
  icon?: string;
}
