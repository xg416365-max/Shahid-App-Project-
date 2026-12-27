import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowRight,
  Play,
  Plus,
  Check,
  Heart,
  Share2,
  Star,
  Film,
  Tv,
  Calendar,
  Clock,
  Globe,
  MessageSquare,
  Sparkles,
  Clapperboard,
  ShieldCheck,
  X,
  ChevronDown,
  ExternalLink,
  Layers,
  Flame,
  RotateCcw,
} from 'lucide-react';
import { MediaItem, Season, Episode, CastMember } from '../../types';
import { tmdbService } from '../../services/tmdb/tmdbService';
import { storageService } from '../../services/users/storageService';
import { MediaCard } from '../cards/MediaCard';

interface MediaDetailsModalProps {
  item: MediaItem;
  onClose: () => void;
  onPlayItem: (item: MediaItem, episode?: Episode) => void;
  onToggleMyList: (item: MediaItem) => void;
  isInList: boolean;
  isFavorite: boolean;
  onToggleFavorite: (id: string | number) => void;
}

// Curated YouTube trailers
const TRAILER_MAP: Record<string, string> = {
  'daha-17': 'https://www.youtube.com/embed/S_B7846Uq2Y?autoplay=1',
  'welad-rizk-3': 'https://www.youtube.com/embed/p8_kHj7pDq8?autoplay=1',
  'el-hashashin': 'https://www.youtube.com/embed/B9Z2qYVn2_A?autoplay=1',
  'deadpool-and-wolverine': 'https://www.youtube.com/embed/73_1biulkYk?autoplay=1',
  'dune-part-two': 'https://www.youtube.com/embed/Way9Dexny3w?autoplay=1',
  'oppenheimer': 'https://www.youtube.com/embed/uYPbbksJxIg?autoplay=1',
  'gladiator-2': 'https://www.youtube.com/embed/4rgYUipGJNo?autoplay=1',
  'peaky-blinders': 'https://www.youtube.com/embed/oVzVdvGIC7U?autoplay=1',
  'the-gentlemen': 'https://www.youtube.com/embed/wys4Z-tV_q8?autoplay=1',
  'beit-el-ruby': 'https://www.youtube.com/embed/kYwK4p1qUjE?autoplay=1',
  'el-atawla': 'https://www.youtube.com/embed/p9Z2q8kHw1A?autoplay=1',
  'avatar-fire-and-ash': 'https://www.youtube.com/embed/d9MyW72ELq0?autoplay=1',
  'cukur': 'https://www.youtube.com/embed/n4a6Z3sX2p0?autoplay=1',
  'marasli': 'https://www.youtube.com/embed/j_N4z1a8YwM?autoplay=1',
  'kurulus-osman': 'https://www.youtube.com/embed/V4X7g5h9k3Y?autoplay=1',
  'house-of-the-dragon': 'https://www.youtube.com/embed/DotnJ7tTA34?autoplay=1',
  'squid-game': 'https://www.youtube.com/embed/oqxAJKy0ii4?autoplay=1',
  'stranger-things': 'https://www.youtube.com/embed/b9EkMc79ZSU?autoplay=1',
  'fasel-men-el-lahazat': 'https://www.youtube.com/embed/Q4X-Zt8Z4iU?autoplay=1',
  'abo-nasab': 'https://www.youtube.com/embed/wXz4d3r7e5E?autoplay=1',
  'ashghal-shaqa': 'https://www.youtube.com/embed/K8vK9e7y_8w?autoplay=1',
  'el-kabeer-awy-8': 'https://www.youtube.com/embed/9pZ_8yT7k3Y?autoplay=1',
  'al-maddah-4': 'https://www.youtube.com/embed/Yt8Xz4m9w1E?autoplay=1',
  'haq-arab': 'https://www.youtube.com/embed/p8_kHj7pDq8?autoplay=1',
  'nemaat-al-avocato': 'https://www.youtube.com/embed/B9Z2qYVn2_A?autoplay=1',
};

