import type { Product } from '../lib/api';
import { ProductCard } from '../lib/ui';

type Props = { products: Product[]; onAdd: (id: string) => void; busy?: boolean };

export function Home({ products, onAdd, busy }: Props) {
  return <section className="space-y-3">
    <div>
      <h1 className="text-xl font-semibold">Fresh picks</h1>
      <p className="mt-1 text-sm text-hint">Browse the mock catalog through the backend proxy.</p>
    </div>
    <div className="space-y-3">
      {products.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} busy={busy} />)}
    </div>
  </section>;
}

