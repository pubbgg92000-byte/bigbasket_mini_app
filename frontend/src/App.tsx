import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from './lib/api';
import { proxyApi } from './lib/api';
import { useSession } from './lib/hooks/useSession';
import { useTelegram } from './lib/hooks/useTelegram';
import { Loader, Toast } from './lib/ui';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Home } from './pages/Home';
import { LoginStatus } from './pages/LoginStatus';
import { SearchPage } from './pages/Search';

export function App() {
  const tg = useTelegram();
  const session = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [orderId, setOrderId] = useState('');

  useEffect(() => { tg.ready(); tg.expand(); }, []);

  const loadData = useCallback(async () => {
    if (!session.token) return;
    setBusy(true);
    try {
      const [nextProducts, nextCart] = await Promise.all([proxyApi.products(session.token), proxyApi.cart(session.token)]);
      setProducts(nextProducts);
      setCart(nextCart.items);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to load data');
    } finally {
      setBusy(false);
    }
  }, [session.token]);

  useEffect(() => { void loadData(); }, [loadData]);

  const searchResults = useMemo(() => {
    const q = query.toLowerCase();
    return products.filter((product) => product.name.toLowerCase().includes(q));
  }, [products, query]);

  async function addItem(id: string) {
    if (!session.token) return;
    setBusy(true);
    try {
      const next = await proxyApi.addCartItem(session.token, id, 1);
      setCart(next.items);
      tg.haptic('light');
      setToast('Added to cart');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to add item');
    } finally {
      setBusy(false);
    }
  }

  async function updateQty(id: string, quantity: number) {
    if (!session.token) return;
    setBusy(true);
    try {
      const next = await proxyApi.updateCartItem(session.token, id, quantity);
      setCart(next.items);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to update cart');
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(id: string) {
    if (!session.token) return;
    setBusy(true);
    try {
      const next = await proxyApi.removeCartItem(session.token, id);
      setCart(next.items);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to remove item');
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    if (!session.token) return;
    setBusy(true);
    try {
      const order = await proxyApi.checkout(session.token);
      setOrderId(order.id);
      setCart([]);
      tg.haptic('medium');
      setToast('Order placed');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to checkout');
    } finally {
      setBusy(false);
    }
  }

  if (session.loading && !products.length) return <main className="mx-auto min-h-screen max-w-md p-4"><Loader /></main>;
  if (!session.token) return <main className="mx-auto min-h-screen max-w-md p-4"><LoginStatus loading={session.loading} error={session.error} onLogin={session.login} /></main>;

  return <main className="mx-auto min-h-screen max-w-md space-y-5 p-4 pb-8">
    {busy && !products.length ? <Loader /> : null}
    <Home products={products} onAdd={addItem} busy={busy} />
    <SearchPage query={query} products={searchResults} onQuery={setQuery} onAdd={addItem} busy={busy} />
    <Cart items={cart} onQty={updateQty} onRemove={removeItem} busy={busy} />
    <Checkout items={cart} onCheckout={checkout} busy={busy} orderId={orderId} />
    <Toast message={toast} tone={toast.includes('Unable') ? 'error' : 'success'} />
  </main>;
}
