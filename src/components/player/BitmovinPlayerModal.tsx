import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play,
  ArrowRight,
  Tv,
  X,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Info,
  Film,
  Search,
  Maximize2,
  Minimize2,
  Lightbulb,
  Radio,
  Volume2,
  Layers,
  Settings,
} from 'lucide-react';
import { MediaItem, Episode, Season } from '../../types';
import { resolveImdbId } from '../../services/playback/playbackService';
import { storageService } from '../../services/users/storageService';
import { tmdbService } from '../../services/tmdb/tmdbService';

interface BitmovinPlayerModalProps {
  item: MediaItem;
  initialEpisode?: Episode | null;
  onClose: () => void;
  onEpisodeChange?: (episode: Episode) => void;
}

/**
 * دالة توليد رابط مشغل AlbaPlayer المخصص لمسلسل "في السابعة عشر من عمري" (Daha 17)
 * الصيغة المطلوبة: https://w.anaplayer.online/albaplayer/daha-17-2026-s01e{EPISODE}/?serv=0
 */
export function buildDaha17AlbaPlayerUrl(seasonNumber: number = 1, episodeNumber: number = 17, serverIdx: number = 0): string {
  const sStr = String(seasonNumber).padStart(2, '0');
  const eStr = String(episodeNumber).padStart(2, '0');
  return `https://w.anaplayer.online/albaplayer/daha-17-2026-s${sStr}e${eStr}/?serv=${serverIdx}`;
}

/**
 * دالة بناء رابط المشغلات للأعمال والأفلام الأخرى مع دعم خوادم متعددة
 */
export function buildSuperEmbedUrl(
  imdbId: string,
  type: 'movie' | 'tv',
  seasonNumber: number = 1,
  episodeNumber: number = 1,
  tmdbId?: number | string,
  serverIdx: number = 0
): string {
  const cleanImdb = (imdbId || '').trim();

  // Server 1: multiembed.mov
  if (serverIdx === 0) {
    if (cleanImdb && cleanImdb.startsWith('tt')) {
      if (type === 'tv') {
        return `https://multiembed.mov/?video_id=${cleanImdb}&s=${seasonNumber}&e=${episodeNumber}`;
      }
      return `https://multiembed.mov/?video_id=${cleanImdb}`;
    }

    const numericId = tmdbId || cleanImdb || '42764103';
    if (type === 'tv') {
      return `https://multiembed.mov/?video_id=${numericId}&tmdb=1&s=${seasonNumber}&e=${episodeNumber}`;
    }
    return `https://multiembed.mov/?video_id=${numericId}&tmdb=1`;
  }

  // Server 2: vidsrc.to / multiembed mirror
  if (serverIdx === 1) {
    if (cleanImdb && cleanImdb.startsWith('tt')) {
      if (type === 'tv') {
        return `https://vidsrc.to/embed/tv/${cleanImdb}/${seasonNumber}/${episodeNumber}`;
      }
      return `https://vidsrc.to/embed/movie/${cleanImdb}`;
    }
    const numericId = tmdbId || cleanImdb || '42764103';
    return `https://multiembed.mov/?video_id=${numericId}&tmdb=1`;
  }

  // Server 3: auto fallback
  const numericId = tmdbId || cleanImdb || '42764103';
  if (type === 'tv') {
    return `https://multiembed.mov/?video_id=${cleanImdb || numericId}&s=${seasonNumber}&e=${episodeNumber}`;
  }
  return `https://multiembed.mov/?video_id=${cleanImdb || numericId}`;
}

