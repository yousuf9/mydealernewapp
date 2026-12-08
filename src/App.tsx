import { useEffect, useState } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { PortalShell } from './components/PortalShell';
import type { DealerRecord, PortalInfo, PortalMeta } from './types/dealer';

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('adani_jh_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [portalInfo, setPortalInfo] = useState<PortalInfo | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [dealer, setDealer] = useState<DealerRecord | null>(null);
  const [meta, setMeta] = useState<PortalMeta | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('adani_jh_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/portal-info')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PortalInfo | null) => {
        if (!cancelled && data) {
          setPortalInfo(data);
        }
      })
      .catch(() => {
        // Login screen renders gracefully even if info endpoint is still booting
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function handleAuthenticated(token: string, rec: DealerRecord, portalMeta: PortalMeta) {
    setSessionToken(token);
    setDealer(rec);
    setMeta(portalMeta);
  }

  async function handleLogout() {
    const token = sessionToken;
    setSessionToken(null);
    setDealer(null);
    setMeta(null);

    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore network errors on logout
      }
    }
  }

  if (!dealer || !meta || !sessionToken) {
    return (
      <LoginScreen
        theme={theme}
        onToggleTheme={toggleTheme}
        portalInfo={portalInfo}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <PortalShell
      dealer={dealer}
      meta={meta}
      theme={theme}
      onToggleTheme={toggleTheme}
      onLogout={handleLogout}
    />
  );
}
