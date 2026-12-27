import React, { useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { MediaItem } from '../../types';
import { MediaCard } from '../cards/MediaCard';

interface ContentRowProps {
  id: string;
  title: string;
  subtitle?: string;
  items: MediaItem[];
  onSelectItem: (item: MediaItem) => void;
  onPlayItem: (item: MediaItem) => void;
  onToggleMyList?: (item: MediaItem) => void;
  isInList?: (id: string | number) => boolean;
  getProgressPercent?: (id: string | number) => number | undefined;
  onSeeMore?: () => void;
}

export const ContentRow: React.FC<ContentRowProps> = ({
  id,
  title,
  subtitle,
  items,
  onSelectItem,
  onPlayItem,
  onToggleMyList,
  isInList,
  getProgressPercent,
  onSeeMore,
}) => {
  const rowRef = useRef<HTMLDivElement>(null);

  if (!items || items.length === 0) {
    return null;
  }

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const scrollAmount = rowRef.current.clientWidth * 0.75;
      // In RTL, left and right behave accordingly
      rowRef.current.scrollBy({
        left: direction === 'right' ? scrollAmount : -scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section id={`section-${id}`} className="relative py-4 md:py-6 group">
      {/* Section Header */}
      <div className="flex items-baseline justify-between px-4 sm:px-6 lg:px-8 mb-3">
        <div
          onClick={onSeeMore}
          className={`flex items-center gap-1.5 ${onSeeMore ? 'cursor-pointer hover:text-[#f3d068]' : ''} transition-colors`}
        >
          <h2 className="text-base sm:text-lg md:text-xl font-bold text-white tracking-normal font-['Alexandria']">
            {title}
          </h2>
          {onSeeMore && (
            <ChevronLeft className="w-4 h-4 text-gray-400 group-hover:text-[#f3d068] transition-colors" />
          )}
        </div>
        {subtitle && (
          <span className="text-xs text-gray-400 font-normal">{subtitle}</span>
        )}
      </div>

      {/* Horizontal Scroll Area */}
      <div className="relative">
        {/* Navigation Buttons (Desktop only, visible on hover) */}
        <button
          onClick={() => scroll('right')}
          aria-label="تمرير لليمين"
          className="hidden md:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-[#d4af37] text-white hover:text-black items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-xl"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <button
          onClick={() => scroll('left')}
          aria-label="تمرير لليسار"
          className="hidden md:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-[#d4af37] text-white hover:text-black items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-xl"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Scroll Container */}
        <div
          ref={rowRef}
          className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto no-scrollbar px-4 sm:px-6 lg:px-8 scroll-smooth"
        >
          {items.map((item, index) => (
            <MediaCard
              key={`${item.id}-${index}`}
              item={item}
              onSelect={onSelectItem}
              onPlay={onPlayItem}
              onToggleMyList={onToggleMyList}
              isInList={isInList ? isInList(item.id) : false}
              progressPercent={getProgressPercent ? getProgressPercent(item.id) : undefined}
              priority={index < 4}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
