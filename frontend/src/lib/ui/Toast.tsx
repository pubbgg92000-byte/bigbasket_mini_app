type Props = { message?: string; tone?: 'info' | 'error' | 'success' };

export function Toast({ message, tone = 'info' }: Props) {
  if (!message) return null;
  const color = tone === 'error' ? 'bg-red-600' : tone === 'success' ? 'bg-emerald-600' : 'bg-zinc-900';
  return <div className={'fixed bottom-4 left-4 right-4 rounded-md px-4 py-3 text-sm text-white shadow-lg ' + color}>{message}</div>;
}
