"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { CartItem, CartContextType } from "@/_types/cart-types";

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "natural-highs-clone-vault-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [showEmailSubmitted, setShowEmailSubmitted] = useState(false);

  useEffect(() => {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (storedCart) {
      try {
        setItems(JSON.parse(storedCart));
      } catch (error) {
        console.error("Failed to load cart from localStorage:", error);
      }
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isHydrated]);

  const addToCart = (item: Omit<CartItem, 'quantity'>, quantity: number) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id);
      
      if (existingItem) {
        return prevItems.map((i) =>
          i.id === item.id
            ? { ...i, quantity: Math.min(i.quantity + quantity, 99) }
            : i
        );
      }
      
      return [...prevItems, { ...item, quantity: Math.min(quantity, 99) }];
    });
  };

  const removeFromCart = (id: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(quantity, 99) }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const updatePrices = (prices: Record<string, number>) => {
    setItems((prevItems) =>
      prevItems.some(
        (item) => prices[item.id] !== undefined && prices[item.id] !== item.price,
      )
        ? prevItems.map((item) =>
            prices[item.id] !== undefined
              ? { ...item, price: prices[item.id] }
              : item,
          )
        : prevItems,
    );
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        updatePrices,
        getTotalItems,
        getTotalPrice,
        showEmailSubmitted,
        setShowEmailSubmitted,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}