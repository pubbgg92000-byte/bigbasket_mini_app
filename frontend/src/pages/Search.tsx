import type { Product } from '../lib/api';
import { Card, Input, ProductCard } from '../lib/ui';

type Props = { query: string; products: Product[]; onQuery: (value: string) => void; onAdd: (id: string) => void; busy?: boolean };

export function SearchPage({ query, products, onQuery, onAdd, busy }: Props) {
  return <section className="space-y-3">
    <Input aria-label="Search groceries" placeholder="Search groceries" value={query} onChange={(event) => onQuery(event.target.value)} />
    {query ? <div className="space-y-3">
      {products.length ? products.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} busy={busy} />) : <Card><p className="text-sm text-hint">No products found.</p></Card>}
    </div> : null}
  </section>;
}

