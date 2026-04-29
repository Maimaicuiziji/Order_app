import Taro from '@tarojs/taro';
import { create } from 'zustand';

export interface CartItem {
  /** 同一商品不同规格视作不同 line，由 productId + spec 哈希决定 */
  lineId: string;
  productId: string;
  name: string;
  image?: string;
  unitPrice: number;        // 已包含 spec priceDelta（分）
  basePrice: number;        // 商品原价（分）
  quantity: number;
  spec: Record<string, string[]>;
}

interface CartState {
  items: CartItem[];
  hydrated: boolean;
  hydrate: () => void;
  add: (item: Omit<CartItem, 'lineId'>) => void;
  setQuantity: (lineId: string, q: number) => void;
  remove: (lineId: string) => void;
  clear: () => void;
}

const STORAGE_KEY = 'cart_items';

function persist(items: CartItem[]) {
  try {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

function specKey(spec: Record<string, string[]>): string {
  const keys = Object.keys(spec).sort();
  return keys
    .map((k) => `${k}:${[...spec[k]].sort().join(',')}`)
    .join('|');
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  hydrated: false,

  hydrate: () => {
    try {
      const raw = Taro.getStorageSync(STORAGE_KEY);
      const items = raw ? (JSON.parse(raw) as CartItem[]) : [];
      set({ items, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },

  add: (input) => {
    const lineId = `${input.productId}#${specKey(input.spec)}`;
    const items = [...get().items];
    const idx = items.findIndex((i) => i.lineId === lineId);
    if (idx >= 0) {
      items[idx] = { ...items[idx], quantity: items[idx].quantity + input.quantity };
    } else {
      items.push({ ...input, lineId });
    }
    set({ items });
    persist(items);
    Taro.showToast({ title: '已加入购物车', icon: 'success', duration: 800 });
  },

  setQuantity: (lineId, q) => {
    let items = get().items.map((i) =>
      i.lineId === lineId ? { ...i, quantity: q } : i,
    );
    items = items.filter((i) => i.quantity > 0);
    set({ items });
    persist(items);
  },

  remove: (lineId) => {
    const items = get().items.filter((i) => i.lineId !== lineId);
    set({ items });
    persist(items);
  },

  clear: () => {
    set({ items: [] });
    persist([]);
  },
}));

export function cartTotal(items: CartItem[]) {
  return items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
}
export function cartCount(items: CartItem[]) {
  return items.reduce((s, i) => s + i.quantity, 0);
}
