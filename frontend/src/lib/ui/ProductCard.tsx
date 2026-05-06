import { Plus } from 'lucide-react';
import type { Product } from '../api';
import { formatMoney } from '../utils/format';
import { Button } from './Button';
import { Card } from './Card';

type Props = { product: Product; onAdd: (id: string) => void; busy?: boolean };

export function ProductCard({ product, onAdd, busy }: Props) {
  return <Card className="flex items-center justify-between gap-3">
    <div>
      <h3 className="text-sm font-semibold">{product.name}</h3>
      <p className="mt-1 text-xs text-hint">{product.unit}</p>
      <p className="mt-2 text-sm font-semibold">{formatMoney(product.price)}</p>
    </div>
    <Button aria-label={'Add ' + product.name} className="min-h-10 px-3" icon={<Plus size={16} />} onClick={() => onAdd(product.id)} disabled={busy}>Add</Button>
  </Card>;
}

