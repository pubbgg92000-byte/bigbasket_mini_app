import type { CartItem as CartItemType } from '../lib/api';
import { formatMoney } from '../lib/utils/format';
import { Card, CartItem } from '../lib/ui';

type Props = { items: CartItemType[]; onQty: (id: string, quantity: number) => void; onRemove: (id: string) => void; busy?: boolean };

export function Cart({ items, onQty, onRemove, busy }: Props) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <section className="space-y-3">
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold">Cart</h2>
      <span className="text-sm font-semibold">{formatMoney(total)}</span>
    </div>
    {items.length ? items.map((item) => <CartItem key={item.id} item={item} onQty={onQty} onRemove={onRemove} busy={busy} />) : <Card><p className="text-sm text-hint">Your cart is empty.</p></Card>}
  </section>;
}

