import type { ReactNode } from 'react';
import { Button } from './Button';

type Props = { open: boolean; title: string; children: ReactNode; onClose: () => void };

export function Modal({ open, title, children, onClose }: Props) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"><div className="w-full max-w-sm rounded-lg bg-white p-4"><div className="mb-3 flex items-center justify-between"><h2 className="text-base font-semibold">{title}</h2><Button variant="ghost" onClick={onClose}>Close</Button></div>{children}</div></div>;
}
