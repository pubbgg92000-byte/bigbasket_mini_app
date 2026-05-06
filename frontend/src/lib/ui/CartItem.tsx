import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem as CartItemType } from '../api';
import { formatMoney } from '../utils/format';
import { Button } from './Button';
import { Card } from './Card';

type Props = { item: CartItemType; onQty: (id: string, quantity: number) => void; onRemove: (id: string) => void; busy?: boolean };

export function CartItem({ item, onQty, onRemove, busy }: Props) {
  return <Card className="space-y-3 border-emerald-100">
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold">{item.name}</h3>
        <p className="mt-1 text-xs text-hint">{item.unit}</p>
      </div>
      <p className="text-base font-bold">{formatMoney(item.price * item.quantity)}</p>
    </div>
    <div className="flex items-center gap-2">
      <Button variant="secondary" className="min-h-9 px-3" icon={<Minus size={15} />} disabled={busy} onClick={() => onQty(item.id, item.quantity - 1)} aria-label="Decrease quantity" />
      <span className="min-w-9 rounded-md border border-emerald-100 py-2 text-center text-sm font-semibold">{item.quantity}</span>
      <Button variant="secondary" className="min-h-9 px-3" icon={<Plus size={15} />} disabled={busy} onClick={() => onQty(item.id, item.quantity + 1)} aria-label="Increase quantity" />
      <Button variant="ghost" className="ml-auto min-h-9 px-2 text-red-600" icon={<Trash2 size={16} />} disabled={busy} onClick={() => onRemove(item.id)} aria-label="Remove item" />
    </div>
  </Card>;
}
