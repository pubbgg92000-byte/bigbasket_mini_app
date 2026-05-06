type Haptic = { impactOccurred: (style: 'light' | 'medium' | 'heavy') => void };
type TelegramUser = { id: number; first_name?: string; username?: string };
type TelegramWebApp = {
  initData: string;
  initDataUnsafe?: { user?: TelegramUser };
  ready: () => void;
  expand: () => void;
  HapticFeedback?: Haptic;
  themeParams?: Record<string, string>;
};

declare global { interface Window { Telegram?: { WebApp?: TelegramWebApp } } }

export function useTelegram() {
  const webApp = window.Telegram?.WebApp;
  if (webApp?.themeParams) {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(webApp.themeParams)) {
      if (value) root.style.setProperty('--tg-theme-' + key.replace(/_/g, '-'), value);
    }
  }
  return {
    webApp,
    initData: webApp?.initData ?? '',
    ready: () => webApp?.ready(),
    expand: () => webApp?.expand(),
    haptic: (style: 'light' | 'medium' | 'heavy' = 'light') => webApp?.HapticFeedback?.impactOccurred(style)
  };
}
