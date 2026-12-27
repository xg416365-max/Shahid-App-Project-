import React, { useState } from 'react';
import {
  User,
  Crown,
  Settings,
  Clock,
  Bookmark,
  Heart,
  Key,
  Volume2,
  Subtitles,
  Check,
  X,
  Play,
  RotateCcw,
} from 'lucide-react';
import { WatchProgress, MediaItem } from '../../types';
import { storageService, UserSettings } from '../../services/users/storageService';
import { PWAInstallButton } from '../pwa/PWAInstallModal';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  continueWatchingList: WatchProgress[];
  onResumeWatching: (progress: WatchProgress) => void;
  onOpenAdmin: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  continueWatchingList,
  onResumeWatching,
  onOpenAdmin,
}) => {
  const [settings, setSettings] = useState<UserSettings>(() => storageService.getSettings());
  const [activeTab, setActiveTab] = useState<'history' | 'settings'>('history');
  const [bitmovinInput, setBitmovinInput] = useState(settings.bitmovinKey || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSaveSettings = () => {
    const updated = storageService.saveSettings({
      ...settings,
      bitmovinKey: bitmovinInput,
    });
    setSettings(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div
      id="user-profile-modal"
      className="fixed inset-0 z-50 bg-[#07080c]/95 backdrop-blur-2xl overflow-y-auto flex flex-col text-white font-['Alexandria']"
    >
      {/* Top Bar */}
      <div className="border-b border-white/10 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between bg-[#090a0f]">
        <h2 className="text-base sm:text-lg font-bold">الحساب والإعدادات</h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 w-full space-y-6">
        {/* User Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-[#12141c] to-[#1a1d29] border border-white/10 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-right shadow-xl">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#d4af37] via-[#f7df8f] to-[#aa7c11] p-1 shadow-lg shadow-[#d4af37]/20">
              <div className="w-full h-full rounded-full bg-[#090a0f] flex items-center justify-center text-xl font-black text-[#d4af37]">
                <User className="w-9 h-9" />
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-amber-500 text-black shadow-md">
              <Crown className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white">مشترك شاهدني VIP</h3>
              <span className="inline-block px-3 py-1 rounded-full bg-[#d4af37]/20 text-[#f3d068] text-xs font-bold border border-[#d4af37]/30">
                عضوية بريميوم نشطة
              </span>
            </div>
            <p className="text-xs text-gray-400 font-sans">user@shahdni.com</p>
            <p className="text-xs text-gray-300 pt-1">
              استمتع بمشاهدة غير محدودة بدقة 4K وبدون فواصل إعلانية مع دعم كامل للأجهزة الذكية.
            </p>
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="flex items-center gap-6 border-b border-white/10">
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-3 text-sm font-bold transition-colors relative flex items-center gap-2 ${
              activeTab === 'history' ? 'text-[#f3d068]' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>سجل المشاهدة والاستكمال</span>
            {activeTab === 'history' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#d4af37]" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-3 text-sm font-bold transition-colors relative flex items-center gap-2 ${
              activeTab === 'settings' ? 'text-[#f3d068]' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>إعدادات المشاهدة والبث</span>
            {activeTab === 'settings' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#d4af37]" />
            )}
          </button>
        </div>

        {/* Tab 1: Continue Watching & History */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-gray-300">متابعة المشاهدة (استكمال من حيث توقفت):</h4>

            {continueWatchingList.length > 0 ? (
              <div className="space-y-3">
                {continueWatchingList.map(prog => {
                  const percent = Math.round((prog.currentPosition / (prog.duration || 1)) * 100);

                  return (
                    <div
                      key={prog.contentId}
                      onClick={() => onResumeWatching(prog)}
                      className="group p-3 rounded-xl bg-[#12141c] hover:bg-[#1a1d29] border border-white/5 flex items-center gap-3 cursor-pointer transition-all"
                    >
                      <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-black shrink-0">
                        <img
                          src={prog.poster}
                          alt={prog.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-colors">
                          <Play className="w-5 h-5 fill-white" />
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h5 className="text-sm font-bold text-white truncate">
                          {prog.arabicTitle || prog.title}
                        </h5>
                        {prog.episodeTitle && (
                          <p className="text-xs text-gray-400 truncate mt-0.5">
                            الموسم {prog.seasonNumber} • {prog.episodeTitle}
                          </p>
                        )}
                        <div className="mt-2 w-full bg-gray-800 h-1 rounded-full overflow-hidden">
                          <div
                            className="bg-[#d4af37] h-full"
                            style={{ width: `${Math.min(100, percent)}%` }}
                          />
                        </div>
                      </div>

                      <span className="text-xs text-gray-400 font-mono shrink-0">
                        {percent}%
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-[#12141c] text-center text-gray-400 text-xs">
                لا يوجد محتوى قيد المشاهدة حالياً. اختر عملاً لبدء المشاهدة الآن.
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Settings */}
        {activeTab === 'settings' && (
          <div className="space-y-5">
            {/* PWA Download Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#172033] to-[#0c1220] border border-[#d4af37]/30 flex items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl p-1 bg-black/50 border border-[#d4af37]/40 flex items-center justify-center shrink-0">
                  <img src="/icon.svg" alt="شاهدني" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white">تطبيق شاهدني للهواتف والكمبيوتر</h4>
                  <p className="text-xs text-gray-300 mt-0.5">ثبّت التطبيق للوصول الفوري والمشاهدة بدقة 4K بدون متصفح</p>
                </div>
              </div>
              <div className="shrink-0">
                <PWAInstallButton variant="header" />
              </div>
            </div>

            {/* Preferences Toggles */}
            <div className="space-y-3 p-4 rounded-xl bg-[#12141c] border border-white/5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-white block">التشغيل التلقائي للحلقة التالية</span>
                  <span className="text-xs text-gray-400">بدء الحلقة التالية تلقائياً عند اقتراب نهاية الحلقة</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoplayNext}
                  onChange={e => setSettings({ ...settings, autoplayNext: e.target.checked })}
                  className="w-4 h-4 accent-[#d4af37] cursor-pointer"
                />
              </div>

              <div className="border-t border-white/5 pt-3 flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-white block">تخطي المقدمة تلقائياً</span>
                  <span className="text-xs text-gray-400">تجاوز شارات البداية دون الحاجة للنقر</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.skipIntroAuto}
                  onChange={e => setSettings({ ...settings, skipIntroAuto: e.target.checked })}
                  className="w-4 h-4 accent-[#d4af37] cursor-pointer"
                />
              </div>
            </div>

            {/* Bitmovin Player Configuration (Requirement 22 & 32) */}
            <div className="p-4 rounded-xl bg-[#12141c] border border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Key className="w-4 h-4 text-[#d4af37]" />
                <span>مفتاح ترخيص مشغل Bitmovin Player</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                يتم تكوين مفتاح Bitmovin Player لمطابقة ترخيص منصتك. (يمكنك تركه فارغاً وسيتم استخدام المحرك عالي الأداء المدمج تلقائياً).
              </p>
              <input
                type="text"
                value={bitmovinInput}
                onChange={e => setBitmovinInput(e.target.value)}
                placeholder="BITMOVIN_PLAYER_KEY"
                className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            {/* Save Button */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={handleSaveSettings}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#aa7c11] text-black font-bold text-xs shadow-lg shadow-[#d4af37]/20 active:scale-95 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>حفظ التفضيلات</span>
              </button>

              {saveSuccess && (
                <span className="text-xs text-emerald-400 font-medium animate-pulse">
                  تم حفظ الإعدادات بنجاح!
                </span>
              )}

              <button
                onClick={onOpenAdmin}
                className="text-xs text-gray-400 hover:text-[#f3d068] underline"
              >
                لوحة الإدارة والمحتوى
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
