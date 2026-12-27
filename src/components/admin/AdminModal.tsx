import React, { useState } from 'react';
import { Shield, Film, Tv, Database, Layers, Radio, Users, Check, X, AlertTriangle } from 'lucide-react';
import { tmdbService } from '../../services/tmdb/tmdbService';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'content' | 'streams' | 'system'>('content');

  if (!isOpen) return null;

  return (
    <div
      id="admin-modal"
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl overflow-y-auto flex flex-col text-white font-['Alexandria']"
    >
      {/* Admin Top Header */}
      <div className="border-b border-white/10 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between bg-[#0b0d14]">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#d4af37]/20 text-[#f3d068]">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">بوابة إدارة منصة شاهدني (SHAHDNI Admin)</h2>
            <span className="text-[11px] text-gray-400">إدارة المحتوى والمصادر والتراخيص</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 w-full space-y-6">
        {/* Notice of Architecture */}
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/30 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200/90 leading-relaxed">
            <strong>هيكلية الإدارة المتقدمة:</strong> تم تجهيز هذه اللوحة لهيكلة الربط المستقبلي مع خوادم الواجهة الخلفية (Backend API) لإدارة كتالوج الأفلام والمسلسلات وتحديث مصادر البث القانونية ومسارات الترجمة والصوت متعدد اللغات.
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-3 border-b border-white/10 pb-2">
          <button
            onClick={() => setActiveTab('content')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'content'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            كتالوج المحتوى والأعمال
          </button>
          <button
            onClick={() => setActiveTab('streams')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'streams'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            مصادر البث (Bitmovin / HLS)
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'system'
                ? 'bg-[#d4af37] text-black shadow-md'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            حالة النظام والتكامل (TMDB)
          </button>
        </div>

        {/* Tab 1: Content Catalog */}
        {activeTab === 'content' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#12141c] border border-white/5">
                <span className="text-xs text-gray-400 block">المسلسلات التركية النشطة</span>
                <span className="text-2xl font-black text-white mt-1 block">48+</span>
                <span className="text-[11px] text-[#f3d068] mt-1 block">بما فيها Daha 17 و ورود وذنوب</span>
              </div>
              <div className="p-4 rounded-xl bg-[#12141c] border border-white/5">
                <span className="text-xs text-gray-400 block">الأفلام والإنتاجات العربية</span>
                <span className="text-2xl font-black text-white mt-1 block">120+</span>
                <span className="text-[11px] text-emerald-400 mt-1 block">مزامنة تلقائية مع TMDB</span>
              </div>
              <div className="p-4 rounded-xl bg-[#12141c] border border-white/5">
                <span className="text-xs text-gray-400 block">قسم الرعب الحصري (Siccin)</span>
                <span className="text-2xl font-black text-white mt-1 block">15</span>
                <span className="text-[11px] text-purple-400 mt-1 block">سلسلة سجين والفندق الملعون</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#12141c] border border-white/5 space-y-2 text-xs text-gray-300">
              <h4 className="font-bold text-white text-sm">إدارة شارات البداية (Skip Intro):</h4>
              <p className="text-gray-400">
                يدعم مشغل شاهدني تحديد نقطة بداية المقدمة (introStart) ونهايتها (introEnd) لكل حلقة بشكل ديناميكي ومستقل.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Streams */}
        {activeTab === 'streams' && (
          <div className="space-y-4 text-xs text-gray-300">
            <div className="p-4 rounded-xl bg-[#12141c] border border-white/5 space-y-3">
              <h4 className="font-bold text-white text-sm">هيكلية مصادر الفيديو (Video Delivery Architecture):</h4>
              <p className="text-gray-400 leading-relaxed">
                يتم فصل بيانات الميتاداتا عن خوادم التدفق الصوتي والمرئي. تتيح بنية "شاهدني" ربط تدفقات HLS المشفرة ومسارات الترجمة VTT ومسارات الصوت المتعددة بدون تعديل في كود الواجهة.
              </p>
              <div className="p-3 rounded-lg bg-black/60 font-mono text-[11px] text-[#f3d068] space-y-1">
                <div>• Bitmovin Player Engine: Active</div>
                <div>• Multi-audio tracks: Arabic Dubbing / Turkish Original / English</div>
                <div>• Dynamic resolution adaptation: 1080p, 720p, 480p, 360p</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: System */}
        {activeTab === 'system' && (
          <div className="space-y-4 text-xs text-gray-300">
            <div className="p-4 rounded-xl bg-[#12141c] border border-white/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">اتصال TMDB API</span>
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                  متصل ونشط
                </span>
              </div>
              <p className="text-gray-400">
                تم دمج مفتاح TMDB لجلب الميتاداتا والبوسترات والشخصيات وقوائم التريند بالعربية تلقائياً.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
