import type { CartItem } from '../lib/api';
import { formatMoney } from '../lib/utils/format';
import { Button, Card } from '../lib/ui';

type Props = { items: CartItem[]; onCheckout: () => void; busy?: boolean; orderId?: string };

export function Checkout({ items, onCheckout, busy, orderId }: Props) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <Card>
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold">Checkout</h2>
        <p className="mt-1 text-sm text-hint">{items.length ? formatMoney(total) : 'Add items to continue'}</p>
      </div>
      <Button className="w-auto" disabled={!items.length || busy} onClick={onCheckout}>Place order</Button>
    </div>
    {orderId ? <p className="mt-3 text-sm font-medium text-emerald-700">Order {orderId} confirmed.</p> : null}
  </Card>;
}

