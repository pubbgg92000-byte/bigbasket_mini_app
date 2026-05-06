import axios from 'axios';
import type { CartItem, Product, ProxyRequest } from './types';

const catalog: Product[] = [
  { id: 'milk-1', name: 'Organic Milk', price: 72, unit: '1 L' },
  { id: 'banana-1', name: 'Robusta Banana', price: 48, unit: '1 kg' },
  { id: 'rice-1', name: 'Sona Masoori Rice', price: 690, unit: '5 kg' },
  { id: 'tomato-1', name: 'Tomato Local', price: 32, unit: '500 g' }
];

const carts = new Map<string, CartItem[]>();

function getCart(sessionId: string): CartItem[] {
  const cart = carts.get(sessionId) ?? [];
  carts.set(sessionId, cart);
  return cart;
}

function assertAllowedPath(path: string): void {
  if (!path.startsWith('/mock/')) throw new Error('Only mock or authorized adapter paths are enabled');
}

export async function proxyRequest(req: ProxyRequest): Promise<unknown> {
  assertAllowedPath(req.path);

  if (process.env.AUTHORIZED_API_BASE_URL) {
    const response = await axios.request({
      baseURL: process.env.AUTHORIZED_API_BASE_URL,
      url: req.path.replace(/^\/mock/, ''),
      method: req.method,
      params: req.query,
      data: req.body,
      timeout: 8000,
      headers: { 'user-agent': req.session.deviceProfile.userAgent }
    });
    return response.data;
  }

  const cart = getCart(req.session.id);
  if (req.method === 'GET' && req.path === '/mock/products') {
    const q = String(req.query?.q ?? '').toLowerCase();
    return catalog.filter((item) => item.name.toLowerCase().includes(q));
  }
  if (req.method === 'GET' && req.path.startsWith('/mock/products/')) {
    const id = req.path.split('/').pop() ?? '';
    return catalog.find((item) => item.id === id) ?? null;
  }
  if (req.path === '/mock/cart' && req.method === 'GET') return { items: cart };
  if (req.path === '/mock/cart/items' && req.method === 'POST') {
    const body = req.body as { productId?: string; quantity?: number };
    const product = catalog.find((item) => item.id === body.productId);
    if (!product) throw new Error('Product not found');
    const existing = cart.find((item) => item.id === product.id);
    if (existing) existing.quantity += body.quantity ?? 1;
    else cart.push({ ...product, quantity: body.quantity ?? 1 });
    return { items: cart };
  }
  if (req.path.startsWith('/mock/cart/items/') && req.method === 'PATCH') {
    const id = req.path.split('/').pop() ?? '';
    const body = req.body as { quantity?: number };
    const item = cart.find((entry) => entry.id === id);
    if (!item) throw new Error('Cart item not found');
    item.quantity = Math.max(1, body.quantity ?? item.quantity);
    return { items: cart };
  }
  if (req.path.startsWith('/mock/cart/items/') && req.method === 'DELETE') {
    const id = req.path.split('/').pop() ?? '';
    carts.set(req.session.id, cart.filter((item) => item.id !== id));
    return { items: carts.get(req.session.id) ?? [] };
  }
  if (req.path === '/mock/checkout' && req.method === 'POST') {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    carts.set(req.session.id, []);
    return { orderId: 'mock-' + Date.now(), total, status: 'confirmed' };
  }

  throw new Error('Mock route not implemented');
}

