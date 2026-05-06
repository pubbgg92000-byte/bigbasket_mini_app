import { randomUUID } from 'node:crypto';
import Database from 'better-sqlite3';
import type { CartItem, Order, Product } from './types';

const dbPath = process.env.SESSION_DB_PATH ?? './sessions.db';
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS cart_items (
    session_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (session_id, product_id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    items TEXT NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

export const catalog: Product[] = [
  { id: 'milk-1', name: 'Organic Milk', price: 72, unit: '1 L', category: 'Dairy', inStock: true },
  { id: 'banana-1', name: 'Robusta Banana', price: 48, unit: '1 kg', category: 'Fruits', inStock: true },
  { id: 'rice-1', name: 'Sona Masoori Rice', price: 690, unit: '5 kg', category: 'Staples', inStock: true },
  { id: 'tomato-1', name: 'Tomato Local', price: 32, unit: '500 g', category: 'Vegetables', inStock: true },
  { id: 'bread-1', name: 'Whole Wheat Bread', price: 55, unit: '400 g', category: 'Bakery', inStock: true },
  { id: 'eggs-1', name: 'Farm Eggs', price: 96, unit: '12 pcs', category: 'Dairy', inStock: true }
];

type CartRow = { product_id: string; quantity: number };
type OrderRow = { id: string; session_id: string; items: string; total: number; status: 'confirmed'; created_at: string };

function productById(id: string): Product | undefined {
  return catalog.find((product) => product.id === id);
}

export const store = {
  listProducts(query = ''): Product[] {
    const q = query.trim().toLowerCase();
    return catalog.filter((product) => !q || product.name.toLowerCase().includes(q) || product.category.toLowerCase().includes(q));
  },

  getProduct(id: string): Product | null {
    return productById(id) ?? null;
  },

  getCart(sessionId: string): CartItem[] {
    const rows = db.prepare('SELECT product_id, quantity FROM cart_items WHERE session_id = ? ORDER BY updated_at DESC').all(sessionId) as CartRow[];
    return rows.flatMap((row) => {
      const product = productById(row.product_id);
      return product ? [{ ...product, quantity: row.quantity }] : [];
    });
  },

  addCartItem(sessionId: string, productId: string, quantity: number): CartItem[] {
    const product = productById(productId);
    if (!product || !product.inStock) throw new Error('Product unavailable');
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO cart_items (session_id, product_id, quantity, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(session_id, product_id)
      DO UPDATE SET quantity = quantity + excluded.quantity, updated_at = excluded.updated_at
    `).run(sessionId, productId, Math.max(1, quantity), now);
    return this.getCart(sessionId);
  },

  updateCartItem(sessionId: string, productId: string, quantity: number): CartItem[] {
    if (quantity <= 0) return this.removeCartItem(sessionId, productId);
    const result = db.prepare('UPDATE cart_items SET quantity = ?, updated_at = ? WHERE session_id = ? AND product_id = ?')
      .run(quantity, new Date().toISOString(), sessionId, productId);
    if (result.changes === 0) throw new Error('Cart item not found');
    return this.getCart(sessionId);
  },

  removeCartItem(sessionId: string, productId: string): CartItem[] {
    db.prepare('DELETE FROM cart_items WHERE session_id = ? AND product_id = ?').run(sessionId, productId);
    return this.getCart(sessionId);
  },

  checkout(sessionId: string): Order {
    const items = this.getCart(sessionId);
    if (items.length === 0) throw new Error('Cart is empty');
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order: Order = {
      id: 'ord-' + randomUUID().slice(0, 8),
      sessionId,
      items,
      total,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };
    const tx = db.transaction(() => {
      db.prepare('INSERT INTO orders (id, session_id, items, total, status, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(order.id, sessionId, JSON.stringify(items), total, order.status, order.createdAt);
      db.prepare('DELETE FROM cart_items WHERE session_id = ?').run(sessionId);
    });
    tx();
    return order;
  },

  getOrders(sessionId: string): Order[] {
    const rows = db.prepare('SELECT * FROM orders WHERE session_id = ? ORDER BY created_at DESC').all(sessionId) as OrderRow[];
    return rows.map((row) => ({
      id: row.id,
      sessionId: row.session_id,
      items: JSON.parse(row.items) as CartItem[],
      total: row.total,
      status: row.status,
      createdAt: row.created_at
    }));
  }
};
