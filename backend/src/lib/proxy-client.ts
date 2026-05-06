import axios from 'axios';
import { z } from 'zod';
import { store } from './store';
import type { ProxyRequest } from './types';

function assertAllowedPath(path: string): void {
  if (!path.startsWith('/')) throw new Error('Invalid proxy path');
}

const addCartSchema = z.object({ productId: z.string().min(1), quantity: z.number().int().positive().default(1) });
const updateCartSchema = z.object({ quantity: z.number().int().min(0) });

export async function proxyRequest(req: ProxyRequest): Promise<unknown> {
  assertAllowedPath(req.path);

  if (process.env.AUTHORIZED_API_BASE_URL) {
    const response = await axios.request({
      baseURL: process.env.AUTHORIZED_API_BASE_URL,
      url: req.path,
      method: req.method,
      params: req.query,
      data: req.body,
      timeout: 8000,
      headers: { 'user-agent': req.session.deviceProfile.userAgent }
    });
    return response.data;
  }

  if (req.method === 'GET' && req.path === '/products') {
    return store.listProducts(String(req.query?.q ?? ''));
  }
  if (req.method === 'GET' && req.path.startsWith('/products/')) {
    const id = req.path.split('/').pop() ?? '';
    return store.getProduct(id);
  }
  if ((req.path === '/cart' || req.path === '/cart/items') && req.method === 'GET') {
    return { items: store.getCart(req.session.id) };
  }
  if ((req.path === '/cart/add' || req.path === '/cart/items') && req.method === 'POST') {
    const body = addCartSchema.parse(req.body);
    return { items: store.addCartItem(req.session.id, body.productId, body.quantity) };
  }
  if (req.path.startsWith('/cart/items/') && (req.method === 'PATCH' || req.method === 'PUT')) {
    const id = req.path.split('/').pop() ?? '';
    const body = updateCartSchema.parse(req.body);
    return { items: store.updateCartItem(req.session.id, id, body.quantity) };
  }
  if (req.path.startsWith('/cart/items/') && req.method === 'DELETE') {
    const id = req.path.split('/').pop() ?? '';
    return { items: store.removeCartItem(req.session.id, id) };
  }
  if (req.path === '/checkout' && req.method === 'POST') {
    return store.checkout(req.session.id);
  }
  if (req.path === '/orders' && req.method === 'GET') {
    return { orders: store.getOrders(req.session.id) };
  }

  throw new Error('Proxy route not implemented');
}
