import React, { useState, useEffect } from 'react';
import { Header } from './components/navigation/Header';
import { MobileBottomNav } from './components/navigation/MobileBottomNav';
import { HeroBanner } from './components/hero/HeroBanner';
import { ContentRow } from './components/sections/ContentRow';
import { MediaCard } from './components/cards/MediaCard';
import { MediaDetailsModal } from './components/modals/MediaDetailsModal';
import { BitmovinPlayerModal } from './components/player/BitmovinPlayerModal';
import { SearchModal } from './components/search/SearchModal';
import { UserProfileModal } from './components/profile/UserProfileModal';
import { AdminModal } from './components/admin/AdminModal';
import { CategoriesView } from './components/views/CategoriesView';
import { MyListView } from './components/views/MyListView';
import { ShahdniLogo } from './components/brand/ShahdniLogo';
import { MediaItem, Episode, WatchProgress } from './types';
import { tmdbService } from './services/tmdb/tmdbService';
import { storageService } from './services/users/storageService';
import { INITIAL_CURATED_CATALOG, FEATURED_SERIES_DAHA_17 } from './data/initialCatalog';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<string>('home');

  // Modals
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [activePlayer, setActivePlayer] = useState<{
    item: MediaItem;
    episode?: Episode | null;
  } | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Content state
  const [heroItems, setHeroItems] = useState<MediaItem[]>([FEATURED_SERIES_DAHA_17]);
  const [trending, setTrending] = useState<MediaItem[]>([]);
  const [turkishSeries, setTurkishSeries] = useState<MediaItem[]>([]);
  const [arabicSeries, setArabicSeries] = useState<MediaItem[]>([]);
  const [popularMovies, setPopularMovies] = useState<MediaItem[]>([]);
  const [horrorContent, setHorrorContent] = useState<MediaItem[]>([]);
  const [romanceContent, setRomanceContent] = useState<MediaItem[]>([]);
  const [actionContent, setActionContent] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // User state
  const [myList, setMyList] = useState<MediaItem[]>(() => storageService.getMyList());
  const [favorites, setFavorites] = useState<(string | number)[]>(() => storageService.getFavorites());
  const [continueWatching, setContinueWatching] = useState<WatchProgress[]>(() =>
    storageService.getAllWatchProgress()
  );

  // Initial Data Fetching from TMDB & Curated Data
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    Promise.all([
      tmdbService.getFeaturedContent(),
      tmdbService.getTrending(),
      tmdbService.getTurkishSeries(),
      tmdbService.getArabicSeries(),
      tmdbService.getPopularMovies(),
      tmdbService.getHorrorContent(),
      tmdbService.getRomanceContent(),
      tmdbService.getActionContent(),
    ])
      .then(
        ([
          heroData,
          trendData,
          turkishData,
          arabicData,
          moviesData,
          horrorData,
          romanceData,
          actionData,
        ]) => {
          if (!isMounted) return;
          setHeroItems(heroData.length > 0 ? heroData : [FEATURED_SERIES_DAHA_17]);
          setTrending(trendData);
          setTurkishSeries(turkishData);
          setArabicSeries(arabicData);
          setPopularMovies(moviesData);
          setHorrorContent(horrorData);
          setRomanceContent(romanceData);
          setActionContent(actionData);
          setIsLoading(false);
        }
      )
      .catch(err => {
        console.warn('Error loading catalog data:', err);
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Update continue watching from storage
  const refreshUserData = () => {
    setMyList(storageService.getMyList());
    setFavorites(storageService.getFavorites());
    setContinueWatching(storageService.getAllWatchProgress());
  };

  const handleToggleMyList = (item: MediaItem) => {
    if (storageService.isInMyList(item.id)) {
      storageService.removeFromMyList(item.id);
    } else {
      storageService.addToMyList(item);
    }
    refreshUserData();
  };

  const handleToggleFavorite = (id: string | number) => {
    storageService.toggleFavorite(id);
    refreshUserData();
  };

  const handlePlayItem = (item: MediaItem, episode?: Episode | null) => {
    setActivePlayer({ item, episode });
  };

  const handleClosePlayer = () => {
    setActivePlayer(null);
    refreshUserData();
  };

  const handleResumeWatching = (progress: WatchProgress) => {
    // Find matching item or construct from progress
    const item =
      INITIAL_CURATED_CATALOG.find(i => i.id === progress.contentId) ||
      trending.find(i => i.id === progress.contentId) ||
      turkishSeries.find(i => i.id === progress.contentId) || {
        id: progress.contentId,
        title: progress.title,
        arabicTitle: progress.arabicTitle,
        description: '',
        poster: progress.poster,
        backdrop: progress.backdrop,
        year: 2026,
        genres: ['دراما'],
        country: 'تركي',
        language: 'التركية',
        rating: 8.5,
        type: progress.contentType,
      };

    const episode: Episode | undefined = progress.episodeId
      ? {
          id: progress.episodeId,
          seriesId: progress.contentId,
          seasonNumber: progress.seasonNumber || 1,
          episodeNumber: progress.episodeNumber || 1,
          title: progress.episodeTitle || `الحلقة ${progress.episodeNumber || 1}`,
          description: '',
          thumbnail: progress.poster,
        }
      : undefined;

    setIsProfileOpen(false);
    handlePlayItem(item as MediaItem, episode);
  };

  // Convert continue watching to MediaItem list for horizontal row
  const continueWatchingItems: MediaItem[] = continueWatching.map(cw => ({
    id: cw.contentId,
    title: cw.title,
    arabicTitle: cw.arabicTitle || cw.title,
    description: cw.episodeTitle || '',
    poster: cw.poster,
    backdrop: cw.backdrop,
    year: '2026',
    genres: ['استكمال المشاهدة'],
    country: 'مستمر',
    language: 'عربي',
    rating: 9.0,
    type: cw.contentType,
    badgeText: cw.episodeTitle ? `${cw.episodeTitle}` : 'استكمال المشاهدة',
  }));

  const getProgressPercent = (id: string | number) => {
    const prog = continueWatching.find(c => c.contentId === id);
    if (!prog || !prog.duration) return undefined;
    return (prog.currentPosition / prog.duration) * 100;
  };

  return (
    <div className="min-h-screen bg-[#07080c] text-white flex flex-col selection:bg-[#d4af37] selection:text-black font-['Alexandria']">
      {/* Header Bar */}
      <Header
        currentTab={currentTab}
        onSelectTab={tab => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

      {/* Main Content Areas */}
      <main className="flex-1 pb-16 md:pb-8">
        {currentTab === 'home' && (
          <div>
            {/* Cinematic Hero Section (featuring Daha 17 and screenshot titles) */}
            <HeroBanner
              items={heroItems}
              onSelect={setSelectedItem}
              onPlay={handlePlayItem}
              onToggleMyList={handleToggleMyList}
              isInList={id => storageService.isInMyList(id)}
            />

            {/* Horizontal Sections Container */}
            <div className="relative -mt-10 sm:-mt-14 z-20 space-y-2">
              {/* Continue Watching Row if available (Requirement 20) */}
              {continueWatchingItems.length > 0 && (
                <ContentRow
                  id="continue-watching"
                  title="استكمال المشاهدة"
                  subtitle="تابع من حيث توقفت"
                  items={continueWatchingItems}
                  onSelectItem={setSelectedItem}
                  onPlayItem={handlePlayItem}
                  getProgressPercent={getProgressPercent}
                />
              )}

              {/* Free for Limited Time Row (Matching Screenshot 1: حكايات مجانية لفترة محدودة) */}
              <ContentRow
                id="free-stories"
                title="حكايات مجانية لفترة محدودة ‹"
                subtitle="شاهد مجاناً بدون اشتراك"
                items={[
                  FEATURED_SERIES_DAHA_17,    // ما زلت في 17
                  INITIAL_CURATED_CATALOG[1], // مرعشلي
                  INITIAL_CURATED_CATALOG[2], // ورود وذنوب
                  INITIAL_CURATED_CATALOG[3], // الحفرة
                  INITIAL_CURATED_CATALOG[4], // المؤسس عثمان
                  INITIAL_CURATED_CATALOG[5], // جعفر العمدة
                  INITIAL_CURATED_CATALOG[6], // سفاح الجيزة
                  INITIAL_CURATED_CATALOG[7], // سجين
                  INITIAL_CURATED_CATALOG[9], // الفندق الملعون
                  INITIAL_CURATED_CATALOG[10], // الأسطورة
                ]}
                onSelectItem={setSelectedItem}
                onPlayItem={handlePlayItem}
                onToggleMyList={handleToggleMyList}
                isInList={id => storageService.isInMyList(id)}
                onSeeMore={() => setCurrentTab('categories')}
              />

              {/* Trending Section */}
              <ContentRow
                id="trending"
                title="🔥 الأكثر رواجاً اليوم"
                subtitle="الأعلى مشاهدة في الوطن العربي"
                items={trending}
                onSelectItem={setSelectedItem}
                onPlayItem={handlePlayItem}
                onToggleMyList={handleToggleMyList}
                isInList={id => storageService.isInMyList(id)}
              />

              {/* Turkish Series (Prominently featured in prompt and screenshots) */}
              <ContentRow
                id="turkish-series"
                title="🇹🇷 مسلسلات تركية مدبلجة ومترجمة"
                subtitle="أحدث المسلسلات الحصرية"
                items={turkishSeries}
                onSelectItem={setSelectedItem}
                onPlayItem={handlePlayItem}
                onToggleMyList={handleToggleMyList}
                isInList={id => storageService.isInMyList(id)}
              />

              {/* Arabic Series */}
              <ContentRow
                id="arabic-series"
                title="🇪🇬 مسلسلات وإنتاجات عربية"
                subtitle="أضخم الإنتاجات الدرامية"
                items={arabicSeries}
                onSelectItem={setSelectedItem}
                onPlayItem={handlePlayItem}
                onToggleMyList={handleToggleMyList}
                isInList={id => storageService.isInMyList(id)}
              />

              {/* Modern Popular Movies */}
              <ContentRow
                id="popular-movies"
                title="🎬 أفلام سينمائية حديثة"
                subtitle="أقوى أفلام السينما العالمية"
                items={popularMovies}
                onSelectItem={setSelectedItem}
                onPlayItem={handlePlayItem}
                onToggleMyList={handleToggleMyList}
                isInList={id => storageService.isInMyList(id)}
              />

              {/* Dedicated Horror Section (Requirement 10: Siccin, etc.) */}
              <ContentRow
                id="horror-section"
                title="👻 سينما الرعب والغموض"
                subtitle="سلسلة سجين وأقوى أفلام الرعب التركية والعالمية"
                items={horrorContent}
                onSelectItem={setSelectedItem}
                onPlayItem={handlePlayItem}
                onToggleMyList={handleToggleMyList}
                isInList={id => storageService.isInMyList(id)}
              />

              {/* Romance Section (Requirement 11) */}
              <ContentRow
                id="romance-section"
                title="❤️ دراما ورومانسية"
                subtitle="أروع قصص الحب والتضحية"
                items={romanceContent}
                onSelectItem={setSelectedItem}
                onPlayItem={handlePlayItem}
                onToggleMyList={handleToggleMyList}
                isInList={id => storageService.isInMyList(id)}
              />

              {/* Action Section */}
              <ContentRow
                id="action-section"
                title="⚡ إثارة وتشويق وأكشن"
                subtitle="مغامرات تحبس الأنفاس"
                items={actionContent}
                onSelectItem={setSelectedItem}
                onPlayItem={handlePlayItem}
                onToggleMyList={handleToggleMyList}
                isInList={id => storageService.isInMyList(id)}
              />
            </div>
          </div>
        )}

        {/* Movies Tab */}
        {currentTab === 'movies' && (
          <div className="pt-20 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">أحدث الأفلام السينمائية</h1>
            <p className="text-xs sm:text-sm text-gray-400 mb-6">مكتبة كاملة من أضخم الأفلام العربية والتركية والعالمية</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {popularMovies.concat(horrorContent).slice(0, 24).map(item => (
                <MediaCard
                  key={item.id}
                  item={item}
                  onSelect={setSelectedItem}
                  onPlay={handlePlayItem}
                  onToggleMyList={handleToggleMyList}
                  isInList={storageService.isInMyList(item.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Series Tab */}
        {currentTab === 'series' && (
          <div className="pt-20 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">أقوى المسلسلات التلفزيونية</h1>
            <p className="text-xs sm:text-sm text-gray-400 mb-6">مواسم كاملة وحلقات جديدة يومياً</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {turkishSeries.concat(arabicSeries).slice(0, 24).map(item => (
                <MediaCard
                  key={item.id}
                  item={item}
                  onSelect={setSelectedItem}
                  onPlay={handlePlayItem}
                  onToggleMyList={handleToggleMyList}
                  isInList={storageService.isInMyList(item.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Categories Tab */}
        {currentTab === 'categories' && (
          <CategoriesView
            onSelectItem={setSelectedItem}
            onPlayItem={handlePlayItem}
          />
        )}

        {/* My List Tab */}
        {currentTab === 'my-list' && (
          <MyListView
            items={myList}
            onSelectItem={setSelectedItem}
            onPlayItem={handlePlayItem}
            onRemoveFromList={id => {
              storageService.removeFromMyList(id);
              refreshUserData();
            }}
            onBrowseMore={() => setCurrentTab('home')}
          />
        )}
      </main>

      {/* Footer Branding */}
      <footer className="border-t border-white/5 bg-[#050608] py-12 px-4 sm:px-6 lg:px-8 text-center text-xs text-gray-400 font-['Alexandria'] hidden md:block">
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center space-y-4">
          <ShahdniLogo size="lg" />
          <p className="max-w-md text-gray-400 leading-relaxed text-xs">
            شاهدني — SHAHDNI. منصة البث العربية الأولى للأفلام والمسلسلات بجودة سينمائية فائقة وترجمة عربية احترافية.
          </p>
          <div className="flex items-center gap-6 text-gray-300 font-medium pt-2">
            <button onClick={() => setCurrentTab('home')} className="hover:text-[#f3d068]">الرئيسية</button>
            <button onClick={() => setCurrentTab('movies')} className="hover:text-[#f3d068]">الأفلام</button>
            <button onClick={() => setCurrentTab('series')} className="hover:text-[#f3d068]">المسلسلات</button>
            <button onClick={() => setCurrentTab('categories')} className="hover:text-[#f3d068]">التصنيفات</button>
            <button onClick={() => setIsAdminOpen(true)} className="hover:text-[#f3d068]">إدارة المنصة</button>
          </div>
          <p className="text-[11px] text-gray-500 pt-2">
            جميع الحقوق محفوظة © {new Date().getFullYear()} شاهدني — SHAHDNI
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (Screenshot 1: الرئيسية • البحث • التصنيفات • قائمتي • حسابي) */}
      <MobileBottomNav
        currentTab={currentTab}
        onSelectTab={tab => {
          if (tab === 'search') {
            setIsSearchOpen(true);
          } else if (tab === 'profile') {
            setIsProfileOpen(true);
          } else {
            setCurrentTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />

      {/* Modals & Overlays */}
      {selectedItem && (
        <MediaDetailsModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onPlayItem={(it, ep) => {
            handlePlayItem(it, ep);
          }}
          onToggleMyList={handleToggleMyList}
          isInList={storageService.isInMyList(selectedItem.id)}
          isFavorite={storageService.isFavorite(selectedItem.id)}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {activePlayer && (
        <BitmovinPlayerModal
          item={activePlayer.item}
          initialEpisode={activePlayer.episode}
          onClose={handleClosePlayer}
          onEpisodeChange={newEp => {
            setActivePlayer({ item: activePlayer.item, episode: newEp });
          }}
        />
      )}

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectItem={item => {
          setIsSearchOpen(false);
          setSelectedItem(item);
        }}
        onPlayItem={item => {
          setIsSearchOpen(false);
          handlePlayItem(item);
        }}
      />

      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        continueWatchingList={continueWatching}
        onResumeWatching={handleResumeWatching}
        onOpenAdmin={() => {
          setIsProfileOpen(false);
          setIsAdminOpen(true);
        }}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />

      {/* PWA Offline Mode Indicator */}
      <OfflineIndicator />
    </div>
  );
}
