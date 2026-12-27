import React, { useState } from 'react';
import { Star, Play, Plus, Check, Sparkles } from 'lucide-react';
import { MediaItem } from '../../types';

interface MediaCardProps {
  item: MediaItem;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleMyList?: (item: MediaItem) => void;
  isInList?: boolean;
  progressPercent?: number;
  priority?: boolean;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  onSelect,
  onPlay,
  onToggleMyList,
  isInList = false,
  progressPercent,
  priority = false,
}) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Fallback poster if image fails
  const posterSrc = imgError
    ? 'https://image.tmdb.org/t/p/w780/x6eZSRWgt6lwyWIDy3BLuzR24My.jpg'
    : item.poster;

  return (
    <div
      id={`media-card-${item.id}`}
      onClick={() => onSelect(item)}
      className="group relative flex-shrink-0 w-36 sm:w-44 md:w-48 lg:w-52 select-none cursor-pointer transition-all duration-300 transform group-hover:scale-[1.03] active:scale-[0.97]"
    >
      {/* Poster Image Container */}
      <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-[#0c101a] shadow-xl group-hover:shadow-[0_12px_35px_rgba(0,0,0,0.8)] transition-all duration-300 border border-white/10 group-hover:border-[#d4af37]/60">
        <img
          src={posterSrc}
          alt={item.arabicTitle || item.title}
          loading={priority ? 'eager' : 'lazy'}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-108 ${
            imgLoaded ? 'opacity-100' : 'opacity-80'
          }`}
        />

        {/* Dark cinematic gradient at bottom of poster */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent pointer-events-none" />

        {/* Rating Badge with Golden Star on Top-Left */}
        {item.rating > 0 && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-lg liquid-glass-gold text-[11px] font-black text-[#f5c518] shadow-md border border-[#f5c518]/40">
            <Star className="w-3.5 h-3.5 fill-[#f5c518] text-[#f5c518]" />
            <span className="font-mono">{item.rating.toFixed(1)}</span>
          </div>
        )}

        {/* TOP Rank Badge */}
        {item.topRank && (
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-[#e11d48] to-[#be123c] text-white text-[10px] font-black tracking-wider shadow-lg">
            <span>TOP</span>
            <span className="font-mono">{String(item.topRank).padStart(2, '0')}</span>
          </div>
        )}

        {/* Free Content Pill Badge */}
        {item.badgeText && (
          <div className="absolute bottom-2 inset-x-2 text-center pointer-events-none">
            <span className="inline-block w-full py-1 px-2 rounded-xl liquid-glass text-[10px] sm:text-[11px] font-bold text-[#f3d068] tracking-tight truncate shadow-md border border-[#f3d068]/25">
              {item.badgeText}
            </span>
          </div>
        )}

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-250 flex flex-col justify-between p-3 backdrop-blur-[2px]">
          <div className="flex justify-end">
            {onToggleMyList && (
              <button
                type="button"
                id={`card-list-btn-${item.id}`}
                onClick={e => {
                  e.stopPropagation();
                  onToggleMyList(item);
                }}
                className={`p-2 rounded-xl transition-all active:scale-90 cursor-pointer ${
                  isInList
                    ? 'bg-[#d4af37] text-black shadow-lg shadow-[#d4af37]/40 font-black'
                    : 'liquid-glass text-white hover:bg-white/20'
                }`}
                title={isInList ? 'إزالة من قائمتي' : 'إضافة إلى قائمتي'}
              >
                {isInList ? <Check className="w-4 h-4 stroke-[3]" /> : <Plus className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="flex items-center justify-center">
            <button
              type="button"
              id={`card-play-btn-${item.id}`}
              onClick={e => {
                e.stopPropagation();
                onPlay(item);
              }}
              className="w-13 h-13 rounded-full bg-white hover:bg-[#f3d068] text-black flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:scale-115 active:scale-90 transition-all cursor-pointer"
              title="تشغيل الآن"
            >
              <Play className="w-5 h-5 fill-black mr-0.5" />
            </button>
          </div>

          <div className="text-center">
            <span className="text-[11px] text-gray-200 font-bold line-clamp-1">
              {item.genres.slice(0, 2).join(' • ')}
            </span>
          </div>
        </div>

        {/* Progress Bar for Continue Watching */}
        {progressPercent !== undefined && progressPercent > 0 && (
          <div className="absolute bottom-0 inset-x-0 h-1.5 bg-gray-900">
            <div
              className="h-full bg-gradient-to-r from-[#e11d48] to-[#d4af37]"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            />
          </div>
        )}
      </div>

      {/* Title & IMDb Rating beside title */}
      <div className="mt-2.5 px-0.5 text-right">
        <div className="flex items-center justify-between gap-1.5">
          <h3 className="text-xs sm:text-sm font-bold text-gray-100 group-hover:text-[#f3d068] transition-colors truncate font-['Alexandria'] flex-1">
            {item.arabicTitle || item.title}
          </h3>

          {/* Golden Star Rating beside Title */}
          {item.rating > 0 && (
            <div className="flex items-center gap-1 shrink-0 px-1.5 py-0.5 rounded-lg liquid-glass-gold text-[#f5c518] text-[11px] font-black font-mono shadow-sm">
              <Star className="w-3 h-3 fill-[#f5c518] text-[#f5c518]" />
              <span>{item.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1">
          <span className="font-medium text-gray-400">{item.year}</span>
          <span className="text-gray-400 font-medium">
            {item.country} • {item.genres[0] || (item.type === 'tv' ? 'مسلسل' : 'فيلم')}
          </span>
        </div>
      </div>
    </div>
  );
};
