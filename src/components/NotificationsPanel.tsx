import { Bell, Check, CheckCheck } from 'lucide-react';
import type { NotificationItem, SupportedLanguage } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { SpeakButton } from './SpeakButton';

interface NotificationsPanelProps {
  notifications: NotificationItem[];
  language: SupportedLanguage;
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
}

function formatTimestamp(iso: string): string {
  const normalized = iso.includes('T') ? iso : `${iso.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function NotificationsPanel({
  notifications,
  language,
  onMarkRead,
  onMarkAllRead,
}: NotificationsPanelProps) {
  const t = TRANSLATIONS[language];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <section className="rounded-3xl bg-white border border-[#14532D]/15 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#14532D]/10">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111C14]">
            {t.notificationsTitle}
            {unreadCount > 0 ? <span className="font-tabular text-[#15803D] ml-2">({unreadCount})</span> : null}
          </h2>
        </div>

        {unreadCount > 0 ? (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] hover:bg-[#DCFCE7]/50 text-sm font-semibold text-[#14532D] min-h-[44px] whitespace-nowrap cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            <span>{t.markAllRead}</span>
          </button>
        ) : null}
      </div>

      {notifications.length === 0 ? (
        <div className="py-12 text-center">
          <Bell className="w-10 h-10 text-[#14532D]/35 mx-auto mb-3" />
          <p className="text-base font-semibold text-[#111C14]">{t.noNotifications}</p>
          <p className="text-sm text-[#4B5E50] mt-1">{t.noNotificationsHint}</p>
        </div>
      ) : (
        <div className="divide-y divide-[#14532D]/10">
          {notifications.map((item) => (
            <div
              key={item.id}
              className={`py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                item.isRead ? 'opacity-80' : 'bg-[#F4FAF6] -mx-3 px-3 rounded-xl'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5E50]">
                  {!item.isRead ? (
                    <span className="font-semibold text-[#15803D]">{t.unreadLabel}</span>
                  ) : null}
                  {!item.isRead ? <span aria-hidden="true">·</span> : null}
                  <span className="font-tabular">{formatTimestamp(item.createdAt)}</span>
                </div>
                <h3 className="text-base font-bold text-[#111C14]">{item.title}</h3>
                <p className="text-sm text-[#2D4233] leading-relaxed">{item.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <SpeakButton text={`${item.title}. ${item.message}`} language={language} compact />
                {!item.isRead ? (
                  <button
                    type="button"
                    onClick={() => onMarkRead(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#14532D]/20 bg-white hover:bg-[#DCFCE7]/50 text-sm font-medium text-[#14532D] min-h-[44px] whitespace-nowrap cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{t.markRead}</span>
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
