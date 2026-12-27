import React, { useState, useEffect } from 'react';
import { Film, Tv, Flame, Heart, Ghost, Zap, Smile, ShieldAlert, Compass, Globe } from 'lucide-react';
import { MediaItem } from '../../types';
import { tmdbService } from '../../services/tmdb/tmdbService';
import { MediaCard } from '../cards/MediaCard';

interface CategoriesViewProps {
  onSelectItem: (item: MediaItem) => void;
  onPlayItem: (item: MediaItem) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  onSelectItem,
  onPlayItem,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('turkish');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const categories = [
    { id: 'turkish', label: 'مسلسلات تركية', icon: Globe, color: 'from-amber-600 to-red-600' },
    { id: 'arabic', label: 'إنتاجات عربية', icon: Compass, color: 'from-emerald-600 to-teal-700' },
    { id: 'horror', label: 'أفلام الرعب', icon: Ghost, color: 'from-purple-900 to-slate-900' },
    { id: 'romance', label: 'أفلام ومسلسلات رومانسية', icon: Heart, color: 'from-rose-600 to-pink-700' },
    { id: 'drama', label: 'دراما', icon: Flame, color: 'from-orange-600 to-amber-700' },
    { id: 'action', label: 'أكشن ومغامرات', icon: Zap, color: 'from-blue-600 to-indigo-800' },
    { id: 'movies', label: 'جميع الأفلام', icon: Film, color: 'from-yellow-600 to-amber-800' },
    { id: 'series', label: 'جميع المسلسلات', icon: Tv, color: 'from-cyan-600 to-blue-800' },
  ];

  useEffect(() => {
    setIsLoading(true);
    let fetchPromise: Promise<MediaItem[]>;

    switch (selectedCategory) {
      case 'turkish':
        fetchPromise = tmdbService.getTurkishSeries();
        break;
      case 'arabic':
        fetchPromise = tmdbService.getArabicSeries();
        break;
      case 'horror':
        fetchPromise = tmdbService.getHorrorContent();
        break;
      case 'romance':
        fetchPromise = tmdbService.getRomanceContent();
        break;
      case 'drama':
        fetchPromise = tmdbService.getDramaContent();
        break;
      case 'action':
        fetchPromise = tmdbService.getActionContent();
        break;
      case 'movies':
        fetchPromise = tmdbService.getPopularMovies();
        break;
      case 'series':
        fetchPromise = tmdbService.getPopularSeries();
        break;
      default:
        fetchPromise = tmdbService.getTrending();
    }

    fetchPromise.then(res => {
      setItems(res);
      setIsLoading(false);
    });
  }, [selectedCategory]);

  return (
    <div className="pt-20 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-['Alexandria']">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-white">التصنيفات والمكتبة</h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">
          استكشف أضخم مكتبة عربية وعالمية مصنفة بعناية لأجلك
        </p>
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-4 no-scrollbar">
        {categories.map(cat => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-[#d4af37] to-[#aa7c11] text-black shadow-lg shadow-[#d4af37]/20 scale-105'
                  : 'bg-[#12141c] hover:bg-[#1a1d28] text-gray-300 border border-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Media Grid for Selected Category */}
      <div className="mt-4">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {items.map(item => (
              <MediaCard
                key={item.id}
                item={item}
                onSelect={onSelectItem}
                onPlay={onPlayItem}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
