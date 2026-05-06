import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ReactNode; variant?: 'primary' | 'ghost' | 'danger' | 'secondary' };

export function Button({ className, icon, variant = 'primary', children, ...props }: Props) {
  return <button className={cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-60', variant === 'primary' && 'bg-button text-buttonText', variant === 'secondary' && 'bg-emerald-50 text-emerald-700', variant === 'ghost' && 'bg-transparent text-text', variant === 'danger' && 'bg-red-600 text-white', className)} {...props}>{icon}{children}</button>;
}

