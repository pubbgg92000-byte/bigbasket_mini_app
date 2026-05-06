import { useCallback, useEffect, useState } from 'react';
import { mockLogin } from '../api';
import { useTelegram } from './useTelegram';

const storageKey = 'bb-mini-token';

function readInitialToken(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('token') ?? window.localStorage.getItem(storageKey) ?? '';
}

export function useSession() {
  const { webApp } = useTelegram();
  const [token, setToken] = useState(readInitialToken);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) window.localStorage.setItem(storageKey, token);
  }, [token]);

  const login = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const telegramUserId = webApp?.initDataUnsafe?.user?.id ? String(webApp.initDataUnsafe.user.id) : 'dev-user';
      const session = await mockLogin(telegramUserId);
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

