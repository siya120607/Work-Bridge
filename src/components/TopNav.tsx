import { Globe, LogOut } from 'lucide-react';
import type { SupportedLanguage, User } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

export type ActiveTab = 'primary' | 'secondary' | 'notifications' | 'settings';

interface TopNavProps {
  user: User | null;
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  activeTab?: ActiveTab;
  onTabChange?: (tab: ActiveTab) => void;
  unreadCount?: number;
  onLogout?: () => void;
}

const LANG_OPTIONS: Array<{ code: SupportedLanguage; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
];

export function TopNav({
  user,
  language,
  onLanguageChange,
  activeTab = 'primary',
  onTabChange,
  unreadCount = 0,
  onLogout,
}: TopNavProps) {
  const t = TRANSLATIONS[language];

  const primaryLabel = user?.role === 'employer' ? t.navPostVoice : t.navFindWork;
  const secondaryLabel = user?.role === 'employer' ? t.navActiveJobs : t.navMyApplications;

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#14532D]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0">
            {t.brandName}
          </span>

          {/* Zone 2: Clean single-line navigation links when signed in */}
          {user && onTabChange ? (
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
              <button
                type="button"
                onClick={() => onTabChange('primary')}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === 'primary'
                    ? 'text-[#14532D] border-[#14532D]'
                    : 'text-[#3F5345] border-transparent hover:text-[#14532D]'
                }`}
              >
                {primaryLabel}
              </button>
              <button
                type="button"
                onClick={() => onTabChange('secondary')}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === 'secondary'
                    ? 'text-[#14532D] border-[#14532D]'
                    : 'text-[#3F5345] border-transparent hover:text-[#14532D]'
                }`}
              >
                {secondaryLabel}
              </button>
              <button
                type="button"
                onClick={() => onTabChange('notifications')}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === 'notifications'
                    ? 'text-[#14532D] border-[#14532D]'
                    : 'text-[#3F5345] border-transparent hover:text-[#14532D]'
                }`}
              >
                {t.navNotifications}
                {unreadCount > 0 ? <span className="font-tabular ml-1.5 text-[#15803D]">({unreadCount})</span> : null}
              </button>
              <button
                type="button"
                onClick={() => onTabChange('settings')}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === 'settings'
                    ? 'text-[#14532D] border-[#14532D]'
                    : 'text-[#3F5345] border-transparent hover:text-[#14532D]'
                }`}
              >
                {t.navSettings}
              </button>
            </nav>
          ) : (
            <div className="hidden md:block" />
          )}

          {/* Zone 3: Language switcher + optional Sign Out */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label={t.languageLabel}
              className="inline-flex items-center gap-0.5 p-1 bg-[#EAE6DA] rounded-xl"
            >
              <Globe className="w-3.5 h-3.5 text-[#14532D] ml-1.5 mr-1 hidden sm:block shrink-0" />
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer ${
                    language === opt.code
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#2D4233] hover:bg-white/70'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {user && onLogout ? (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#14532D]/20 bg-white text-xs sm:text-sm font-semibold text-[#14532D] hover:bg-[#DCFCE7]/50 transition-colors min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t.logout}</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar (compact, <= 15% viewport height) */}
      {user && onTabChange ? (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#14532D]/12 grid grid-cols-4 h-14">
          <button
            type="button"
            onClick={() => onTabChange('primary')}
            className={`flex items-center justify-center text-xs font-semibold px-1.5 whitespace-nowrap truncate cursor-pointer ${
              activeTab === 'primary' ? 'text-[#14532D] bg-[#DCFCE7]/50' : 'text-[#4B5E50]'
            }`}
          >
            {primaryLabel}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('secondary')}
            className={`flex items-center justify-center text-xs font-semibold px-1.5 whitespace-nowrap truncate cursor-pointer ${
              activeTab === 'secondary' ? 'text-[#14532D] bg-[#DCFCE7]/50' : 'text-[#4B5E50]'
            }`}
          >
            {secondaryLabel}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('notifications')}
            className={`flex items-center justify-center text-xs font-semibold px-1.5 whitespace-nowrap truncate cursor-pointer ${
              activeTab === 'notifications' ? 'text-[#14532D] bg-[#DCFCE7]/50' : 'text-[#4B5E50]'
            }`}
          >
            {t.navNotifications}
            {unreadCount > 0 ? <span className="font-tabular ml-1">({unreadCount})</span> : null}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('settings')}
            className={`flex items-center justify-center text-xs font-semibold px-1.5 whitespace-nowrap truncate cursor-pointer ${
              activeTab === 'settings' ? 'text-[#14532D] bg-[#DCFCE7]/50' : 'text-[#4B5E50]'
            }`}
          >
            {t.navSettings}
          </button>
        </nav>
      ) : null}
    </>
  );
}
