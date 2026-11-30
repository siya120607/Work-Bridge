import { useCallback, useEffect, useState } from 'react';
import type { NotificationItem, SupportedLanguage, User } from './types';
import { api, setUnauthorizedHandler } from './services/api';
import { TopNav } from './components/TopNav';
import type { ActiveTab } from './components/TopNav';
import { AuthLanding } from './components/AuthLanding';
import { WorkerDashboard } from './components/WorkerDashboard';
import { EmployerDashboard } from './components/EmployerDashboard';
import { stopSpeaking } from './services/speech';

const LANG_PREF_KEY = 'workbridge_ui_language';

function getInitialLanguage(): SupportedLanguage {
  try {
    const saved = window.localStorage.getItem(LANG_PREF_KEY);
    if (saved === 'en' || saved === 'hi' || saved === 'kn') {
      return saved;
    }
  } catch {
    // Ignore storage unavailability
  }
  return 'en';
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [language, setLanguage] = useState<SupportedLanguage>(getInitialLanguage);
  const [activeTab, setActiveTab] = useState<ActiveTab>('primary');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [deletedNotice, setDeletedNotice] = useState<string | null>(null);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await api.notifications.list();
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
      // Ignore notification fetch failure if logged out
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      stopSpeaking();
      setUser(null);
      setNotifications([]);
      setUnreadCount(0);
      setActiveTab('primary');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.auth.me();
        if (!active) return;
        setUser(res.user);
        setLanguage(res.user.preferredLanguage);
        await refreshNotifications();
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    })();

    return () => {
      active = false;
      stopSpeaking();
    };
  }, [refreshNotifications]);

  // Poll notifications gently every 20s while signed in
  useEffect(() => {
    if (!user) return;
    const interval = window.setInterval(() => {
      refreshNotifications();
    }, 20000);
    return () => window.clearInterval(interval);
  }, [user, refreshNotifications]);

  const handleLanguageChange = async (nextLang: SupportedLanguage) => {
    stopSpeaking();
    setLanguage(nextLang);
    try {
      window.localStorage.setItem(LANG_PREF_KEY, nextLang);
    } catch {
      // Ignore storage unavailability
    }
    if (user) {
      try {
        const res = await api.auth.setLanguage(nextLang);
        setUser(res.user);
      } catch {
        // Keep local language active even if network fails
      }
    }
  };

  const handleAuthenticated = async (signedInUser: User) => {
    setDeletedNotice(null);
    setUser(signedInUser);
    setLanguage(signedInUser.preferredLanguage || language);
    setActiveTab('primary');
    await refreshNotifications();
  };

  const handleLogout = async () => {
    stopSpeaking();
    try {
      await api.auth.logout();
    } finally {
      setUser(null);
      setNotifications([]);
      setUnreadCount(0);
      setActiveTab('primary');
    }
  };

  const handleAccountDeleted = (confirmationMessage: string) => {
    stopSpeaking();
    try {
      window.localStorage.removeItem(LANG_PREF_KEY);
      window.sessionStorage.clear();
    } catch {
      // Ignore storage unavailability
    }
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
    setActiveTab('primary');
    setDeletedNotice(confirmationMessage);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="font-display text-2xl font-bold text-[#14532D]">WorkBridge</div>
          <div className="w-8 h-8 border-3 border-[#14532D]/20 border-t-[#14532D] rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#111C14]">
      <TopNav
        user={user}
        language={language}
        onLanguageChange={handleLanguageChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        unreadCount={unreadCount}
        onLogout={handleLogout}
      />

      {!user ? (
        <AuthLanding
          language={language}
          deletedNotice={deletedNotice}
          onDismissDeletedNotice={() => setDeletedNotice(null)}
          onAuthenticated={handleAuthenticated}
        />
      ) : user.role === 'worker' ? (
        <WorkerDashboard
          user={user}
          language={language}
          activeTab={activeTab}
          notifications={notifications}
          onRefreshNotifications={refreshNotifications}
          onAccountDeleted={handleAccountDeleted}
        />
      ) : (
        <EmployerDashboard
          user={user}
          language={language}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          notifications={notifications}
          onRefreshNotifications={refreshNotifications}
          onAccountDeleted={handleAccountDeleted}
        />
      )}
    </div>
  );
}
