import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Filter, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { MediaItem, MediaType } from '../../types';
import { tmdbService } from '../../services/tmdb/tmdbService';
import { MediaCard } from '../cards/MediaCard';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (item: MediaItem) => void;
  onPlayItem: (item: MediaItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectItem,
  onPlayItem,
}) => {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'movie' | 'tv'>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debounceTimerRef = useRef<number | null>(null);

  const genres = [
    { id: 'all', label: 'الكل' },
    { id: 'دراما', label: 'دراما' },
    { id: 'تركي', label: 'تركي' },
    { id: 'عربي', label: 'عربي' },
    { id: 'رعب', label: 'رعب' },
    { id: 'رومانسي', label: 'رومانسي' },
    { id: 'أكشن', label: 'أكشن' },
    { id: 'كوميديا', label: 'كوميديا' },
  ];

  // Perform search with debounce
  useEffect(() => {
    if (!isOpen) return;

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    if (!query.trim()) {
      // Show trending suggestions when query is empty
      setIsLoading(true);
      tmdbService.getTrending().then(items => {
        setResults(items);
        setIsLoading(false);
      });
      return;
    }

    setIsLoading(true);
    debounceTimerRef.current = window.setTimeout(() => {
      tmdbService
        .search(query, { type: selectedType })
        .then(res => {
          let filtered = res;
          if (selectedType !== 'all') {
            filtered = filtered.filter(i => i.type === selectedType);
          }
          if (selectedGenre !== 'all') {
            filtered = filtered.filter(i => i.genres.some(g => g.includes(selectedGenre)));
          }
          setResults(filtered);
          setIsLoading(false);
        })
        .catch(() => setIsLoading(false));
    }, 350);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [query, selectedType, selectedGenre, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      id="search-modal"
      className="fixed inset-0 z-50 bg-[#07080c]/98 backdrop-blur-2xl flex flex-col text-white font-['Alexandria']"
    >
      {/* Top Search Input Bar */}
      <div className="border-b border-white/10 px-4 sm:px-6 lg:px-8 py-4 bg-[#090a0f]">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute right-4 w-5 h-5 text-[#d4af37]" />
            <input
              type="text"
              id="search-input"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="ابحث بالعربية أو بالإنجليزية (مثال: Daha 17, ورود وذنوب, مرعشلي)..."
              autoFocus
              className="w-full pl-10 pr-12 py-3 rounded-full bg-[#13151f] border border-white/10 text-white placeholder-gray-400 text-sm sm:text-base focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] transition-all"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute left-4 text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            id="close-search-btn"
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-2 mt-3 pt-2">
          {/* Type filters */}
          <div className="flex items-center gap-1.5 ml-3 pl-3 border-l border-white/10">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                selectedType === 'all'
                  ? 'bg-[#d4af37] text-black shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300'
              }`}
            >
              الكل
            </button>
            <button
              onClick={() => setSelectedType('tv')}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                selectedType === 'tv'
                  ? 'bg-[#d4af37] text-black shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300'
              }`}
            >
              مسلسلات
            </button>
            <button
              onClick={() => setSelectedType('movie')}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                selectedType === 'movie'
                  ? 'bg-[#d4af37] text-black shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300'
              }`}
            >
              أفلام
            </button>
          </div>

          {/* Genre filters */}
          {genres.map(g => (
            <button
              key={g.id}
              onClick={() => setSelectedGenre(g.id)}
              className={`px-2.5 py-1 rounded-full text-xs transition-all ${
                selectedGenre === g.id
                  ? 'bg-white/20 text-[#f3d068] font-bold'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Container */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin text-[#d4af37]" />
              <span className="text-sm">جاري البحث في مكتبة شاهدني...</span>
            </div>
          ) : results.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs sm:text-sm text-gray-400">
                  {query ? `نتائج البحث عن "${query}" (${results.length})` : 'أبرز الاقتراحات والمحتوى الرائج اليوم:'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
                {results.map(item => (
                  <MediaCard
                    key={item.id}
                    item={item}
                    onSelect={onSelectItem}
                    onPlay={onPlayItem}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Arabic Empty State (Requirement 35) */
            <div className="flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto space-y-3">
              <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center text-gray-400">
                <AlertCircle className="w-7 h-7 text-[#d4af37]" />
              </div>
              <h3 className="text-lg font-bold text-white">لا توجد نتائج</h3>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                لم نعثر على محتوى مطابق لبحثك. يرجى تجربة كلمات بحث أخرى أو تصفح التصنيفات الشائعة.
              </p>
              <button
                onClick={() => {
                  setQuery('');
                  setSelectedType('all');
                  setSelectedGenre('all');
                }}
                className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold transition-all"
              >
                إعادة ضبط البحث
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
