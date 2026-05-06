import type { Config } from 'tailwindcss';

export default { content: ['./index.html', './src/**/*.{ts,tsx}'], theme: { extend: { colors: { tg: 'var(--tg-theme-bg-color, #ffffff)', text: 'var(--tg-theme-text-color, #111827)', hint: 'var(--tg-theme-hint-color, #6b7280)', button: 'var(--tg-theme-button-color, #16a34a)', buttonText: 'var(--tg-theme-button-text-color, #ffffff)' } } }, plugins: [] } satisfies Config;
