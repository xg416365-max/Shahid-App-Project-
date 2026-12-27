import React, { useState } from 'react';
import { Bookmark, Film, Tv, Trash2, Play } from 'lucide-react';
import { MediaItem } from '../../types';
import { MediaCard } from '../cards/MediaCard';

interface MyListViewProps {
  items: MediaItem[];
  onSelectItem: (item: MediaItem) => void;
  onPlayItem: (item: MediaItem) => void;
  onRemoveFromList: (id: string | number) => void;
  onBrowseMore: () => void;
}

export const MyListView: React.FC<MyListViewProps> = ({
  items,
  onSelectItem,
  onPlayItem,
  onRemoveFromList,
  onBrowseMore,
}) => {
  const [filter, setFilter] = useState<'all' | 'movie' | 'tv'>('all');

  const filteredItems = items.filter(item => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  return (
    <div className="pt-20 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-['Alexandria'] min-h-[70vh]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">قائمتي</h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            الأفلام والمسلسلات المحفوظة للمشاهدة لاحقاً ({items.length})
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === 'all'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            الكل
          </button>
          <button
            onClick={() => setFilter('tv')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === 'tv'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            مسلسلات
          </button>
          <button
            onClick={() => setFilter('movie')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === 'movie'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            أفلام
          </button>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {filteredItems.map(item => (
            <div key={item.id} className="relative group">
              <MediaCard
                item={item}
                onSelect={onSelectItem}
                onPlay={onPlayItem}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFromList(item.id);
                }}
                className="absolute top-2 left-2 p-1.5 rounded-full bg-black/80 hover:bg-rose-600 text-gray-300 hover:text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all shadow-md z-10"
                title="إزالة من قائمتي"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 rounded-full bg-[#12141c] flex items-center justify-center text-[#d4af37]">
            <Bookmark className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">قائمتك فارغة حالياً</h3>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            لم تقم بإضافة أي أعمال بعد. تصفح أحدث الأفلام والمسلسلات واضغط على (+) لإضافتها هنا.
          </p>
          <button
            onClick={onBrowseMore}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#aa7c11] text-black font-bold text-xs shadow-lg shadow-[#d4af37]/20 transition-all active:scale-95"
          >
            استكشف المحتوى الآن
          </button>
        </div>
      )}
    </div>
  );
};
