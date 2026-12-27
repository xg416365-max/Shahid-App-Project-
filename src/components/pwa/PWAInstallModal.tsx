import React, { useState } from 'react';
import { Download, Sparkles, X, Smartphone, ShieldCheck, Zap, Monitor, Share } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { ShahdniLogo } from '../brand/ShahdniLogo';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [isInstalling, setIsInstalling] = useState(false);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    setIsInstalling(true);
    try {
      const success = await install();
      if (success) {
        onClose();
      }
    } finally {
      setIsInstalling(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-2xl flex items-center justify-center p-4 animate-fade-in font-['Alexandria']"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#0b0f19] border border-[#d4af37]/40 rounded-3xl p-6 sm:p-7 shadow-[0_0_60px_rgba(212,175,55,0.25)] text-center overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Glow behind modal */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-[#d4af37]/15 filter blur-3xl pointer-events-none -z-10" />

        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 left-4 w-9 h-9 rounded-full liquid-glass hover:bg-white/20 text-gray-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* App Logo Display with Golden Sheen */}
        <div className="flex flex-col items-center justify-center mt-2 mb-4">
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-[#161d2d] to-[#080b12] p-2.5 shadow-2xl border-2 border-[#d4af37]/60 flex items-center justify-center group">
            <img
              src="/icon.svg"
              alt="شاهدني"
              className="w-full h-full object-contain filter drop-shadow-[0_4px_12px_rgba(212,175,55,0.4)]"
            />
            <div className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 text-[10px] font-black text-white shadow-md">
              PWA VIP
            </div>
          </div>
          <div className="mt-3">
            <ShahdniLogo size="md" />
          </div>
          <p className="text-xs text-[#f3d068] font-semibold mt-1">تطبيق البث السينمائي العربي الرسمي</p>
        </div>

        {/* Value Proposition Cards */}
        <div className="grid grid-cols-3 gap-2 my-5 text-center">
          <div className="p-2.5 rounded-2xl liquid-glass border border-white/5 flex flex-col items-center gap-1">
            <Zap className="w-4 h-4 text-[#f3d068]" />
            <span className="text-[11px] font-bold text-white">تشغيل فوري</span>
            <span className="text-[9px] text-gray-400">بدون انتظار</span>
          </div>
          <div className="p-2.5 rounded-2xl liquid-glass border border-white/5 flex flex-col items-center gap-1">
            <Sparkles className="w-4 h-4 text-[#00ff9d]" />
            <span className="text-[11px] font-bold text-white">جودة 4K VIP</span>
            <span className="text-[9px] text-gray-400">صوت محيطي</span>
          </div>
          <div className="p-2.5 rounded-2xl liquid-glass border border-white/5 flex flex-col items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span className="text-[11px] font-bold text-white">آمن وسريع</span>
            <span className="text-[9px] text-gray-400">حجم خفيف جداً</span>
          </div>
        </div>

        {/* Dynamic Action based on platform / install state */}
        {isInstalled ? (
          <div className="p-4 rounded-2xl liquid-glass-gold text-[#f3d068] text-xs font-bold flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span>التطبيق مثبت بالفعل على جهازك وتعمل في وضع التطبيق المستقل!</span>
          </div>
        ) : isInstallable ? (
          <button
            onClick={handleInstallClick}
            disabled={isInstalling}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#d4af37] via-[#f3d068] to-[#d4af37] text-black font-black text-sm sm:text-base shadow-[0_10px_30px_rgba(212,175,55,0.35)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Download className="w-5 h-5 stroke-[2.5]" />
            <span>{isInstalling ? 'جاري التثبيت...' : 'تثبيت وتحميل التطبيق الآن'}</span>
          </button>
        ) : isIOS ? (
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-right space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-xs text-[#f3d068]">
              <Smartphone className="w-4 h-4" />
              <span>طريقة التثبيت على أجهزة iPhone / iPad:</span>
            </div>
            <ol className="text-xs text-gray-300 space-y-1.5 list-decimal list-inside leading-relaxed pr-1">
              <li>
                اضغط على زر <strong className="text-white">المشاركة (Share <Share className="w-3 h-3 inline stroke-[2]" />)</strong> في متصفح سفاري.
              </li>
              <li>
                اختر <strong className="text-[#f3d068]">إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
              </li>
              <li>اضغط على <strong>إضافة (Add)</strong> في الزاوية العلوية.</li>
            </ol>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-xs text-gray-300 text-right leading-relaxed">
              <div className="flex items-center gap-2 text-white font-bold text-xs text-[#f3d068] mb-1">
                <Monitor className="w-4 h-4" />
                <span>طريقة التثبيت على أجهزة الكمبيوتر والأندرويد:</span>
              </div>
              <p>
                اضغط على أيقونة التثبيت <Download className="w-3.5 h-3.5 inline text-[#f3d068]" /> الموجودة في شريط عنوان المتصفح أو القائمة الجانبية لتثبيت التطبيق على سطح المكتب والشاشة الرئيسية.
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl liquid-glass text-gray-300 hover:text-white text-xs font-bold transition-all"
            >
              حسناً، فهمت
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC<{ variant?: 'header' | 'hero' | 'drawer' }> = ({ variant = 'header' }) => {
  const [showModal, setShowModal] = useState(false);
  const { isInstalled } = usePWAInstall();

  if (isInstalled) {
    return null;
  }

  if (variant === 'hero') {
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl liquid-glass-gold hover:brightness-110 text-white font-bold text-xs sm:text-sm border border-[#f3d068]/40 shadow-xl transition-transform active:scale-95 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#f3d068]" />
          <span>تحميل تطبيق شاهدني</span>
        </button>
        <PWAInstallModal isOpen={showModal} onClose={() => setShowModal(false)} />
      </>
    );
  }

  return (
    <>
      <button
        id="pwa-header-install-btn"
        onClick={() => setShowModal(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass-gold hover:bg-[#d4af37]/20 text-[#f3d068] text-xs font-bold border border-[#f3d068]/30 transition-transform active:scale-95 shadow-md cursor-pointer"
        title="تحميل وتثبيت التطبيق على جهازك"
      >
        <Download className="w-3.5 h-3.5 stroke-[2.5]" />
        <span className="hidden sm:inline">تحميل التطبيق</span>
      </button>
      <PWAInstallModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
};