export const BitmovinPlayerModal: React.FC<BitmovinPlayerModalProps> = ({
  item,
  initialEpisode,
  onClose,
  onEpisodeChange,
}) => {
  const isDaha17 = useMemo(() => {
    const idStr = String(item.id).toLowerCase();
    return (
      idStr === 'daha-17' ||
      idStr === 'tv-317883' ||
      item.tmdbId === 317883 ||
      item.title === 'Daha 17' ||
      item.arabicTitle === 'في السابعة عشر من عمري' ||
      item.arabicTitle === 'مازلت في 17'
    );
  }, [item]);

  const [selectedSeason, setSelectedSeason] = useState<number>(initialEpisode?.seasonNumber || 1);
  const [selectedEpisode, setSelectedEpisode] = useState<number>(initialEpisode?.episodeNumber || (isDaha17 ? 17 : 1));
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(initialEpisode || null);

  const [seasonsList, setSeasonsList] = useState<Season[]>([]);
  const [allEpisodes, setAllEpisodes] = useState<Episode[]>([]);
  const [showEpisodeDrawer, setShowEpisodeDrawer] = useState(false);
  const [showCustomIdModal, setShowCustomIdModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Player luxury controls
  const [ambientLight, setAmbientLight] = useState<boolean>(true);
  const [currentServer, setCurrentServer] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  // Resolved IMDb ID
  const resolvedImdb = useMemo(() => resolveImdbId(item), [item]);
  const [customImdbId, setCustomImdbId] = useState<string>(resolvedImdb);
  const [activeImdbId, setActiveImdbId] = useState<string>(resolvedImdb);

  // Determine active player URL
  const activePlayerUrl = useMemo(() => {
    if (isDaha17) {
      return buildDaha17AlbaPlayerUrl(selectedSeason, selectedEpisode, currentServer);
    }
    return buildSuperEmbedUrl(
      activeImdbId,
      item.type,
      selectedSeason,
      selectedEpisode,
      item.tmdbId,
      currentServer
    );
  }, [isDaha17, selectedSeason, selectedEpisode, activeImdbId, item.type, item.tmdbId, currentServer]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Fetch full details and seasons/episodes for TV Shows
  useEffect(() => {
    if (item.type === 'tv') {
      tmdbService.getMediaDetails(item.id, item.type).then(res => {
        if (res.seasons && res.seasons.length > 0) {
          setSeasonsList(res.seasons);
          const eps = res.seasons.flatMap(s => s.episodes || []);
          if (eps.length > 0) {
            setAllEpisodes(eps);
          }
        } else {
          const defaultCount = isDaha17 ? 17 : item.episodeCount || 10;
          const defaultEps: Episode[] = Array.from({ length: defaultCount }, (_, idx) => ({
            id: `${item.id}-s1-e${idx + 1}`,
            seriesId: item.id,
            seasonNumber: 1,
            episodeNumber: idx + 1,
            title: `الحلقة ${idx + 1}`,
            description: `مشاهدة الحلقة ${idx + 1} من ${item.arabicTitle || item.title}`,
            thumbnail: item.backdrop || item.poster || '',
          }));
          setAllEpisodes(defaultEps);
          setSeasonsList([
            {
              id: 's1',
              seasonNumber: 1,
              name: 'الموسم 1',
              episodeCount: defaultCount,
              episodes: defaultEps,
            },
          ]);
        }
      });
    }
  }, [item.id, item.type, item.episodeCount, item.backdrop, item.poster, item.arabicTitle, item.title, isDaha17]);

  // Current Season Episodes
  const seasonEpisodes = useMemo(() => {
    if (seasonsList.length > 0) {
      const s = seasonsList.find(season => season.seasonNumber === selectedSeason);
      if (s && s.episodes && s.episodes.length > 0) {
        return s.episodes;
      }
    }
    return allEpisodes.filter(e => e.seasonNumber === selectedSeason);
  }, [seasonsList, allEpisodes, selectedSeason]);

  // Change Episode
  const handleEpisodeSelect = (seasonNum: number, epNum: number) => {
    setSelectedSeason(seasonNum);
    setSelectedEpisode(epNum);
    const found = allEpisodes.find(
      e => e.seasonNumber === seasonNum && e.episodeNumber === epNum
    ) || {
      id: `${item.id}-s${seasonNum}-e${epNum}`,
      seriesId: item.id,
      seasonNumber: seasonNum,
      episodeNumber: epNum,
      title: `الحلقة ${epNum}`,
      description: `مشاهدة الحلقة ${epNum}`,
      thumbnail: item.backdrop || item.poster || '',
    };
    setCurrentEpisode(found);
    if (onEpisodeChange) onEpisodeChange(found);
    showToast(`تشغيل الحلقة ${epNum}`);
  };

  // Next Episode
  const goToNextEpisode = () => {
    const nextEpNum = selectedEpisode + 1;
    handleEpisodeSelect(selectedSeason, nextEpNum);
  };

  // Previous Episode
  const goToPrevEpisode = () => {
    if (selectedEpisode > 1) {
      const prevEpNum = selectedEpisode - 1;
      handleEpisodeSelect(selectedSeason, prevEpNum);
    }
  };

  // Save watch progress
  useEffect(() => {
    storageService.saveWatchProgress({
      contentId: String(item.id),
      episodeId: currentEpisode?.id ? String(currentEpisode.id) : undefined,
      contentType: item.type,
      title: item.title,
      arabicTitle: item.arabicTitle,
      episodeTitle: currentEpisode?.title,
      seasonNumber: selectedSeason,
      episodeNumber: selectedEpisode,
      currentPosition: 60,
      duration: 2500,
      lastWatchedTime: Date.now(),
      poster: item.poster,
      backdrop: item.backdrop,
    });
  }, [item, currentEpisode, selectedSeason, selectedEpisode]);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showCustomIdModal) {
          setShowCustomIdModal(false);
        } else if (showEpisodeDrawer) {
          setShowEpisodeDrawer(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCustomIdModal, showEpisodeDrawer, onClose]);

  return (
    <div
      id="video-player-modal"
      ref={playerContainerRef}
      className="fixed inset-0 z-50 bg-[#030509] text-white flex flex-col items-center justify-between font-['Alexandria'] select-none overflow-hidden"
      onClick={() => {
        if (showCustomIdModal) setShowCustomIdModal(false);
      }}
    >
      {/* Ambient background glow (Dynamic Cinema Lights) */}
      {ambientLight && (
        <div
          className="absolute inset-0 opacity-25 pointer-events-none filter blur-[120px] scale-150 bg-cover bg-center transition-opacity duration-700 -z-10"
          style={{ backgroundImage: `url(${item.backdrop || item.poster})` }}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-[#0f1422]/95 border border-[#d4af37]/60 px-5 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold text-[#f3d068] pointer-events-none backdrop-blur-xl animate-fade-in">
          <Sparkles className="w-4 h-4 text-[#f3d068]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER: Clean Cinematic Luxury Navbar */}
      <div
        id="player-top-header"
        className="w-full bg-gradient-to-b from-black/95 via-black/85 to-transparent px-3 sm:px-6 py-3 flex items-center justify-between z-40 border-b border-white/5 backdrop-blur-2xl shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <button
            id="player-back-btn"
            onClick={onClose}
            aria-label="الرجوع"
            className="p-2.5 rounded-2xl liquid-glass hover:bg-white/20 border border-white/15 text-white transition-all active:scale-95 flex items-center justify-center shadow-lg cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-black text-white leading-tight">
                {item.arabicTitle || item.title}
              </h2>

              {/* Badge for player server */}
              {isDaha17 ? (
                <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-[10px] font-black tracking-wider shadow-sm flex items-center gap-1 border border-emerald-400/30">
                  <Play className="w-3 h-3 fill-white" />
                  <span>مشغل AlbaPlayer الحصري (17 حلقة)</span>
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-rose-600 to-red-700 text-white text-[10px] font-black tracking-wider shadow-sm flex items-center gap-1 border border-rose-400/30">
                  <Film className="w-3 h-3" />
                  <span>سيرفر VIP 4K</span>
                </span>
              )}
            </div>

            {item.type === 'tv' && (
              <div className="flex items-center gap-2 text-[11px] text-gray-300 mt-0.5 font-medium">
                <span className="text-[#f3d068] font-black">الموسم {selectedSeason}</span>
                <span>•</span>
                <span>الحلقة {selectedEpisode} {currentEpisode?.title ? `(${currentEpisode.title})` : ''}</span>
              </div>
            )}
          </div>
        </div>

        {/* Top Controls: TV Dropdowns, Server Selector, Ambient Light, Open in New Tab, Close */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Server Selector Switcher */}
          <div className="hidden sm:flex items-center gap-1 bg-white/[0.07] border border-white/15 px-2 py-1 rounded-xl text-xs">
            <Radio className="w-3.5 h-3.5 text-[#f3d068]" />
            <select
              value={currentServer}
              onChange={e => {
                const sIdx = parseInt(e.target.value, 10);
                setCurrentServer(sIdx);
                showToast(`تم التبديل إلى سيرفر ${sIdx + 1}`);
              }}
              className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
            >
              <option value={0} className="bg-[#0b0e17] text-white">سيرفر 1 (سريع 4K)</option>
              <option value={1} className="bg-[#0b0e17] text-white">سيرفر 2 (احتياطي)</option>
              <option value={2} className="bg-[#0b0e17] text-white">سيرفر 3 (مباشر)</option>
            </select>
          </div>

          {/* TV Show Episodes Dropdown */}
          {item.type === 'tv' && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white/[0.07] border border-white/15 px-2 py-1 rounded-xl text-xs">
                <span className="text-gray-400 text-[10px] hidden sm:inline">الحلقة:</span>
                <select
                  value={selectedEpisode}
                  onChange={e => {
                    const epNum = parseInt(e.target.value, 10);
                    handleEpisodeSelect(selectedSeason, epNum);
                  }}
                  className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
                >
                  {(seasonEpisodes.length > 0 ? seasonEpisodes : Array.from({ length: isDaha17 ? 17 : item.episodeCount || 17 }, (_, i) => ({ episodeNumber: i + 1, title: `الحلقة ${i + 1}` }))).map(ep => (
                    <option key={ep.episodeNumber} value={ep.episodeNumber} className="bg-[#0b0e17] text-white">
                      الحلقة {ep.episodeNumber}
                    </option>
                  ))}
                </select>
              </div>

              {/* Episode Drawer Button */}
              <button
                id="player-episodes-drawer-btn"
                onClick={() => setShowEpisodeDrawer(!showEpisodeDrawer)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                  showEpisodeDrawer
                    ? 'bg-[#d4af37] text-black shadow-lg shadow-[#d4af37]/30 font-black'
                    : 'liquid-glass hover:bg-white/20 border border-white/10 text-white'
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span className="hidden md:inline">قائمة الحلقات</span>
              </button>
            </div>
          )}

          {/* Ambient Lighting Toggle */}
          <button
            onClick={() => {
              setAmbientLight(!ambientLight);
              showToast(ambientLight ? 'تم إيقاف الإضاءة المحيطية' : 'تم تفعيل إضاءة السينما');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              ambientLight ? 'liquid-glass-gold text-[#f3d068]' : 'liquid-glass text-gray-400'
            }`}
            title="إضاءة السينما المحيطية (Ambient Lighting)"
          >
            <Lightbulb className="w-4 h-4" />
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl liquid-glass hover:bg-white/20 text-gray-200 hover:text-white transition-all cursor-pointer"
            title="ملء الشاشة"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Open in New Tab Button */}
          <a
            id="player-open-tab-btn"
            href={activePlayerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 border border-blue-400/30 text-white font-black text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
            title="فتح المشغل في نافذة مستقلة"
          >
            <ExternalLink className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">نافذة مستقلة</span>
          </a>

          {/* Close Player */}
          <button
            id="player-close-btn"
            onClick={onClose}
            aria-label="إغلاق المشغل"
            className="p-2.5 rounded-xl liquid-glass hover:bg-red-600 text-white transition-all active:scale-95 cursor-pointer shadow-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Manual IMDb ID Input Modal (For movies/other series) */}
      {showCustomIdModal && !isDaha17 && (
        <div
          className="w-full bg-[#111625] border-b border-[#d4af37]/30 px-4 py-2 flex items-center justify-between gap-2 z-30 text-xs shadow-lg"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 flex-1 max-w-lg">
            <Search className="w-4 h-4 text-[#f3d068]" />
            <span className="text-gray-300 whitespace-nowrap">معرّف IMDb:</span>
            <input
              type="text"
              value={customImdbId}
              onChange={e => setCustomImdbId(e.target.value)}
              placeholder="مثال: tt42764103 أو tt8385148"
              className="flex-1 bg-white/10 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#d4af37]"
            />
            <button
              onClick={() => {
                setActiveImdbId(customImdbId.trim());
                setShowCustomIdModal(false);
                showToast(`تم تطبيق المعرف: ${customImdbId.trim()}`);
              }}
              className="px-3 py-1 bg-[#d4af37] hover:bg-[#f3d068] text-black font-black rounded-lg cursor-pointer"
            >
              تطبيق وتشغيل
            </button>
          </div>
          <button
            onClick={() => setShowCustomIdModal(false)}
            className="text-gray-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* MAIN VIEWPORT: Video Container with Exact Iframe WITHOUT Sandbox restriction */}
      <div className="w-full flex-1 relative flex items-center justify-center bg-black overflow-hidden p-0 sm:p-3">
        <div className="w-full h-full max-w-[1400px] max-h-full rounded-none sm:rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.95)] border-0 sm:border border-white/15 bg-black flex items-center justify-center relative">
          <iframe
            id="daha17-player"
            key={`alba-${activePlayerUrl}-${selectedEpisode}-${currentServer}`}
            src={activePlayerUrl}
            title={item.arabicTitle || item.title}
            width="100%"
            height="100%"
            frameBorder="0"
            scrolling="1"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            className="w-full h-full border-0"
          />
        </div>
      </div>

      {/* BOTTOM ACTION BAR: TV Episode Navigation Controls */}
      <div
        id="player-bottom-bar"
        className="w-full bg-gradient-to-t from-black via-[#070a14] to-[#070a14] border-t border-white/10 px-4 py-3 flex items-center justify-between flex-wrap gap-2 text-xs backdrop-blur-2xl"
      >
        {item.type === 'tv' ? (
          <div className="flex items-center gap-2">
            <button
              onClick={goToPrevEpisode}
              disabled={selectedEpisode <= 1}
              className="px-3.5 py-1.5 rounded-xl liquid-glass hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
              <span>الحلقة السابقة</span>
            </button>

            <span className="px-3.5 py-1.5 rounded-xl liquid-glass-gold border border-[#d4af37]/40 text-[#f3d068] font-black">
              الموسم {selectedSeason} - الحلقة {selectedEpisode} {isDaha17 ? 'من 17' : ''}
            </span>

            <button
              onClick={goToNextEpisode}
              disabled={isDaha17 && selectedEpisode >= 17}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#f3d068] hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed text-black font-black flex items-center gap-1.5 cursor-pointer transition-all shadow-md active:scale-95"
            >
              <span>الحلقة التالية</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-gray-300">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-[#00ff9d] font-black border border-emerald-500/30">
              4K ULTRA HD
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-black border border-amber-500/30">
              DOLBY AUDIO 5.1
            </span>
          </div>
        )}

        {/* Direct Link & Badges */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowCustomIdModal(true)}
            className="text-xs text-gray-400 hover:text-[#f3d068] transition-colors flex items-center gap-1 font-semibold"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>تخصيص الخادم / المعرف</span>
          </button>

          <a
            href={activePlayerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#f3d068] hover:underline flex items-center gap-1 font-bold text-xs"
          >
            <span>فتح الرابط مباشرة</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* SERIES EPISODES DRAWER */}
      {showEpisodeDrawer && item.type === 'tv' && (
        <div
          className="fixed inset-y-0 left-0 w-80 sm:w-96 bg-[#080b12]/98 border-r border-[#d4af37]/30 z-50 p-4 sm:p-6 flex flex-col shadow-2xl backdrop-blur-3xl animate-fade-in text-right font-['Alexandria']"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Tv className="w-5 h-5 text-[#d4af37]" />
              <h3 className="text-sm font-black text-white">
                {isDaha17 ? 'حلقات مسلسل في السابعة عشر من عمري (17 حلقة)' : `حلقات ${item.arabicTitle || item.title}`}
              </h3>
            </div>
            <button
              onClick={() => setShowEpisodeDrawer(false)}
              className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 py-3 custom-scrollbar">
            {seasonEpisodes.map(ep => {
              const isCurrent = selectedEpisode === ep.episodeNumber;
              return (
                <button
                  key={ep.id}
                  onClick={() => {
                    handleEpisodeSelect(selectedSeason, ep.episodeNumber);
                    setShowEpisodeDrawer(false);
                  }}
                  className={`w-full p-2.5 rounded-2xl flex items-center gap-3 text-right transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#d4af37]/25 to-transparent border border-[#d4af37]/50 shadow-lg'
                      : 'hover:bg-white/5 border border-white/5'
                  }`}
                >
                  <div className="w-16 h-11 rounded-xl overflow-hidden bg-white/5 relative shrink-0">
                    <img
                      src={ep.thumbnail || item.poster}
                      alt={ep.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {isCurrent && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Play className="w-4 h-4 fill-[#d4af37] text-[#d4af37]" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={`text-xs font-black truncate block ${isCurrent ? 'text-[#f3d068]' : 'text-white'}`}>
                      {ep.title}
                    </span>
                    <span className="text-[10px] text-gray-400 block mt-0.5">{ep.duration || '45:00'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
