const API_URL = import.meta.env.VITE_BACKEND_URL ?? import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export type Product = { id: string; name: string; price: number; unit: string; category: string; inStock: boolean; imageUrl?: string };
export type CartItem = Product & { quantity: number };
export type CartResponse = { items: CartItem[] };
export type AuthResponse = { token: string; sessionId: string; createdAt: string };
export type OrderResponse = { id: string; total: number; status: 'confirmed'; createdAt: string; items: CartItem[] };

type ApiOptions = RequestInit & { token?: string };

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (options.token) headers.set('Authorization', 'Bearer ' + options.token);
  const res = await fetch(API_URL + path, { ...options, headers });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message ?? 'Request failed');
  return data as T;
}

export async function devLogin(telegramUserId: string): Promise<AuthResponse> {
  const phone = '+919876543210';
  await api('/auth/phone', { method: 'POST', body: JSON.stringify({ phone }) });
  return api('/auth/otp', { method: 'POST', body: JSON.stringify({ phone, otp: '123456', telegramUserId }) });
}

export function refreshSession(token: string): Promise<AuthResponse> {
  return api('/auth/refresh', { method: 'POST', token, body: JSON.stringify({}) });
}

export const proxyApi = {
  products: (token: string, q = '') => api<Product[]>('/proxy/products?q=' + encodeURIComponent(q), { token }),
  product: (token: string, id: string) => api<Product>('/proxy/products/' + encodeURIComponent(id), { token }),
  cart: (token: string) => api<CartResponse>('/proxy/cart', { token }),
  addCartItem: (token: string, productId: string, quantity = 1) => api<CartResponse>('/proxy/cart/add', { method: 'POST', token, body: JSON.stringify({ productId, quantity }) }),
  updateCartItem: (token: string, productId: string, quantity: number) => api<CartResponse>('/proxy/cart/items/' + encodeURIComponent(productId), { method: 'PATCH', token, body: JSON.stringify({ quantity }) }),
  removeCartItem: (token: string, productId: string) => api<CartResponse>('/proxy/cart/items/' + encodeURIComponent(productId), { method: 'DELETE', token }),
  checkout: (token: string) => api<OrderResponse>('/proxy/checkout', { method: 'POST', token, body: JSON.stringify({}) })
};
