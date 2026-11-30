import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Mic, ShieldCheck, Tractor, Hammer, ArrowRight, RefreshCw } from 'lucide-react';
import type { OtpDispatchInfo, SupportedLanguage, User, UserRole } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { api } from '../services/api';
import { SpeakButton } from './SpeakButton';

interface AuthLandingProps {
  language: SupportedLanguage;
  deletedNotice?: string | null;
  onDismissDeletedNotice?: () => void;
  onAuthenticated: (user: User) => void;
}

type AuthMode = 'login' | 'signup' | 'otp';

export function AuthLanding({
  language,
  deletedNotice,
  onDismissDeletedNotice,
  onAuthenticated,
}: AuthLandingProps) {
  const t = TRANSLATIONS[language];
  const [mode, setMode] = useState<AuthMode>(deletedNotice ? 'login' : 'signup');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Sign-up fields
  const [realName, setRealName] = useState('');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [role, setRole] = useState<UserRole>('worker');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Login fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Demo OTP state
  const [otpUsername, setOtpUsername] = useState('');
  const [otpMobile, setOtpMobile] = useState('');
  const [otpInfo, setOtpInfo] = useState<OtpDispatchInfo | null>(null);
  const [otpCodeInput, setOtpCodeInput] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Image error fallback flags
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [workerImgFailed, setWorkerImgFailed] = useState(false);
  const [employerImgFailed, setEmployerImgFailed] = useState(false);

  useEffect(() => {
    if (mode !== 'otp' || !otpInfo?.expiresAt) {
      setSecondsLeft(0);
      return;
    }
    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((new Date(otpInfo.expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    updateTimer();
    const id = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(id);
  }, [mode, otpInfo]);

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!realName.trim() || !username.trim() || !mobile.trim() || !city.trim() || !password || !confirmPassword) {
      setError(t.validationRequiredFields);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.validationPasswordMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.auth.register({
        realName: realName.trim(),
        username: username.trim().toLowerCase(),
        mobile: mobile.trim(),
        city: city.trim(),
        role,
        password,
        confirmPassword,
        preferredLanguage: language,
      });
      setOtpUsername(res.username);
      setOtpMobile(res.mobile);
      setOtpInfo(res.otp);
      setOtpCodeInput('');
      setMode('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!loginUsername.trim() || !loginPassword) {
      setError(t.validationRequiredFields);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.auth.login({
        username: loginUsername.trim().toLowerCase(),
        password: loginPassword,
      });
      onAuthenticated(res.user);
    } catch (err) {
      const typedErr = err as Error & {
        payload?: { requiresOtp?: boolean; username?: string; mobile?: string; otp?: OtpDispatchInfo };
      };
      if (typedErr.payload?.requiresOtp && typedErr.payload.otp && typedErr.payload.username) {
        setOtpUsername(typedErr.payload.username);
        setOtpMobile(typedErr.payload.mobile || '');
        setOtpInfo(typedErr.payload.otp);
        setOtpCodeInput('');
        setMode('otp');
        setError(null);
      } else {
        setError(typedErr.message || 'Login failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.auth.verifyOtp({
        username: otpUsername,
        code: otpCodeInput.trim(),
      });
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.auth.resendOtp({ username: otpUsername });
      setOtpInfo(res.otp);
      setOtpCodeInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {deletedNotice ? (
        <div
          role="status"
          className="rounded-2xl bg-[#EEF6F0] border border-[#14532D]/25 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm sm:text-base font-semibold text-[#14532D]">{deletedNotice}</p>
          <div className="flex items-center gap-2 shrink-0">
            <SpeakButton text={deletedNotice} language={language} compact />
            {onDismissDeletedNotice ? (
              <button
                type="button"
                onClick={onDismissDeletedNotice}
                className="px-3 py-2 rounded-xl border border-[#14532D]/20 bg-white text-xs font-semibold text-[#14532D] min-h-[40px] cursor-pointer"
              >
                OK
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Hero + Auth 2-Column Balanced Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Hero Column */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl bg-white border border-[#14532D]/12 overflow-hidden">
          <div className="relative h-64 sm:h-80 bg-gradient-to-br from-[#14532D] to-[#2B6E41] overflow-hidden">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_farmland_sunrise_1796048892084.jpg"
                alt="Golden hour sunrise over green Indian farmland"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/85">
                <Tractor className="w-16 h-16" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 text-white">
              <p className="text-sm font-semibold tracking-wide text-[#BBF7D0]">
                {t.brandName} · {t.tagline}
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight mt-1">
                {t.heroTitle}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-base sm:text-lg text-[#2D4233] leading-relaxed">{t.heroSubtitle}</p>
              <div className="flex flex-wrap items-center gap-3">
                <SpeakButton
                  text={`${t.brandName}. ${t.tagline}. ${t.heroTitle} ${t.heroSubtitle}`}
                  language={language}
                  label={t.heroListenGuide}
                />
                <span className="inline-flex items-center gap-2 text-sm font-medium text-[#14532D]">
                  <Mic className="w-4 h-4" />
                  <span>English · हिन्दी · ಕನ್ನಡ</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#14532D]/10">
              <div className="flex items-start gap-3">
                <div className="w-16 h-12 rounded-xl overflow-hidden bg-[#E7F0E9] shrink-0">
                  {!workerImgFailed ? (
                    <img
                      src="/src/assets/images/harvest_team_work_1796048892874.jpg"
                      alt="Agricultural workers harvesting crops"
                      referrerPolicy="no-referrer"
                      onError={() => setWorkerImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#14532D]">
                      <Tractor className="w-5 h-5" />
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#111C14]">{t.workerHighlightTitle}</h2>
                  <p className="text-xs sm:text-sm text-[#4B5E50] mt-0.5 leading-snug">{t.workerHighlightDesc}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-16 h-12 rounded-xl overflow-hidden bg-[#E7F0E9] shrink-0">
                  {!employerImgFailed ? (
                    <img
                      src="/src/assets/images/construction_team_site_1796048893406.jpg"
                      alt="Construction and masonry team"
                      referrerPolicy="no-referrer"
                      onError={() => setEmployerImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#14532D]">
                      <Hammer className="w-5 h-5" />
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#111C14]">{t.employerHighlightTitle}</h2>
                  <p className="text-xs sm:text-sm text-[#4B5E50] mt-0.5 leading-snug">{t.employerHighlightDesc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Authentication Card */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#14532D]/15 p-6 sm:p-8 flex flex-col justify-center">
          {mode !== 'otp' ? (
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2EFE6] rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
                  mode === 'signup' ? 'bg-[#14532D] text-white' : 'text-[#2D4233] hover:bg-white/70'
                }`}
              >
                {t.signUp}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
                  mode === 'login' ? 'bg-[#14532D] text-white' : 'text-[#2D4233] hover:bg-white/70'
                }`}
              >
                {t.login}
              </button>
            </div>
          ) : null}

          {error ? (
            <div role="alert" className="mb-4 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/25 px-4 py-3 text-sm font-medium text-[#991B1B]">
              {error}
            </div>
          ) : null}

          {mode === 'signup' ? (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111C14]">{t.createAccount}</h2>

              <div>
                <span className="block text-sm font-semibold text-[#111C14] mb-1.5">{t.accountType}</span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRole('worker')}
                    className={`p-3 rounded-xl border text-left transition-colors min-h-[56px] cursor-pointer ${
                      role === 'worker'
                        ? 'bg-[#DCFCE7]/70 border-[#14532D] text-[#14532D]'
                        : 'bg-[#FAF8F3] border-[#14532D]/15 text-[#2D4233] hover:bg-white'
                    }`}
                  >
                    <div className="text-sm font-bold">{t.roleWorker}</div>
                    <div className="text-xs opacity-80 mt-0.5">{t.roleWorkerDesc}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('employer')}
                    className={`p-3 rounded-xl border text-left transition-colors min-h-[56px] cursor-pointer ${
                      role === 'employer'
                        ? 'bg-[#DCFCE7]/70 border-[#14532D] text-[#14532D]'
                        : 'bg-[#FAF8F3] border-[#14532D]/15 text-[#2D4233] hover:bg-white'
                    }`}
                  >
                    <div className="text-sm font-bold">{t.roleEmployer}</div>
                    <div className="text-xs opacity-80 mt-0.5">{t.roleEmployerDesc}</div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-realName" className="block text-sm font-semibold text-[#111C14] mb-1">
                    {t.fullName}
                  </label>
                  <input
                    id="reg-realName"
                    type="text"
                    required
                    value={realName}
                    onChange={(e) => setRealName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-username" className="block text-sm font-semibold text-[#111C14] mb-1">
                    {t.username}
                  </label>
                  <input
                    id="reg-username"
                    type="text"
                    required
                    autoCapitalize="none"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t.usernamePlaceholder}
                    className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[44px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-mobile" className="block text-sm font-semibold text-[#111C14] mb-1">
                    {t.mobileNumber}
                  </label>
                  <input
                    id="reg-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder={t.mobilePlaceholder}
                    className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base font-tabular focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-city" className="block text-sm font-semibold text-[#111C14] mb-1">
                    {t.city}
                  </label>
                  <input
                    id="reg-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t.cityPlaceholder}
                    className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[44px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="reg-password" className="block text-sm font-semibold text-[#111C14] mb-1">
                    {t.password}
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-confirm" className="block text-sm font-semibold text-[#111C14] mb-1">
                    {t.confirmPassword}
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[44px]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-50 text-white text-base font-semibold py-3.5 px-5 min-h-[48px] transition-colors cursor-pointer"
              >
                <span>{t.submitSignUp}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : null}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111C14]">{t.welcomeBack}</h2>

              <div>
                <label htmlFor="login-username" className="block text-sm font-semibold text-[#111C14] mb-1">
                  {t.username}
                </label>
                <input
                  id="login-username"
                  type="text"
                  required
                  autoCapitalize="none"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder={t.usernamePlaceholder}
                  className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[44px]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-semibold text-[#111C14] mb-1">
                  {t.password}
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[44px]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-50 text-white text-base font-semibold py-3.5 px-5 min-h-[48px] transition-colors cursor-pointer"
              >
                <span>{t.submitLogin}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : null}

          {mode === 'otp' && otpInfo ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center gap-2 text-[#14532D]">
                <ShieldCheck className="w-6 h-6" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111C14]">{t.otpTitle}</h2>
              </div>

              <div className="rounded-2xl bg-[#EEF6F0] border border-[#14532D]/20 p-4 space-y-2">
                <p className="text-xs sm:text-sm font-medium text-[#14532D] leading-relaxed">{t.otpDemoBanner}</p>
                {otpInfo.demoCode ? (
                  <div className="pt-1 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2D4233]">{t.otpCodeDisplayLabel}:</span>
                    <span className="font-tabular text-xl font-bold tracking-widest text-[#14532D] bg-white px-3 py-1 rounded-lg border border-[#14532D]/20">
                      {otpInfo.demoCode}
                    </span>
                  </div>
                ) : null}
                <div className="text-xs text-[#3F5345] flex items-center justify-between pt-1">
                  <span>@{otpUsername} · {otpMobile}</span>
                  <span className="font-tabular">
                    {t.otpExpiresIn}: {formatCountdown(secondsLeft)}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="otp-code" className="block text-sm font-semibold text-[#111C14] mb-1">
                  {t.otpInputLabel}
                </label>
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCodeInput}
                  onChange={(e) => setOtpCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder={t.otpInputPlaceholder}
                  className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-4 py-3 text-xl font-tabular tracking-widest text-center focus:outline-none focus:border-[#14532D] focus:bg-white min-h-[48px]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || otpCodeInput.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-50 text-white text-base font-semibold py-3.5 px-5 min-h-[48px] transition-colors cursor-pointer"
              >
                <span>{t.otpVerifyButton}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline min-h-[40px] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.otpResendButton}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className="text-sm font-medium text-[#4B5E50] hover:text-[#111C14] min-h-[40px] cursor-pointer"
                >
                  {t.otpBackToLogin}
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </section>
    </main>
  );
}
