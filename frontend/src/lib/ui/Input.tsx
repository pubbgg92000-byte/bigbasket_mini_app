import type { InputHTMLAttributes } from 'react';
import { cn } from '../utils/cn';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn('min-h-11 w-full rounded-md border border-black/15 bg-white px-3 text-sm outline-none focus:border-button', className)} {...props} />;
}
