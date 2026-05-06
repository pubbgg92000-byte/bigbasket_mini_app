export type DeviceProfile = {
  deviceId: string;
  advertisingId: string;
  model: string;
  osVersion: string;
  userAgent: string;
  timestamp: number;
};

export type Session = {
  id: string;
  telegramUserId: string;
  phone: string;
  token: string;
  deviceProfile: DeviceProfile;
  createdAt: string;
};

export type ProxyMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type ProxyRequest = {
  session: Session;
  method: ProxyMethod;
  path: string;
  query?: Record<string, string | undefined>;
  body?: unknown;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  unit: string;
  category: string;
  inStock: boolean;
  imageUrl?: string;
};

export type CartItem = Product & { quantity: number };

export type Order = {
  id: string;
  sessionId: string;
  items: CartItem[];
  total: number;
  status: 'confirmed';
  createdAt: string;
};
