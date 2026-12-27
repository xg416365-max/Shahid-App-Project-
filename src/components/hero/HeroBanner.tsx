import React, { useState, useEffect } from 'react';
import { Play, Plus, Check, MoreHorizontal, Star } from 'lucide-react';
import { MediaItem } from '../../types';

interface HeroBannerProps {
  items: MediaItem[];
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleMyList: (item: MediaItem) => void;
  isInList: (id: string | number) => boolean;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  items,
  onSelect,
  onPlay,
  onToggleMyList,
  isInList,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto carousel rotation
  useEffect(() => {
    if (!items || items.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % items.length);
    }, 7500);

    return () => clearInterval(timer);
  }, [items, isPaused]);

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex] || items[0];
  const inList = isInList(currentItem.id);
  const isDaha17 =
    currentItem.id === 'daha-17' ||
    currentItem.title === 'Daha 17' ||
    currentItem.arabicTitle?.includes('17');

  return (
    <div
      id="hero-banner-section"
      className="relative w-full h-[84vh] min-h-[580px] max-h-[860px] select-none overflow-hidden bg-[#07080c]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Images with Crossfade */}
      {items.map((item, idx) => (
        <div
          key={`hero-bg-${item.id}`}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === currentIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img
            src={item.backdrop || item.poster}
            alt={item.title}
            className="w-full h-full object-cover object-top filter brightness-[0.82]"
          />
        </div>
      ))}

      {/* Cinematic Dark Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07080c] via-[#07080c]/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#07080c]/40 to-[#07080c]/90 hidden md:block" />
      <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-[#07080ce6] to-transparent" />

      {/* Hero Content Information Container */}
      <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16 sm:pb-20 z-10">
        <div className="max-w-2xl space-y-3 sm:space-y-4">
          {/* Badges row: TOP 01 in Egypt + Free episodes diamond (Screenshot 1) */}
          <div className="flex flex-wrap items-center gap-2">
            {currentItem.topRank && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gradient-to-r from-[#e11d48] to-[#be123c] text-white text-xs font-black tracking-wider shadow-lg shadow-rose-950/40">
                <span className="text-[10px] uppercase font-mono">TOP</span>
                <span className="text-sm font-black">{String(currentItem.topRank).padStart(2, '0')}</span>
                <span className="text-[11px] font-normal mr-1">في المسلسلات في مصر اليوم</span>
              </div>
            )}

            {currentItem.freeEpisodeCount && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 text-xs font-semibold backdrop-blur-md">
                <span className="w-2 h-2 rounded-sm bg-emerald-400 rotate-45" />
                <span>{currentItem.freeEpisodeCount} حلقة متوفر لك مجاناً</span>
              </div>
            )}
          </div>

          {/* Title in Arabic Display Typography with special branding for Daha 17 */}
          <div>
            {isDaha17 ? (
              <div className="flex items-center gap-2 mb-1">
                <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white font-['Alexandria'] drop-shadow-md">
                  ما زلت في
                </span>
                <span className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-[#e11d48] font-sans drop-shadow-xl tracking-tight">
                  17
                </span>
              </div>
            ) : (
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white font-['Alexandria'] drop-shadow-md leading-tight">
                {currentItem.arabicTitle || currentItem.title}
              </h1>
            )}
            {currentItem.originalTitle && currentItem.originalTitle !== currentItem.title && !isDaha17 && (
              <p className="text-sm sm:text-base text-gray-300 font-sans tracking-wide mt-1">
                {currentItem.originalTitle}
              </p>
            )}
          </div>

          {/* Meta line: Year • Season / Type • Genres • Rating */}
          <div className="flex items-center flex-wrap gap-2 text-xs sm:text-sm text-gray-300 font-medium">
            <span>{currentItem.year}</span>
            <span>•</span>
            <span>
              {currentItem.seasonCount
                ? `الموسم ${currentItem.seasonCount}`
                : currentItem.type === 'tv'
                ? 'مسلسل'
                : 'فيلم'}
            </span>
            <span>•</span>
            <span>{currentItem.country}</span>
            <span>•</span>
            <span className="text-[#f3d068]">{currentItem.genres.slice(0, 3).join(' | ')}</span>
            {currentItem.rating > 0 && (
              <div className="flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded text-[#f3d068] font-bold">
                <Star className="w-3 h-3 fill-[#f3d068]" />
                <span>{currentItem.rating}</span>
              </div>
            )}
          </div>

          {/* Tagline in warm amber/gold (featured in Screenshot 1: حين ينتصر الحب على الذنب) */}
          {currentItem.tagline && (
            <p className="text-sm sm:text-base font-semibold text-[#f3d068] italic tracking-wide">
              {currentItem.tagline}
            </p>
          )}

          {/* Short description */}
          <p className="text-xs sm:text-sm text-gray-300/90 line-clamp-2 sm:line-clamp-3 leading-relaxed max-w-xl">
            {currentItem.description}
          </p>

          {/* Action Buttons (matching Screenshot 1: (...) [▶ شاهد الآن] (+)) */}
          <div className="flex items-center gap-3 pt-2">
            {/* More options button */}
            <button
              id="hero-more-btn"
              onClick={() => onSelect(currentItem)}
              aria-label="تفاصيل أكثر"
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center backdrop-blur-md transition-all cursor-pointer"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {/* Main White Pill Play Button: [▶ شاهد الآن] */}
            <button
              id="hero-play-btn"
              onClick={() => onPlay(currentItem)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2.5 px-7 py-3 rounded-full bg-white hover:bg-gray-100 active:scale-95 text-black font-bold text-sm sm:text-base shadow-xl shadow-white/10 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-black mr-0.5" />
              <span>شاهد الآن</span>
            </button>

            {/* My List Toggle Button */}
            <button
              id="hero-toggle-list-btn"
              onClick={() => onToggleMyList(currentItem)}
              aria-label={inList ? 'إزالة من قائمتي' : 'إضافة لقائمتي'}
              className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md active:scale-95 transition-all cursor-pointer ${
                inList
                  ? 'bg-[#d4af37] text-black shadow-lg shadow-[#d4af37]/30'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              {inList ? <Check className="w-5 h-5 stroke-[3]" /> : <Plus className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Dots Indicators */}
      <div className="absolute bottom-6 left-6 z-20 flex items-center gap-1.5">
        {items.map((_, idx) => (
          <button
            key={`dot-${idx}`}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`الشريحة ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              idx === currentIndex ? 'w-6 bg-[#d4af37]' : 'w-2 bg-white/30 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
