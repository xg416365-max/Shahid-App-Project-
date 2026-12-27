import { MediaItem, WatchProgress } from '../../types';

const STORAGE_KEYS = {
  MY_LIST: 'shahdni_my_list',
  FAVORITES: 'shahdni_favorites',
  WATCH_PROGRESS: 'shahdni_watch_progress',
  SETTINGS: 'shahdni_user_settings',
};

export interface UserSettings {
  autoplayNext: boolean;
  skipIntroAuto: boolean;
  preferredAudioLanguage: string;
  preferredSubtitleLanguage: string;
  bitmovinKey?: string;
  streamingQuality: string;
}

const DEFAULT_SETTINGS: UserSettings = {
  autoplayNext: true,
  skipIntroAuto: false,
  preferredAudioLanguage: 'ar',
  preferredSubtitleLanguage: 'ar',
  bitmovinKey: '',
  streamingQuality: 'auto',
};

function safeStringify(obj: any): string {
  const seen = new WeakSet();
  try {
    return JSON.stringify(obj, (key, value) => {
      if (typeof value === 'object' && value !== null) {
        if (value instanceof Node || value instanceof Element || ('__reactFiber' in value) || ('_reactInternals' in value)) {
          return undefined;
        }
        if (seen.has(value)) {
          return undefined;
        }
        seen.add(value);
      }
      return value;
    });
  } catch (e) {
    return '[]';
  }
}

class StorageService {
  // My List
  getMyList(): MediaItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MY_LIST);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  addToMyList(item: MediaItem): void {
    try {
      const list = this.getMyList();
      if (!list.some(i => i.id === item.id)) {
        list.unshift(item);
        localStorage.setItem(STORAGE_KEYS.MY_LIST, safeStringify(list));
      }
    } catch (e) {
      // safe fallback
    }
  }

  removeFromMyList(id: string | number): void {
    try {
      const list = this.getMyList().filter(i => i.id !== id);
      localStorage.setItem(STORAGE_KEYS.MY_LIST, safeStringify(list));
    } catch (e) {
      // safe fallback
    }
  }

  isInMyList(id: string | number): boolean {
    return this.getMyList().some(i => i.id === id);
  }

  // Favorites
  getFavorites(): (string | number)[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  toggleFavorite(id: string | number): boolean {
    try {
      const favs = this.getFavorites();
      const index = favs.indexOf(id);
      let isFav = false;
      if (index > -1) {
        favs.splice(index, 1);
      } else {
        favs.push(id);
        isFav = true;
      }
      localStorage.setItem(STORAGE_KEYS.FAVORITES, safeStringify(favs));
      return isFav;
    } catch (e) {
      return false;
    }
  }

  isFavorite(id: string | number): boolean {
    return this.getFavorites().includes(id);
  }

  // Continue Watching / Watch Progress
  getAllWatchProgress(): WatchProgress[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WATCH_PROGRESS);
      const list: WatchProgress[] = data ? JSON.parse(data) : [];
      return list.sort((a, b) => b.lastWatchedTime - a.lastWatchedTime);
    } catch (e) {
      return [];
    }
  }

  getWatchProgress(contentId: string | number): WatchProgress | null {
    const list = this.getAllWatchProgress();
    return list.find(p => p.contentId === contentId) || null;
  }

  saveWatchProgress(progress: WatchProgress): void {
    try {
      const safeItem: WatchProgress = {
        contentId: String(progress.contentId),
        episodeId: progress.episodeId ? String(progress.episodeId) : undefined,
        contentType: progress.contentType,
        title: String(progress.title || ''),
        arabicTitle: progress.arabicTitle ? String(progress.arabicTitle) : undefined,
        episodeTitle: progress.episodeTitle ? String(progress.episodeTitle) : undefined,
        seasonNumber: progress.seasonNumber,
        episodeNumber: progress.episodeNumber,
        currentPosition: Number(progress.currentPosition || 0),
        duration: Number(progress.duration || 0),
        lastWatchedTime: Number(progress.lastWatchedTime || Date.now()),
        poster: typeof progress.poster === 'string' ? progress.poster : '',
        backdrop: typeof progress.backdrop === 'string' ? progress.backdrop : '',
      };
      const list = this.getAllWatchProgress().filter(p => p.contentId !== safeItem.contentId);
      list.unshift(safeItem);
      // Keep last 20 entries
      const trimmed = list.slice(0, 20);
      localStorage.setItem(STORAGE_KEYS.WATCH_PROGRESS, safeStringify(trimmed));
    } catch (e) {
      // safe fallback
    }
  }

  removeWatchProgress(contentId: string | number): void {
    try {
      const list = this.getAllWatchProgress().filter(p => p.contentId !== contentId);
      localStorage.setItem(STORAGE_KEYS.WATCH_PROGRESS, safeStringify(list));
    } catch (e) {
      // safe fallback
    }
  }

  // Settings
  getSettings(): UserSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }

  saveSettings(newSettings: Partial<UserSettings>): UserSettings {
    try {
      const current = this.getSettings();
      const updated = { ...current, ...newSettings };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, safeStringify(updated));
      return updated;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }
}

export const storageService = new StorageService();