export const MediaDetailsModal: React.FC<MediaDetailsModalProps> = ({
  item,
  onClose,
  onPlayItem,
  onToggleMyList,
  isInList,
  isFavorite,
  onToggleFavorite,
}) => {
  const [detailedItem, setDetailedItem] = useState<MediaItem>(item);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number>(1);
  const [similarItems, setSimilarItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showTrailerModal, setShowTrailerModal] = useState<boolean>(false);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(item.trailerUrl || null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Watch progress for Continue Watching feature
  const watchProgress = useMemo(() => {
    return storageService.getWatchProgress(item.id);
  }, [item.id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Determine effective trailer URL
  const resolvedTrailer = useMemo(() => {
    if (trailerUrl) return trailerUrl;
    const idStr = String(item.id).toLowerCase();
    if (TRAILER_MAP[idStr]) return TRAILER_MAP[idStr];
    if (item.title?.toLowerCase().includes('daha') || item.arabicTitle === 'في السابعة عشر من عمري' || item.arabicTitle === 'مازلت في 17') {
      return TRAILER_MAP['daha-17'];
    }
    const query = encodeURIComponent(`${item.title || item.arabicTitle} Official Trailer`);
    return `https://www.youtube.com/embed?listType=search&list=${query}&autoplay=1`;
  }, [trailerUrl, item.id, item.title, item.arabicTitle]);

  // Load detailed information, seasons, cast, and similar items
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    tmdbService
      .getMediaDetails(item.id, item.type)
      .then(res => {
        if (!isMounted) return;
        if (res.item) {
          const fetchedItem = res.item;
          setDetailedItem(prev => ({
            ...prev,
            ...fetchedItem,
            cast: fetchedItem.cast || prev.cast,
            director: fetchedItem.director || prev.director,
            tagline: fetchedItem.tagline || prev.tagline,
          }));
        }
        if (res.seasons && res.seasons.length > 0) {
          setSeasons(res.seasons);
          setSelectedSeasonNumber(res.seasons[0].seasonNumber);
        }
        if (res.similar && res.similar.length > 0) {
          setSimilarItems(res.similar);
        }
        if (res.item?.trailerUrl) {
          setTrailerUrl(res.item.trailerUrl);
        }
        setIsLoading(false);
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [item.id, item.type]);

  const currentSeason = useMemo(() => {
    return seasons.find(s => s.seasonNumber === selectedSeasonNumber) || seasons[0];
  }, [seasons, selectedSeasonNumber]);

  const episodesList = useMemo(() => {
    return currentSeason?.episodes || [];
  }, [currentSeason]);

  const totalEpisodesCount = useMemo(() => {
    if (detailedItem.episodeCount) return detailedItem.episodeCount;
    if (seasons.length > 0) {
      return seasons.reduce((acc, s) => acc + (s.episodes?.length || s.episodeCount || 0), 0);
    }
    return detailedItem.type === 'tv' ? 16 : 1;
  }, [detailedItem, seasons]);

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: detailedItem.arabicTitle || detailedItem.title,
          text: detailedItem.description,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('تم نسخ رابط العمل بنجاح');
    }
  };

  // Cast member normalization
  const normalizedCast: CastMember[] = useMemo(() => {
    const rawCast = detailedItem.cast;
    if (!rawCast || !Array.isArray(rawCast) || rawCast.length === 0) {
      return [
        { id: 1, name: 'طاقم العمل المميز', character: 'بطولة رئيسية' },
      ];
    }
    return rawCast.map((c, idx) => {
      if (typeof c === 'string') {
        const parts = c.split('(');
        const name = parts[0].trim();
        const role = parts[1] ? parts[1].replace(')', '').trim() : (idx === 0 ? 'بطولة' : idx === 1 ? 'دور رئيسي' : 'دور مميز');
        return {
          id: idx + 1,
          name,
          character: role,
        };
      }
      return c;
    });
  }, [detailedItem.cast]);

  const isSeries = detailedItem.type === 'tv';

  return (
    <div
      id="media-details-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#08090C] text-white flex flex-col font-['Alexandria'] no-scrollbar selection:bg-[#d4af37]/30 selection:text-[#f3d068]"
    >
      {/* Dynamic Ambient Background Glow */}
      <div
        className="fixed inset-0 opacity-20 pointer-events-none filter blur-[140px] scale-125 bg-cover bg-center -z-10 transition-all duration-1000"
        style={{ backgroundImage: `url(${detailedItem.backdrop || detailedItem.poster})` }}
      />

      {/* Floating Toast Alert */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#0f1422]/95 border border-[#d4af37]/60 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-fade-in text-xs sm:text-sm font-bold text-[#f3d068] backdrop-blur-xl">
          <Sparkles className="w-4 h-4 text-[#f3d068]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 🎬 CINEMA LUXURY TRAILER POPUP MODAL */}
      {showTrailerModal && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-6 animate-fade-in"
          onClick={() => setShowTrailerModal(false)}
        >
          <div
            className="relative w-full max-w-5xl bg-[#0b0e17] rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(212,175,55,0.3)] border border-[#d4af37]/40 flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Trailer Bar */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#0e121d] border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center text-[#f3d068]">
                  <Clapperboard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                    <span>{detailedItem.arabicTitle || detailedItem.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#d4af37]/20 text-[#f3d068] font-mono border border-[#d4af37]/30">
                      OFFICIAL TRAILER 4K
                    </span>
                  </h3>
                  <p className="text-[11px] text-gray-400">الإعلان الترويجي الرسمي الحصري بجودة صوت Dolby Audio</p>
                </div>
              </div>

              <button
                onClick={() => setShowTrailerModal(false)}
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-rose-600/80 hover:text-white text-gray-300 flex items-center justify-center transition-all cursor-pointer"
                title="إغلاق التريلر (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Canvas */}
            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={resolvedTrailer}
                title={`Trailer - ${detailedItem.arabicTitle || detailedItem.title}`}
                width="100%"
                height="100%"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            {/* Trailer Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#080b12] border-t border-white/10">
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-[#00ff9d] font-bold border border-emerald-500/30">
                  4K ULTRA HD
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  DOLBY AUDIO
                </span>
              </div>
              <button
                onClick={() => {
                  setShowTrailerModal(false);
                  onPlayItem(detailedItem, episodesList[0]);
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#f3d068] hover:brightness-110 text-black font-black text-xs sm:text-sm shadow-[0_0_25px_rgba(212,175,55,0.4)] transition-all active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-black" />
                <span>بدء مشاهدة العمل بالكامل</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <div className="sticky top-0 z-40 w-full px-4 sm:px-8 py-4 flex items-center justify-between bg-gradient-to-b from-black/90 via-[#08090C]/80 to-transparent backdrop-blur-md">
        <button
          id="details-back-btn"
          onClick={onClose}
          aria-label="الرجوع"
          className="p-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/20 border border-white/15 text-white transition-all transform hover:scale-105 active:scale-95 shadow-xl cursor-pointer flex items-center gap-2"
        >
          <ArrowRight className="w-5 h-5" />
          <span className="text-xs font-bold hidden sm:inline">رجوع</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setShowTrailerModal(true)}
            className="px-3.5 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/20 border border-white/15 text-[#f3d068] flex items-center gap-2 text-xs font-bold transition-all transform hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
            title="مشاهدة التريلر"
          >
            <Clapperboard className="w-4 h-4 text-[#f3d068]" />
            <span className="hidden sm:inline">الإعلان الترويجي</span>
          </button>

          <button
            onClick={() => onToggleFavorite(detailedItem.id)}
            aria-label="المفضلة"
            className={`p-2.5 rounded-2xl border transition-all transform hover:scale-105 active:scale-95 shadow-xl cursor-pointer ${
              isFavorite
                ? 'bg-rose-600/30 border-rose-500/50 text-rose-500'
                : 'bg-white/[0.08] hover:bg-white/20 border-white/15 text-white'
            }`}
            title={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500' : ''}`} />
          </button>

          <button
            onClick={handleShare}
            aria-label="مشاركة"
            className="p-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/20 border border-white/15 text-white transition-all transform hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
            title="مشاركة"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 1. 🌟 THE HERO SECTION (60-70% OF SCREEN WITH MULTI-LAYERED GRADIENTS) */}
      <div className="relative w-full min-h-[60vh] sm:min-h-[68vh] lg:min-h-[74vh] flex items-end pb-10 sm:pb-14 pt-4 overflow-hidden -mt-16 sm:-mt-20">
        {/* Backdrop Image Layer */}
        <div className="absolute inset-0 z-0">
          <img
            src={detailedItem.backdrop || detailedItem.poster}
            alt={detailedItem.title}
            className="w-full h-full object-cover object-center filter brightness-[0.7] contrast-[1.05]"
          />
          {/* RTL Gradient overlays (Dark from RTL side, subtle edge blur, bottom fade) */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090C] via-[#08090C]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#08090C]/75 to-[#08090C]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#08090C]/80 via-transparent to-[#08090C]" />
        </div>

        {/* Hero Content Container */}
        <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 w-full">
          {/* DESKTOP & TABLET VIEW: Side-by-side Poster + Info */}
          <div className="hidden md:flex items-center gap-8 lg:gap-10 text-right">
            {/* Poster Card (20px radius, sleek border & shadow) */}
            <div className="w-60 lg:w-72 shrink-0 aspect-[2/3] rounded-[20px] overflow-hidden border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative group">
              <img
                src={detailedItem.poster}
                alt={detailedItem.arabicTitle || detailedItem.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                <button
                  onClick={() => onPlayItem(detailedItem, episodesList[0])}
                  className="px-5 py-2.5 rounded-full bg-[#d4af37] text-black font-black text-xs flex items-center gap-2 shadow-lg transform scale-95 group-hover:scale-100 transition-transform"
                >
                  <Play className="w-4 h-4 fill-black" />
                  <span>مشاهدة فورية</span>
                </button>
              </div>
            </div>

            {/* Info Column */}
            <div className="flex-1 space-y-4">
              {/* Badge & Category */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 text-white font-black text-xs shadow-md flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{detailedItem.badgeText || (isSeries ? 'مسلسل حصري VIP' : 'فيلم سينمائي 4K')}</span>
                </span>
                <span className="px-3 py-1 rounded-xl bg-white/[0.08] border border-white/10 text-[#00ff9d] font-bold text-xs">
                  {isSeries ? `${totalEpisodesCount} حلقة كاملة` : 'فيلم سينمائي'}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
                {detailedItem.arabicTitle || detailedItem.title}
              </h1>

              {/* Metadata line: 2025 • دراما • رومانسي • 16 حلقة • +13 */}
              <div className="flex items-center gap-3 text-sm text-gray-300 font-medium flex-wrap">
                <span className="font-bold text-white">{detailedItem.year || '2025'}</span>
                <span>•</span>
                <span className="text-gray-200">{detailedItem.genres?.slice(0, 3).join('  •  ') || 'دراما'}</span>
                <span>•</span>
                <span className="text-[#f3d068] font-bold">
                  {isSeries ? `${totalEpisodesCount} حلقة` : '2س 14د'}
                </span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-white font-bold text-xs border border-white/15">
                  +13
                </span>
              </div>

              {/* Rating: ⭐ 8.7/10 */}
              <div className="flex items-center gap-2">
                <div className="px-3 py-1 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#f3d068] font-black text-sm flex items-center gap-1.5 shadow-sm">
                  <Star className="w-4 h-4 fill-[#f3d068] text-[#f3d068]" />
                  <span>{detailedItem.rating || 8.7} / 10</span>
                </div>
                {detailedItem.imdbId && (
                  <a
                    href={`https://www.imdb.com/title/${detailedItem.imdbId}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#f5c518] text-black font-black text-xs hover:brightness-110 shadow-sm transition-all"
                  >
                    <span>IMDb</span>
                    <span className="font-mono text-[11px]">{detailedItem.imdbId}</span>
                    <ExternalLink className="w-3 h-3 stroke-[2.5]" />
                  </a>
                )}
              </div>

              {/* Short Description (2-4 lines) */}
              <p className="text-sm text-gray-300 leading-relaxed max-w-2xl line-clamp-3">
                {detailedItem.description}
              </p>

              {/* Action Buttons Row */}
              <div className="flex items-center gap-3.5 pt-2 flex-wrap">
                {/* Large Primary Watch Button */}
                <button
                  id="details-hero-play-btn"
                  onClick={() => onPlayItem(detailedItem, episodesList[0])}
                  className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#d4af37] via-[#f3d068] to-[#d4af37] text-black font-black text-sm lg:text-base shadow-[0_8px_30px_rgba(212,175,55,0.45)] hover:brightness-110 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-black" />
                  <span>مشاهدة الآن</span>
                </button>

                {/* Secondary Glass "My List" Button */}
                <button
                  onClick={() => onToggleMyList(detailedItem)}
                  className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm transition-all transform hover:scale-105 active:scale-95 shadow-xl cursor-pointer ${
                    isInList
                      ? 'bg-emerald-600/30 border border-emerald-500/50 text-[#00ff9d]'
                      : 'bg-white/[0.08] hover:bg-white/20 border border-white/15 text-white'
                  }`}
                >
                  {isInList ? (
                    <>
                      <Check className="w-5 h-5 stroke-[2.5]" />
                      <span>في قائمتي</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5 stroke-[2.5]" />
                      <span>قائمتي</span>
                    </>
                  )}
                </button>

                {/* Watch Trailer Button */}
                <button
                  onClick={() => setShowTrailerModal(true)}
                  className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/[0.08] hover:bg-white/20 border border-white/15 text-[#f3d068] font-bold text-sm transition-all transform hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
                >
                  <Clapperboard className="w-4 h-4 text-[#f3d068]" />
                  <span>الإعلان الترويجي</span>
                </button>
              </div>
            </div>
          </div>

          {/* MOBILE VIEW: Layered Poster & Centered Elements */}
          <div className="flex md:hidden flex-col items-center text-center space-y-4 pt-4">
            {/* Overlapping Centered Poster (20px radius) */}
            <div className="w-44 aspect-[2/3] rounded-[20px] overflow-hidden border border-white/20 shadow-[0_15px_40px_rgba(0,0,0,0.85)] -mt-12 relative">
              <img
                src={detailedItem.poster}
                alt={detailedItem.arabicTitle || detailedItem.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight drop-shadow-md">
              {detailedItem.arabicTitle || detailedItem.title}
            </h1>

            {/* Meta Row: ⭐ 8.7 • 2025 • دراما */}
            <div className="flex items-center justify-center gap-2 text-xs text-gray-300 font-medium flex-wrap">
              <span className="px-2 py-0.5 rounded-lg bg-[#d4af37]/20 text-[#f3d068] font-bold flex items-center gap-1 border border-[#d4af37]/30">
                <Star className="w-3 h-3 fill-[#f3d068]" />
                <span>{detailedItem.rating || 8.7}</span>
              </span>
              <span>•</span>
              <span className="font-bold text-white">{detailedItem.year || '2025'}</span>
              <span>•</span>
              <span>{detailedItem.genres?.[0] || 'دراما'}</span>
              <span>•</span>
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-bold">+13</span>
            </div>

            {/* Mobile Action Buttons (Full Width) */}
            <div className="w-full max-w-sm space-y-2.5 pt-2">
              <button
                onClick={() => onPlayItem(detailedItem, episodesList[0])}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#d4af37] via-[#f3d068] to-[#d4af37] text-black font-black text-sm shadow-[0_8px_25px_rgba(212,175,55,0.4)] flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-black" />
                <span>مشاهدة الآن</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onToggleMyList(detailedItem)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border ${
                    isInList
                      ? 'bg-emerald-600/30 border-emerald-500/50 text-[#00ff9d]'
                      : 'bg-white/[0.08] hover:bg-white/15 border-white/15 text-white'
                  }`}
                >
                  {isInList ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Plus className="w-4 h-4" />}
                  <span>{isInList ? 'في قائمتي' : 'أضف لقائمتي'}</span>
                </button>

                <button
                  onClick={() => setShowTrailerModal(true)}
                  className="w-full py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/15 border border-white/15 text-[#f3d068] font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Clapperboard className="w-4 h-4 text-[#f3d068]" />
                  <span>الإعلان</span>
                </button>
              </div>
            </div>

            {/* Mobile Short Description */}
            <p className="text-xs text-gray-300 leading-relaxed line-clamp-3 px-2">
              {detailedItem.description}
            </p>
          </div>
        </div>
      </div>

      {/* 2. 📊 شريط معلومات العمل (GLASS PILLS / QUICK STATS BAR) */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 z-20 -mt-2">
        <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-[#0e121d]/80 backdrop-blur-xl border border-white/[0.08] shadow-2xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-right">
            {/* Type */}
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                <Film className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 block font-medium">النوع</span>
                <span className="text-xs sm:text-sm font-black text-white truncate block">
                  {isSeries ? 'مسلسل' : 'فيلم'}
                </span>
              </div>
            </div>

            {/* Year */}
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 block font-medium">السنة</span>
                <span className="text-xs sm:text-sm font-black text-white truncate block">
                  {detailedItem.year || '2025'}
                </span>
              </div>
            </div>

            {/* Rating */}
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[#f3d068] shrink-0">
                <Star className="w-4 h-4 fill-[#f3d068]" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 block font-medium">التقييم</span>
                <span className="text-xs sm:text-sm font-black text-[#f3d068] truncate block font-mono">
                  {detailedItem.rating || 8.7} / 10
                </span>
              </div>
            </div>

            {/* Episodes / Duration */}
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[#00ff9d] shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 block font-medium">
                  {isSeries ? 'الحلقات' : 'المدة'}
                </span>
                <span className="text-xs sm:text-sm font-black text-white truncate block">
                  {isSeries ? `${totalEpisodesCount} حلقة` : '2س 14د'}
                </span>
              </div>
            </div>

            {/* Country */}
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 block font-medium">البلد</span>
                <span className="text-xs sm:text-sm font-black text-white truncate block">
                  {detailedItem.country || 'مصر'}
                </span>
              </div>
            </div>

            {/* Language */}
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 block font-medium">اللغة</span>
                <span className="text-xs sm:text-sm font-black text-white truncate block">
                  {detailedItem.language || 'العربية'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN BODY SECTIONS */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 space-y-10 z-20">
        
        {/* 3. 📖 عن العمل / وصف كامل (ABOUT SECTION) */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
            <Layers className="w-5 h-5 text-[#d4af37]" />
            <h2 className="text-lg sm:text-xl font-black text-white">
              عن {isSeries ? 'المسلسل' : 'الفيلم'}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Story Synopsis */}
            <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-[#0e121d]/60 border border-white/[0.06] text-right space-y-3">
              <p className="text-sm sm:text-base text-gray-200 leading-relaxed">
                {detailedItem.description}
              </p>
              {detailedItem.tagline && (
                <div className="p-3 rounded-xl bg-gradient-to-r from-[#d4af37]/10 to-transparent border-r-4 border-[#d4af37] text-xs sm:text-sm text-[#f3d068] font-medium">
                  "{detailedItem.tagline}"
                </div>
              )}
            </div>

            {/* Side Specs Box */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0e121d]/60 border border-white/[0.06] space-y-3.5 text-right text-xs sm:text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-400">المخرج:</span>
                <span className="font-bold text-white">{detailedItem.director || 'سردار غوزوليكلي'}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-400">التصنيف العمري:</span>
                <span className="font-bold text-[#00ff9d] px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30">
                  +13 (إشراف عائلي)
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-400">الجودة:</span>
                <span className="font-black text-[#f3d068]">4K ULTRA HD • HDR10+</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-400">الصوت:</span>
                <span className="font-bold text-white">Dolby Audio 5.1</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">الاسم الأصلي:</span>
                <span className="font-medium text-gray-300 font-sans text-xs">
                  {detailedItem.originalTitle || detailedItem.title}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. 👥 طاقم العمل (CAST & CHARACTERS HORIZONTAL SCROLL) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[#d4af37]" />
              <h2 className="text-lg sm:text-xl font-black text-white">طاقم العمل والنجوم</h2>
            </div>
            <span className="text-xs text-gray-400 font-medium">
              {normalizedCast.length} من النجوم
            </span>
          </div>

          <div className="flex items-center gap-4 overflow-x-auto pb-4 pt-1 no-scrollbar text-right">
            {normalizedCast.map(actor => (
              <div
                key={actor.id}
                className="shrink-0 w-28 sm:w-32 p-3 rounded-2xl bg-[#0e121d]/80 hover:bg-[#141a29] border border-white/[0.08] hover:border-[#d4af37]/40 transition-all flex flex-col items-center text-center group cursor-default"
              >
                {/* Actor Avatar / Headshot */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white/5 mb-2.5 relative border border-white/10 shadow-md">
                  {actor.profilePath ? (
                    <img
                      src={actor.profilePath}
                      alt={actor.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-[#0e121d] flex items-center justify-center text-gray-400 text-xl font-black">
                      {actor.name.charAt(0)}
                    </div>
                  )}
                </div>

                <span className="text-xs sm:text-sm font-black text-white truncate w-full group-hover:text-[#f3d068] transition-colors">
                  {actor.name}
                </span>
                <span className="text-[10px] sm:text-[11px] text-gray-400 truncate w-full mt-0.5">
                  {actor.character || 'بطولة'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 5. 🎞 الحلقات — للمسلسلات (EPISODES SECTION) */}
        {isSeries && (
          <section className="space-y-4">
            {/* Section Header & Season Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Tv className="w-5 h-5 text-[#d4af37]" />
                <h2 className="text-lg sm:text-xl font-black text-white">الحلقات</h2>
                <span className="text-xs text-[#f3d068] font-bold">
                  ({episodesList.length} حلقة متوفرة)
                </span>
              </div>

              {/* Season Selector Dropdown */}
              {seasons.length > 1 ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">اختر الموسم:</span>
                  <select
                    value={selectedSeasonNumber}
                    onChange={e => setSelectedSeasonNumber(Number(e.target.value))}
                    className="px-4 py-1.5 rounded-xl bg-[#0e121d] border border-white/20 text-white font-bold text-xs focus:outline-none focus:border-[#d4af37] cursor-pointer"
                  >
                    {seasons.map(s => (
                      <option key={s.id} value={s.seasonNumber} className="bg-[#0b0e17] text-white">
                        {s.name || `الموسم ${s.seasonNumber}`}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <span className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-300 font-bold">
                  الموسم 1
                </span>
              )}
            </div>

            {/* Continue Watching Banner (If user has progress) */}
            {watchProgress && (
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#d4af37]/15 via-[#0e121d] to-[#0e121d] border border-[#d4af37]/40 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center text-[#f3d068]">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-[#f3d068] font-bold block">متابعة المشاهدة</span>
                    <h3 className="text-sm font-black text-white">
                      {watchProgress.episodeTitle || 'الحلقة السابقة'}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      const targetEp = episodesList.find(e => String(e.id) === String(watchProgress.episodeId)) || episodesList[0];
                      onPlayItem(detailedItem, targetEp);
                    }}
                    className="px-5 py-2 rounded-xl bg-[#d4af37] hover:bg-[#f3d068] text-black font-black text-xs flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-black" />
                    <span>استئناف المشاهدة</span>
                  </button>
                </div>
              </div>
            )}

            {/* Episode Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {episodesList.map(ep => (
                <div
                  key={ep.id}
                  onClick={() => onPlayItem(detailedItem, ep)}
                  className="p-3 sm:p-4 rounded-2xl bg-[#0e121d]/75 hover:bg-[#141a29] border border-white/[0.08] hover:border-[#d4af37]/40 transition-all flex items-center gap-4 text-right cursor-pointer group shadow-lg"
                >
                  {/* Thumbnail Card (16:9 with overlay play button) */}
                  <div className="w-28 sm:w-36 aspect-video rounded-xl overflow-hidden bg-white/5 relative shrink-0 border border-white/10 shadow-md">
                    <img
                      src={ep.thumbnail || detailedItem.backdrop || detailedItem.poster}
                      alt={ep.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                      <div className="w-8 h-8 rounded-full bg-[#d4af37]/90 text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-3.5 h-3.5 fill-black" />
                      </div>
                    </div>
                    {/* Duration badge */}
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-gray-300">
                      {ep.duration || '45:00'}
                    </span>
                  </div>

                  {/* Episode Info */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#f3d068]">
                        الحلقة {ep.episodeNumber}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {ep.duration || '45 دقيقة'}
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-black text-white truncate group-hover:text-[#f3d068] transition-colors">
                      {ep.title}
                    </h3>

                    <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                      {ep.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. 🎭 التصنيفات (GENRES SECTION) */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
            <Sparkles className="w-5 h-5 text-[#d4af37]" />
            <h2 className="text-lg sm:text-xl font-black text-white">التصنيفات والنوع</h2>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {detailedItem.genres?.map((g, idx) => (
              <span
                key={idx}
                className="px-4 py-2 rounded-2xl bg-[#0e121d]/80 hover:bg-[#141a29] border border-white/[0.08] hover:border-[#d4af37]/40 text-xs sm:text-sm font-bold text-gray-200 hover:text-[#f3d068] transition-all shadow-sm cursor-pointer"
              >
                {g}
              </span>
            ))}
            <span className="px-4 py-2 rounded-2xl bg-[#0e121d]/80 border border-white/[0.08] text-xs sm:text-sm font-bold text-gray-200">
              {detailedItem.country || 'عالمي'}
            </span>
          </div>
        </section>

        {/* 7. 🎯 أعمال مشابهة (SIMILAR CONTENT CAROUSEL / GRID) */}
        {similarItems.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Film className="w-5 h-5 text-[#d4af37]" />
                <h2 className="text-lg sm:text-xl font-black text-white">قد يعجبك أيضاً</h2>
              </div>
              <span className="text-xs text-gray-400 font-medium">أعمال مختارة بعناية</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {similarItems.slice(0, 6).map(simItem => (
                <MediaCard
                  key={simItem.id}
                  item={simItem}
                  onPlay={i => onPlayItem(i)}
                  onSelect={i => onPlayItem(i)}
                  onToggleMyList={i => onToggleMyList(i)}
                  isInList={storageService.isInMyList(simItem.id)}
                />
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
};
