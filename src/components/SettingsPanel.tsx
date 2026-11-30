import { useState } from 'react';
import type { FormEvent } from 'react';
import { ShieldAlert, Trash2, UserCheck, Lock } from 'lucide-react';
import type { SupportedLanguage, User } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { api } from '../services/api';
import { SpeakButton } from './SpeakButton';

interface SettingsPanelProps {
  user: User;
  language: SupportedLanguage;
  onAccountDeleted: (confirmationMessage: string) => void;
}

export function SettingsPanel({ user, language, onAccountDeleted }: SettingsPanelProps) {
  const t = TRANSLATIONS[language];
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenConfirm = () => {
    setError(null);
    setPassword('');
    setConfirmText('');
    setConfirmOpen(true);
  };

  const handleDeleteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (confirmText.trim() !== 'DELETE') {
      setError(t.deleteConfirmKeywordLabel);
      return;
    }
    if (!password) {
      setError(t.deleteConfirmPasswordLabel);
      return;
    }

    setDeleting(true);
    try {
      const res = await api.auth.deleteAccount({
        password,
        confirmationText: confirmText.trim(),
      });
      onAccountDeleted(res.message || t.accountDeletedBanner);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete account.');
      setDeleting(false);
    }
  };

  const roleLabel = user.role === 'employer' ? t.roleEmployer : t.roleWorker;

  return (
    <section className="space-y-6">
      {/* Account Details */}
      <div className="rounded-3xl bg-white border border-[#14532D]/15 p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#14532D]/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#111C14]">{t.settingsTitle}</h2>
            <p className="text-sm text-[#4B5E50] mt-0.5">{t.profileDetailsTitle}</p>
          </div>
          <SpeakButton
            text={`${t.settingsTitle}. ${user.realName}, ${roleLabel}, ${user.city}. ${t.privacyNoteBody}`}
            language={language}
            compact
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <p className="text-xs text-[#4B5E50]">{t.fullName}</p>
            <p className="text-base font-bold text-[#111C14] mt-0.5">{user.realName}</p>
          </div>
          <div>
            <p className="text-xs text-[#4B5E50]">{t.username}</p>
            <p className="text-base font-semibold text-[#111C14] mt-0.5">@{user.username}</p>
          </div>
          <div>
            <p className="text-xs text-[#4B5E50]">{t.accountType}</p>
            <p className="text-base font-semibold text-[#14532D] mt-0.5 inline-flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" />
              <span>{roleLabel}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4B5E50]">{t.mobileNumber}</p>
            <p className="font-tabular text-base font-semibold text-[#111C14] mt-0.5">{user.mobile}</p>
          </div>
          <div>
            <p className="text-xs text-[#4B5E50]">{t.city}</p>
            <p className="text-base font-semibold text-[#111C14] mt-0.5">{user.city}</p>
          </div>
          <div>
            <p className="text-xs text-[#4B5E50]">{t.languageLabel}</p>
            <p className="text-base font-semibold text-[#111C14] mt-0.5 uppercase">{user.preferredLanguage}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#14532D]/10 flex items-start gap-3 text-sm text-[#2D4233]">
          <Lock className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#111C14]">{t.privacyNoteTitle}: </span>
            <span>{t.privacyNoteBody}</span>
          </div>
        </div>
      </div>

      {/* Delete Account Section */}
      <div className="rounded-3xl bg-white border border-[#DC2626]/25 p-5 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#B91C1C]">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="font-display text-xl font-bold">{t.deleteAccountSectionTitle}</h3>
            </div>
            <p className="text-sm text-[#4B5E50] max-w-2xl">{t.deleteAccountSectionDesc}</p>
          </div>

          {!confirmOpen ? (
            <button
              type="button"
              onClick={handleOpenConfirm}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#DC2626]/40 bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] text-sm font-bold min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.deleteAccountBtn}</span>
            </button>
          ) : null}
        </div>

        {confirmOpen ? (
          <form onSubmit={handleDeleteSubmit} className="pt-4 border-t border-[#DC2626]/15 space-y-4">
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#DC2626]/25 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <p className="text-sm font-semibold text-[#7F1D1D] leading-relaxed">{t.deleteAccountWarning}</p>
              <SpeakButton text={t.deleteAccountWarning} language={language} compact />
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-xl bg-[#FEF2F2] border border-[#DC2626]/35 px-4 py-3 text-sm font-semibold text-[#991B1B]"
              >
                {error}
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="delete-account-password" className="block text-sm font-semibold text-[#111C14] mb-1">
                  {t.deleteConfirmPasswordLabel}
                </label>
                <input
                  id="delete-account-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full rounded-xl border border-[#DC2626]/30 bg-[#FAF8F3] px-3.5 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-[#B91C1C] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="delete-account-confirm" className="block text-sm font-semibold text-[#111C14] mb-1">
                  {t.deleteConfirmKeywordLabel}
                </label>
                <input
                  id="delete-account-confirm"
                  type="text"
                  required
                  autoComplete="off"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder={t.deleteConfirmKeywordPlaceholder}
                  className="w-full rounded-xl border border-[#DC2626]/30 bg-[#FAF8F3] px-3.5 py-2.5 text-base font-tabular min-h-[44px] focus:outline-none focus:border-[#B91C1C] focus:bg-white"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setConfirmOpen(false);
                  setError(null);
                  setPassword('');
                  setConfirmText('');
                }}
                className="px-5 py-3 rounded-xl border border-[#14532D]/20 bg-white hover:bg-[#F2EFE6] text-sm font-semibold text-[#2D4233] min-h-[44px] cursor-pointer"
              >
                {t.cancelEdit}
              </button>
              <button
                type="submit"
                disabled={deleting || !password || confirmText.trim() !== 'DELETE'}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-45 text-white text-sm font-bold min-h-[44px] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{deleting ? t.deletingAccountBtn : t.deleteFinalBtn}</span>
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </section>
  );
}
