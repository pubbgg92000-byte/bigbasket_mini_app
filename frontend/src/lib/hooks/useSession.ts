import { useCallback, useEffect, useState } from 'react';
import { devLogin, refreshSession } from '../api';
import { useTelegram } from './useTelegram';

const storageKey = 'bb-mini-token';

function readInitialToken(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('token') ?? window.localStorage.getItem(storageKey) ?? '';
}

export function useSession() {
  const { webApp } = useTelegram();
  const [token, setToken] = useState(readInitialToken);
  const [loading, setLoading] = useState(Boolean(readInitialToken()));
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) window.localStorage.setItem(storageKey, token);
  }, [token]);

  useEffect(() => {
    const current = readInitialToken();
    if (!current) return;
    let cancelled = false;
    setLoading(true);
    refreshSession(current)
      .then((session) => {
        if (!cancelled) setToken(session.token);
      })
      .catch(() => {
        if (!cancelled) {
          window.localStorage.removeItem(storageKey);
          setToken('');
          setError('Session expired. Please login again.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const telegramUserId = webApp?.initDataUnsafe?.user?.id ? String(webApp.initDataUnsafe.user.id) : 'dev-user';
      const session = await devLogin(telegramUserId);
      setToken(session.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }, [webApp]);

  const logout = useCallback(() => {
    window.localStorage.removeItem(storageKey);
    setToken('');
  }, []);

  return { token, loading, error, login, logout };
}
