import { Plus } from 'lucide-react';
import type { Product } from '../api';
import { formatMoney } from '../utils/format';
import { Button } from './Button';
import { Card } from './Card';

type Props = { product: Product; onAdd: (id: string) => void; busy?: boolean };

export function ProductCard({ product, onAdd, busy }: Props) {
  return <Card className="flex items-center justify-between gap-3 border-emerald-100">
    <div className="min-w-0">
      <span className="inline-flex rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">{product.category}</span>
      <h3 className="mt-2 text-sm font-semibold">{product.name}</h3>
      <p className="mt-1 text-xs text-hint">{product.unit} · {product.inStock ? 'In stock' : 'Unavailable'}</p>
      <p className="mt-2 text-base font-bold">{formatMoney(product.price)}</p>
    </div>
    <Button aria-label={'Add ' + product.name} className="min-h-10 shrink-0 px-3" icon={<Plus size={16} />} onClick={() => onAdd(product.id)} disabled={busy || !product.inStock}>Add</Button>
  </Card>;
}
