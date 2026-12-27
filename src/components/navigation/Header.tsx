import React, { useState, useEffect } from 'react';
import { Search, User, Sparkles, Bell } from 'lucide-react';
import { ShahdniLogo } from '../brand/ShahdniLogo';
import { PWAInstallButton } from '../pwa/PWAInstallModal';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  onOpenSearch,
  onOpenProfile,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'movies', label: 'الأفلام' },
    { id: 'series', label: 'المسلسلات' },
    { id: 'categories', label: 'التصنيفات' },
    { id: 'my-list', label: 'قائمتي' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#06080d]/90 backdrop-blur-xl shadow-2xl shadow-black/60 border-b border-white/5 py-2.5'
          : 'bg-gradient-to-b from-[#06080d]/95 via-[#06080d]/70 to-transparent py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Right side in RTL: Brand Logo + Desktop Nav Links */}
        <div className="flex items-center gap-6 sm:gap-8">
          <div onClick={() => onSelectTab('home')} className="flex items-center">
            <ShahdniLogo size="md" />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(link => {
              const isActive = currentTab === link.id;
              return (
                <button
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={() => onSelectTab(link.id)}
                  className={`relative py-1 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#f3d068] font-bold'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent rounded-full shadow-lg shadow-[#d4af37]/50" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Left side in RTL: Search, PWA Install, Subscribe pill, Notification, Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {/* Search Button */}
          <button
            id="header-search-btn"
            onClick={onOpenSearch}
            aria-label="البحث"
            className="p-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-full transition-all flex items-center gap-2 cursor-pointer"
          >
            <Search className="w-5 h-5" />
            <span className="hidden lg:inline text-xs text-gray-400 font-normal">ابحث عن فيلم أو مسلسل...</span>
          </button>

          {/* PWA Install Button with Official Logo / Download Badge */}
          <PWAInstallButton variant="header" />

          {/* "اشترك الآن" Subscribe Pill Button */}
          <button
            id="subscribe-header-btn"
            onClick={onOpenProfile}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#aa7c11] hover:from-[#e5c158] hover:to-[#be8f17] text-black text-xs font-black shadow-md shadow-[#d4af37]/20 transition-transform active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>اشترك الآن</span>
          </button>

          {/* User Profile Avatar */}
          <button
            id="profile-header-btn"
            onClick={onOpenProfile}
            aria-label="حسابي"
            className="p-1 rounded-full border border-[#d4af37]/40 hover:border-[#d4af37] transition-all cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-xs font-bold text-black shadow-md">
              <User className="w-4 h-4 text-black" />
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
