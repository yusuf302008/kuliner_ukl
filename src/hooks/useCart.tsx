'use client';
import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { CartItem, Menu } from '@/types';

interface CartContextType {
  items: CartItem[];
  addItem: (menu: Menu) => void;
  removeItem: (menuId: number) => void;
  updateQty: (menuId: number, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback((menu: Menu) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.menu.id === menu.id);
      if (existing) {
        return prev.map((i) =>
          i.menu.id === menu.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { menu, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((menuId: number) => {
    setItems((prev) => prev.filter((i) => i.menu.id !== menuId));
  }, []);

  const updateQty = useCallback((menuId: number, qty: number) => {
    if (qty <= 0) {
      removeItem(menuId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.menu.id === menuId ? { ...i, quantity: qty } : i))
    );
  }, [removeItem]);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = items.reduce((s, i) => s + i.menu.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
